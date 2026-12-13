import LoadGameButton from "../../loadGame/loadGameButton";
import { useCallback, useEffect, useMemo } from "react";
import { useChessActions } from "@/hooks/useChessActions";
import {
  boardAtom,
  boardOrientationAtom,
  evaluationProgressAtom,
  gameAtom,
  gameEvalAtom,
} from "../states";
import { findGameByPgn, useGameDatabase } from "@/hooks/useGameDatabase";
import { useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { useRouter } from "next/router";
import { GameEval } from "@/types/eval";
import { fetchLichessGame } from "@/lib/lichess";
import { evalFitsGame } from "@/lib/evalFits";
import { upgradeGameEval } from "@/lib/engine/helpers/upgradeGameEval";
import {
  getMainAccountOrientation,
  mainAccountAtom,
} from "@/sections/mainAccount/states";

export default function LoadGame() {
  const router = useRouter();
  const game = useAtomValue(gameAtom);
  const { setPgn: setGamePgn } = useChessActions(gameAtom);
  const { resetToStartingPosition: resetBoard } = useChessActions(boardAtom);
  const { gameFromUrl } = useGameDatabase();
  const setEval = useSetAtom(gameEvalAtom);
  const setBoardOrientation = useSetAtom(boardOrientationAtom);
  const evaluationProgress = useAtomValue(evaluationProgressAtom);
  const mainAccount = useAtomValue(mainAccountAtom);
  const gameEval = useAtomValue(gameEvalAtom);

  const joinedGameHistory = useMemo(() => game.history().join(), [game]);

  const resetAndSetGamePgn = useCallback(
    (pgn: string, orientation?: boolean, gameEval?: GameEval) => {
      const gameFromPgn = new Chess();
      try {
        gameFromPgn.loadPgn(pgn);
      } catch {
        return; // ungültiges PGN (z.B. aus URL-Parameter): ignorieren statt im Effekt zu werfen
      }
      if (joinedGameHistory === gameFromPgn.history().join()) return;

      // Gespeicherte Analyse nur übernehmen, wenn sie zu den Zügen passt;
      // sonst gehört sie zu einer anderen Partie -> verwerfen, die Partie wird neu analysiert
      const fitting = gameEval && evalFitsGame(gameEval, pgn) ? gameEval : undefined;
      if (gameEval && !fitting) console.warn("Gespeicherte Analyse passt nicht zur Partie, wird ignoriert");

      resetBoard(pgn);
      // Alte Zugbewertung -> aus gespeicherten Stellungen neu klassifizieren
      setEval(fitting ? upgradeGameEval(fitting, gameFromPgn) : undefined);
      setGamePgn(pgn);
      setBoardOrientation(
        getMainAccountOrientation(pgn, mainAccount) ?? orientation ?? true
      );
    },
    [
      joinedGameHistory,
      resetBoard,
      setGamePgn,
      setEval,
      setBoardOrientation,
      mainAccount,
    ]
  );

  const {
    lichessGameId,
    pgn: pgnParam,
    orientation: orientationParam,
  } = router.query;

  useEffect(() => {
    if (typeof pgnParam !== "string" || !pgnParam) return;
    let stale = false;
    // Schon gespeicherte Partie (z. B. aus dem Spielverlauf ohne bekannte dbId)?
    // Dann deren Analyse mitladen statt neu zu rechnen.
    findGameByPgn(pgnParam)
      .catch((e) => {
        console.error("Gespeicherte Partie suchen:", e);
        return undefined;
      })
      .then((stored) => {
        if (stale) return;
        try {
          resetAndSetGamePgn(pgnParam, orientationParam !== "black", stored?.eval);
        } catch (error) {
          console.error("Error loading PGN from URL:", error);
        }
      });
    return () => {
      stale = true;
    };
  }, [pgnParam, orientationParam, resetAndSetGamePgn]);

  useEffect(() => {
    const handleLichess = async (id: string) => {
      const res = await fetchLichessGame(id);
      if (typeof res === "string") {
        resetAndSetGamePgn(res, orientationParam !== "black");
      }
    };

    if (gameFromUrl) {
      const orientation = !(
        // "Chesskit.org" = site header of games saved before the rename
        (gameFromUrl.site === "Chess Analyzer" || gameFromUrl.site === "Chesskit.org") &&
          gameFromUrl.black.name === "You"
      );
      resetAndSetGamePgn(gameFromUrl.pgn, orientation, gameFromUrl.eval);
    } else if (typeof lichessGameId === "string" && !!lichessGameId) {
      handleLichess(lichessGameId);
    }
  }, [gameFromUrl, lichessGameId, orientationParam, resetAndSetGamePgn]);

  useEffect(() => {
    const eventHandler = async (event: MessageEvent) => {
      try {
        if (!event?.data?.pgn) return;
        const { pgn, orientation } = event.data as {
          pgn: string;
          orientation?: "white" | "black";
        };
        // Leave ?gameId/?pgn: otherwise gameFromUrl keeps pointing at the previous game (and would reload it)
        if (Object.keys(router.query).length)
          await router.replace({ query: {}, pathname: router.pathname }, undefined, { shallow: true, scroll: false });
        resetAndSetGamePgn(pgn, orientation !== "black");
      } catch (error) {
        console.error("Error processing message event:", error);
      }
    };
    window.addEventListener("message", eventHandler);

    return () => {
      window.removeEventListener("message", eventHandler);
    };
  }, [resetAndSetGamePgn, router]);

  const isGameLoaded =
    gameFromUrl !== undefined ||
    (!!game.getHeaders().White && game.getHeaders().White !== "?") ||
    game.history().length > 0;

  // Komponente bleibt gemountet (URL/Extension), Button nur ohne fertige Analyse
  if (evaluationProgress || gameEval) return null;

  return (
    <LoadGameButton
      label={isGameLoaded ? "Load another game" : "Load game"}
      size="small"
      setGame={async (game) => {
        await router.replace(
          {
            query: {},
            pathname: router.pathname,
          },
          undefined,
          { shallow: true, scroll: false }
        );
        resetAndSetGamePgn(game.pgn());
      }}
    />
  );
}
