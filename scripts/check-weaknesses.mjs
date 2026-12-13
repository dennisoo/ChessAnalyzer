// Self-check of the weakness engine's pure parts: node scripts/check-weaknesses.mjs
// (motifs.ts, structure.ts, mine.ts; features.ts needs the app's DB/engine modules and is not covered)
import assert from "node:assert";
import { register } from "node:module";

// Resolve the extensionless relative imports and the "@/" alias of the TS sources
register(
  "data:text/javascript," +
    encodeURIComponent(`
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const ts = createRequire(${JSON.stringify(import.meta.url)})("typescript");
import { fileURLToPath, pathToFileURL } from "node:url";
const root = new URL("../src/", ${JSON.stringify(import.meta.url)});
export async function resolve(spec, ctx, next) {
  let base;
  if (spec.startsWith("@/")) base = new URL(spec.slice(2), root);
  else if (spec.startsWith(".") && ctx.parentURL) base = new URL(spec, ctx.parentURL);
  if (base) for (const ext of ["", ".ts", "/index.ts"]) {
    const p = fileURLToPath(base) + ext;
    if (existsSync(p) && !p.endsWith("/") && /\\.ts$/.test(p)) return next(pathToFileURL(p).href, ctx);
  }
  return next(spec, ctx);
}
// Real TypeScript transpile (not Node's strip-only mode) so imports of types are elided
export async function load(url, ctx, next) {
  if (!url.endsWith(".ts")) return next(url, ctx);
  const out = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), { compilerOptions: { module: "ESNext", target: "ES2021" } });
  return { format: "module", source: out.outputText, shortCircuit: true };
}`)
);

const { detectMotif } = await import("../src/sections/home/weaknesses/motifs.ts");
const { structuresOf, endgameTypeOf } = await import("../src/sections/home/weaknesses/structure.ts");
const { buildReport } = await import("../src/sections/home/weaknesses/mine.ts");

// --- motifs
// Knight fork on c7 (king e8, rook a8)
assert.equal(detectMotif("r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", ["d5c7"]), "fork");
// Rook takes an undefended knight
assert.equal(detectMotif("4k3/8/8/8/3n4/8/8/3RK3 w - - 0 1", ["d1d4"]), "hangingPiece");
// Capturing a defended knight is not "hanging"
assert.notEqual(detectMotif("4k3/8/8/2p5/3n4/8/8/3RK3 w - - 0 1", ["d1d4"]), "hangingPiece");
// Bishop pins the knight to the king along the diagonal (Bb5 vs Nc6, Ke8)
assert.equal(detectMotif("4k3/8/2n5/8/B7/8/8/4K3 w - - 0 1", ["a4b5"]), "pin");
// Rook h1-a1 skewers king a5 and rook a8
assert.equal(detectMotif("r7/8/8/k7/8/8/4K3/7R w - - 0 1", ["h1a1"]), "skewer");
// Back-rank mate in 1
assert.equal(detectMotif("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", ["a1a8"], 1), "backRankMate");
// Plain mate in 1 (queen mates away from the back rank)
assert.equal(detectMotif("7k/8/6K1/8/8/8/8/Q7 w - - 0 1", ["a1h1"], 1), "mate");
// Never throws
assert.equal(detectMotif("garbage", ["e2e4"]), "other");
assert.equal(detectMotif("4k3/8/8/8/8/8/8/4K3 w - - 0 1", ["a1a2"]), "other");

