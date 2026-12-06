// Run: node --experimental-strip-types ideaRules.check.mjs  (quick assert check, imports the .ts directly)
import assert from "node:assert";
import { cpFromWin, findIdea, fmtEval, isNear, keepsEdge, keepsWin, moverView } from "./ideaRules.ts";

const L = (multiPv, cp, mate, pv = ["e2e4", "e7e5"]) => ({ multiPv, cp, mate, pv });

// clear gap: +3.5 vs +0.3 vs 0, game move -1.0 -> idea, no alternative
const a = findIdea([L(1, 350), L(2, 30), L(3, 0)], true, 40);
assert.ok(a && !a.alt && a.gap > 20);
// two near-best moves (+3.5 / +3.2) then a gap -> idea with partial-credit alternative
const b = findIdea([L(1, 350), L(2, 320, undefined, ["d2d4"]), L(3, 0)], true, 40);
assert.strictEqual(b?.alt, "d2d4");
// three near-best moves -> no clear idea
assert.strictEqual(findIdea([L(1, 350), L(2, 330), L(3, 320)], true, 40), undefined);
// small engine nuance (+0.6 vs +0.3) -> not winning enough
assert.strictEqual(findIdea([L(1, 60), L(2, 30), L(3, 0)], true, 30), undefined);
// Black to move: lines are White's view, -350 is good for Black
assert.ok(findIdea([L(1, -350), L(2, -30), L(3, 0)], false, 40));
// mate in 2 vs +4: mate idea; mate in 8: too long
assert.ok(findIdea([L(1, undefined, 2), L(2, 400), L(3, 380)], true, 40)?.mate === 2);
assert.strictEqual(findIdea([L(1, undefined, 8), L(2, 400)], true, 40), undefined);
// played move nearly as good -> no idea
assert.strictEqual(findIdea([L(1, 350), L(2, 30)], true, 90), undefined);
// strict partial credit: 2 win-% AND 60 cp
assert.ok(isNear(moverView({ cp: 150 }, true), moverView({ cp: 130 }, true)));
assert.ok(!isNear(moverView({ cp: 900 }, true), moverView({ cp: 700 }, true))); // saturated win-%, but 200 cp
assert.ok(!isNear(moverView({ mate: 2 }, true), moverView({ cp: 900 }, true))); // missing a mate
// play-out: +4.5 -> +3.0 still clearly winning, +4.5 -> +2.5 throws away a clear part, mate -> +8 fine, mate -> +2 not
const V = (cp, mate) => moverView({ cp, mate }, true);
assert.ok(keepsWin(V(450), V(300)));
assert.ok(!keepsWin(V(450), V(250)));
assert.ok(keepsWin(V(undefined, 3), V(800)));
assert.ok(!keepsWin(V(undefined, 3), V(200)));
assert.ok(!keepsWin(V(450), V(undefined, -2)));
// keepsEdge: no 65 % floor (holding +0.3 -> +0.1 fine), still rejects a clear drop, a lost mate or mate -> +2
assert.ok(keepsEdge(V(30), V(10)));
assert.ok(!keepsEdge(V(30), V(-250)));
assert.ok(!keepsEdge(V(undefined, 3), V(200)));
assert.ok(keepsEdge(V(undefined, 3), V(undefined, 4)));
assert.ok(!keepsEdge(V(30), V(undefined, -2)));
// eval text round-trips through win-%
assert.strictEqual(fmtEval(cpFromWin(V(120).win)), "+1.2");
assert.strictEqual(fmtEval(cpFromWin(V(-40).win)), "-0.4");
assert.strictEqual(fmtEval(cpFromWin(100)), "+10.0");
console.log("ok");
