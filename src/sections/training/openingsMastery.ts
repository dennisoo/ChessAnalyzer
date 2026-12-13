import { atomWithStorage } from "jotai/utils";
import { Chess } from "chess.js";
import { OpeningLine } from "./openingLines";

export type Stage = "learn" | "practice" | "test";
export const STAGES: { id: Stage; label: string }[] = [
  { id: "learn", label: "Learn" },
  { id: "practice", label: "Practice" },
  { id: "test", label: "Test" },
];

export interface LineMastery {
  learned?: number;
  practiced?: number;
  mastered?: number;
  testStreak: number;
  nextReview?: number;
  lastPlayed: number;
}
export type Mastery = Record<string, LineMastery>;

// Old "openingProgress" data is ignored on purpose.
export const masteryAtom = atomWithStorage<Mastery>("openingMastery", {}, undefined, {
  getOnInit: true,
});

/** Final variation test result per family slug (kept next to the line mastery). */
export type FinalResult = { correct: number; total: number; best: number; at: number };
export const finalTestAtom = atomWithStorage<Record<string, FinalResult>>("openingFinalTest", {}, undefined, {
  getOnInit: true,
});

/** A family's final test unlocks once one of its lines is learned; only learned lines are asked. */
// Any later stage implies the line was learned (older saves can have a mastered line without "learned")
export const learnedLines = <L extends { id: string }>(lines: L[], m: Mastery) =>
  lines.filter((l) => m[l.id]?.learned || m[l.id]?.practiced || m[l.id]?.mastered);

const DAY = 86400000;
const INTERVALS = [1, 3, 7, 14, 30];

export const isDue = (m?: LineMastery) => !!m?.nextReview && m.nextReview <= Date.now();

export const badgeOf = (m?: LineMastery) =>
  m?.mastered ? "Mastered" : m?.practiced ? "Practiced" : m?.learned ? "Learned" : "New";

export const recommendedStage = (m?: LineMastery): Stage =>
  !m?.learned ? "learn" : !m.practiced ? "practice" : "test";

export const stepsDone = (m?: LineMastery) =>
  [m?.learned, m?.practiced, m?.mastered].filter(Boolean).length;

export function recordStage(all: Mastery, id: string, stage: Stage, errors: number): Mastery {
  const now = Date.now();
  const c: LineMastery = { ...all[id], testStreak: all[id]?.testStreak ?? 0, lastPlayed: now };
  if (stage === "learn") c.learned = now;
  if (stage === "practice" && errors <= 1) {
    c.practiced = now;
    c.learned ??= now;
  }
  if (stage === "test") {
    if (errors === 0) {
      c.testStreak += 1;
      c.mastered = now;
      c.practiced ??= now;
      c.learned ??= now;
      c.nextReview = now + INTERVALS[Math.min(c.testStreak - 1, 4)] * DAY;
    } else {
      c.testStreak = 0;
      c.nextReview = now + DAY;
    }
  }
  return { ...all, [id]: c };
}

const cache = new Map<string, { fen: string; lastMove: [string, string] }>();
/** Final position of the main line (for previews). */
export function finalPosition(l: OpeningLine) {
  let p = cache.get(l.id);
  if (!p) {
    const g = new Chess();
    l.moves.forEach((m) => g.move(m));
    const last = g.history({ verbose: true }).pop();
    p = { fen: g.fen(), lastMove: [last?.from ?? "e2", last?.to ?? "e4"] };
    cache.set(l.id, p);
  }
  return p;
}