// --- causes of errors (one position per cause)
const { causeOf } = await import("../src/sections/home/weaknesses/causes.ts");
const c = (fen, san, reply, extra = {}) => causeOf({ fen, san, reply, ...extra });
// missed
assert.equal(c("4k3/8/8/8/8/8/8/4K3 w - - 0 1", "Kd2", [], { missed: true }), "missedWin");
// ignored threat: black bishop b4 attacks white knight c3? Use: white knight on e4 attacked by black pawn d5... pawn on d5 attacks e4. White plays a3, black dxe4
assert.equal(c("4k3/8/8/3p4/4N3/8/P7/4K3 w - - 0 1", "a3", ["d5e4"]), "ignoredThreat");
// hung: white knight to d5 where pawn e6 takes
assert.equal(c("4k3/8/4p3/8/8/2N5/8/4K3 w - - 0 1", "Nd5", ["e6d5"]), "hung");
// hung by removing the only defender: white rook d1 defends d4 knight; Rd1-h1 ?; black rook d8 takes d4
assert.equal(c("3rk3/8/8/8/3N4/8/8/3RK3 w - - 0 1", "Ra1", ["d8d4"]), "hung");
// greedy: Qxb7 then Rb8 traps? simpler: Rxa7 defended pawn by rook a8 -> Rxa7
assert.equal(c("r3k3/p7/8/8/8/8/8/R3K3 w - - 0 1", "Rxa7", ["a8a7"]), "greedy");
// unsound sac: Bxf7+ Kxf7 with no follow-up
assert.equal(c("4k3/5p2/8/8/2B5/8/8/4K3 w - - 0 1", "Bxf7+", ["e8f7"]), "unsoundSac");
// allowed mate: white king g1 pawns f2 g2 h2, black rook a8; white plays a3 ignoring back rank -> Ra1#
assert.equal(c("r5k1/5ppp/8/8/8/8/P4PPP/6K1 w - - 0 1", "a3", ["a8a1"], { oppMate: 1 }), "allowedMate");
// quiet
assert.equal(c("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", "Kd1", ["e8d7", "d1c2", "d7c6", "c2d3"]), "quiet");
// never throws
assert.equal(c("garbage", "e4", []), "other");

// regressions: stricter tactics labels
// Scholar's mate, Fool's mate and smothered mate are mates, not back-rank mates
assert.equal(detectMotif("r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", ["h5f7"], 1), "mate");
assert.equal(detectMotif("rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", ["d8h4"], 1), "mate");
assert.equal(detectMotif("6rk/6pp/8/6N1/8/8/8/K7 w - - 0 1", ["g5f7"], 1), "mate");
// a pawn in front of a knight is no pin (1.e4 e5 2.Bc4)
assert.notEqual(detectMotif("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", ["f1c4"]), "pin");
// a discovered check is no fork; neither is an attack on two defended equal pieces
assert.notEqual(detectMotif("4k3/8/2n5/8/4B3/8/8/4R1K1 w - - 0 1", ["e4d5"]), "fork");
assert.notEqual(detectMotif("4k3/3n1n2/8/8/8/3N4/8/4K3 w - - 0 1", ["d3e5"]), "fork");
// skewer needs a back piece worth winning (not a pawn)
assert.notEqual(detectMotif("8/p7/8/k7/8/8/4K3/7R w - - 0 1", ["h1a1"]), "skewer");
// the rook leaves d5 and uncovers the black rook's defence of d3: not hanging
assert.notEqual(detectMotif("3r2k1/8/8/3R4/8/3n4/8/6K1 w - - 0 1", ["d5d3"]), "hangingPiece");

