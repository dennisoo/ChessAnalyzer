import { Icon } from "@/components/icon";
import {
  engineMultiPvAtom,
  engineNameAtom,
  engineWorkersNbAtom,
  resolveWorkersNb,
  evaluationProgressAtom,
  gameAtom,
  gameEvalAtom,
  reanalyzeRequestAtom,
  savedEvalsAtom,
} from "../states";
import { useAtom, useAtomValue, useSetAtom, useStore } from "jotai";
import { Chess } from "chess.js";
import { getEvaluateGameParams, pgnStartsWithBlack } from "@/lib/chess";
import { useGameDatabase } from "@/hooks/useGameDatabase";

import { useEngine } from "@/hooks/useEngine";
import { SavedEvals } from "@/types/eval";
import { useEffect, useCallback } from "react";
import { usePlayersData } from "@/hooks/usePlayersData";
import { Button, Typography } from "@mui/material";
import { useCurrentPosition } from "../hooks/useCurrentPosition";
import { AnalysisMode, REVIEW_MODES, reviewModeAtom } from "@/lib/analysisModes";
import { NATIVE_ENGINE_MISSING, isNativeEngineAvailable } from "@/hooks/useEngine";
import {
  getChessComGameIdFromPgn,
  reviewedGamesAtom,
  summarizeGameEval,
  upsertReviewed,
} from "@/lib/reviewedGames";

/** Same start position and moves (gameAtom may get a new Chess instance for the same game) */
const fensOf = (g: Chess) => getEvaluateGameParams(g).fens.join("|");
const pgnMatches = (pgn: string, g: Chess) => {
  try {
    const c = new Chess();
    c.loadPgn(pgn);
    return fensOf(c) === fensOf(g);
  } catch {
    return false;
  }
};

