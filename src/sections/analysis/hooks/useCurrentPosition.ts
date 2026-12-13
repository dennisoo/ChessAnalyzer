import {
  boardAtom,
  currentPositionAtom,
  engineDepthAtom,
  engineMultiPvAtom,
  gameAtom,
  gameEvalAtom,
  savedEvalsAtom,
} from "@/sections/analysis/states";
import { CurrentPosition, PositionEval } from "@/types/eval";
import { useAtom, useAtomValue } from "jotai";
import { useEffect } from "react";
import { getEvaluateGameParams } from "@/lib/chess";
import { getMovesClassification } from "@/lib/engine/helpers/moveClassification";
import { getOpeningByFen } from "@/data/openings";
import { UciEngine } from "@/lib/engine/uciEngine";

/** Idle-Vertiefung der angezeigten Stellung (nur Anzeige, keine Neuklassifizierung) */
const IDLE_DELAY_MS = 1000;
const IDLE_DEPTH = 24;

export const useCurrentPosition = (engine: UciEngine | null) => {
  const [currentPosition, setCurrentPosition] = useAtom(currentPositionAtom);
  const gameEval = useAtomValue(gameEvalAtom);
  const game = useAtomValue(gameAtom);
  const board = useAtomValue(boardAtom);
  const depth = useAtomValue(engineDepthAtom);
  const multiPv = useAtomValue(engineMultiPvAtom);
  const [savedEvals, setSavedEvals] = useAtom(savedEvalsAtom);

  useEffect(() => {
    const boardHistory = board.history({ verbose: true });
    const position: CurrentPosition = {
      lastMove: boardHistory.at(-1),
    };

    const gameVerbose = game.history({ verbose: true });
    const gameHistory = gameVerbose.map((m) => m.san);
    // A custom start FEN must not inherit the stored eval of the loaded game
    const sameStart =
      (boardHistory[0]?.before ?? board.fen()) === (gameVerbose[0]?.before ?? game.fen());

    if (
      sameStart &&
      boardHistory.length <= gameHistory.length &&
      gameHistory.slice(0, boardHistory.length).join() ===
        boardHistory.map((m) => m.san).join()
    ) {
      position.currentMoveIdx = boardHistory.length;

      if (gameEval) {
        const evalIndex = boardHistory.length;

        position.eval = {
          ...gameEval.positions[evalIndex],
          lines: gameEval.positions[evalIndex].lines.slice(0, multiPv),
        };
        position.lastEval =
          evalIndex > 0
            ? {
                ...gameEval.positions[evalIndex - 1],
                lines: gameEval.positions[evalIndex - 1].lines.slice(
                  0,
                  multiPv
                ),
              }
            : undefined;
      }
    }

    // Matt/Patt auf dem Brett ohne gespeicherte Analyse: fester Wert, sonst bleibt die Eval-Bar auf der alten Stellung
    if (!position.eval && (board.isCheckmate() || board.isStalemate())) {
      position.eval = {
        lines: [{ pv: [], depth: 0, multiPv: 1, ...(board.isCheckmate() ? { mate: board.turn() === "w" ? -1 : 1 } : { cp: 0 }) }],
      };
    }

    if (!position.eval?.opening) {
      for (const move of boardHistory.slice().reverse()) {
        const moveFen = move.after.split(" ")[0];
        const opening = getOpeningByFen(moveFen);
        if (opening) {
          position.opening = opening.name;
          break;
        }
      }
    }

    setCurrentPosition(position);

    const getFenEngineEval = async (
      fen: string,
      setPartialEval?: (positionEval: PositionEval) => void,
      evalDepth = depth
    ) => {
      if (!engine?.getIsReady()) {
        throw new Error("Engine not ready");
      }
      const savedEval = savedEvals[fen];
      if (
        savedEval &&
        savedEval.engine === engine.name &&
        (savedEval.lines?.length ?? 0) >= multiPv &&
        (savedEval.lines[0].depth ?? 0) >= evalDepth
      ) {
        const positionEval: PositionEval = {
          ...savedEval,
          lines: savedEval.lines.slice(0, multiPv),
        };
        setPartialEval?.(positionEval);
        return positionEval;
      }

      const rawPositionEval = await engine.evaluatePositionWithUpdate({
        fen,
        depth: evalDepth,
        multiPv,
        setPartialEval,
      });

      // A stopped search comes back empty: never cache it
      if (rawPositionEval.lines.length) {
        setSavedEvals((prev) => ({
          ...prev,
          [fen]: { ...rawPositionEval, engine: engine.name },
        }));
      }

      return rawPositionEval;
    };

    // Idle-Vertiefung: bleibt man ~1 s auf einer Stellung der analysierten Partie,
    // wird nur diese Stellung tiefer gerechnet. Angezeigt werden die tieferen
    // Linien; Zugklasse und Accuracy der gespeicherten Analyse bleiben unverändert.
    let cancelled = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const storedEval = position.eval;
    if (
      storedEval &&
      (storedEval.lines[0]?.depth ?? 0) > 0 &&
      (storedEval.lines[0]?.depth ?? 0) < IDLE_DEPTH &&
      !board.isCheckmate() &&
      !board.isStalemate()
    ) {
      idleTimer = setTimeout(() => {
        if (!engine?.getIsReady()) return;
        getFenEngineEval(
          board.fen(),
          (deeper) => {
            if (cancelled || (deeper.lines[0]?.depth ?? 0) <= (storedEval.lines[0]?.depth ?? 0)) return;
            setCurrentPosition({ ...position, eval: { ...storedEval, lines: deeper.lines.slice(0, multiPv) } });
          },
          IDLE_DEPTH
        ).catch(() => undefined);
      }, IDLE_DELAY_MS);
    }

    if (
      !position.eval &&
      engine?.getIsReady() &&
      engine.name &&
      !board.isCheckmate() &&
      !board.isStalemate()
    ) {

      const getPositionEval = async () => {
        const setPartialEval = (positionEval: PositionEval) => {
          if (cancelled) return;
          setCurrentPosition({ ...position, eval: positionEval });
        };
        const rawPositionEval = await getFenEngineEval(
          board.fen(),
          setPartialEval
        );
        if (cancelled) return;

        if (boardHistory.length === 0) return;

        const params = getEvaluateGameParams(board);
        const fens = params.fens.slice(board.turn() === "w" ? -3 : -4);
        const uciMoves = params.uciMoves.slice(board.turn() === "w" ? -2 : -3);

        const lastRawEval = await getFenEngineEval(fens.slice(-2)[0]);
        if (cancelled) return;
        const rawPositions: PositionEval[] = fens.map((_, idx) => {
          if (idx === fens.length - 2) return lastRawEval;
          if (idx === fens.length - 1) return rawPositionEval;
          return {
            lines: [
              {
                pv: [],
                depth: 0,
                multiPv: 1,
                cp: 1,
              },
            ],
          };
        });

        const positionsWithMoveClassification = getMovesClassification(
          rawPositions,
          uciMoves,
          fens
        );

        setCurrentPosition({
          ...position,
          eval: positionsWithMoveClassification.slice(-1)[0],
          lastEval: positionsWithMoveClassification.slice(-2)[0],
        });
      };

      getPositionEval().catch(() => undefined);
    }

    return () => {
      cancelled = true;
      clearTimeout(idleTimer);
      if (engine?.getIsReady()) {
        engine?.stopAllCurrentJobs();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameEval, board, game, engine, depth, multiPv]);

  return currentPosition;
};
