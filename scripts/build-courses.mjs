// Builds src/sections/training/courses/positions.generated.json:
//   node --experimental-strip-types scripts/build-courses.mjs [--only b03,b04]
// - puzzle ids -> {fen, moves, rating, themes} from public/puzzles/themes/*.csv (+ lichess-puzzles.csv)
// - play-out positions: Stockfish (MultiPV 3, depth 22) checked with the rules of training/ideaRules.ts
// - guided positions: the solution must be the engine's best move or near-equivalent
// --only merges into the existing JSON. Exit code 1 lists every failing step with the engine's top 3.
import "./ts-loader.mjs";
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Chess } from "chess.js";

const { LESSONS } = await import("../src/sections/training/courses/content/index.ts");
const { IDEA_GAP, isNear, moverView } = await import("../src/sections/training/ideaRules.ts");

const OUT = "src/sections/training/courses/positions.generated.json";
const DEPTH = 22;
const POOL = 2;
const only = (process.argv.find((a) => a.startsWith("--only")) && process.argv[process.argv.indexOf("--only") + 1])?.split(",");
const lessons = only ? LESSONS.filter((l) => only.some((o) => l.id.startsWith(o))) : LESSONS;
const prev = only && existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : { positions: {}, puzzles: {} };
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

// --- puzzles
const wanted = new Set(lessons.flatMap((l) => l.steps.filter((s) => s.kind === "puzzle").map((s) => s.id)));
const puzzles = { ...prev.puzzles };
const csvs = [...readdirSync("public/puzzles/themes").map((f) => `public/puzzles/themes/${f}`), "public/puzzles/lichess-puzzles.csv"];
const todo = new Set([...wanted].filter((id) => !puzzles[id]));
for (const f of csvs) {
  if (!todo.size) break;
  for (const line of readFileSync(f, "utf8").split("\n")) {
    const id = line.slice(0, line.indexOf(","));
    if (!todo.has(id)) continue;
    const [, fen, moves, rating, themes] = line.trim().split(",");
    puzzles[id] = { fen, moves: moves.split(" "), rating: Number(rating), themes: themes.split(" ") };
    todo.delete(id);
  }
}

// --- engine
class Engine {
  constructor() {
    this.p = spawn("engines-native/stockfish.exe");
    this.rl = createInterface({ input: this.p.stdout });
    this.waiters = [];
    this.rl.on("line", (l) => this.waiters.forEach((w) => w(l)));
    this.send("uci");
    this.send("setoption name Threads value 4");
    this.send("setoption name Hash value 128");
    this.send("setoption name MultiPV value 3");
  }
  send(c) {
    this.p.stdin.write(`${c}\n`);
  }
  wait(done) {
    return new Promise((res) => {
      const w = (l) => done(l) && (this.waiters.splice(this.waiters.indexOf(w), 1), res());
      this.waiters.push(w);
    });
  }
  /** Lines in White's view: [{multiPv, cp?, mate?, pv}] */
  async lines(fen, searchmoves) {
    await (this.send("isready"), this.wait((l) => l === "readyok"));
    const white = fen.split(" ")[1] === "w";
    const by = {};
    const run = this.wait((l) => {
      const m = / depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/.exec(l);
      if (m) {
        const v = Number(m[4]) * (white ? 1 : -1);
        by[m[2]] = { multiPv: Number(m[2]), [m[3]]: v, pv: m[5].split(" "), depth: Number(m[1]) };
      }
      return l.startsWith("bestmove");
    });
    this.send(`position fen ${fen}`);
    this.send(`go depth ${DEPTH}${searchmoves ? ` searchmoves ${searchmoves}` : ""}`);
    await run;
    return Object.values(by).sort((a, b) => a.multiPv - b.multiPv);
  }
  quit() {
    this.send("quit");
  }
}

