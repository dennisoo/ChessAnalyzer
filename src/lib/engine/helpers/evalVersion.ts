import type { GameEval } from "@/types/eval";

/**
 * Versionierung gespeicherter Analysen. Eine Analyse aus einem neueren
 * Bewertungssystem (CLASSIFICATION_VERSION, ELO_SCALE) schlägt IMMER eine ältere,
 * unabhängig von der Tiefe. Die Tiefe entscheidet nur bei gleicher Version.
 * Fehlende Version = älteste.
 *
 * Bewusst ohne Abhängigkeiten, damit es auch in Node-Tests lauffähig ist.
 */

/** Kurzform, die sowohl eine GameEval als auch eine ReviewedGame-Zusammenfassung abbildet */
export interface EvalInfo {
  classificationVersion?: string;
  eloScale?: string;
  depth?: number;
  /** Adaptive Analyse: Tiefe der nachgerechneten kritischen Stellungen */
  criticalDepth?: number;
  date?: string;
}

export type EvalLike = GameEval | EvalInfo | undefined | null;

/** Bewertungsversionsnummer aus dem Versionswert extrahieren; fehlt/unlesbar -> 0 */
export const parseVersionNumber = (version?: string): number => {
  const m = version?.match(/v(\d+)\s*$/i);
  return m ? Number(m[1]) : 0;
};

export const toEvalInfo = (e: EvalLike): EvalInfo | undefined => {
  if (!e) return undefined;
  if ("positions" in e) {
    return {
      classificationVersion: e.classificationVersion,
      eloScale: e.estimatedElo?.scale,
      depth: e.settings?.depth,
      criticalDepth: e.settings?.criticalDepth,
      date: e.settings?.date,
    };
  }
  // ReviewedGame-Zusammenfassungen tragen den Zeitpunkt als reviewedAt (ms)
  const reviewedAt = (e as { reviewedAt?: number }).reviewedAt;
  if (!e.date && reviewedAt) return { ...e, date: new Date(reviewedAt).toISOString() };
  return e;
};

/** Vergleichswert der Version (Zugbewertung hat Vorrang vor der Elo-Skala) */
export const evalVersionRank = (e: EvalLike): number => {
  const info = toEvalInfo(e);
  if (!info) return -1;
  return (
    parseVersionNumber(info.classificationVersion) * 1000 +
    parseVersionNumber(info.eloScale)
  );
};

/** [höchste Tiefe, Grundtiefe] */
export const depthKey = (e: EvalInfo): [number, number] => {
  const d = e.depth ?? 0;
  return [Math.max(d, e.criticalDepth ?? 0), d];
};

/** Ist `a` strikt besser/neuer als `b`? Version > Tiefe > Analysedatum. */
export const isEvalNewer = (a: EvalLike, b: EvalLike): boolean => {
  const ia = toEvalInfo(a);
  const ib = toEvalInfo(b);
  if (!ia) return false;
  if (!ib) return true;
  const ra = evalVersionRank(ia);
  const rb = evalVersionRank(ib);
  if (ra !== rb) return ra > rb;
  // Tiefe: erst die höchste gerechnete (kritische) Tiefe, dann die Grundtiefe.
  // Fest 22 > adaptiv 14/22 > fest 18 > adaptiv 14/18 > fest 14
  const ma = depthKey(ia);
  const mb = depthKey(ib);
  if (ma[0] !== mb[0]) return ma[0] > mb[0];
  if (ma[1] !== mb[1]) return ma[1] > mb[1];
  const ta = Date.parse(ia.date ?? "") || 0;
  const tb = Date.parse(ib.date ?? "") || 0;
  return ta > tb;
};

