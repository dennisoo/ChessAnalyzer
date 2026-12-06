// Logic audit of every course step with chess.js + native Stockfish:
//   node --experimental-strip-types scripts/audit-courses.mjs [lessonId ...] [--depth 18]
// guided:  line (solution + then) legal; moves the text names after the line's end (user must play every own move);
//          solution best / winning; `also` really good; `wrong` really worse; mate claims end in mate.
// playout: generated line matches the solution; winning and unique; text does not describe more user moves than are played.
// explain / choice / puzzle hints: every move named in the text is legal somewhere sensible.
// Prints one line per finding; exit code 1 if any.
import "./ts-loader.mjs";
import { spawn } from "node:child_process";
import { Chess } from "chess.js";

const { ALL_LESSONS: LESSONS } = await import("../src/sections/training/courses/content/index.ts");
const GEN = (await import("../src/sections/training/courses/positions.generated.json", { with: { type: "json" } })).default;

const args = process.argv.slice(2);
const DEPTH = Number(args[args.indexOf("--depth") + 1]) || 18;
const only = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--depth");

// ---------- engine ----------
const sf = spawn("engines-native/stockfish.exe");
let buf = "";
let waiter;
sf.stdout.on("data", (d) => {
  buf += d;
  const lines = buf.split(/\r?\n/);
  buf = lines.pop();
  for (const l of lines) waiter?.(l);
});
const send = (c) => sf.stdin.write(c + "\n");
send("uci");
send("setoption name Threads value 4");
send("setoption name Hash value 128");
const cache = new Map();
let queue = Promise.resolve();
/** Top moves from the side to move: [{ uci, wp }] (win % for the mover), best first */
function analyse(fen, multipv = 1) {
  const key = `${fen}|${multipv}`;
  if (cache.has(key)) return cache.get(key);
  const run = () => new Promise((res) => {
    const by = {};
    waiter = (l) => {
      const m = / multipv (\d+) score (cp|mate) (-?\d+).*? pv (\S+)/.exec(l);
      if (m) by[m[1]] = { uci: m[4], wp: m[2] === "mate" ? (Number(m[3]) > 0 ? 100 : 0) : wpOf(Number(m[3])), mate: m[2] === "mate" ? Number(m[3]) : undefined };
      if (l.startsWith("bestmove")) {
        waiter = undefined;
        res(Object.values(by));
      }
    };
    send(`setoption name MultiPV value ${multipv}`);
    send(`position fen ${fen}`);
    send(`go depth ${DEPTH}`);
  });
  // one search at a time: the engine has a single output stream
  const p = (queue = queue.then(run));
  cache.set(key, p);
  return p;
}
/** Centipawns back from a mover win-% (inverse of wpOf) */
const cpOf = (wp) => {
  const x = Math.min(0.9999, Math.max(0.0001, wp / 100));
  return Math.log(x / (1 - x)) / 0.00368208;
};
const wpOf = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
/** Win % for the side that played `san` from `fen` */
async function wpAfter(fen, san) {
  const g = new Chess(fen);
  g.move(san);
  if (g.isCheckmate()) return 100;
  if (g.isDraw()) return 50;
  const [b] = await analyse(g.fen());
  return b ? 100 - b.wp : 50;
}

