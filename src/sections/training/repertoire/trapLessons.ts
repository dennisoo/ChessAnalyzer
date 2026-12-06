// Trap drills built from traps.generated.ts (scripts/build-trap-lessons.mjs): per trap one lesson with
//   Don't fall  - choice on the victim's side before the mistake
//   Set it      - the trapper plays every own move of the line (plan-style: any not-bad move gets the offPlan hint)
//   Punish it   - after the mistake, find the punishing moves
import { Chess } from "chess.js";
import type { CourseStep, Lesson } from "../courses/types";
import { familySlug } from "../openingsFamily";
import { GENERATED_TRAPS } from "./traps.generated";

interface GenTrap {
  family: string;
  name: string;
  falls: "white" | "black";
  moves: string[];
  blunderPly: number;
  alts: string[];
  explanation: string;
}

const fenAt = (moves: string[], ply: number) => {
  const g = new Chess();
  moves.slice(0, ply).forEach((m) => g.move(m));
  return g.fen();
};
const moveNo = (ply: number) => `${Math.floor(ply / 2) + 1}.${ply % 2 ? ".." : ""}`;
const side = (c: "white" | "black") => (c === "white" ? "White" : "Black");

function lessonOf(t: GenTrap, n: number, k: number): Lesson {
  const trapper = t.falls === "white" ? "black" : "white";
  const tp = trapper === "white" ? 0 : 1;
  const b = t.blunderPly;
  const mistake = t.moves[b];
  // a drill line must end on the trapper's move
  const end = (t.moves.length - 1) % 2 === tp ? t.moves.length : t.moves.length - 1;
  const set = t.moves.slice(tp, end);
  const punish = t.moves.slice(b + 1, end);
  // "Which move walks into the trap?": the mistake plus two safe moves; fixed order per lesson, varied between lessons
  const safe = [t.alts[0], t.alts[1] ?? "None of them: both moves are safe"];
  const at = k % 3;
  const options = [...safe.slice(0, at), mistake, ...safe.slice(at)] as [string, string, string];
  const steps: CourseStep[] = [
    {
      kind: "explain",
      title: t.name,
      text: `${t.explanation}\n\nStep through the whole trap. The mistake is ${moveNo(b)}${mistake}.`,
      fen: fenAt([], 0),
      line: t.moves,
    },
    {
      kind: "choice",
      text: `You play ${side(t.falls)} and this position is on the board. One of these moves walks into the trap. Which one?`,
      fen: fenAt(t.moves, b),
      options,
      correct: at as 0 | 1 | 2,
      why: `${mistake} falls into the trap. ${t.alts[0]} keeps you safe.`,
    },
    {
      kind: "guided",
      title: "Set it",
      text: `You play ${side(trapper)}. Play the trap line move by move; your opponent will walk into it.`,
      fen: fenAt(t.moves, tp),
      solution: set[0],
      then: set.slice(1),
      offPlan: "That move is playable, but it is not the trap line. Follow the line from the start of the lesson.",
    },
  ];
  if (punish.length)
    steps.push({
      kind: "guided",
      title: "Punish it",
      text: "Your opponent just walked into the trap (the last move on the board). Find the punishment.",
      fen: fenAt(t.moves, b + 1),
      solution: punish[0],
      then: punish.slice(1),
    });
  return {
    id: `trap-${familySlug(t.family)}-${n}`,
    level: "beginner",
    title: t.name,
    tagline: `${side(t.falls)} falls for it: know it from both sides`,
    themes: [],
    weaknessIds: [],
    family: t.family,
    steps,
    remember: [`The mistake is ${moveNo(b)}${mistake}; ${t.alts[0]} is the safe move.`, t.explanation.split(/(?<=\.)\s/)[0]],
  };
}

const count = new Map<string, number>();
export const TRAP_LESSONS: Lesson[] = (GENERATED_TRAPS as GenTrap[]).map((t, k) => {
  const n = (count.get(t.family) ?? 0) + 1;
  count.set(t.family, n);
  return lessonOf(t, n, k);
});