// regressions: causes
// 4-ply even trade on e5 (user comes out a pawn up): not "greedy"
assert.equal(c("4k3/8/2nb4/4p3/2N2B2/8/4Q3/4K3 w - - 0 1", "Nxe5", ["c6e5", "f4e5", "d6e5", "e2e5"]), "other");
// a mating capture is the mate, not "the threat was already there"
assert.equal(c("r5k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "Kh1", ["a8a1"], { oppMate: 1 }), "allowedMate");
// a promotion in the reply line is not a quiet slip
assert.notEqual(c("7k/8/8/8/8/8/p5K1/8 w - - 0 1", "Kg3", ["a2a1q", "g3f3", "a1b1", "f3e3"]), "quiet");

// regressions: acceptable alternatives in "Fix your mistakes"
const { sameEval, getAcceptableMoves, isAcceptableAlternative, ALT_MAX_CP } = await import("../src/sections/training/altMove.ts");
// being mated in 1 is not the same as being mated in 15 (white to move)
assert.equal(sameEval({ mate: -15, pv: [], multiPv: 1 }, { mate: -1, pv: [], multiPv: 2 }, true), false);
assert.equal(sameEval({ mate: -15, pv: [], multiPv: 1 }, { mate: -14, pv: [], multiPv: 2 }, true), true);
// a forced mate for the mover is at least as good as the best cp, black or white
assert.equal(sameEval({ cp: 500, pv: [], multiPv: 1 }, { mate: 3, pv: [], multiPv: 2 }, true), true);
assert.equal(sameEval({ cp: -500, pv: [], multiPv: 1 }, { mate: -3, pv: [], multiPv: 2 }, false), true);
assert.equal(sameEval({ cp: 500, pv: [], multiPv: 1 }, { mate: -3, pv: [], multiPv: 2 }, true), false);
assert.deepEqual(getAcceptableMoves("e2e4", [{ cp: 20, pv: ["e2e4"], multiPv: 1 }, { cp: 10, pv: ["d2d4"], multiPv: 2 }, { cp: -60, pv: ["a2a3"], multiPv: 3 }], true), ["e2e4", "d2d4"]);
// won position: +1500 -> +850 is only ~1.7 win% but a whole rook
{
  const { Chess } = await import("chess.js");
  const fen = "4k3/8/8/8/8/8/8/R3K3 w - - 0 1";
  const afterFen = (u) => { const g = new Chess(fen); g.move({ from: u.slice(0, 2), to: u.slice(2, 4) }); return g.fen(); };
  const engine = (cpAfter) => ({
    evaluatePositionWithUpdate: async ({ fen: f }) =>
      f === fen
        ? { lines: [{ cp: 1500, pv: ["e1d1"], multiPv: 1 }, { cp: 1490, pv: ["a1a2"], multiPv: 2 }] }
        : { lines: [{ cp: cpAfter, pv: ["e8d8"], multiPv: 1 }] },
  });
  assert.equal(await isAcceptableAlternative(engine(850), fen, "e1d1", "a1a2"), false);
  assert.equal(await isAcceptableAlternative(engine(1500 - ALT_MAX_CP + 10), fen, "e1d1", "a1a2"), true);
  void afterFen;
}

// --- structure
assert(structuresOf("4k3/8/8/8/8/8/PP1P1P2/4K3 w - - 0 1", "w").includes("isolated"));
assert(structuresOf("4k3/8/8/8/8/P7/P7/4K3 w - - 0 1", "w").includes("doubled"));
assert(structuresOf("4k3/8/8/4P3/8/8/8/4K3 w - - 0 1", "w").includes("passed"));
assert(structuresOf("4k3/8/8/4P3/8/8/8/4K3 w - - 0 1", "b").includes("oppPassed"));
assert(!structuresOf("4k3/4p3/8/4P3/8/8/8/4K3 w - - 0 1", "w").includes("passed"));
assert.equal(endgameTypeOf("4k3/8/8/8/8/8/PPP5/4K3 w - - 0 1"), "pawn");
assert.equal(endgameTypeOf("4k2r/8/8/8/8/8/8/R3K3 w - - 0 1"), "rook");
assert.equal(endgameTypeOf("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1"), undefined);

// --- buildReport on synthetic games: middlegame is bad (loss 12), the rest is fine (loss 2)
const mv = (ply, phase, loss, extra = {}) => ({
  ply, phase, loss, winBefore: 50, piece: "n", capture: false, check: false, afterCapture: false, afterCheck: false,
  structures: [], ...extra,
});
// a different position per game (white king on another square), so no repeat finding
const kingAt = (i) => { const r = ["8", "8", "8"]; const f = i % 8; r[Math.floor(i / 8) % 3] = `${f ? f : ""}K${7 - f ? 7 - f : ""}`; return `r3k3/8/8/3N4/8/${r[2]}/${r[1]}/${r[0]} w - - 0 1`; };
const game = (i) => ({
  dbId: i, time: 1000 + i, color: "white", score: i % 2 ? 0 : 1, accuracy: 70, timeClass: "blitz", maxWin: 60, minWin: 40, sans: [],
  moves: [
    ...[1, 3, 5, 7, 9, 11].map((p) => mv(p, "opening", 1)),
    ...[13, 15, 17, 19, 21, 23, 25, 27].map((p, k) =>
      k === 0 ? mv(p, "middlegame", 20, { fen: kingAt(i), san: "Kd2", bestSan: "Nc7+", motif: "fork" }) : mv(p, "middlegame", 8)),
    ...[29, 31, 33, 35].map((p) => mv(p, "endgame", 1)),
  ],
});
const feats = Array.from({ length: 20 }, (_, i) => game(i));
const rep = buildReport(feats);
assert.equal(rep.games, 20);
assert(rep.weaknesses.length > 0, "no weakness found");
const top = rep.weaknesses[0];
assert(top.impact > 0 && top.examples.length > 0 && top.train.length > 0, "top weakness incomplete");
// Overlap folding: every fork error is a middlegame error, but a specific finding never disappears
// into a broad bucket -> the fork finding keeps its own card
const mid = rep.weaknesses.find((w) => w.id === "phase-middlegame");
assert(mid, "middlegame weakness missing");
assert(rep.weaknesses.some((w) => w.id === "blunder-fork"), "fork must stay its own card");
assert(!mid.also?.includes("Walking into forks"), "fork folded into a broad finding");
{
  // close in rank: the specific finding takes the broad one's place
  const { foldOverlaps } = await import("../src/sections/home/weaknesses/mine.ts");
  const errs = new Map([["piece-q", new Set(["1:1", "2:1", "3:1", "4:1"])], ["blunder-hangingPiece", new Set(["1:1", "2:1", "3:1"])]]);
  const f = foldOverlaps([
    { id: "piece-q", category: "pieces", impact: 0.1, samples: 400, games: 20, title: "Moves with the queen" },
    { id: "blunder-hangingPiece", category: "blunders", impact: 0.1, samples: 40, games: 20, title: "Leaving pieces hanging" },
  ], errs);
  assert.deepEqual(f.map((w) => w.id), ["blunder-hangingPiece"]);
  assert.deepEqual(f[0].also, ["Moves with the queen"]);
}
assert(rep.phaseLoss.middlegame.avgLoss > rep.phaseLoss.opening.avgLoss);
assert(rep.strengths.length > 0);
for (const w of rep.weaknesses) assert(w.explanation && w.advice && w.metric && w.impact >= 0, w.id);
assert.equal(top.trend, "stable");
// Shrink: same excess, 30 moves vs 200 moves -> the bigger sample ranks higher
{
  const { foldOverlaps } = await import("../src/sections/home/weaknesses/mine.ts");
  const w = (id, samples) => ({ id, category: "structure", impact: 0.05, samples, games: 10, title: id });
  const ranked = foldOverlaps([w("small", 30), w("large", 200)], new Map());
  assert.equal(ranked[0].id, "large");
}
// Repeats: the same position wrong in 2+ games -> repeat card
{
  const fen = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
  const g = (i) => ({ ...game(i), moves: [mv(5, "opening", 25, { fen, san: "Bc4", bestSan: "Bb5" }), ...game(i).moves.slice(3)] });
  const r = buildReport(Array.from({ length: 6 }, (_, i) => g(i)));
  assert(r.weaknesses.some((w) => w.id.startsWith("repeat-") && w.games === 6), "repeat card missing");
}
// Expected score: 38% with an opening against much stronger opponents is not a weakness, against equal ones it is
{
  const og = (i, opp) => ({ ...game(i), family: "French Defense", color: "black", score: i % 3 === 0 ? 1 : 0, ownRating: 1500, oppRating: opp });
  const others = Array.from({ length: 10 }, (_, i) => ({ ...game(100 + i), score: 1, ownRating: 1500, oppRating: 1500 }));
  const strong = buildReport([...Array.from({ length: 8 }, (_, i) => og(i, 1900)), ...others]);
  const equal = buildReport([...Array.from({ length: 8 }, (_, i) => og(i, 1500)), ...others]);
  assert(!strong.weaknesses.some((w) => w.id.startsWith("opening-french")), "stronger opponents should explain the score");
  assert(equal.weaknesses.some((w) => w.id.startsWith("opening-french")), "equal opponents: opening weakness expected");
}
// Tilt in a session: after a loss the next game is lost far more often
{
  const H = 3600e3;
  const gs = [];
  for (let s = 0; s < 14; s++) for (let k = 0; k < 3; k++) {
    const i = s * 3 + k;
    gs.push({ ...game(i), time: s * 24 * H + k * 20 * 60e3 + 1, score: k === 0 ? (s % 2 ? 0 : 1) : gs[i - 1].score === 0 ? 0 : 1 });
  }
  const r = buildReport(gs);
  assert(r.weaknesses.some((w) => w.id === "tilt-session"), "tilt-session missing");
}
// Too little data -> no weakness
assert.equal(buildReport(feats.slice(0, 1)).weaknesses.filter((w) => w.category === "phase").length, 0);

console.log(`ok: motifs, structures, report (${rep.weaknesses.length} weaknesses, top: ${top.id} ${top.impact.toFixed(3)})`);

// Speed: 1000 games x 40 moves
const big = Array.from({ length: 1000 }, (_, i) => ({ ...game(i), moves: Array.from({ length: 40 }, (_, k) => mv(2 * k + 1, ["opening", "middlegame", "endgame"][k % 3], (k * 7 + i) % 15, { structures: ["doubled"], clock: 100 })) }));
const t0 = performance.now();
buildReport(big);
const ms = performance.now() - t0;
assert(ms < 300, `buildReport too slow: ${ms.toFixed(0)} ms`);

// --- more motif near-misses
assert.equal(detectMotif("4k3/8/8/3p4/8/8/8/3RK3 w - - 0 1", ["d1d5"]), "other"); // pawn capture is not "hanging"
assert.equal(detectMotif("4k3/3r4/8/3n4/8/8/8/3RK3 w - - 0 1", ["d1d5"]), "other"); // knight defended by the rook behind it
assert.equal(detectMotif("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", ["e5d6"]), "other"); // en passant
assert.equal(detectMotif("3q4/8/8/3n4/8/8/8/3RK2k w - - 0 1", ["d1d4"]), "pin"); // rook pins knight to queen
assert.equal(detectMotif("3r4/8/8/3q4/8/8/8/R3K2k w - - 0 1", ["a1d1"]), "skewer");
assert.equal(detectMotif("6k1/5pp1/7p/8/8/8/8/R3K3 w - - 0 1", ["a1a8"], 1), "mate"); // luft: PV not a mate -> plain
assert.equal(detectMotif("6k1/5ppp/8/8/8/8/8/RR2K3 w - - 0 1", ["a1a8", "g8h8"], 1), "backRankMate");

// --- review schedule + streak
{
  const { dueAt, isDue, streakOf } = await import("../src/sections/home/weaknesses/states.ts");
  const D = 86_400_000, t = Date.UTC(2026, 0, 10, 12);
  assert.equal(dueAt({ credit: 0, at: t, tries: 1 }), t + D);
  assert.equal(dueAt({ credit: 0, at: t, tries: 2 }), t + 3 * D);
  assert.equal(dueAt({ credit: 0, at: t, tries: 99 }), t + 7 * D);
  assert.equal(dueAt({ credit: 0, at: t, tries: 0 }), t + D);
  assert(!isDue({ credit: 1, at: t, tries: 1 }, t + 99 * D) && !isDue(undefined) && !isDue({ credit: 0.5, at: t, tries: 1 }, t + D - 1) && isDue({ credit: 0.5, at: t, tries: 1 }, t + D));
  assert.equal(streakOf([], t), 0);
  assert.equal(streakOf([{ t }, { t: t - D }, { t: t - 2 * D }], t), 3);
  assert.equal(streakOf([{ t: t - D }], t), 1); // yesterday still counts
  assert.equal(streakOf([{ t: t - 2 * D }], t), 0);
}
console.log("ok: more motifs, review schedule");
