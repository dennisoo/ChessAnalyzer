// Collects the coach inputs for one weakness from the analysed games and the shared atoms (fix credits, lessons,
// Sprint runs) and runs coachState on them. The coach only reads fix credits and lessons.
import { useMemo } from "react";
import { useAtomValue } from "jotai";
import { dueAt, fixResultsAtom, FixResult } from "@/sections/home/weaknesses/states";
import { ERR, moveInWeakness, trainingPositions, TrainingPosition } from "@/sections/home/weaknesses/mine";
import type { GameFeatures, Weakness } from "@/sections/home/weaknesses/types";
import { LESSONS } from "../courses/content";
import { lessonsFor } from "../courses/recommend";
import { courseProgressAtom, LessonProgress, recommendedLevel } from "../courses/states";
import { puzzleRatingAtom, rushRunsAtom } from "../states";
import { coachState, CoachInputs, CoachState, gamesNeeded, MAX_ERRORS, puzzleTarget, RUSH_TARGET } from "./progress";
import type { CoachRecord } from "./states";


export interface ErrorPos {
  key: string;
  dbId: number;
  ply: number;
  fen: string;
  color: "white" | "black";
  san?: string;
  bestSan?: string;
  loss: number;
}

export const puzzleLinkOf = (w: Weakness) => w.train.find((t) => t.href.includes("mode=puzzles"));
export const hasRush = (w: Weakness) => !puzzleLinkOf(w) && w.train.some((t) => t.href.includes("mode=rush"));

export const errorsOf = (features: GameFeatures[], id: string): ErrorPos[] => {
  const out: ErrorPos[] = [];
  for (const g of features)
    for (const m of g.moves)
      if (m.fen && m.loss >= ERR && moveInWeakness(id, g, m)) out.push({ key: `${g.dbId}:${m.ply}`, dbId: g.dbId, ply: m.ply, fen: m.fen, color: g.color, san: m.san, bestSan: m.bestSan, loss: m.loss });
  return out.sort((a, b) => b.loss - a.loss).slice(0, MAX_ERRORS);
};

export interface CoachData {
  state: CoachState;
  errors: ErrorPos[];
  fixPositions: TrainingPosition[];
  /** Fix positions that come back later (credit < 1, not due) */
  waiting: number;
  lesson?: { id: string; title: string; passed: boolean };
  puzzleHref?: string;
  /** New positions from games played since `since` */
  added: number;
}

export function buildCoach(
  w: Weakness,
  features: GameFeatures[],
  rec: CoachRecord,
  ctx: { results: Record<string, FixResult>; courses: Record<string, LessonProgress>; rushRuns: number[]; rating: number; now: number; since?: number },
): CoachData {
  const errors = errorsOf(features, w.id);
  const fixPositions = trainingPositions(features, w.id);
  const keys = new Set(errors.map((e) => e.key));
  const fix = fixPositions.map((p) => {
    const r = ctx.results[p.key];
    return { credit: r?.credit ?? 0, due: !r || ctx.now >= dueAt(r), next: r && r.credit < 1 ? dueAt(r) : undefined };
  });
  const link = puzzleLinkOf(w);
  const l = lessonsFor(LESSONS, w.id, recommendedLevel(ctx.rating))[0];
  const lesson = l ? { id: l.id, title: l.title, passed: !!ctx.courses[l.id]?.passedAt } : undefined;
  const need = gamesNeeded(rec.baseline);
  const state = coachState({
    errors: errors.length,
    seen: rec.seen.filter((k) => keys.has(k)).length,
    fix,
    puzzles: link ? { target: puzzleTarget(fix.length), solved: rec.puzzles.length } : undefined,
    lesson: lesson && { passed: lesson.passed },
    rush: hasRush(w) ? { target: RUSH_TARGET, runs: ctx.rushRuns.filter((t) => t >= rec.startedAt).length } : undefined,
    gamesAfter: features.filter((g) => g.time > rec.startedAt).length,
    gamesNeeded: need,
  } satisfies CoachInputs);
  // shortcut: counts by game date, so old games analysed later are not reported as new; fine for a hint
  return {
    state,
    errors,
    fixPositions,
    waiting: fix.filter((f) => f.credit < 1 && !f.due).length,
    lesson,
    puzzleHref: link?.href,
    added: ctx.since ? countNew(features, errors, fixPositions, ctx.since) : 0,
  };
}

const countNew = (features: GameFeatures[], errors: ErrorPos[], fix: TrainingPosition[], since: number) => {
  const fresh = new Set(features.filter((g) => g.time > since).map((g) => g.dbId));
  return new Set([...errors, ...fix].filter((p) => fresh.has(p.dbId)).map((p) => p.key)).size;
};

/** Shared state every buildCoach call reads */
export const useCoachCtx = () => ({
  results: useAtomValue(fixResultsAtom),
  courses: useAtomValue(courseProgressAtom),
  rushRuns: useAtomValue(rushRunsAtom),
  rating: useAtomValue(puzzleRatingAtom).rating,
});

export function useCoach(w: Weakness | undefined, features: GameFeatures[] | undefined, rec: CoachRecord | undefined, since?: number): CoachData | undefined {
  const { results, courses, rushRuns, rating } = useCoachCtx();
  return useMemo(
    () => (w && features && rec ? buildCoach(w, features, rec, { results, courses, rushRuns, rating, now: Date.now(), since }) : undefined),
    [w, features, rec, results, courses, rushRuns, rating, since],
  );
}
