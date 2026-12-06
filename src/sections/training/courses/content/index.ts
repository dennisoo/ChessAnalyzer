import type { Lesson, Level } from "../types";
import { BEGINNER_A } from "./beginner-a";
import { BEGINNER_B } from "./beginner-b";
import { INTERMEDIATE_A } from "./intermediate-a";
import { INTERMEDIATE_B } from "./intermediate-b";
import { ADVANCED_A } from "./advanced-a";
import { ADVANCED_B } from "./advanced-b";
import { REVIEW } from "./review";
import { OPENING_PLAN_LESSONS } from "./openingPlans";
import { TRAP_LESSONS } from "../../repertoire/trapLessons";
import { TRANSPOSITION_LESSONS } from "../../repertoire/transpositionLessons";
import { MODEL_GAMES_A } from "./modelGamesA";
import { MODEL_GAMES_B } from "./modelGamesB";

export const LESSONS: Lesson[] = [...BEGINNER_A, ...BEGINNER_B, ...INTERMEDIATE_A, ...INTERMEDIATE_B, ...ADVANCED_A, ...ADVANCED_B, ...REVIEW];

export const lessonsOf = (level: Level) => LESSONS.filter((l) => l.level === level);
export { OPENING_PLAN_LESSONS };
/** Course lessons plus lessons opened from elsewhere (opening plan drills) */
export const ALL_LESSONS: Lesson[] = [...LESSONS, ...OPENING_PLAN_LESSONS, ...TRAP_LESSONS, ...TRANSPOSITION_LESSONS, ...MODEL_GAMES_A, ...MODEL_GAMES_B];
export const MODEL_GAMES: Lesson[] = [...MODEL_GAMES_A, ...MODEL_GAMES_B];
export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
