import { atomWithStorage } from "jotai/utils";

/** Beste Leistung pro Matt-Lektion (weniger Züge = besser) */
export const mateBestAtom = atomWithStorage<Record<string, { moves: number; stars: number }>>(
  "trainingMateBest",
  {},
  undefined,
  { getOnInit: true }
);

/** Gelöste Puzzle-IDs pro Matt-Muster (Thema) */
export const matePatternSolvedAtom = atomWithStorage<Record<string, string[]>>(
  "trainingMatePatterns",
  {},
  undefined,
  { getOnInit: true }
);

/** 3 stars: optimal (or within goal when no optimum is known), 2: within goal, 1: mated */
export const stars = (moves: number, goal: number, optimal?: number) =>
  moves <= (optimal ?? goal) ? 3 : moves <= (optimal === undefined ? Math.ceil(goal * 1.5) : goal) ? 2 : 1;