const uciOf = (fen, san) => {
  const m = new Chess(fen).move(san);
  return m.from + m.to + (m.promotion ?? "");
};
const sanOf = (fen, uci) => {
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return uci;
  }
};
const fmt = (fen, ls, white) =>
  ls.map((l) => `${sanOf(fen, l.pv[0])} ${l.mate !== undefined ? `#${l.mate * (white ? 1 : -1)}` : ((l.cp * (white ? 1 : -1)) / 100).toFixed(2)}`).join(", ");

// --- jobs: every play-out and guided step
const jobs = lessons.flatMap((l) =>
  l.steps.flatMap((s, i) => (s.kind === "playout" || s.kind === "guided" ? [{ l, i, s, tag: `${l.id} step ${i + 1} ${s.kind === "playout" ? s.key : "guided"}` }] : [])),
);
const positions = { ...prev.positions };
const failures = [];
const rows = [];

async function judge({ l, s, tag }, engine) {
  const white = s.fen.split(" ")[1] === "w";
  const ls = await engine.lines(s.fen);
  const fail = (why) => failures.push(`${tag}: ${why}\n    engine: ${fmt(s.fen, ls, white)}`);
  if (ls.length < 2) return fail("fewer than 2 engine lines");
  const v = ls.map((x) => moverView(x, white));
  const sol = uciOf(s.fen, s.solution);
  const idx = ls.findIndex((x) => x.pv[0] === sol);
  if (s.kind === "guided" && idx < 0) {
    // not in the top lines: evaluate the solution itself
    const [own] = await engine.lines(s.fen, sol);
    if (own && isNear(v[0], moverView(own, white))) return rows.push([tag, s.solution, "ok (near)"]);
    return fail(`solution ${s.solution} is not best or near-best${own ? ` (${fmt(s.fen, [own], white)})` : ""}`);
  }
  const okSol = idx === 0 || (idx > 0 && isNear(v[0], v[idx]));
  if (!okSol) return fail(`solution ${s.solution} is not best or near-best`);
  if (s.kind === "guided") return rows.push([tag, s.solution, "ok"]);
  // With a forced mate only mates of the same length are near-equivalent (a slower mate is a different idea)
  const same = (o) => (v[0].mate > 0 ? o.mate === v[0].mate : isNear(v[0], o));
  let near = 1;
  while (near < v.length && same(v[near])) near++;
  if (near > 2) return fail(`${near} near-equivalent moves`);
  if (near === v.length) return fail("no third line to measure the gap");
  const mate = v[0].mate !== undefined && v[0].mate > 0 ? v[0].mate : undefined;
  const gap = v[0].win - v[near].win;
  // a forced mate counts as a clear gap even when slower mates exist (those are not near: isNear allows only +2)
  if (gap < IDEA_GAP && mate === undefined) return fail(`gap to the next move only ${gap.toFixed(1)} win-%`);
  const main = idx === 1 ? ls[1] : ls[0];
  const alt = idx === 1 ? ls[0].pv[0] : near === 2 ? ls[1].pv[0] : undefined;
  positions[s.key] = { fen: s.fen, pv: main.pv.slice(0, 9), ...(alt && { alt }), win: Math.round(v[0].win * 10) / 10, gap: Math.round(gap * 10) / 10, ...(mate !== undefined && { mate }) };
  rows.push([tag, s.solution, `win ${v[0].win.toFixed(0)} gap ${gap.toFixed(0)}${alt ? ` alt ${sanOf(s.fen, alt)}` : ""}${mate ? ` mate ${mate}` : ""}`]);
}

const queue = [...jobs];
const engines = Array.from({ length: Math.min(POOL, jobs.length) }, () => new Engine());
await Promise.all(
  engines.map(async (e) => {
    for (let j = queue.shift(); j; j = queue.shift()) await judge(j, e);
  }),
);
engines.forEach((e) => e.quit());

for (const id of todo) failures.push(`puzzle ${id}: not found in public/puzzles`);
writeFileSync(OUT, `${JSON.stringify({ positions: sorted(positions), puzzles: sorted(puzzles) }, null, 2)}\n`);
console.table(rows.map(([step, san, res]) => ({ step, san, result: res })));
console.log(`${Object.keys(positions).length} positions, ${Object.keys(puzzles).length} puzzles written`);
if (failures.length) {
  console.error(`${failures.length} failing:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
  process.exit(1);
}
