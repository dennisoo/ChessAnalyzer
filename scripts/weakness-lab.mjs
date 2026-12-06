// Stability lab for the weakness report: node scripts/weakness-lab.mjs <weakness-features.json>
// (export the file in a dev build: Settings -> Debug -> Export weakness features).
// Splits the games by date into an older and a newer half, builds a report for each and prints how stable
// the top findings are: top-5 overlap (Jaccard), rank correlation of shared findings, and what flips.
import { readFileSync } from "node:fs";
import "./ts-loader.mjs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/weakness-lab.mjs <weakness-features.json>");
  process.exit(1);
}
const { buildReport } = await import("../src/sections/home/weaknesses/mine.ts");
const all = JSON.parse(readFileSync(file, "utf8"))
  .filter((g) => g.time)
  .sort((a, b) => a.time - b.time);
const half = Math.floor(all.length / 2);
const parts = { older: all.slice(0, half), newer: all.slice(half), all };
const reports = Object.fromEntries(Object.entries(parts).map(([k, gs]) => [k, buildReport(gs)]));

const TOP = 5;
const ids = (r, n = TOP) => r.weaknesses.slice(0, n).map((w) => w.id);
const jaccard = (a, b) => {
  const A = new Set(a), B = new Set(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  return inter / (new Set([...A, ...B]).size || 1);
};
// Spearman on findings present in both reports (ranks inside the shared set)
const spearman = (a, b) => {
  const shared = a.filter((x) => b.includes(x));
  const n = shared.length;
  if (n < 3) return undefined;
  const ra = shared.map((x) => shared.filter((y) => a.indexOf(y) < a.indexOf(x)).length);
  const rb = shared.map((x) => shared.filter((y) => b.indexOf(y) < b.indexOf(x)).length);
  const d2 = ra.reduce((s, r, i) => s + (r - rb[i]) ** 2, 0);
  return 1 - (6 * d2) / (n * (n * n - 1));
};

for (const [k, r] of Object.entries(reports)) {
  console.log(`\n== ${k}: ${parts[k].length} games, ${r.weaknesses.length} findings`);
  r.weaknesses.slice(0, 10).forEach((w, i) =>
    console.log(`${String(i + 1).padStart(2)}. ${w.id.padEnd(28)} impact ${w.impact.toFixed(3)} rank ${w.rank.toFixed(3)} ${w.confidence.padEnd(6)} ${w.metric}${w.also ? `  also: ${w.also.join(", ")}` : ""}`),
  );
}
const o = reports.older, n = reports.newer;
const allIds = (r) => r.weaknesses.map((w) => w.id);
console.log(`\nTop-${TOP} Jaccard older vs newer: ${jaccard(ids(o), ids(n)).toFixed(2)} (target >= 0.5)`);
const rho = spearman(allIds(o), allIds(n));
console.log(`Rank correlation of shared findings: ${rho === undefined ? "n/a" : rho.toFixed(2)}`);
console.log(`Only in older top ${TOP}: ${ids(o).filter((x) => !ids(n).includes(x)).join(", ") || "-"}`);
console.log(`Only in newer top ${TOP}: ${ids(n).filter((x) => !ids(o).includes(x)).join(", ") || "-"}`);
const causes = reports.all.causes;
const tot = Object.values(causes).reduce((s, x) => s + x, 0);
console.log(`\nErrors by cause (all games): ${Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([c, x]) => `${c} ${Math.round((x / tot) * 100)}%`).join(", ")}`);
console.log(`Repeated positions beyond the cards: ${reports.all.repeats.length}`);
