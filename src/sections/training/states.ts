import { atomWithStorage } from "jotai/utils";

export const puzzleRatingAtom = atomWithStorage(
  "trainingPuzzleRating",
  { rating: 1500, rd: 350, vol: 0.06, played: 0, solved: 0 },
  undefined,
  { getOnInit: true }
);

/** id/pr/d/ok optional: older entries only have t and r */
export type PuzzleHistoryEntry = { t: number; r: number; id?: string; pr?: number; d?: number; ok?: boolean };

/** Rating-Verlauf nach jedem bewerteten Puzzle (t = Zeitstempel, r = Rating) */
export const puzzleHistoryAtom = atomWithStorage<PuzzleHistoryEntry[]>(
  "trainingPuzzleHistory",
  [],
  undefined,
  { getOnInit: true }
);

export type RushMode = "3min" | "5min" | "survival";

export const rushBestAtom = atomWithStorage<Record<RushMode, number>>(
  "trainingRushBest",
  { "3min": 0, "5min": 0, survival: 0 },
  undefined,
  { getOnInit: true }
);

/** Finish time of every Puzzle Sprint run (the coach counts runs per round), capped */
export const rushRunsAtom = atomWithStorage<number[]>("trainingRushRuns", [], undefined, { getOnInit: true });

/** Zuletzt gesehene Puzzle-IDs (Wiederholungen vermeiden) */
export const recentPuzzlesAtom = atomWithStorage<string[]>(
  "trainingRecentPuzzles",
  [],
  undefined,
  { getOnInit: true }
);

export const RECENT_MAX = 300;

/** "Learn from your mistakes": gelöste Aufgaben (`dbId:ply` -> Zeitstempel) */
export const solvedMistakesAtom = atomWithStorage<Record<string, number>>(
  "trainingSolvedMistakes",
  {},
  undefined,
  { getOnInit: true }
);

/** Puzzle, das Home/Training-Übersicht anzeigen und der Puzzle-Modus als Nächstes lädt */
export const nextPuzzleIdAtom = atomWithStorage<string>(
  "trainingNextPuzzleId",
  "",
  undefined,
  { getOnInit: true }
);