// ---------- text ----------
const MOVE_RE = /(?<![A-Za-z0-9])\.{0,3}(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8]=[QRBN]|[a-h][1-8][+#]|[a-h][1-8](?=!))[+#]?(?![A-Za-z0-9])/g;
const tokens = (text) => [...(text ?? "").matchAll(MOVE_RE)].map((m) => m[1]);
const strip = (s) => s.replace(/[+#]/g, "");
const tryMove = (g, san) => {
  try {
    return g.move(san);
  } catch {
    return null;
  }
};
const flipped = (fen) => {
  const p = fen.split(" ");
  p[1] = p[1] === "w" ? "b" : "w";
  p[3] = "-";
  try {
    return new Chess(p.join(" "));
  } catch {
    return null;
  }
};
const legalIn = (fen, san) => {
  try {
    return !!new Chess(fen).move(san);
  } catch {
    return false;
  }
};
/** Positions a text may talk about: start (either side to move) and every position along the line */
function positionsOf(fen, line = []) {
  const out = [fen];
  const f = flipped(fen);
  if (f) out.push(f.fen());
  const g = new Chess(fen);
  for (const m of line) {
    if (!tryMove(g, m)) break;
    out.push(g.fen());
    const ff = flipped(g.fen());
    if (ff) out.push(ff.fen());
  }
  return out;
}
const MATE_WORD = /\bmate\b|#|checkmate/i;
const DRAWISH = /\bdraw|\bhold|\bequal|\bbalance|\bfortress|\bstalemate|\bsave|\bsurviv/i;

// ---------- audit ----------
const findings = [];
const counts = { lessons: 0, steps: 0, guided: 0, playout: 0, puzzle: 0, explain: 0, choice: 0, engineChecked: 0 };
const notAuto = [];
const add = (l, i, s, code, msg) => findings.push(`${l.id} step ${i + 1} (${s.kind}${s.title ? ` "${s.title}"` : s.key ? ` ${s.key}` : s.id ? ` ${s.id}` : ""}): ${code} ${msg}`);

/** Every move named in the text must be legal in a known position; a named move also makes its result known (text lines like "Rxh7 Kxf8") */
function textTokenCheck(l, i, s, text, positions) {
  const known = [...positions];
  for (const t of tokens(text)) {
    const hits = [];
    for (const p of known) {
      const g = new Chess(p);
      if (tryMove(g, t)) hits.push(g.fen(), ...[flipped(g.fen())?.fen()].filter(Boolean));
    }
    if (!hits.length) add(l, i, s, "TEXT_MOVE_ILLEGAL", `"${t}" is not legal in the position or along the line`);
    known.push(...hits.filter((h) => !known.includes(h)));
  }
}

/** Moves the text names after the line ends that continue it legally (in text order) */
function beyondLine(fen, line, text) {
  const g = new Chess(fen);
  for (const m of line) g.move(m);
  // hypothetical sentences ("Imagine ...", "If ... would") are not part of the line
  const ts = tokens((text ?? "").split(/(?<=[.!?])\s+/).filter((x) => !/\b(imagine|would|threat|threatens|wants)\b/i.test(x)).join(" "));
  // continue after the last token that names a move of the line
  let last = -1;
  ts.forEach((t, k) => line.some((m) => strip(m) === strip(t)) && (last = k));
  const extra = [];
  for (const t of ts.slice(last + 1)) {
    const mv = tryMove(g, t);
    if (mv) extra.push(mv.san);
  }
  return extra;
}

for (const l of LESSONS) {
  if (only.length && !only.includes(l.id)) continue;
  counts.lessons++;
  for (const [i, s] of l.steps.entries()) {
    counts.steps++;
    counts[s.kind]++;
    if (s.kind === "explain") {
      textTokenCheck(l, i, s, s.text, positionsOf(s.fen, s.line));
    } else if (s.kind === "choice") {
      textTokenCheck(l, i, s, [s.text, ...s.options, s.why].join(" "), positionsOf(s.fen));
      notAuto.push(`${l.id} step ${i + 1} (choice): which plan is right is a judgement call; only the moves named were checked`);
    } else if (s.kind === "puzzle") {
      const p = GEN.puzzles[s.id];
      if (!p) {
        add(l, i, s, "MISSING", "puzzle not in positions.generated.json");
        continue;
      }
      const g = new Chess(p.fen);
      const line = p.moves.map((u) => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
      textTokenCheck(l, i, s, s.hint, positionsOf(p.fen, line));
      // Lichess puzzles: unique by construction and the user plays every move; only check the end
      if (!g.isCheckmate() && p.themes.some((t) => /^mate/.test(t))) add(l, i, s, "MATE_CLAIM", "mate theme but the line does not end in mate");
    } else if (s.kind === "guided") {
      const line = [s.solution, ...(s.then ?? [])];
      const g = new Chess(s.fen);
      const bad = line.find((m) => !tryMove(g, m));
      if (bad) {
        add(l, i, s, "LINE_ILLEGAL", `"${bad}"`);
        continue;
      }
      if (line.length % 2 === 0) add(l, i, s, "LINE_ENDS_ON_REPLY", "the last move of `then` should be the user's");
      textTokenCheck(l, i, s, s.text, positionsOf(s.fen, line));
      const extra = beyondLine(s.fen, line, s.text);
      if (extra.length) add(l, i, s, "TEXT_BEYOND_LINE", `the text goes on with ${extra.join(" ")} but the step ends after ${line.join(" ")}`);
      if (MATE_WORD.test(s.text) && !g.isCheckmate() && !extra.length) {
        const [b] = await analyse(g.fen());
        if (!(b?.mate < 0) && !g.isCheckmate()) add(l, i, s, "MATE_CLAIM", `text says mate, line ${line.join(" ")} does not end in mate`);
      }
      if (s.offPlan !== undefined) {
        // plan drill: theory and the typical plan decide, not the engine. Stockfish only guards against real
        // tactical blunders: a plan move may not drop more than 2 pawns or leave the user clearly lost (< -2)
        counts.engineChecked++;
        const userMoves = [[s.fen, s.solution], ...(s.also ?? []).map((a) => [s.fen, a])];
        const g2 = new Chess(s.fen);
        line.forEach((m, k) => {
          if (k > 0 && k % 2 === 0) userMoves.push([g2.fen(), m]);
          g2.move(m);
        });
        for (const [fen, m] of userMoves) {
          const [b] = await analyse(fen);
          const bestCp = cpOf(b?.wp ?? 50);
          const cp = cpOf(await wpAfter(fen, m));
          if (bestCp - cp > 200) add(l, i, s, "PLAN_MOVE_BLUNDER", `${m} ${(cp / 100).toFixed(2)} vs best ${(bestCp / 100).toFixed(2)}`);
          if (cp < -200) add(l, i, s, "PLAN_MOVE_LOST", `${m} leaves ${(cp / 100).toFixed(2)}`);
        }
        continue;
      }
      if (s.then?.length && s.also?.length) add(l, i, s, "ALSO_WITH_THEN", "an `also` move skips the rest of the idea");
      // engine: is the solution the move, are the alternatives graded right
      counts.engineChecked++;
      const top = await analyse(s.fen, 5);
      const best = top[0]?.wp ?? 50;
      const solWp = await wpAfter(s.fen, s.solution);
      const drawish = DRAWISH.test(s.text);
      if (solWp < best - 8) add(l, i, s, "NOT_BEST", `${s.solution} ${solWp.toFixed(0)}% vs best ${new Chess(s.fen).move(top[0].uci).san} ${best.toFixed(0)}%`);
      if (solWp < 65 && !drawish && /\bwin|\bmate\b/i.test(s.text)) add(l, i, s, "NOT_WINNING", `text promises a win, ${s.solution} keeps only ${solWp.toFixed(0)}%`);
      for (const a of s.also ?? []) {
        const w = await wpAfter(s.fen, a);
        if (w < solWp - 10 && w < 90) add(l, i, s, "ALSO_TOO_WEAK", `${a} ${w.toFixed(0)}% vs ${s.solution} ${solWp.toFixed(0)}%`);
      }
      for (const k of Object.keys(s.wrong ?? {})) {
        const w = await wpAfter(s.fen, k);
        // the coach reply may concede that the move is playable ("also", "fine", "but")
        if (w >= solWp - 2 && solWp < 95 && !/\b(also|fine|not bad|but)\b/i.test(s.wrong[k])) add(l, i, s, "WRONG_IS_GOOD", `"wrong" ${k} ${w.toFixed(0)}% vs ${s.solution} ${solWp.toFixed(0)}%`);
      }
      // a step whose text names the move to play, or a crushing position, does not need every equal alternative
      const named = tokens(s.text).some((t) => strip(t) === strip(s.solution));
      const accepted = new Set([s.solution, ...(s.also ?? []), ...Object.keys(s.wrong ?? {})].map(strip));
      for (const t of top.slice(1)) {
        const san = new Chess(s.fen).move(t.uci).san;
        if (!named && solWp < 95 && !accepted.has(strip(san)) && t.wp >= solWp - 2) add(l, i, s, "ALT_REJECTED", `${san} ${t.wp.toFixed(0)}% is as good as ${s.solution} ${solWp.toFixed(0)}% but rejected`);
      }
    } else if (s.kind === "playout") {
      const gp = GEN.positions[s.key];
      if (!gp) {
        add(l, i, s, "MISSING", "position not generated");
        continue;
      }
      if (gp.fen !== s.fen) add(l, i, s, "STALE", "generated FEN differs from the step (rebuild)");
      const g = new Chess(gp.fen);
      const pv = [];
      for (const u of gp.pv) {
        const m = tryMove(g, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        if (!m) break;
        pv.push(m.san);
      }
      if (strip(pv[0] ?? "") !== strip(s.solution) && strip(gp.alt ?? "") !== strip(s.solution)) add(l, i, s, "ENGINE_DISAGREES", `solution ${s.solution}, engine ${pv[0]}`);
      const drawish = DRAWISH.test(s.text);
      // a defensive only-move (big gap) may just hold the balance
      if (gp.win < 65 && gp.gap < 20 && !drawish) add(l, i, s, "NOT_WINNING", `win ${gp.win}%, gap ${gp.gap}`);
      if (gp.mate !== undefined) {
        // mate tasks: another first move that mates as fast would be rejected
        const top = await analyse(gp.fen, 3);
        for (const t of top) if (t.uci !== gp.pv[0] && t.mate > 0 && t.mate <= gp.mate) add(l, i, s, "NOT_UNIQUE", `${new Chess(gp.fen).move(t.uci).san} also mates in ${t.mate}`);
      } else if (gp.gap < 8 && !gp.alt) add(l, i, s, "NOT_UNIQUE", `second move only ${gp.gap} % worse`);
      textTokenCheck(l, i, s, [s.text, s.hint].join(" "), positionsOf(s.fen, pv));
      // the text must not describe more own moves than the play-out asks for
      const ts = tokens(s.text).map(strip);
      const own = pv.filter((_, k) => k % 2 === 0);
      let described = 0;
      own.forEach((m, k) => ts.includes(strip(m)) && (described = k + 1));
      const asked = s.moves ?? 2;
      if (described > asked) add(l, i, s, "TEXT_BEYOND_LINE", `the text describes ${described} own moves (${own.slice(0, described).join(" ")}), the play-out asks for at most ${asked}`);
      if (MATE_WORD.test(s.text) && gp.mate === undefined && !drawish && !/threat\w*\s+(of\s+)?mate/i.test(s.text)) add(l, i, s, "MATE_CLAIM", "text mentions mate, the engine line has none");
    }
  }
}
sf.kill();
console.log(findings.join("\n"));
console.log(`\nchecked: ${JSON.stringify(counts)}; findings: ${findings.length}`);
console.log(`not auto-checkable: ${notAuto.length} choice steps (plan judgement), puzzle solutions (Lichess-verified, only end/hint checked), prose claims without move names`);
process.exit(findings.length ? 1 : 0);
