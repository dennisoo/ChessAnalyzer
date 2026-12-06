import { GameEval } from "@/types/eval";
import {
  aggregateMovesAccuracy,
  getMovesAccuracy,
  getMovesWeights,
  isWhiteMoveAt,
} from "./accuracy";
import { GAME_PHASES, GamePhase, getPositionPhases } from "./gamePhases";

export type PhaseAccuracy = Record<
  GamePhase,
  { w?: number; b?: number }
>;

/**
 * Genauigkeit pro Phase und Spieler: gleiche Aggregation wie die
 * Spieler-Accuracy, nur auf die Züge der jeweiligen Phase angewendet.
 * Phasen ohne (gewichtete) Züge bleiben undefined.
 */
export const computePhaseAccuracy = (
  gameEval: GameEval,
  fens: string[],
  uciMoves?: string[]
): PhaseAccuracy | undefined => {
  if (fens.length !== gameEval.positions.length || fens.length < 2)
    return undefined;

  const phases = getPositionPhases(fens, gameEval);
  const movesAccuracy = getMovesAccuracy(gameEval.positions, uciMoves, fens);
  const weights = getMovesWeights(gameEval.positions, fens);

  const result: PhaseAccuracy = { opening: {}, middlegame: {}, endgame: {} };
  for (const phase of GAME_PHASES) {
    for (const color of ["w", "b"] as const) {
      const idx = movesAccuracy
        .map((_, i) => i)
        .filter((i) => phases[i] === phase && isWhiteMoveAt(i, fens) === (color === "w"));
      const weightSum = idx.reduce((s, i) => s + (weights[i] ?? 1), 0);
      if (!idx.length || !weightSum) continue;
      result[phase][color] = aggregateMovesAccuracy(
        idx.map((i) => movesAccuracy[i]),
        idx.map((i) => weights[i])
      );
    }
  }
  return result;
};
