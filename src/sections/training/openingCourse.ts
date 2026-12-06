// Guided courses through an opening ("Start here" on a family page) and through a repertoire slot ("Start learning"):
// a fixed list of stops, the next one is the first that is not done.
//   family:     tour -> every line (most played first) Learn + Practice -> final test over all lines
//   repertoire: tour of the main opening -> main lines -> middlegame plans -> answers to the other first moves
//               (most played first) -> final test over the whole repertoire
import { atomWithStorage } from "jotai/utils";
import type { GameFeatures } from "@/sections/home/weaknesses/types";
import type { Lesson } from "./courses/types";
import { ALL_LINES, type FamilyInfo, FAMILIES } from "./openingsFamily";
import type { OpeningLine } from "./openingLines";
import type { FinalResult, Mastery, Stage } from "./openingsMastery";
import { gamesPerLine, recommendLine } from "./openingsTour";
import type { RepertoireChoice } from "./repertoire/coachRepertoire";

/** Finished tours per course key (`slug:play` / `slug:counter`) */
export const tourDoneAtom = atomWithStorage<Record<string, number>>("openingTourDone", {}, undefined, { getOnInit: true });
export const courseKey = (family: FamilyInfo, counter: boolean) => `${family.slug}:${counter ? "counter" : "play"}`;

type Games = Pick<GameFeatures, "color" | "sans">[];
export type Stop =
  | { kind: "tour"; family: FamilyInfo; counter: boolean; first?: OpeningLine }
  | { kind: "line"; line: OpeningLine; name?: string }
  | { kind: "lesson"; lesson: Lesson }
  | { kind: "final"; id: string };

export interface CourseState {
  mastery: Mastery;
  tourDone: Record<string, number>;
  finals: Record<string, FinalResult>;
  passed: Record<string, { passedAt?: number }>;
}

/** A line counts as done in a course once practiced; the Test stage belongs to the final test */
export const lineStage = (l: OpeningLine, m: Mastery): Stage => (m[l.id]?.learned ? "practice" : "learn");
const lineSteps = (l: OpeningLine, m: Mastery) => (m[l.id]?.practiced || m[l.id]?.mastered ? 2 : m[l.id]?.learned ? 1 : 0);

export const stopDone = (s: Stop, st: CourseState) =>
  s.kind === "tour"
    ? !!st.tourDone[courseKey(s.family, s.counter)]
    : s.kind === "line"
      ? lineSteps(s.line, st.mastery) === 2
      : s.kind === "lesson"
        ? !!st.passed[s.lesson.id]?.passedAt
        : (st.finals[s.id]?.best ?? 0) >= FINAL_PASS;

/** Next stop (undefined = course finished) and progress in units (line = 2, other stops = 1) */
export function courseState(stops: Stop[], st: CourseState) {
  const units = (s: Stop) => (s.kind === "line" ? 2 : 1);
  const doneUnits = (s: Stop) => (s.kind === "line" ? lineSteps(s.line, st.mastery) : stopDone(s, st) ? 1 : 0);
  return {
    next: stops.find((s) => !stopDone(s, st)),
    done: stops.reduce((n, s) => n + doneUnits(s), 0),
    total: stops.reduce((n, s) => n + units(s), 0),
  };
}

const LEVEL = { beginner: 0, intermediate: 1, advanced: 2 };
/** Lines most played by the user's opponents first, then the given order */
const byGames = (lines: OpeningLine[], games: Games) => {
  const count = gamesPerLine(lines, games);
  return [...lines].sort((a, b) => (count.get(b.id) ?? 0) - (count.get(a.id) ?? 0));
};

/** Final test counts as passed from this share of correct answers (the result screen praises from here too) */
export const FINAL_PASS = 75;
export const finalId = (family: FamilyInfo, counter: boolean) => (counter ? `${family.slug}-counter` : family.slug);

export function familyCourse(family: FamilyInfo, counter: boolean, games: Games): Stop[] {
  const lines = counter ? family.counters : family.lines;
  const first = recommendLine(family, lines, {}, games).line;
  const rest = lines.filter((l) => l !== first).sort((a, b) => LEVEL[a.level] - LEVEL[b.level]);
  return [{ kind: "tour", family, counter, first }, ...[first, ...rest].map((line): Stop => ({ kind: "line", line })), { kind: "final", id: finalId(family, counter) }];
}

export const repFinalId = (slot: string) => `rep-${slot}`;

export function repertoireCourse(choice: RepertoireChoice, lineIds: string[], plans: Lesson[], games: Games): Stop[] {
  const lines = lineIds.map((id) => ALL_LINES.find((l) => l.id === id)).filter((l): l is OpeningLine => !!l);
  const main = lines.filter((l) => choice.lineIds.includes(l.id));
  const covers = byGames(lines.filter((l) => !choice.lineIds.includes(l.id)), games);
  const fam = main[0] && FAMILIES.find((f) => f.family === main[0].family);
  const tour: Stop[] = fam ? [{ kind: "tour", family: fam, counter: !!main[0].counter, first: main[0] }] : [];
  return [
    ...tour,
    ...main.map((line): Stop => ({ kind: "line", line })),
    ...plans.map((lesson): Stop => ({ kind: "lesson", lesson })),
    ...covers.map((line): Stop => ({ kind: "line", line, name: choice.covers.find((c) => c.lineId === line.id)?.name })),
    { kind: "final", id: repFinalId(choice.slot) },
  ];
}

export const stopLabel = (s: Stop) =>
  s.kind === "tour"
    ? `Tour: ${s.family.family}`
    : s.kind === "line"
      ? (s.name ?? s.line.name.replace(/^.*?:\s*/, ""))
      : s.kind === "lesson"
        ? s.lesson.title
        : "Final test";
