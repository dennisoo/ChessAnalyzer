import { Chess } from "chess.js";
import { GameEval } from "@/types/eval";
import { MoveClassification } from "@/types/enums";
import {
  aggregateMovesAccuracy,
  getMovesAccuracy,
  getMovesWeights,
  isWhiteMoveAt,
} from "./accuracy";

export type GamePhase = "opening" | "middlegame" | "endgame";
export const GAME_PHASES: GamePhase[] = ["opening", "middlegame", "endgame"];

/**
 * Phasen (Opening / Middlegame / Endgame).
 * Die Einteilung orientiert sich an den
 * Lichess-"Divider": Mittelspiel ab <= 10 Leichtfiguren+Schwerfiguren oder
 * ausgedünnter Grundreihe, Endspiel ab <= 6 Figuren (ohne Bauern/Könige).
 */
const getPhaseOfFen = (fen: string): GamePhase | "opening-candidate" => {
  const board = new Chess(fen).board();
  let majorsAndMinors = 0;
  let whiteBackRank = 0;
  let blackBackRank = 0;
  board.forEach((row, rowIdx) =>
    row.forEach((square) => {
      if (!square) return;
      if (square.type !== "p" && square.type !== "k") majorsAndMinors++;
      if (rowIdx === 7 && square.color === "w") whiteBackRank++;
      if (rowIdx === 0 && square.color === "b") blackBackRank++;
    })
  );
  if (majorsAndMinors <= 6) return "endgame";
  if (majorsAndMinors <= 10 || whiteBackRank < 4 || blackBackRank < 4) {
    return "middlegame";
  }
  return "opening-candidate";
};

/** Phase pro Stellungsindex (Index 0 = Startstellung) */
export const getPositionPhases = (
  fens: string[],
  gameEval: GameEval
): GamePhase[] => {
  let phase: GamePhase = "opening";
  return fens.map((fen, idx) => {
    const isBook =
      gameEval.positions[idx]?.moveClassification === MoveClassification.Book;
    const fenPhase = getPhaseOfFen(fen);
    if (fenPhase === "endgame") phase = "endgame";
    // Solange Theorie gespielt wird, bleibt es Eröffnung
    else if (phase === "opening" && fenPhase === "middlegame" && !isBook)
      phase = "middlegame";
    // Spätestens nach Zug 15 ohne Theorie ist das Mittelspiel erreicht
    else if (phase === "opening" && !isBook && idx > 30) phase = "middlegame";
    return phase;
  });
};

export type PhaseRatings = Record<
  GamePhase,
  { w?: MoveClassification; b?: MoveClassification }
>;

/**
 * Phasenwertung als Icon: aus der Genauigkeit der Züge in der
 * Phase. Die Schwellen sind geschätzt.
 */
const accuracyToClassification = (accuracy: number): MoveClassification => {
  if (accuracy >= 90) return MoveClassification.Best;
  if (accuracy >= 80) return MoveClassification.Excellent;
  if (accuracy >= 65) return MoveClassification.Good;
  if (accuracy >= 50) return MoveClassification.Inaccuracy;
  if (accuracy >= 35) return MoveClassification.Mistake;
  return MoveClassification.Blunder;
};

export const computePhaseRatings = (
  gameEval: GameEval,
  fens: string[],
  uciMoves?: string[]
): PhaseRatings | undefined => {
  if (fens.length !== gameEval.positions.length || fens.length < 2)
    return undefined;

  const phases = getPositionPhases(fens, gameEval);
  const movesAccuracy = getMovesAccuracy(gameEval.positions, uciMoves, fens);
  const movesWeights = getMovesWeights(gameEval.positions, fens);

  const result: PhaseRatings = { opening: {}, middlegame: {}, endgame: {} };
  for (const phase of GAME_PHASES) {
    for (const color of ["w", "b"] as const) {
      // Zug i (1-basiert) führt zu Stellung i; Phase = Phase vor dem Zug
      const moves = movesAccuracy
        .map((accuracy, i) => ({
          accuracy,
          weight: movesWeights[i],
          phase: phases[i],
          classification: gameEval.positions[i + 1]?.moveClassification,
          isWhite: isWhiteMoveAt(i, fens),
        }))
        .filter((m) => m.phase === phase && m.isWhite === (color === "w"));
      if (!moves.length) continue;

      if (moves.every((m) => m.classification === MoveClassification.Book)) {
        result[phase][color] = MoveClassification.Book;
        continue;
      }

      // gleiche Aggregation wie die Spieler-Accuracy
      const accuracy = aggregateMovesAccuracy(
        moves.map((m) => m.accuracy),
        moves.map((m) => m.weight)
      );
      const hasBrilliant = moves.some(
        (m) => m.classification === MoveClassification.Brilliant
      );
      const hasGreat = moves.some(
        (m) => m.classification === MoveClassification.Great
      );
      // Besondere Züge zeigen, wenn die Phase insgesamt stark war
      if (hasBrilliant && accuracy >= 80)
        result[phase][color] = MoveClassification.Brilliant;
      else if (hasGreat && accuracy >= 80)
        result[phase][color] = MoveClassification.Great;
      else result[phase][color] = accuracyToClassification(accuracy);
    }
  }
  return result;
};
