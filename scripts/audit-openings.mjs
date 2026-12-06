// Stockfish audit of opening lines (main + sidelines):
//   node scripts/audit-openings.mjs [lineId ...] [--repertoire] [--depth 16]
// - every move legal (main line and sideline replies)
// - every trainee move loses <= 0.7 pawns vs the engine's best (theory moves, not engine moves: a soft bar)
// - final position of the main line within +-0.8 for... at least -0.8 from the trainee's view
// Prints one line per finding; exit code 1 if any.
import "./ts-loader.mjs";
import { spawn } from "node:child_process";
import { Chess } from "chess.js";

const { OPENING_LINES } = await import("../src/sections/training/openingLines.ts");
const { COUNTER_LINES } = await import("../src/sections/training/openingCounters.ts");
const { COACH_REPERTOIRE } = await import("../src/sections/training/repertoire/coachRepertoire.ts");

const args = process.argv.slice(2);
const DEPTH = Number(args[args.indexOf("--depth") + 1]) || 16;
let only = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--depth");
if (args.includes("--repertoire")) only = [...new Set(COACH_REPERTOIRE.flatMap((c) => [...c.lineIds, ...c.covers.map((x) => x.lineId)]))];
const ALL = [...OPENING_LINES, ...COUNTER_LINES];
const lines = only.length ? ALL.filter((l) => only.includes(l.id)) : ALL;

const sf = spawn("engines-native/stockfish.exe");
let buf = "";
let waiter;
sf.stdout.on("data", (d) => {
  buf += d;
  const ls = buf.split(/\r?\n/);
  buf = ls.pop();
  for (const l of ls) waiter?.(l);
});
const send = (c) => sf.stdin.write(c + "\n");
send("uci");
send("setoption name Threads value 4");
send("setoption name Hash value 128");
const cache = new Map();
let queue = Promise.resolve();
/** Score in pawns for the side to move */
function evalFen(fen) {
  if (cache.has(fen)) return cache.get(fen);
  const run = () =>
    new Promise((res) => {
      let s = 0;
      waiter = (l) => {
        const m = / score (cp|mate) (-?\d+)/.exec(l);
        if (m) s = m[1] === "mate" ? (Number(m[2]) > 0 ? 20 : -20) : Number(m[2]) / 100;
        if (l.startsWith("bestmove")) {
          waiter = undefined;
          res(s);
        }
      };
      send(`position fen ${fen}`);
      send(`go depth ${DEPTH}`);
    });
  const p = (queue = queue.then(run));
  cache.set(fen, p);
  return p;
}
/** Pawns lost by playing san (>= 0), from the mover's view */
async function loss(g, san) {
  const before = await evalFen(g.fen());
  const h = new Chess(g.fen());
  h.move(san);
  const after = h.isCheckmate() ? 20 : h.isDraw() ? 0 : -(await evalFen(h.fen()));
  return before - after;
}

let findings = 0;
const report = (id, msg) => {
  findings++;
  console.log(`${id}: ${msg}`);
};
async function walk(id, moves, userParity, label) {
  const g = new Chess();
  for (let i = 0; i < moves.length; i++) {
    const san = moves[i];
    if (i % 2 === userParity) {
      let l;
      try {
        l = await loss(g, san);
      } catch {
        return report(id, `${label} illegal ${san} at ply ${i}`);
      }
      if (l > 0.7) report(id, `${label} ply ${i} ${san} loses ${l.toFixed(2)}`);
    }
    try {
      g.move(san);
    } catch {
      return report(id, `${label} illegal ${san} at ply ${i}`);
    }
  }
  return g;
}

for (const l of lines) {
  const userParity = l.color === "white" ? 0 : 1;
  const g = await walk(l.id, l.moves, userParity, "main");
  if (g) {
    const e = await evalFen(g.fen());
    const own = (g.turn() === l.color[0] ? 1 : -1) * e;
    if (own < -0.8) report(l.id, `final position ${own.toFixed(2)} for the trainee`);
  }
  if (l.why && l.why.length !== l.moves.length) report(l.id, `why has ${l.why.length} entries for ${l.moves.length} plies`);
  for (const s of l.sidelines ?? []) await walk(l.id, [...l.moves.slice(0, s.atPly), s.move, ...s.reply], userParity, `sideline ${s.move}`);
}
console.log(`${lines.length} lines audited at depth ${DEPTH}, ${findings} findings`);
sf.kill();
process.exit(findings ? 1 : 0);
