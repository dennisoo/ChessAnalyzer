// Compares every opening line with the masters database (Lichess opening explorer, no token needed for masters):
//   node scripts/audit-popularity.mjs [ids...] [--cache <file>] [--club]
// --club: Lichess games rated 1600-1800, rapid+blitz, instead of masters (needs LICHESS_TOKEN)
// TRAINEE_RARE  our own move is rare (< 10 %) while another move is played much more (>= 35 %)
// OPP_UNCOVERED the opponent's most played reply (>= 25 %) is neither the line's move nor answered by a sideline/other line
// Stops along a line once fewer than 30 master games reach the position. Results are cached (rate limit ~1 request/s).
import "./ts-loader.mjs";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";

const { ALL_LINES } = await import("../src/sections/training/openingsFamily.ts");
const { openings } = await import("../src/data/openings.ts");
const nameOf = new Map(openings.map((o) => [o.fen, o.name]));
/** a move that leads to a newly named opening/variation is the line's choice, not a rare move */
const names = (g, san) => {
  const h = new Chess(g.fen());
  h.move(san);
  return !!nameOf.get(h.fen().split(" ")[0]);
};
const args = process.argv.slice(2);
const ci = args.indexOf("--cache");
const CLUB = args.includes("--club");
const CACHE = ci >= 0 ? args[ci + 1] : CLUB ? "scripts/.popularity-club-cache.json" : "scripts/.popularity-cache.json";
if (CLUB && !process.env.LICHESS_TOKEN) throw new Error("--club needs LICHESS_TOKEN");
const ids = args.filter((a, i) => !a.startsWith("--") && (ci < 0 || i !== ci + 1));
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const MIN_GAMES = CLUB ? 500 : 30;

/** the explorer drops some disambiguations ("Nb4" for "Ncb4"): compare without them */
const norm = (san) => san.replace(/^([NBRQK])[a-h1-8](x?[a-h][1-8])/, "$1$2").replace(/[+#]$/, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function stats(uci) {
  const k = uci.join(",");
  if (cache[k]) return cache[k];
  for (let t = 0; ; t++) {
    const res = CLUB
      ? await fetch(`https://explorer.lichess.ovh/lichess?play=${k}&ratings=1600,1800&speeds=blitz,rapid&moves=8&topGames=0&recentGames=0`, { headers: { Authorization: `Bearer ${process.env.LICHESS_TOKEN}` } })
      : await fetch(`https://explorer.lichess.ovh/masters?play=${k}&moves=8&topGames=0`);
    if (res.status === 429) { await sleep(60_000); continue; }
    if (!res.ok) throw new Error(`${res.status} for ${k}`);
    const j = await res.json();
    const total = j.white + j.draws + j.black;
    cache[k] = { total, moves: j.moves.map((m) => ({ san: norm(m.san), n: m.white + m.draws + m.black })) };
    if (Object.keys(cache).length % 20 === 0) writeFileSync(CACHE, JSON.stringify(cache));
    await sleep(CLUB ? 2000 : 1100);
    return cache[k];
  }
}

const lines = ALL_LINES.filter((l) => !ids.length || ids.includes(l.id));
/** all move sequences the trainee knows an answer to, per color */
const known = { white: new Set(), black: new Set() };
for (const l of ALL_LINES) {
  const add = (seq) => seq.forEach((_, i) => known[l.color].add(seq.slice(0, i + 1).map(norm).join(" ")));
  add(l.moves);
  l.sidelines.forEach((s) => add([...l.moves.slice(0, s.atPly), s.move, ...s.reply]));
}
const findings = [];
const pct = (x) => `${Math.round(x * 100)}%`;
/** moves every line of the family (same colour) shares: the opening itself, not a choice to flag */
const defining = (l) => {
  const fam = ALL_LINES.filter((x) => x.family === l.family && x.color === l.color);
  let n = 0;
  while (fam.every((x) => x.moves[n] !== undefined && x.moves[n] === l.moves[n])) n++;
  return fam.length > 1 ? n : Math.min(l.moves.length, 4);
};
for (const l of lines) {
  const def = defining(l);
  const own = l.color === "white" ? 0 : 1;
  const seqs = [{ tag: "main", moves: l.moves }, ...l.sidelines.map((s) => ({ tag: `side ${s.move}`, moves: [...l.moves.slice(0, s.atPly), s.move, ...s.reply], from: s.atPly + 1 }))];
  for (const s of seqs) {
    const g = new Chess();
    const uci = [];
    for (let i = 0; i < s.moves.length; i++) {
      const st = await stats(uci);
      if (st.total < MIN_GAMES) break;
      const share = (san) => (st.moves.find((m) => norm(m.san) === norm(san))?.n ?? 0) / st.total;
      const top = st.moves[0];
      const topTxt = st.moves.slice(0, 3).map((m) => `${m.san} ${pct(m.n / st.total)}`).join(", ");
      const no = `${Math.floor(i / 2) + 1}.${i % 2 ? ".." : ""}`;
      if (i >= (s.from ?? 0)) {
        if (i % 2 === own && i >= def) {
          if (share(s.moves[i]) < 0.1 && !names(g, s.moves[i]) && top && top.n / st.total >= 0.35 && norm(top.san) !== norm(s.moves[i]))
            findings.push(`${l.id} [${s.tag}] TRAINEE_RARE ${no}${s.moves[i]} (${pct(share(s.moves[i]))}, ${st.total} games) - masters: ${topTxt}`);
        } else if (top && norm(top.san) !== norm(s.moves[i]) && top.n / st.total >= 0.25 && !known[l.color].has([...s.moves.slice(0, i), top.san].map(norm).join(" "))) {
          findings.push(`${l.id} [${s.tag}] OPP_UNCOVERED after ${s.moves.slice(0, i).join(" ")}: ${no}${top.san} (${pct(top.n / st.total)}) has no answer; line plays ${s.moves[i]} (${pct(share(s.moves[i]))})`);
        }
      }
      const m = g.move(s.moves[i]);
      uci.push(m.from + m.to + (m.promotion ?? ""));
    }
  }
  console.error(`${l.id} done (${findings.length} findings so far)`);
}
writeFileSync(CACHE, JSON.stringify(cache));
console.log(findings.join("\n"));
console.log(`${lines.length} lines checked, ${findings.length} findings`);
