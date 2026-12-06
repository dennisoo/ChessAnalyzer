// Self-check for describeIdea and the play-out stopping rule: node --experimental-strip-types scripts/check-ideaWords.mjs
import "./ts-loader.mjs";
import assert from "node:assert/strict";

const { describeIdea, shouldContinue, plannedUserMoves } = await import("../src/sections/training/ideaWords.ts");

// Undefended queen: described as such, and the exercise ends after one move
const Q = "r1b1kbnr/pppp1ppp/2n5/4p3/2B1P2q/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4";
assert.match(describeIdea(Q, ["f3h4"]), /Nxh4 wins the queen: nothing can take back/);
assert.equal(shouldContinue(Q, ["f3h4"], ["f3h4", "c6d4", "c4f7"], true, 3), false);
assert.equal(plannedUserMoves(Q, ["f3h4", "c6d4", "c4f7"], 3), 1);

// Fork
const F = "2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1";
const fork = describeIdea(F, ["d5e7", "g8f8", "e7c8"]);
assert.match(fork, /Ne7\+ forks king and rook/);
assert.match(fork, /end up a rook up/);
// the forced capture is part of the idea: still asked
assert.equal(shouldContinue(F, ["d5e7"], ["d5e7", "g8f8", "e7c8"], true, 2), true);

// Mates
assert.match(describeIdea("6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", ["d1d8"]), /Qd8 is checkmate/);
const M = "k7/8/1K6/8/8/8/8/7R w - - 0 1";
assert.match(describeIdea(M, ["h1h7", "a8b8", "h7h8"]), /Rh7 starts a forced mate in 2/);
assert.equal(shouldContinue(M, ["h1h7"], ["h1h7", "a8b8", "h7h8"], true, 2), true);

// Promotion
assert.match(describeIdea("8/P6k/8/8/8/8/8/K7 w - - 0 1", ["a7a8q"]), /promotes the pawn to a queen/);

// Sacrifice not yet recouped: Bxh7+ Kxh7 Ng5+ Kg8 Qh5 keeps going until the user's cap
const S = "6k1/5ppp/8/8/8/5N2/2B2PPP/3Q2K1 w - - 0 1";
const pv = ["c2h7", "g8h7", "f3g5", "h7g8", "d1h5"];
assert.equal(shouldContinue(S, pv.slice(0, 1), pv, true, 3), true);
assert.equal(shouldContinue(S, pv.slice(0, 3), pv, true, 3), true);
assert.equal(shouldContinue(S, pv.slice(0, 5), pv, true, 3), false); // never beyond userMoves
assert.equal(plannedUserMoves(S, pv, 3), 3);
// off the stored line and ahead: ends
assert.equal(shouldContinue(Q, ["f3h4"], ["f3h4"], false, 3), false);

console.log("ideaWords checks ok");
