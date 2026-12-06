// Validates the course content: node --experimental-strip-types scripts/check-courses.mjs
// ids / levels / step counts, legal FENs and SAN, unique puzzle ids and play-out keys, known weakness prefixes.
import "./ts-loader.mjs";
import { Chess } from "chess.js";

const { ALL_LESSONS: LESSONS } = await import("../src/sections/training/courses/content/index.ts");

const PREFIXES = ["phase-", "piece-", "mt-", "struct-", "endgame-", "time-trouble", "tunnel-vision", "defense", "miss-", "blunder-", "conversion", "opening-", "trap-", "cause-", "critical", "rushed", "tilt-", "session-long", "repeat-"];
const LEVEL_PREFIX = { beginner: "b", intermediate: "i", advanced: "a" };
const SCORED = ["puzzle", "playout", "choice"];

const errors = [];
const err = (lesson, i, msg) => errors.push(`${lesson.id}${i === undefined ? "" : ` step ${i + 1}`}: ${msg}`);
const legal = (fen) => {
  try {
    return new Chess(fen);
  } catch {
    return undefined;
  }
};
const san = (l, i, fen, m, what) => {
  const g = legal(fen);
  if (!g) return; // reported separately
  try {
    g.move(m);
  } catch {
    err(l, i, `${what} "${m}" is not legal in ${fen}`);
  }
};

const ids = new Set();
const puzzles = new Set();
const keys = new Set();
const dup = (set, v, l, i, what) => (set.has(v) ? err(l, i, `duplicate ${what} ${v}`) : set.add(v));

for (const l of LESSONS) {
  dup(ids, l.id, l, undefined, "lesson id");
  // opening plan and trap drills (plan-*, trap-*) live outside the course levels and are short by design
  const course = !/^(plan|trap|model|trans)-/.test(l.id);
  if (course && !l.id.startsWith(LEVEL_PREFIX[l.level])) err(l, undefined, `id does not match level ${l.level}`);
  const scored = l.steps.filter((s) => SCORED.includes(s.kind)).length;
  if (course && (scored < 8 || scored > 10)) err(l, undefined, `${scored} scored steps (need 8-10)`);
  if (!l.remember?.length) err(l, undefined, "no remember bullets");
  for (const w of l.weaknessIds) if (!PREFIXES.some((p) => w.startsWith(p))) err(l, undefined, `unknown weaknessId ${w}`);
  l.steps.forEach((s, i) => {
    if ("fen" in s && !legal(s.fen)) err(l, i, `illegal FEN ${s.fen}`);
    if (s.kind === "explain") {
      (s.line ?? []).length && legalLine(l, i, s);
      const g = legal(s.fen);
      for (const sq of [...(s.attackers ?? []), ...(s.defenders ?? [])]) if (g && !g.get(sq)) err(l, i, `attacker/defender square ${sq} is empty in ${s.fen}`);
    }
    if (s.kind === "guided") {
      san(l, i, s.fen, s.solution, "solution");
      for (const k of Object.keys(s.wrong ?? {})) san(l, i, s.fen, k, "wrong key");
      if (s.then) legalLine(l, i, { fen: s.fen, line: [s.solution, ...s.then] });
    }
    if (s.kind === "playout") {
      dup(keys, s.key, l, i, "playout key");
      san(l, i, s.fen, s.solution, "solution");
    }
    if (s.kind === "puzzle") dup(puzzles, s.id, l, i, "puzzle id");
    if (s.kind === "choice" && ![0, 1, 2].includes(s.correct)) err(l, i, `correct must be 0..2`);
  });
}

function legalLine(l, i, s) {
  const g = legal(s.fen);
  if (!g) return;
  for (const m of s.line) {
    try {
      g.move(m);
    } catch {
      return err(l, i, `line move "${m}" is not legal`);
    }
  }
}

if (errors.length) {
  console.error(`${errors.length} problem(s):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`ok: ${LESSONS.length} lessons, ${puzzles.size} puzzles, ${keys.size} play-outs`);
