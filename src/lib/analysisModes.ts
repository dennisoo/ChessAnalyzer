import { atomWithStorage } from "jotai/utils";
import { isAndroidApp } from "@/lib/phone";

/**
 * Analyse-Modi. `criticalDepth` = adaptiv: erst alles mit `depth`, dann die Stellungen
 * um auffällige Züge (Fehler, Patzer, verpasste Chancen, starke Züge) mit `criticalDepth`.
 * Gespeichert wird beides in GameEval.settings (depth, criticalDepth) -> Versionierung.
 */
export interface AnalysisMode {
  id: string;
  label: string;
  description: string;
  depth: number;
  criticalDepth?: number;
  /** Dauer pro Partie, gemessen 2026-12-01 in der App (SF19 nativ, 8 Instanzen, 80 Stellungen):
   *  14 = 6 s, 18 = 25 s, 22 = 82 s, adaptiv 14/18 = 11-15 s (~1/3 der Stellungen kritisch);
   *  10 und 14/22 geschätzt */
  secondsPerGame: number;
}

export type ReviewModeId = "fast" | "balanced" | "deep";

/** Manuelles "Start Analysis" (eine Partie) */
export const REVIEW_MODES: Record<ReviewModeId, AnalysisMode> = {
  fast: {
    id: "fast",
    label: "Fast",
    description: "Depth 14. Quick look, a few seconds per game.",
    depth: 14,
    secondsPerGame: 6,
  },
  balanced: {
    id: "balanced",
    label: "Balanced",
    description: "Depth 18. Noticeably more reliable on tactics; recommended.",
    depth: 18,
    secondsPerGame: 25,
  },
  deep: {
    id: "deep",
    label: "Deep",
    description: "Depth 22. Most accurate, takes clearly longer per game.",
    depth: 22,
    secondsPerGame: 80,
  },
};

export const reviewModeAtom = atomWithStorage<ReviewModeId>(
  "reviewMode",
  "balanced",
  undefined,
  { getOnInit: true }
);

/** Viele Partien auf einmal (Datenbank / Stats), aufsteigend nach Rang (isEvalNewer) */
export const BULK_MODES: AnalysisMode[] = [
  {
    id: "quick",
    label: "Quick scan",
    description: "Depth 10 everywhere. Rough accuracy, fastest.",
    depth: 10,
    secondsPerGame: 3,
  },
  {
    id: "standard",
    label: "Standard",
    description: "Depth 14, critical moves re-checked at 18.",
    depth: 14,
    criticalDepth: 18,
    secondsPerGame: 12,
  },
  {
    id: "deep",
    label: "Deep everywhere",
    description: "Depth 18 on every move.",
    depth: 18,
    secondsPerGame: 25,
  },
  {
    id: "thorough",
    label: "Thorough",
    description: "Depth 14, critical moves re-checked at 22.",
    depth: 14,
    criticalDepth: 22,
    secondsPerGame: 35,
  },
];

// Times above are from a PC. A Galaxy S10 Lite (4 engines, measured 2026-12-12) needs about 6.5 times as long:
// depth 14 = 35 s for 41 moves, depth 18 = 182 s for 44 moves
if (isAndroidApp()) {
  for (const m of [...Object.values(REVIEW_MODES), ...BULK_MODES]) m.secondsPerGame *= 6.5;
  REVIEW_MODES.fast.description = "Depth 14. Quick look, well under a minute for most games.";
}

/** Kurztext wie "depth 14 · critical 22" */
export const describeDepth = (depth?: number, criticalDepth?: number) =>
  depth === undefined
    ? "unknown depth"
    : criticalDepth && criticalDepth > depth
      ? `depth ${depth} · critical ${criticalDepth}`
      : `depth ${depth}`;
