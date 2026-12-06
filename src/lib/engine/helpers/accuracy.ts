import { Chess } from "chess.js";
import { ceilsNumber } from "@/lib/math";
import { Accuracy, LineEval, PositionEval } from "@/types/eval";

/*
 * Accuracy nach einem CAPS2-ähnlichen Modell. Die Formel ist nicht veröffentlicht.
 * Jeder Zug wird einzeln
 * bewertet und alles wird "größtenteils gemittelt"; Buchzüge zählen als "best".
 *
 * Kalibriert an echten Partien ab 2022 (offizielle CAPS2-Werte aus der
 * öffentlichen API, Ratings ~300–3200, Stockfish 19 Tiefe 14), gefittet auf
 * 1616 Spielerseiten; auf festem Holdout (408 Seiten, nie gefittet) mittlere
 * Abweichung 3,35 Punkte (v4: 3,53; Lichess-Formel: ~6,6).
 * Details: calibration/HANDOVER.md.
 *
 * - Gewinnchance: logistische Kurve, flacher als bei Lichess (0.002445 statt 0.00368)
 * - Zug-Score = 100 * e^(-0.06078 * Verlust^1.357), Verlust in Win-%-Punkten;
 *   der Engine-Zug kostet nie etwas. Ist der gespielte Zug Engine-Linie 2/3,
 *   zählt die Hälfte aus Linien-Bewertung und Bewertung nach dem Zug (weniger Suchrauschen).
 * - Spieler-Accuracy = gewichtetes Potenzmittel mit Exponent 0.4083:
 *   erzwungene Züge (nur ein legaler Zug) zählen nicht, Züge in schon
 *   entschiedenen Stellungen (|Bewertung| > 6.8 oder Matt) mit Gewicht 0.847.
 * Ohne Wirkung blieben in den Tests: Stockfish-WDL-Kurve, Rating-Abhängigkeit,
 * Patzer-Erleichterung, Matt-Distanz, geringere Engine-Tiefe für schwache Spieler.
 */
const CAPS_WIN_MULTIPLIER = 0.002445;
const LOSS_SCALE = 0.06078;
const LOSS_EXPONENT = 1.357;
const POWER = 0.4083;
const DECIDED_CP = 680;
const DECIDED_WEIGHT = 0.847;

const getCapsLineWinPercentage = (line: LineEval): number => {
  if (line.mate !== undefined) return line.mate > 0 ? 100 : 0;
  if (line.cp === undefined) throw new Error("No cp or mate in line");
  const cp = ceilsNumber(line.cp, -1000, 1000);
  return 50 + 50 * (2 / (1 + Math.exp(-CAPS_WIN_MULTIPLIER * cp)) - 1);
};

/** Gewichtetes Potenzmittel der Zug-Scores (wie die Spieler-Accuracy) */
export const aggregateMovesAccuracy = (
  movesAccuracy: number[],
  weights?: number[]
): number => {
  let sum = 0;
  let weightSum = 0;
  movesAccuracy.forEach((a, i) => {
    const w = weights?.[i] ?? 1;
    sum += w * Math.pow(Math.max(a, 1), POWER);
    weightSum += w;
  });
  if (!weightSum) return 100;
  return Math.pow(sum / weightSum, 1 / POWER);
};

/**
 * Gewicht jedes Zugs in der Accuracy; Index i = Zug von Stellung i nach i+1.
 * 0 = erzwungener Zug (braucht fens), DECIDED_WEIGHT = Stellung schon entschieden.
 */
export const getMovesWeights = (
  positions: PositionEval[],
  fens?: string[]
): number[] =>
  positions.slice(0, -1).map((position, i) => {
    const fen = fens?.[i];
    if (fen) {
      try {
        if (new Chess(fen).moves().length === 1) return 0;
      } catch {
        // ungültige FEN: normal gewichten
      }
    }
    const line = position.lines[0];
    if (!line) return 1;
    const decided =
      line.mate !== undefined ||
      (line.cp !== undefined && Math.abs(line.cp) > DECIDED_CP);
    return decided ? DECIDED_WEIGHT : 1;
  });

/**
 * @param uciMoves gespielte Züge (optional): ist der gespielte Zug der
 * Engine-Zug, zählt er als 100 (sonst kann Suchrauschen Punkte kosten)
 * @param fens Stellungen vor jedem Zug (optional): erzwungene Züge zählen nicht
 */
export const computeAccuracy = (
  positions: PositionEval[],
  uciMoves?: string[],
  fens?: string[]
): Accuracy => {
  const movesAccuracy = getMovesAccuracy(positions, uciMoves, fens);
  const weights = getMovesWeights(positions, fens);
  const side = (isWhite: boolean) => {
    const idx = movesAccuracy
      .map((_, i) => i)
      .filter((i) => isWhiteMoveAt(i, fens) === isWhite);
    return aggregateMovesAccuracy(
      idx.map((i) => movesAccuracy[i]),
      idx.map((i) => weights[i])
    );
  };
  return { white: side(true), black: side(false) };
};

/** Zug i von Weiß? Partien ab FEN können mit Schwarz beginnen (fens[0] = Startstellung). */
export const isWhiteMoveAt = (i: number, fens?: string[]): boolean =>
  (i % 2 === 0) === (fens?.[0]?.split(" ")[1] !== "b");

/** Score (0..100) jedes Zugs; Index i = Zug von Stellung i nach i+1 */
export const getMovesAccuracy = (
  positions: PositionEval[],
  uciMoves?: string[],
  fens?: string[]
): number[] => {
  const winPercentages = positions.map((p) =>
    getCapsLineWinPercentage(p.lines[0])
  );
  return winPercentages.slice(1).map((winPercent, index) => {
    const playedMove = uciMoves?.[index];
    const prevPosition = positions[index];
    if (
      playedMove &&
      (playedMove === prevPosition.bestMove ||
        playedMove === prevPosition.lines[0]?.pv[0])
    ) {
      return 100;
    }

    const lastWinPercent = winPercentages[index];
    const isWhiteMove = isWhiteMoveAt(index, fens);
    let afterWinPercent = winPercent;
    // Gespielter Zug ist Engine-Linie 2/3: Linien-Bewertung (gleiche Suche wie
    // der beste Zug) und Bewertung nach dem Zug mitteln
    const playedLine = playedMove
      ? prevPosition.lines
          .slice(1, 3)
          .find((l) => l.pv?.[0] === playedMove)
      : undefined;
    if (
      playedLine &&
      (playedLine.cp !== undefined || playedLine.mate !== undefined)
    ) {
      afterWinPercent =
        (getCapsLineWinPercentage(playedLine) + winPercent) / 2;
    }
    const loss = isWhiteMove
      ? Math.max(0, lastWinPercent - afterWinPercent)
      : Math.max(0, afterWinPercent - lastWinPercent);

    return Math.min(
      100,
      Math.max(0, 100 * Math.exp(-LOSS_SCALE * Math.pow(loss, LOSS_EXPONENT)))
    );
  });
};
