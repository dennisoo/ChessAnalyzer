import { LineEval, PositionEval } from "@/types/eval";
import {
  getLineWinPercentage,
  getPositionWinPercentage,
} from "./winPercentage";
import { MoveClassification } from "@/types/enums";
import { getOpeningByFen } from "@/data/openings";
import { Chess, Square } from "chess.js";
import {
  getIsPieceLeftEnPrise,
  getIsPieceSacrifice,
  isSimplePieceRecapture,
} from "@/lib/chess";

export { CLASSIFICATION_VERSION } from "./classificationVersion";

/*
 * Klassifikation nach einem Expected Points Model.
 *
 * Expected Points (EP) = Gewinnerwartung 0..1 aus Engine-Bewertung. Wir nutzen
 * die Lichess-Kurve (Win-% / 100); sie wird zusätzlich vom Rating
 * abhängig, die genaue Kurve ist nicht veröffentlicht.
 *
 * Verlorene EP pro Zug (untere Grenze inklusive):
 *   Best        = Engine-Zug
 *   Excellent   0.00 – 0.02
 *   Good        0.02 – 0.045
 *   Inaccuracy  0.045 – 0.09
 *   Mistake     0.09 – 0.18
 *   Blunder     0.18 – 1.00
 * (v8: etwas strenger als die Lehrbuch-Schwellen 0.05/0.10/0.20)
 * Sonderfälle: Brilliant, Great, Miss, Book, Forced (siehe unten).
 * Alle Werte hier in Win-%-Punkten (0..100), also EP * 100.
 */
const EXCELLENT_MAX = 2;
const GOOD_MAX = 4.5;
const INACCURACY_MAX = 9;
const MISTAKE_MAX = 18;

/** "Bester oder fast bester Zug" (Voraussetzung für Brilliant/Great) */
const NEARLY_BEST_MAX = EXCELLENT_MAX;
/** Ab hier gilt eine Stellung als "komplett gewonnen" */
const COMPLETELY_WINNING = 97;
/** Brilliant: ab hier (~ +6) gilt man auch ohne das Opfer als klar gewonnen */
const BRILLIANT_ALTERNATIVE_MAX = 90;
/** Grenzen für gewonnen / ausgeglichen / verloren (Great, Miss) */
const WINNING = 70;
const LOSING = 30;
/** Great: so viel schlechter muss der zweitbeste Zug sein ("einziger guter Zug") */
const ONLY_MOVE_GAP = 10;
/** Great: kleinerer Abstand reicht, wenn nur dieser Zug das Ergebnis dreht */
const OUTCOME_CHANGE_GAP = 6;
/** Miss: Toleranz, wie viel schlechter als vor dem gegnerischen Fehler (Win-%) */
const MISS_TOLERANCE = 5;
/** Miss: ab hier (Win-%) war nach dem gegnerischen Fehler eine klar bessere Stellung da */
const MISS_OPPORTUNITY_MIN = 60;
/** Brilliant: nach dem Opfer muss man klar besser stehen (Win-%), nicht nur überleben */
const BRILLIANT_RESULT_MIN = 65;
/** Materialverlust (cp, aus Sicht des Ziehenden) in schon schlechter Stellung: mind. Mistake / Blunder */
const MATERIAL_MISTAKE_CP = 250;
const MATERIAL_BLUNDER_CP = 300;
/** nur in nicht (nahezu) gewonnenen Stellungen anwenden */
const MATERIAL_MAX_CP_BEFORE = 50;
/** Blunder nur, wenn die Stellung vorher noch nicht hoffnungslos war */
const MATERIAL_HOPELESS_CP = -500;
/** darunter bleibt die Stellung "komplett verloren" -> normale Win-%-Bewertung */
const MATERIAL_LOST_CP = -700;
const MATE_CP = 10000;
/**
 * Echte Verschlechterung (cp-Verlust, Sicht des Ziehenden) ist nicht mehr "Good":
 * [bis |Bewertung vorher|, ab cp-Verlust Inaccuracy, ab cp-Verlust Mistake].
 * Entschiedene Stellungen (> 8 Bauern) bleiben bei der reinen Win%-Bewertung.
 */
const DROP_FLOORS: [number, number, number][] = [
  [400, 50, 180],
  [800, 130, 280],
];
const moverCp = (line: LineEval | undefined, white: boolean): number => {
  if (!line) return 0;
  const cp = line.mate !== undefined ? Math.sign(line.mate) * MATE_CP : line.cp ?? 0;
  return white ? cp : -cp;
};

const getLegalMovesCount = (fen: string): number => {
  try {
    return new Chess(fen).moves().length;
  } catch {
    return 0;
  }
};

type Outcome = -1 | 0 | 1;
const getOutcome = (moverWin: number): Outcome =>
  moverWin >= WINNING ? 1 : moverWin <= LOSING ? -1 : 0;

