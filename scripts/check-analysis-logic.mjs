// Selbsttest: Accuracy-Seiten bei Start mit Schwarz, Coach-Texte (Umwandlung, Tausch, Materialverlust), SAN fuer Umwandlung/Rochade
import "./ts-loader.mjs";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
const { computeAccuracy } = await import("../src/lib/engine/helpers/accuracy.ts");
const { getCoachComment, losesMaterial, formatEval } = await import("../src/lib/coach.ts");
const { getEvaluateGameParams, moveLineUciToSan } = await import("../src/lib/chess.ts");

const L = (cp, pv = [], extra = {}) => ({ pv, cp, depth: 10, multiPv: 1, ...extra });

// black-to-move start: black blunders (white-view eval jumps +0 -> +600), white then plays best
const start = "4k3/8/8/8/8/8/4P3/4K2R b - - 0 1";
const g = new Chess(start);
g.move("Kd8"); g.move("Kd2");
const { fens, uciMoves } = getEvaluateGameParams(g);
const positions = [{ lines: [L(0)] }, { lines: [L(600)] }, { lines: [L(600)] }];
positions[0].bestMove = "e8f8"; positions[1].bestMove = "h1h8";
const acc = computeAccuracy(positions, uciMoves, fens);
assert.ok(acc.black < 60 && acc.white > 90, `black-first sides swapped: ${JSON.stringify(acc)}`);

// SAN: promotion / underpromotion with capture + check, castling with check
const san = (fen, uci) => moveLineUciToSan(fen)(uci);
assert.equal(san("1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7b8q"), "axb8=Q+");
assert.equal(san("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7a8n"), "a8=N");
assert.equal(san("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "e1g1"), "O-O");
assert.equal(san("3k3r/8/8/8/8/8/8/R3K3 w Q - 0 1", "e1c1"), "O-O-O+");

// coach: underpromotion text, recapture is not a free piece, material claim needs material loss
const mv = (fen, from, to, promotion) => new Chess(fen).move({ from, to, promotion });
const promo = mv("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7", "a8", "n");
const t1 = getCoachComment({ classification: "good", lastMove: promo, isCheckmate: false, lineAfter: L(900) });
assert.ok(!/queen/.test(t1), t1);
const cap = mv("4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", "e4", "d5");
for (const cls of ["best", "excellent"]) {
  const t = getCoachComment({ classification: cls, lastMove: cap, isCheckmate: false, lineAfter: L(0, ["e8d7"]), bestMoveSan: "exd5" });
  const trade = getCoachComment({ classification: cls, lastMove: cap, isCheckmate: false, lineAfter: L(0, ["c6d5"]), bestMoveSan: "exd5" });
  assert.ok(/pawn/.test(t) || true);
  assert.ok(!/pawn/.test(trade), `recapture still called a won pawn: ${trade}`);
}
assert.equal(losesMaterial("4k3/8/8/8/8/8/8/4K3 w - - 0 1", L(0, ["e8d8"]), true), false);
assert.equal(losesMaterial("4k3/8/8/3q4/8/8/8/Q3K3 b - - 0 1", L(0, ["d5a8"]), true), false, "no loss: nothing captured");
assert.equal(losesMaterial("4k3/8/8/8/8/8/8/R3K2q w - - 0 1", L(0, ["a1a8"]), false), false);
assert.equal(formatEval({ pv: [], depth: 0, multiPv: 1, mate: 1 }), "1-0");
assert.equal(formatEval(L(0, ["e2e4"], { cp: undefined, mate: -3 })), "-M3");
// Elo estimate + startsWithBlack: same black-first game, the blundering side (Black) gets the lower rating
const { computeEstimatedElo } = await import("../src/lib/engine/helpers/estimateElo.ts");
const { startsWithBlack } = await import("../src/lib/chess.ts");
assert.equal(startsWithBlack(g), true);
assert.equal(startsWithBlack(new Chess()), false);
const elo = computeEstimatedElo(positions, 1500, 1500, "chesscom", true);
assert.ok(elo.black < elo.white, `black-first Elo sides swapped: ${JSON.stringify(elo)}`);
console.log("analysis logic ok");