export default function AnalyzeButton() {
  const store = useStore();
  const engineName = useAtomValue(engineNameAtom);
  const engine = useEngine(engineName);
  useCurrentPosition(engine);
  const engineWorkersNb = useAtomValue(engineWorkersNbAtom);
  const [evaluationProgress, setEvaluationProgress] = useAtom(
    evaluationProgressAtom
  );
  // Analyse-Tiefe aus dem gewählten Modus (Onboarding/Einstellungen), nicht die Live-Tiefe
  const reviewMode = REVIEW_MODES[useAtomValue(reviewModeAtom)] ?? REVIEW_MODES.balanced;
  const [reanalyzeRequest, setReanalyzeRequest] = useAtom(reanalyzeRequestAtom);
  const engineMultiPv = useAtomValue(engineMultiPvAtom);
  const { setGameEval, addGame, gameFromUrl } = useGameDatabase();
  const setReviewed = useSetAtom(reviewedGamesAtom);
  const [gameEval, setEval] = useAtom(gameEvalAtom);
  const game = useAtomValue(gameAtom);
  const setSavedEvals = useSetAtom(savedEvalsAtom);
  const { white, black } = usePlayersData(gameAtom);

  const readyToAnalyse =
    engine?.getIsReady() && game.history().length > 0 && !evaluationProgress;

  // manual = vom Nutzer ausgelöst (Re-analyze / Analyze-Button): ersetzt die gespeicherte Analyse
  // unabhängig von der Tiefe; die Auto-Analyse beim Laden behält die Auswahlregel
  const handleAnalyze = useCallback(async (mode: AnalysisMode = reviewMode, manual = false) => {
    const params = getEvaluateGameParams(game);
    if (
      !engine?.getIsReady() ||
      params.fens.length === 0 ||
      evaluationProgress
    ) {
      return;
    }

    let newGameEval: Awaited<ReturnType<typeof engine.evaluateGame>>;
    try {
      newGameEval = await engine.evaluateGame({
      ...params,
      depth: mode.depth,
      criticalDepth: mode.criticalDepth,
      multiPv: engineMultiPv,
      setEvaluationProgress,
      playersRatings: {
        white: white?.rating,
        black: black?.rating,
        source: /lichess/i.test(game.getHeaders().Site ?? "")
          ? "lichess"
          : "chesscom",
      },
      workersNb: resolveWorkersNb(engineWorkersNb),
    });
    } catch {
      // Engine wurde beendet (Seitenwechsel) – Analyse verwerfen
      setEvaluationProgress(0);
      return;
    }

    setEvaluationProgress(0);
    // The user may have loaded another game meanwhile: its analysis must not land on the new one
    const stillSame = fensOf(store.get(gameAtom)) === fensOf(game);
    if (stillSame) setEval(newGameEval);

    // Auto-Analyse: Regel Version > Tiefe > Zeitpunkt (flachere ersetzt keine tiefere);
    // manuell (`manual`) ersetzt immer. Externe Partien ohne DB-Eintrag (?pgn=) werden
    // auch gespeichert, damit Home und das geöffnete Analyse dieselbe Analyse zeigen.
    const ccId = getChessComGameIdFromPgn(game.pgn());
    try {
      // gameFromUrl may already (or still) be another game: use it only if it is the analyzed one
      const urlRow = gameFromUrl && pgnMatches(gameFromUrl.pgn, game) ? gameFromUrl : undefined;
      const dbId = urlRow?.id ?? (ccId ? await addGame(game) : undefined);
      if (dbId !== undefined && (await setGameEval(dbId, newGameEval, { force: manual })) && ccId) {
        const headers = game.getHeaders();
        const summary = summarizeGameEval(
          newGameEval,
          { dbId, whiteName: headers.White, blackName: headers.Black },
          pgnStartsWithBlack(game.pgn())
        );
        setReviewed((prev) => upsertReviewed(prev, ccId, summary, manual));
      }
    } catch (e) {
      console.error("Analyse speichern:", e);
    }

    const gameSavedEvals: SavedEvals = params.fens.reduce((acc, fen, idx) => {
      acc[fen] = { ...newGameEval.positions[idx], engine: engineName };
      return acc;
    }, {} as SavedEvals);
    setSavedEvals((prev) => ({
      ...prev,
      ...gameSavedEvals,
    }));
  }, [
    engine,
    engineName,
    engineWorkersNb,
    game,
    reviewMode,
    engineMultiPv,
    evaluationProgress,
    setEvaluationProgress,
    setEval,
    store,
    gameFromUrl,
    setGameEval,
    addGame,
    setReviewed,
    setSavedEvals,
    white.rating,
    black.rating,
  ]);

  useEffect(() => {
    setEvaluationProgress(0);
  }, [engine, setEvaluationProgress]);

  // "Re-analyze at a different depth" aus der Analyse-Kopfzeile
  useEffect(() => {
    if (!reanalyzeRequest || !readyToAnalyse) return;
    setReanalyzeRequest(null);
    handleAnalyze(reanalyzeRequest, true);
  }, [reanalyzeRequest, readyToAnalyse, handleAnalyze, setReanalyzeRequest]);

  // Automatically analyze when a new game is loaded and ready to analyze
  useEffect(() => {
    if (!gameEval && readyToAnalyse) {
      handleAnalyze();
    }
  }, [gameEval, readyToAnalyse, handleAnalyze]);

  // Nach der Analyse übernimmt der Analyse-Screen; Auto-Analyse läuft trotzdem weiter
  if (!isNativeEngineAvailable()) {
    return (
      <Typography role="alert" fontSize="0.85rem" color="error" sx={{ maxWidth: 360 }}>
        {NATIVE_ENGINE_MISSING}
      </Typography>
    );
  }
  if (evaluationProgress || gameEval) return null;

  return (
    <Button
      variant="contained"
      size="small"
      startIcon={<Icon icon="streamline:magnifying-glass-solid" height={12} />}
      onClick={() => handleAnalyze(undefined, true)}
      disabled={!readyToAnalyse}
    >
      <Typography fontSize="0.9em" fontWeight="500" lineHeight="1.4em">
        {gameEval ? "Analyze again" : "Analyze"}
      </Typography>
    </Button>
  );
}
