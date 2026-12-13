// Selbsttest der Merge-Regeln des Backup-Imports (src/lib/backupMerge.ts).
// Der volle Round-Trip (Export -> Import in leeres Profil -> Stores vergleichen) läuft im Electron-Harness, siehe README "Backup".
import "./ts-loader.mjs"; // backupMerge imports the evalVersion helper through the "@/" alias
import assert from "node:assert/strict";
const { isSkippedKey, mergeStorageValue, mergeValue, remapGameRefs } = await import("../src/lib/backupMerge.ts");

// Einstellungen (Top-Level-Primitive) bleiben lokal, fehlende Schlüssel kommen dazu
assert.equal(mergeStorageValue('"midnight"', '"forest"'), '"midnight"');
assert.equal(mergeStorageValue("18", "22"), "18");
assert.equal(mergeStorageValue(null, '"forest"'), '"forest"');

// Fortschritt: höherer Wert gewinnt, Neues kommt dazu, Listen ohne Duplikate
assert.deepEqual(
  JSON.parse(mergeStorageValue('{"a":{"stars":1,"done":false},"b":{"stars":3}}', '{"a":{"stars":2,"done":true},"c":{"stars":1}}')),
  { a: { stars: 2, done: false }, b: { stars: 3 }, c: { stars: 1 } }
);
assert.deepEqual(mergeValue([{ t: 1 }, { t: 2 }], [{ t: 2 }, { t: 3 }]), [{ t: 1 }, { t: 2 }, { t: 3 }]);

// Kein Prototype-Pollution über "__proto__" aus der (fremden) Datei
const polluted = mergeValue({}, JSON.parse('{"__proto__":{"x":1},"ok":1}'));
assert.equal(({}).x, undefined);
assert.equal(Object.getPrototypeOf(polluted), Object.prototype);
assert.deepEqual(polluted, { ok: 1 });

// Verweise auf Partie-IDs werden auf die neuen IDs umgeschrieben
const remap = new Map([[5, 105], [7, 7]]);
assert.deepEqual(JSON.parse(remapGameRefs("fixResults", '{"5:12":{"credit":1},"9:3":{"credit":0}}', remap)), {
  "105:12": { credit: 1 },
});
assert.deepEqual(JSON.parse(remapGameRefs("coachProgress", '{"w":{"seen":["5:1","8:2"]}}', remap)), { w: { seen: ["105:1"] } });
assert.deepEqual(JSON.parse(remapGameRefs("reviewedGames", '{"x":{"dbId":5,"white":80}}', remap)), { x: { dbId: 105, white: 80 } });
assert.equal(remapGameRefs("boardColor", '"green"', remap), '"green"');

// Ein Verweis auf eine Partie, die nicht im Backup steht, trifft sonst eine fremde lokale Partie: weg (auch bei leerer Map)
const none = new Map();
assert.deepEqual(JSON.parse(remapGameRefs("fixResults", '{"5:12":{"credit":1},"cc:9":{"credit":0}}', none)), { "cc:9": { credit: 0 } });
assert.deepEqual(JSON.parse(remapGameRefs("coachProgress", '{"w":{"seen":["5:1"]}}', none)), { w: { seen: [] } });
assert.deepEqual(JSON.parse(remapGameRefs("reviewedGames", '{"x":{"dbId":5,"white":80}}', none)), { x: { white: 80 } });

// reviewedGames: pro Partie atomar die bessere Analyse (Version > Tiefe), lokale dbId/endTime bleiben
const rv = (depth, white, extra = {}) => ({ white, black: white - 10, reviewedAt: 1000, depth, classificationVersion: "chesscom-v5", eloScale: "chesscom-v2", countsWhite: { best: depth }, ...extra });
const local = { g: rv(14, 70, { dbId: 3, endTime: 111 }) };
let m = JSON.parse(mergeStorageValue(JSON.stringify(local), JSON.stringify({ g: rv(22, 90, { dbId: 9 }), h: rv(18, 60) }), "reviewedGames"));
assert.deepEqual(m.g, { ...rv(22, 90), dbId: 3, endTime: 111 }, "deeper backup wins whole, no hybrid");
assert.deepEqual(m.h, rv(18, 60));
m = JSON.parse(mergeStorageValue(JSON.stringify({ g: rv(22, 90, { dbId: 3 }) }), JSON.stringify({ g: rv(14, 70, { dbId: 9 }) }), "reviewedGames"));
assert.deepEqual(m.g, rv(22, 90, { dbId: 3 }), "shallower backup changes nothing");
m = JSON.parse(mergeStorageValue(JSON.stringify({ g: rv(14, 70) }), JSON.stringify({ g: { ...rv(10, 50), classificationVersion: "chesscom-v6" } }), "reviewedGames"));
assert.equal(m.g.white, 50, "newer classification version beats depth");

