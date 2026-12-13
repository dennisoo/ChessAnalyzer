import { atomWithStorage } from "jotai/utils";
import { GameEval } from "@/types/eval";
import { EngineName, MoveClassification } from "@/types/enums";
import { depthKey, evalVersionRank, isEvalNewer, type EvalInfo } from "@/lib/engine/helpers/evalVersion";
import { CLASSIFICATION_VERSION } from "@/lib/engine/helpers/classificationVersion";
import { ELO_SCALE } from "@/lib/engine/helpers/estimateElo";
import { chessComId, findKnownKey } from "@/lib/gameKeys";

/** Version, die jede frisch berechnete Analyse trägt */
export const CURRENT_EVAL_VERSION: EvalInfo = {
  classificationVersion: CLASSIFICATION_VERSION,
  eloScale: ELO_SCALE,
};

type ClassificationCounts = Partial<Record<MoveClassification, number>>;

/** In der App analysierte Partien: externe Partie-ID -> Zusammenfassung */
export interface ReviewedGame {
  white: number;
  black: number;
  /** Zeitpunkt der Analyse (ms) */
  reviewedAt: number;
  eloWhite?: number;
  eloBlack?: number;
  /** Skalen-Version des Game Ratings (ELO_SCALE); ältere Einträge zählen nicht */
  eloScale?: string;
  /** Version der Zugbewertung (CLASSIFICATION_VERSION); fehlt = älteste */
  classificationVersion?: string;
  countsWhite?: ClassificationCounts;
  countsBlack?: ClassificationCounts;
  /** ID in der lokalen Partie-Datenbank (Analyse dort gespeichert) */
  dbId?: number;
  /** Partie-Ende (Unix-Sekunden), für Zeitraum-Statistiken */
  endTime?: number;
  whiteName?: string;
  blackName?: string;
  /** Mit welcher Engine/Tiefe analysiert wurde */
  engine?: EngineName;
  depth?: number;
  criticalDepth?: number;
}

// getOnInit: sofort aus localStorage lesen. Sonst ist der Wert direkt nach dem
// Start noch {} und ein früher Schreibzugriff (prev => ...) überschreibt alles.
export const reviewedGamesAtom = atomWithStorage<Record<string, ReviewedGame>>(
  "reviewedGames",
  {},
  undefined,
  { getOnInit: true }
);

/** Partie-ID aus einer externen URL */
export const getChessComGameId = (url?: string): string | undefined =>
  url ? chessComId(url) : undefined;

/** Partie-ID aus dem [Link "..."]-Header eines PGN */
export const getChessComGameIdFromPgn = (pgn: string): string | undefined =>
  getChessComGameId(pgn.match(/\[Link "(.*?)"\]/)?.[1]);

/**
 * Schlüssel einer Chess.com-Partie aus dem Spielverlauf in reviewedGames (oder einer Map nach
 * DB-PGN-ID). Dieselbe Partie hat zwei IDs: numerisch (API-url, ältere gespeicherte Zeilen) und
 * UUID (PGN-[Link] der API seit Ende 2026). Gespeichert wird unter der ID aus dem [Link] der
 * DB-Zeile -> der erste Kandidat, den `has` kennt; sonst die Link-ID.
 */
export const historyGameKey = (
  g: { url: string; id: string; pgn?: string },
  has: (key: string) => boolean = () => false
): string => {
  const keys = [g.pgn ? getChessComGameIdFromPgn(g.pgn) : undefined, getChessComGameId(g.url), g.id.toLowerCase()].filter(
    (k): k is string => !!k
  );
  return keys.find(has) ?? keys[0];
};

/** Archive game already in the DB? Its numeric url id (rows stored before the UUID links, or from the
 *  extension's page URL), else any key of its PGN (UUID link, or players+date+moves) */
