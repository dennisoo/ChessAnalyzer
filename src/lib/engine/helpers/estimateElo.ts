import { ceilsNumber } from "@/lib/math";
import { EstimatedElo, PositionEval } from "@/types/eval";

export const computeEstimatedElo = (
  positions: PositionEval[],
  whiteElo?: number,
  blackElo?: number,
  ratingSource: "lichess" | "chesscom" = "chesscom",
  /** Game set up with Black to move: position 1 follows a Black move */
  blackFirst = false
): EstimatedElo | undefined => {
  // Under 2 plies one side has no move (its average CPL would be 0/0)
  if (positions.length < 3) {
    return undefined;
  }

  const { whiteCpl, blackCpl } = getPlayersAverageCpl(positions, blackFirst);

  // Lichess-Ratings aus dem PGN zuerst in die lokale Skala umrechnen
  const toChessCom = (elo?: number) =>
    elo && ratingSource === "lichess" ? lichessToChessCom(elo) : elo;
  const white = toChessCom(whiteElo);
  const black = toChessCom(blackElo);

  return {
    white: getEloFromRatingAndCpl(whiteCpl, white ?? black),
    black: getEloFromRatingAndCpl(blackCpl, black ?? white),
    scale: ELO_SCALE,
  };
};

const getPositionCp = (position: PositionEval): number => {
  const line = position.lines[0];

  if (line.cp !== undefined) {
    return ceilsNumber(line.cp, -1000, 1000);
  }

  if (line.mate !== undefined) {
    return ceilsNumber(line.mate * Infinity, -1000, 1000);
  }

  throw new Error("No cp or mate in line");
};

const getPlayersAverageCpl = (
  positions: PositionEval[],
  blackFirst = false
): { whiteCpl: number; blackCpl: number } => {
  let previousCp = getPositionCp(positions[0]);

  const { whiteCpl, blackCpl } = positions.slice(1).reduce(
    (acc, position, index) => {
      const cp = getPositionCp(position);

      if ((index % 2 === 0) !== blackFirst) {
        acc.whiteCpl += cp > previousCp ? 0 : Math.min(previousCp - cp, 1000);
      } else {
        acc.blackCpl += cp < previousCp ? 0 : Math.min(cp - previousCp, 1000);
      }

      previousCp = cp;
      return acc;
    },
    { whiteCpl: 0, blackCpl: 0 }
  );

  return {
    whiteCpl: whiteCpl / (blackFirst ? Math.floor : Math.ceil)((positions.length - 1) / 2),
    blackCpl: blackCpl / (blackFirst ? Math.ceil : Math.floor)((positions.length - 1) / 2),
  };
};

/** Version der Skala; ältere gespeicherte Werte werden neu berechnet */
export const ELO_SCALE = "elo-v3";

// Kurve ACPL <-> Rating. Die Lichess-Kurve (3100 * e^(-0.01 * ACPL))
// lag hier im Schnitt ~300 Punkte zu hoch: Stockfish mit begrenzter Tiefe
// misst kleinere Verluste. Kalibriert an echten Partien (~1050er Rapid-Spieler
// mit Ø ~45-50 ACPL) und nach oben Richtung ~2800 bei ~10 ACPL.
const CURVE_MAX = 3668;
const CURVE_K = 0.027;
// Wie stark eine Partie vom eigenen Rating wegzieht (pro Centipawn Unterschied)
const DEVIATION_K = 0.012;

const getEloFromAverageCpl = (averageCpl: number) =>
  CURVE_MAX * Math.exp(-CURVE_K * averageCpl);

const getAverageCplFromElo = (elo: number) =>
  Math.log(CURVE_MAX / Math.min(Math.max(elo, 100), CURVE_MAX - 1)) / CURVE_K;

const getEloFromRatingAndCpl = (
  gameCpl: number,
  rating: number | undefined
): number => {
  if (!rating) return clampElo(getEloFromAverageCpl(gameCpl));
  // Besser als für das eigene Rating üblich -> höher, schlechter -> niedriger
  const cplDiff = gameCpl - getAverageCplFromElo(rating);
  return clampElo(rating * Math.exp(-DEVIATION_K * cplDiff));
};

const clampElo = (elo: number) => Math.min(MAX_ELO, Math.max(MIN_ELO, elo));

// Lichess -> lokale Skala (Rapid/Blitz), lineare Näherung an verbreitete
// Vergleichstabellen (z. B. ChessGoals): Lichess 1500 ≈ 1150,
// 2000 ≈ 1750, oben laufen beide Skalen zusammen.
const MIN_ELO = 100;
const MAX_ELO = 3100;

export const lichessToChessCom = (elo: number) =>
  Math.min(MAX_ELO, Math.max(MIN_ELO, 1.2 * elo - 650));
