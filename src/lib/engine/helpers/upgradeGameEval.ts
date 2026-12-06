import { Chess } from "chess.js";
import { GameEval } from "@/types/eval";
import { getEvaluateGameParams } from "@/lib/chess";
import { computeAccuracy } from "./accuracy";
import {
  CLASSIFICATION_VERSION,
  getMovesClassification,
} from "./moveClassification";

export const isClassificationOutdated = (gameEval?: GameEval): boolean =>
  !!gameEval && gameEval.classificationVersion !== CLASSIFICATION_VERSION;

/**
 * Gespeicherte Analyse mit alter Zugbewertung/Accuracy-Formel: aus den gespeicherten
 * Engine-Stellungen neu klassifizieren (keine neue Engine-Analyse nötig).
 * Gibt die Analyse unverändert zurück, wenn sie aktuell ist oder nicht passt.
 */
export const upgradeGameEval = (
  gameEval: GameEval,
  game: Chess | string
): GameEval => {
  if (!isClassificationOutdated(gameEval)) return gameEval;

  try {
    const chess = typeof game === "string" ? new Chess() : game;
    if (typeof game === "string") chess.loadPgn(game);
    if (!chess.history().length) return gameEval;

    const { fens, uciMoves } = getEvaluateGameParams(chess);
    if (fens.length !== gameEval.positions.length) return gameEval;
    if (gameEval.positions.some((p) => !p.lines?.length)) return gameEval;

    return {
      ...gameEval,
      positions: getMovesClassification(gameEval.positions, uciMoves, fens),
      // Accuracy-Formel gehört zur selben Version (CAPS2-Kalibrierung). Adaptive Analysen
      // speichern nur die nachvertieften Stellungen -> dort die beim Analysieren berechnete behalten
      accuracy: gameEval.settings?.criticalDepth
        ? gameEval.accuracy
        : computeAccuracy(gameEval.positions, uciMoves, fens),
      classificationVersion: CLASSIFICATION_VERSION,
    };
  } catch (e) {
    console.error("Neu-Klassifizierung fehlgeschlagen:", e);
    return gameEval;
  }
};