export const isKnownHistoryGame = (has: (key: string) => boolean, g: { url: string; pgn: string }): boolean => {
  const urlId = getChessComGameId(g.url);
  return (!!urlId && has(`cc:${urlId}`)) || findKnownKey(has, g.pgn) !== undefined;
};

/** Zusammenfassung einer fertigen Analyse */
export const summarizeGameEval = (
  gameEval: GameEval,
  extra: Partial<ReviewedGame> = {},
  /** Game set up with Black to move: odd plies are Black's */
  blackFirst = false
): ReviewedGame => {
  const countsWhite: ClassificationCounts = {};
  const countsBlack: ClassificationCounts = {};
  gameEval.positions.forEach((p, idx) => {
    if (idx === 0 || !p.moveClassification) return;
    const target = (idx % 2 === 1) !== blackFirst ? countsWhite : countsBlack;
    target[p.moveClassification] = (target[p.moveClassification] ?? 0) + 1;
  });

  return {
    white: gameEval.accuracy.white,
    black: gameEval.accuracy.black,
    eloWhite: gameEval.estimatedElo?.white,
    eloBlack: gameEval.estimatedElo?.black,
    eloScale: gameEval.estimatedElo?.scale,
    classificationVersion: gameEval.classificationVersion,
    countsWhite,
    countsBlack,
    engine: gameEval.settings?.engine,
    depth: gameEval.settings?.depth,
    criticalDepth: gameEval.settings?.criticalDepth,
    reviewedAt: Date.now(),
    ...extra,
  };
};

/**
 * Die eine Auswahlregel für Zusammenfassungen (wie überall: isEvalNewer = Version > Tiefe
 * > Zeitpunkt): `next` ersetzt den vorhandenen Eintrag nur, wenn der nicht besser ist.
 * Für setReviewed(prev => upsertReviewed(prev, id, next)).
 */
export const upsertReviewed = (
  prev: Record<string, ReviewedGame>,
  gameId: string,
  next: ReviewedGame,
  force = false // explizite manuelle Analyse ersetzt immer
): Record<string, ReviewedGame> => {
  const old = prev[gameId];
  if (old && !force && isEvalNewer(old, next)) return prev;
  return { ...prev, [gameId]: { ...next, dbId: next.dbId ?? old?.dbId, endTime: next.endTime ?? old?.endTime } };
};

/**
 * Engine-Stärke grob einordnen: neuere Version besser, volle Engine besser als Lite/HCE.
 * z. B. "stockfish_18" > "stockfish_18_lite" > "stockfish_17_1"
 */
export const getEngineRank = (engine?: string): number => {
  if (!engine) return 0;
  // "stockfish_17_1_lite" -> 17.1, "stockfish_18" -> 18
  const match = engine.match(/(\d+)(?:_(\d+))?/);
  const version = match ? Number(`${match[1]}.${match[2] ?? 0}`) : 0;
  // Ältere Analysen tragen noch WASM-Namen wie "stockfish_17_1_lite" oder "stockfish_16" (HCE)
  const isLite = /lite|hce/i.test(engine) || engine === "stockfish_16";
  return version * 10 + (isLite ? 0 : 5);
};

/** Ist die gespeicherte Analyse mindestens so gut wie eine neue mit engine/depth? */
export const isAnalysisGoodEnough = (
  stored: ReviewedGame | undefined,
  engine: EngineName,
  depth: number,
  criticalDepth?: number
): boolean => {
  if (!stored?.depth) return false;
  // Eine neue Analyse hat immer die aktuelle Version: ist die gespeicherte älter,
  // gewinnt die neue unabhängig von der Tiefe
  if (evalVersionRank(stored) < evalVersionRank(CURRENT_EVAL_VERSION)) return false;
  const s = depthKey(stored);
  const n = depthKey({ depth, criticalDepth });
  if (s[0] !== n[0]) return s[0] > n[0];
  if (s[1] !== n[1]) return s[1] > n[1];
  return getEngineRank(stored.engine) >= getEngineRank(engine);
};