export const getMovesClassification = (
  rawPositions: PositionEval[],
  uciMoves: string[],
  fens: string[]
): PositionEval[] => {
  const positionsWinPercentage = rawPositions.map(getPositionWinPercentage);
  let currentOpening: string | undefined = undefined;
  // Book nur am Partieanfang: nach dem ersten Nicht-Theorie-Zug nicht mehr
  let isStillInBook = true;

  const positions = rawPositions.map((rawPosition, index) => {
    if (index === 0) return rawPosition;

    const currentFen = fens[index].split(" ")[0];
    const opening = getOpeningByFen(currentFen);
    if (opening) currentOpening = opening.name;

    if (opening && isStillInBook) {
      return {
        ...rawPosition,
        opening: opening.name,
        moveClassification: MoveClassification.Book,
      };
    }
    isStillInBook = false;

    const classify = (moveClassification: MoveClassification) => ({
      ...rawPosition,
      opening: currentOpening,
      moveClassification,
    });

    const prevPosition = rawPositions[index - 1];

    // Nur ein legaler Zug (nicht an der Zahl der Engine-Linien festmachen:
    // bei MultiPV 1 gäbe es sonst nur noch "Forced")
    if (
      prevPosition.lines.length === 1 &&
      getLegalMovesCount(fens[index - 1]) === 1
    ) {
      return classify(MoveClassification.Forced);
    }

    const playedMove = uciMoves[index - 1];
    const isWhiteMove = fens[index - 1].split(" ")[1] === "w";
    const toMover = (winPercentage: number) =>
      isWhiteMove ? winPercentage : 100 - winPercentage;

    const winBefore = toMover(positionsWinPercentage[index - 1]);
    const winAfter = toMover(positionsWinPercentage[index]);
    const isBestMove =
      playedMove === prevPosition.bestMove ||
      playedMove === prevPosition.lines[0]?.pv[0];
    // Beim Engine-Zug ist jeder "Verlust" nur Suchrauschen
    const loss = isBestMove ? 0 : Math.max(0, winBefore - winAfter);

    // Bester Zug, der nicht gespielt wurde (zweitbester, wenn der beste gespielt wurde)
    const alternativeLine: LineEval | undefined = prevPosition.lines.find(
      (line) => line.pv[0] !== playedMove
    );
    const winAlternative =
      alternativeLine !== undefined
        ? toMover(getLineWinPercentage(alternativeLine))
        : undefined;

    if (
      loss < NEARLY_BEST_MAX &&
      winAlternative !== undefined &&
      isBrilliantMove(
        winAfter,
        winAlternative,
        fens[index - 1],
        playedMove,
        rawPosition.lines[0]?.pv ?? [],
        index > 1 ? fens[index - 2] : null,
        index > 1 ? [uciMoves[index - 2], uciMoves[index - 1]] : null
      )
    ) {
      return classify(MoveClassification.Brilliant);
    }

    if (
      isBestMove &&
      winAlternative !== undefined &&
      isGreatMove(
        winAfter,
        winAlternative,
        index > 1 ? fens[index - 2] : null,
        index > 1 ? [uciMoves[index - 2], uciMoves[index - 1]] : null
      )
    ) {
      return classify(MoveClassification.Great);
    }

    if (isBestMove) return classify(MoveClassification.Best);

    let basic = getMoveBasicClassification(loss);
    // Wahrscheinlich schon verloren: Win%-Verlust ist klein, obwohl Material verloren geht
    const cpBefore = moverCp(prevPosition.lines[0], isWhiteMove);
    const cpAfter = moverCp(rawPosition.lines[0], isWhiteMove);
    const cpDrop = cpBefore - cpAfter;
    if (
      basic !== MoveClassification.Blunder &&
      basic !== MoveClassification.Mistake &&
      cpBefore <= MATERIAL_MAX_CP_BEFORE &&
      cpBefore > MATERIAL_LOST_CP
    ) {
      if (cpDrop >= MATERIAL_BLUNDER_CP && cpBefore > MATERIAL_HOPELESS_CP) {
        basic = MoveClassification.Blunder;
      } else if (cpDrop >= MATERIAL_MISTAKE_CP) {
        basic = MoveClassification.Mistake;
      }
    }
    // Good nur für kleine Ungenauigkeiten: in offenen Stellungen zählt der cp-Verlust mit
    const floor = DROP_FLOORS.find(([maxCp]) => Math.abs(cpBefore) <= maxCp);
    if (floor) {
      const [, inaccuracyCp, mistakeCp] = floor;
      const mild = basic === MoveClassification.Good || basic === MoveClassification.Excellent;
      if (cpDrop >= mistakeCp && (mild || basic === MoveClassification.Inaccuracy)) {
        basic = MoveClassification.Mistake;
      } else if (cpDrop >= inaccuracyCp && mild) {
        basic = MoveClassification.Inaccuracy;
      }
    }
    return classify(basic);
  });

  return applyMissClassification(positions, positionsWinPercentage, fens);
};

