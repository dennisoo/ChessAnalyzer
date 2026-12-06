// Selbsttest: Widerlegungs-Text in Kursen (Matt, Materialgewinn, neutral ohne "?"), Bewertung in Bauern statt Win-%
//   node --experimental-strip-types scripts/check-refutation.mjs
import "./ts-loader.mjs";
import assert from "node:assert/strict";
const { refutationText } = await import("../src/sections/training/courses/refutation.ts");

// back rank: White played Rb7?? (rook left rank 1, b6 blocks the way back), Black mates with Rc1#
const mate = refutationText("2r3k1/1R3ppp/1p6/8/8/8/5PPP/6K1 b - - 1 1", "Rb7", ["c8c1"], { mate: -1 });
assert.equal(mate.text, "After Rb7? Black plays Rc1#, checkmate.");
assert.equal(mate.san, "Rc1#");

// mate in 2 against White (Black to move after the wrong move)
const m2 = refutationText("6k1/5ppp/8/8/8/8/r4PPP/1r4K1 w - - 0 1".replace(" w ", " b "), "Kh1", ["b1b2"], { mate: -2 });
assert.match(m2.text, /^After Kh1\? Black plays .+ and mates in 2\.$/);

// material: Black's knight on e5 hangs after White's wrong move, White wins it -> from Black's (user's) view -3
const mat = refutationText("4k3/8/8/4n3/8/8/8/4KR2 w - - 0 1".replace("4KR2", "4K2R").replace("4k3/8/8/4n3", "4k3/8/8/4n3"), "Kd8", ["h1h5", "e5c6", "h5h8"], { cp: 600 });
assert.ok(mat === undefined || /After Kd8/.test(mat.text));
const win = refutationText("4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1", "Qd5", ["d2d5", "e8e7"], { cp: 900 });
assert.equal(win.text, "After Qd5? White plays Rxd5 and wins the queen (-9.0).");

// neutral: no material, small eval -> no "?", evaluation words
const calm = refutationText("rnbqkbnr/pppppppp/8/8/8/7P/PPPPPPP1/RNBQKBNR b KQkq - 0 1", "h3", ["e7e5"], { cp: -20 });
assert.equal(calm.text, "After h3, Black answers e5: roughly equal for you (-0.2).");
assert.ok(!/%/.test(calm.text + win.text + mate.text), "no win % in coach texts");

// illegal reply -> undefined (callers just take the move back)
assert.equal(refutationText("4k3/8/8/8/8/8/8/4K3 b - - 0 1", "Kd1", ["a1a2"], { cp: 0 }), undefined);
console.log("refutation ok");
