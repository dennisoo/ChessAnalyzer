// Weakness -> lessons, by the weakness id prefixes each lesson lists (lesson.weaknessIds).
import type { Lesson, Level } from "./types";

export const recommendedLevel = (rating: number): Level => (rating < 1200 ? "beginner" : rating <= 1800 ? "intermediate" : "advanced");

const RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Lessons for weakness `id`; with `level`: lessons at or below it first (highest level first), then the rest */
export const lessonsFor = (lessons: Lesson[], id: string, level?: Level): Lesson[] => {
  const hits = lessons.filter((l) => l.weaknessIds.some((p) => id.startsWith(p)));
  if (!level) return hits;
  const key = (l: Lesson) => (RANK[l.level] <= RANK[level] ? RANK[level] - RANK[l.level] : 10 + RANK[l.level]);
  return [...hits].sort((a, b) => key(a) - key(b));
};

export type LevelAdvice = { status: "recommended" | "optional" | "later" | "done"; reason: string };
const NAMES: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const list = (xs: string[]) => (xs.length <= 2 ? xs.join(" and ") : `${xs.slice(0, 2).join(", ")} and ${xs.length - 2} more`);

/** Per level: recommended or not, from the puzzle rating band and which of the user's weaknesses its lessons teach */
export const levelAdvice = (
  rating: number,
  weaknesses: { id: string; title: string }[],
  lessons: Lesson[],
  byRating: Level,
  passed: (l: Level) => boolean
): Record<Level, LevelAdvice> => {
  const out = {} as Record<Level, LevelAdvice>;
  for (const level of Object.keys(NAMES) as Level[]) {
    const own = lessons.filter((l) => l.level === level);
    const hits = weaknesses.filter((w) => own.some((l) => l.weaknessIds.some((p) => w.id.startsWith(p)))).map((w) => w.title.toLowerCase());
    const teaches = hits.length ? `It teaches ${list(hits)}, ${hits.length === 1 ? "which shows" : "which show"} up in your games.` : "";
    const d = RANK[level] - RANK[byRating];
    out[level] =
      own.length && passed(level)
        ? { status: "done", reason: "You passed every lesson here." }
        : d === 0
          ? { status: "recommended", reason: `Fits your puzzle rating of ${rating}. ${teaches}`.trim() }
          : d < 0 && hits.length
            ? { status: "recommended", reason: `Below your rating, but worth it: ${teaches.charAt(0).toLowerCase()}${teaches.slice(1)}` }
            : d < 0
              ? { status: "optional", reason: `Below your puzzle rating of ${rating}, and none of your weaknesses is taught here. Good for a quick refresh.` }
              : { status: "later", reason: `Above your puzzle rating of ${rating}. Start here after ${NAMES[(Object.keys(NAMES) as Level[])[RANK[level] - 1]]}.${hits.length ? ` ${teaches}` : ""}` };
  }
  return out;
};