export const getMoveBasicClassification = (
  loss: number
): MoveClassification => {
  if (loss >= MISTAKE_MAX) return MoveClassification.Blunder;
  if (loss >= INACCURACY_MAX) return MoveClassification.Mistake;
  if (loss >= GOOD_MAX) return MoveClassification.Inaccuracy;
  if (loss >= EXCELLENT_MAX) return MoveClassification.Good;
  return MoveClassification.Excellent;
};

/**
 * Brilliant: gutes Figurenopfer, (fast) bester Zug, danach nicht
 * schlecht stehend und ohne den Zug nicht ohnehin komplett gewonnen.
 */
const isBrilliantMove = (
  winAfter: number,
  winAlternative: number,
  fen: string,
  playedMove: string,
  bestLinePvToPlay: string[],
  fenTwoMovesAgo: string | null,
  lastTwoMoves: [string, string] | null
): boolean => {
  // Das Opfer muss einen Vorteil bringen: danach klar besser, nicht nur "überlebt"
  if (winAfter < BRILLIANT_RESULT_MIN) return false;
  // Ohne das Opfer schon klar gewonnen -> nichts Besonderes
  if (winAlternative >= BRILLIANT_ALTERNATIVE_MAX) return false;
  // Zurückschlagen ist kein Opfer
  if (
    fenTwoMovesAgo &&
    lastTwoMoves &&
    isSimplePieceRecapture(fenTwoMovesAgo, lastTwoMoves)
  ) {
    return false;
  }

  // Opfer = eine Figur bleibt angeboten stehen (Gegner darf sie wegen einer
  // Taktik nicht nehmen), oder in der besten Folge geht mindestens eine
  // Leichtfigur verloren. Königszüge sind nie Opfer.
  if (getIsPieceLeftEnPrise(fen, playedMove)) return true;
  if (
    playedMove.length >= 4 &&
    new Chess(fen).get(playedMove.slice(0, 2) as Square)?.type === "k"
  ) {
    return false;
  }
  return getIsPieceSacrifice(fen, playedMove, bestLinePvToPlay, 3);
};

/**
 * Great: "kritisch für den Ausgang der Partie" – der einzige gute
 * Zug, oder der Zug dreht verloren -> ausgeglichen bzw. ausgeglichen -> gewonnen,
 * während die Alternativen das nicht schaffen.
 */
const isGreatMove = (
  winAfter: number,
  winAlternative: number,
  fenTwoMovesAgo: string | null,
  uciMoves: [string, string] | null
): boolean => {
  // Schlagen zurück ist nie "great"
  if (
    fenTwoMovesAgo &&
    uciMoves &&
    isSimplePieceRecapture(fenTwoMovesAgo, uciMoves)
  ) {
    return false;
  }
  // Danach weiterhin verloren -> nicht kritisch
  if (getOutcome(winAfter) === -1) return false;
  // Auch mit dem zweitbesten Zug komplett gewonnen -> nicht kritisch
  if (winAlternative >= COMPLETELY_WINNING) return false;

  const gap = winAfter - winAlternative;
  if (gap >= ONLY_MOVE_GAP) return true;

  const changesOutcome = getOutcome(winAfter) > getOutcome(winAlternative);
  return changesOutcome && gap >= OUTCOME_CHANGE_GAP;
};

/**
 * Miss: Man nutzt einen Fehler des Gegners nicht und verpasst eine
 * gewonnene Stellung – meist mit ausgeglichenem oder schlechterem Ergebnis,
 * aber nicht schlechter als vor dem gegnerischen Fehler (sonst bleibt es ein
 * echter Fehler/Patzer).
 */
const applyMissClassification = (
  positions: PositionEval[],
  positionsWinPercentage: number[],
  fens: string[]
): PositionEval[] =>
  positions.map((position, index) => {
    if (index < 2) return position;

    const classification = position.moveClassification;
    if (
      classification !== MoveClassification.Mistake &&
      classification !== MoveClassification.Blunder
    ) {
      return position;
    }

    const opponentClassification = positions[index - 1].moveClassification;
    if (
      opponentClassification !== MoveClassification.Mistake &&
      opponentClassification !== MoveClassification.Blunder &&
      opponentClassification !== MoveClassification.Miss
    ) {
      return position;
    }

    const isWhiteMove = fens[index - 1].split(" ")[1] === "w";
    const toMover = (winPercentage: number) =>
      isWhiteMove ? winPercentage : 100 - winPercentage;

    const beforeOpponentError = toMover(positionsWinPercentage[index - 2]);
    const opportunity = toMover(positionsWinPercentage[index - 1]);
    const afterOwnMove = toMover(positionsWinPercentage[index]);

    // Nach dem gegnerischen Fehler war eine klar bessere Stellung da, die man hergibt
    const hadWinningChance =
      opportunity >= MISS_OPPORTUNITY_MIN && opportunity > afterOwnMove;
    const notWorseThanBefore =
      afterOwnMove >= beforeOpponentError - MISS_TOLERANCE;

    if (hadWinningChance && notWorseThanBefore) {
      return { ...position, moveClassification: MoveClassification.Miss };
    }

    return position;
  });
