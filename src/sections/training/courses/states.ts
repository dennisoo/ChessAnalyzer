import { useSetAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { useRouter } from "next/router";
import type { Lesson, Level } from "./types";

export interface LessonProgress {
  best: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
  passedAt?: number;
  lastAt: number;
}

const store = <T,>(key: string, init: T) => atomWithStorage<T>(key, init, undefined, { getOnInit: true });

export const courseProgressAtom = store<Record<string, LessonProgress>>("courseProgress", {});
/** Lessons opened early by a recommendation; never re-locked */
export const courseUnlocksAtom = store<Record<string, "weakness">>("courseUnlocks", {});
export const courseResumeAtom = store<{ lessonId: string; step: number; points: number[] } | null>("courseResume", null);
/** User's chosen level; null = use the recommendation */
export const courseLevelAtom = store<Level | null>("courseLevel", null);

export const PASS = 0.7;
export const starsFor = (score: number): 0 | 1 | 2 | 3 => (score >= 1 ? 3 : score >= 0.85 ? 2 : score >= PASS ? 1 : 0);

export const isUnlocked = (lesson: Lesson, lessons: Lesson[], progress: Record<string, LessonProgress>, unlocks: Record<string, string>) => {
  const level = lessons.filter((l) => l.level === lesson.level);
  const i = level.findIndex((l) => l.id === lesson.id);
  return i <= 0 || !!progress[level[i - 1].id]?.passedAt || !!unlocks[lesson.id];
};

export { recommendedLevel } from "./recommend";

/** Opens a lesson from outside the course hub: a lesson reached from a weakness, puzzle theme or opening stays unlocked */
export const useOpenLesson = () => {
  const router = useRouter();
  const setUnlocks = useSetAtom(courseUnlocksAtom);
  // coach: id of the coach weakness to offer "Back to coach" in the lesson summary
  return (id: string, coach?: string) => {
    setUnlocks((u) => ({ ...u, [id]: "weakness" }));
    router.push(`/training?mode=courses&lesson=${id}${coach ? `&coach=${encodeURIComponent(coach)}` : ""}`);
  };
};
