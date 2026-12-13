// Coach progress per weakness: stations over the finite material from the user's own games, the phase the
// coach is in, how many new games a check-up needs, and the before/after test. Pure (no React / IDB);
// checked by progress.check.mjs. Import-light so plain node can run it.

export type StationId = "overview" | "games" | "fix" | "puzzles" | "lesson" | "rush" | "checkup";
export type CoachPhase = "active" | "waitReview" | "needGames" | "checkup";
export type MeasureKind = "rate" | "events" | "score";

export interface StationProgress {
  id: StationId;
  done: number;
  total: number;
  weight: number;
}

/** What the hook has collected for one weakness (all counts, no game data) */
export interface CoachInputs {
  /** Error positions from the user's games (capped at 10) and how many were opened */
  errors: number;
  seen: number;
  /** Fix positions: credit so far, and whether one with credit < 1 can be played again now */
  fix: { credit: number; due: boolean; next?: number }[];
  /** Puzzle target and unique solves this round (undefined: no puzzle pool for this weakness) */
  puzzles?: { target: number; solved: number };
  /** Recommended lesson (undefined: none) */
  lesson?: { passed: boolean };
  /** Puzzle Sprint runs this round, for weaknesses without puzzles (time trouble) */
  rush?: { target: number; runs: number };
  gamesAfter: number;
  gamesNeeded: number;
}

export interface CoachState {
  stations: StationProgress[];
  /** 0..1 */
  pct: number;
  phase: CoachPhase;
  /** Earliest time a Fix position with credit < 1 comes back */
  nextReviewAt?: number;
  gamesNeeded: number;
  gamesAfter: number;
}

export const WEIGHTS: Record<Exclude<StationId, "overview" | "checkup">, number> = { games: 10, fix: 50, puzzles: 25, lesson: 15, rush: 25 };
export const MAX_ERRORS = 10;
export const puzzleTarget = (fixCount: number) => Math.max(10, Math.min(30, 10 + 2 * fixCount));
export const RUSH_TARGET = 3;

export function coachState(x: CoachInputs): CoachState {
  const stations: StationProgress[] = [];
  const add = (id: keyof typeof WEIGHTS, done: number, total: number) => total > 0 && stations.push({ id, done: Math.min(done, total), total, weight: WEIGHTS[id] });
  add("games", x.seen, x.errors);
  add("fix", x.fix.reduce((s, f) => s + f.credit, 0), x.fix.length);
  if (x.puzzles) add("puzzles", x.puzzles.solved, x.puzzles.target);
  if (x.lesson) add("lesson", x.lesson.passed ? 1 : 0, 1);
  if (x.rush) add("rush", x.rush.runs, x.rush.target);
  const w = stations.reduce((s, st) => s + st.weight, 0);
  const pct = w ? stations.reduce((s, st) => s + (st.weight * st.done) / st.total, 0) / w : 1;

  const waiting = x.fix.filter((f) => f.credit < 1 && !f.due);
  const openNow = stations.some((st) => (st.id === "fix" ? x.fix.some((f) => f.credit < 1 && f.due) : st.done < st.total));
  const nexts = waiting.map((f) => f.next).filter((t): t is number => t !== undefined);
  const phase: CoachPhase =
    x.gamesAfter >= x.gamesNeeded ? "checkup" : openNow ? "active" : waiting.length ? "waitReview" : "needGames";
  return { stations, pct, phase, nextReviewAt: nexts.length ? Math.min(...nexts) : undefined, gamesNeeded: x.gamesNeeded, gamesAfter: x.gamesAfter };
}

export interface Baseline {
  kind: MeasureKind;
  /** rate: errors k among n moves; events: k events in g games (n = g); score: k points lost in n games */
  k: number;
  n: number;
  g: number;
}

/** New games until a real change can show (see the plan's table), clamped to 5..40 */
export function gamesNeeded(b: Baseline): number {
  const clamp = (v: number) => (Number.isFinite(v) ? Math.max(5, Math.min(40, Math.ceil(v))) : 40);
  if (!b.g) return 40;
  if (b.kind === "events") return clamp(3 / Math.max(b.k / b.g, 0.05));
  // rate: 25 category moves; score (conversion / openings / sessions): 3 games of that kind
  const perGame = b.n / b.g;
  if (perGame <= 0) return 40;
  return clamp((b.kind === "rate" ? 25 : 3) / perGame);
}

/** One-sided test, positive z = lower (better) after. Two proportions for rate/score, Poisson rates for events. */
export function zScore(before: Baseline, after: Baseline): number {
  if (before.kind === "events") {
    // no games on one side: nothing to compare (a missing after would otherwise look like zero events)
    if (!before.g || !after.g) return 0;
    const l0 = before.g ? before.k / before.g : 0;
    const l1 = after.g ? after.k / after.g : 0;
    const v = (before.g ? l0 / before.g : 0) + (after.g ? l1 / after.g : 0);
    return v > 0 ? (l0 - l1) / Math.sqrt(v) : 0;
  }
  if (!before.n || !after.n) return 0;
  const p = (before.k + after.k) / (before.n + after.n);
  const v = p * (1 - p) * (1 / before.n + 1 / after.n);
  return v > 0 ? (before.k / before.n - after.k / after.n) / Math.sqrt(v) : 0;
}

export type Verdict = "clearlyBetter" | "probablyBetter" | "noChange" | "worse";
export const verdictOf = (z: number): Verdict => (z >= 1.64 ? "clearlyBetter" : z >= 0.5 ? "probablyBetter" : z > -1 ? "noChange" : "worse");

/** Per-game / per-move value of a measure in the weakness's own unit (rate and score in %) */
export const valueOf = (b: Baseline) => (b.kind === "events" ? (b.g ? b.k / b.g : 0) : b.n ? (b.k / b.n) * 100 : 0);