// trainingMateBest: weniger Züge ist besser; Rating-Block atomar (mehr gespielt gewinnt); Fokus/Resume bleiben lokal
m = JSON.parse(mergeStorageValue('{"a":{"moves":9,"stars":1},"b":{"moves":5,"stars":3}}', '{"a":{"moves":6,"stars":2},"b":{"moves":8,"stars":3}}', "trainingMateBest"));
assert.deepEqual(m, { a: { moves: 6, stars: 2 }, b: { moves: 5, stars: 3 } });
const rating = (rd, played) => ({ rating: 1500 + played, rd, vol: 0.06, played, solved: played });
m = JSON.parse(mergeStorageValue(JSON.stringify(rating(55, 200)), JSON.stringify(rating(350, 3)), "trainingPuzzleRating"));
assert.deepEqual(m, rating(55, 200), "rd must not be reset upward");
m = JSON.parse(mergeStorageValue(JSON.stringify(rating(350, 3)), JSON.stringify(rating(60, 150)), "trainingPuzzleRating"));
assert.deepEqual(m, rating(60, 150));
assert.deepEqual(JSON.parse(mergeStorageValue('{"id":"x","value":0.2,"since":5}', '{"id":"y","value":0.9,"since":9}', "weaknessFocus")), { id: "x", value: 0.2, since: 5 });
assert.deepEqual(JSON.parse(mergeStorageValue('{"lessonId":"a","step":1,"points":[1]}', '{"lessonId":"b","step":4,"points":[1,2]}', "courseResume")), { lessonId: "a", step: 1, points: [1] });
assert.deepEqual(
  JSON.parse(mergeStorageValue('{"w":{"choiceId":"c1","lineIds":["a"],"since":5}}', '{"w":{"choiceId":"c2","lineIds":["b"],"since":9},"b":{"choiceId":"d","lineIds":[],"since":1}}', "openingRepertoire")),
  { w: { choiceId: "c1", lineIds: ["a"], since: 5 }, b: { choiceId: "d", lineIds: [], since: 1 } }
);
assert.deepEqual(
  JSON.parse(mergeStorageValue('{"f":{"correct":9,"total":10,"best":9,"at":5}}', '{"f":{"correct":3,"total":4,"best":12,"at":9}}', "openingFinalTest")),
  { f: { correct: 3, total: 4, best: 12, at: 9 } }
);
const rec = (round, lastVisit, k, seen) => ({ title: "t", startedAt: 1, round, lastVisit, baseline: { kind: "x", k, n: 10, g: 2, value: k / 10 }, seen, puzzles: [], checkups: [] });
m = JSON.parse(mergeStorageValue(JSON.stringify({ w: rec(1, 5, 3, ["1:2"]) }), JSON.stringify({ w: rec(2, 4, 7, ["1:3"]) }), "coachProgress"));
assert.deepEqual(m.w.baseline, rec(2, 4, 7, []).baseline, "baseline of one record, not a field-wise max");
assert.deepEqual(m.w.seen, ["1:2", "1:3"]);
// ohne Schlüssel bleibt die generische Regel
assert.deepEqual(JSON.parse(mergeStorageValue('{"a":1}', '{"a":2}')), { a: 2 });

// Caches bleiben draußen
assert.ok(isSkippedKey("iconify0") && isSkippedKey("homeInsightsCache") && isSkippedKey("games-dedupe-v2") && !isSkippedKey("courseProgress"));

console.log("backup merge ok");
