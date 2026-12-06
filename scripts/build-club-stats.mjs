// Club results per coach choice and rating band from the Lichess opening explorer (CC0 data), rapid + blitz:
//   LICHESS_TOKEN=<personal token> node scripts/build-club-stats.mjs [--dry]
// writes public/openings/club-stats.json (read by repertoire/advice.ts as a tie-breaker; the app works without it).
// The explorer needs a logged-in token. --dry only prints the move sequence used per choice.
import "./ts-loader.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";

const { COACH_REPERTOIRE } = await import("../src/sections/training/repertoire/coachRepertoire.ts");
const { ALL_LINES } = await import("../src/sections/training/openingsFamily.ts");
const { openings } = await import("../src/data/openings.ts");
const { familyOfOpeningName } = await import("../src/lib/openingName.ts");
const nameOf = new Map(openings.map((o) => [o.fen, o.name]));
const dry = process.argv.includes("--dry");
const token = process.env.LICHESS_TOKEN;
if (!dry && !token) throw new Error("Set LICHESS_TOKEN (the explorer needs a logged-in token), or use --dry.");

/** Choices whose first line does not show the choice's own defining moves */
const FIXED = { "beg-vsE4-e5": "e4 e5", "int-vsD4-qgd": "d4 d5 c4 e6", "adv-white-qg": "d4 d5 c4" };

/** Shortest prefix of the choice's first line that the opening book names as the choice's family, as UCI */
const definingMoves = (c) => {
  if (FIXED[c.id]) {
    const g = new Chess();
    const uci = FIXED[c.id].split(" ").map((san) => { const m = g.move(san); return m.from + m.to; });
    return { uci, san: g.history() };
  }
  const line = ALL_LINES.find((l) => l.id === c.lineIds[0]);
  const g = new Chess();
  const uci = [];
  for (const san of line.moves) {
    const m = g.move(san);
    uci.push(m.from + m.to + (m.promotion ?? ""));
    const name = nameOf.get(g.fen().split(" ")[0]);
    if (name && c.families.includes(familyOfOpeningName(name))) return { uci, san: g.history() };
  }
  return { uci: uci.slice(0, 4), san: g.history().slice(0, 4) };
};

const BANDS = { 1200: "1200,1400", 1600: "1600,1800", 2000: "2000,2200" };
const out = {};
for (const c of COACH_REPERTOIRE) {
  const { uci, san } = definingMoves(c);
  console.log(`${c.id}: ${san.join(" ")}`);
  if (dry) continue;
  out[c.id] = {};
  for (const [band, ratings] of Object.entries(BANDS)) {
    const url = `https://explorer.lichess.ovh/lichess?play=${uci.join(",")}&ratings=${ratings}&speeds=blitz,rapid&moves=0&topGames=0&recentGames=0`;
    let res;
    // 429 = rate limit: wait a minute and try again
    while ((res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })).status === 429) {
      console.log("rate limited, waiting 60 s");
      await new Promise((r) => setTimeout(r, 60_000));
    }
    if (!res.ok) throw new Error(`${res.status} for ${c.id}`);
    const { white, draws, black } = await res.json();
    out[c.id][band] = { white, draws, black, games: white + draws + black };
    await new Promise((r) => setTimeout(r, 2000)); // stay under the rate limit
  }
}
if (!dry) {
  mkdirSync("public/openings", { recursive: true });
  writeFileSync("public/openings/club-stats.json", JSON.stringify(out));
  console.log(`club stats for ${Object.keys(out).length} choices written`);
}
