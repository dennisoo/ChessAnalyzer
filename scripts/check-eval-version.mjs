// Selbsttest der einen Auswahlregel für gespeicherte Analysen (Version > Tiefe > Zeitpunkt)
import assert from "node:assert/strict";
import { isEvalNewer } from "../src/lib/engine/helpers/evalVersion.ts";

const v = (depth, criticalDepth, date = "2026-01-01T00:00:00Z", cv = "chesscom-v5") => ({
  classificationVersion: cv, eloScale: "chesscom-v2", depth, criticalDepth, date,
});
const order = [v(22), v(14, 22), v(18), v(14, 18), v(14), v(10)];
for (let i = 0; i < order.length - 1; i++) {
  assert.ok(isEvalNewer(order[i], order[i + 1]), `#${i} > #${i + 1}`);
  assert.ok(!isEvalNewer(order[i + 1], order[i]), `#${i + 1} !> #${i}`);
}
assert.ok(isEvalNewer(v(10, undefined, undefined, "chesscom-v6"), v(22)), "Version vor Tiefe");
assert.ok(isEvalNewer(v(18, undefined, "2026-02-01T00:00:00Z"), v(18)), "gleich tief: neuer gewinnt");
// Zusammenfassung (reviewedAt statt date)
assert.ok(isEvalNewer(v(18), { classificationVersion: "chesscom-v5", eloScale: "chesscom-v2", depth: 10, reviewedAt: Date.now() }));
console.log("evalVersion ok");
