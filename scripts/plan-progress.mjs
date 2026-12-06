// Update a row of the Progress table in docs/plans/openings-recommendations.md:
//   node scripts/plan-progress.mjs "<phase prefix>" "<status>" [commit]   |  node scripts/plan-progress.mjs --next "<text>"
import { readFileSync, writeFileSync } from "node:fs";
const p = "docs/plans/openings-recommendations.md";
const [a, b, c = ""] = process.argv.slice(2);
const out = readFileSync(p, "utf8").split(/\r?\n/).map((l) => {
  if (a === "--next") return l.startsWith("Next step:") ? `Next step: ${b}` : l;
  const cells = l.split("|").map((x) => x.trim());
  return l.startsWith("| ") && cells[1]?.startsWith(a) ? `| ${cells[1]} | ${b} | ${c || cells[3]} |` : l;
});
writeFileSync(p, out.join("\n"));
