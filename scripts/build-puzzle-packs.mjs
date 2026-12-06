// Builds lazy-loaded puzzle packs (per theme, per opening family) from the full Lichess puzzle database.
// Source:  https://database.lichess.org/lichess_db_puzzle.csv.zst
// License: CC0
// Rerun:   node scripts/build-puzzle-packs.mjs
// Output:  public/puzzles/themes/<theme>.csv, public/puzzles/openings/<slug>.csv, public/puzzles/packs.json
// Then run: node scripts/dedupe-puzzle-packs.mjs (drops base duplicates, writes pool sizes)
import https from 'node:https';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_SRC = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'puzzles');
const THEMES = `opening middlegame endgame fork pin skewer hangingPiece discoveredAttack doubleCheck mate mateIn1 mateIn2 mateIn3
backRankMate smotheredMate trappedPiece deflection attraction sacrifice quietMove defensiveMove advantage crushing advancedPawn promotion
rookEndgame pawnEndgame bishopEndgame knightEndgame queenEndgame queenRookEndgame kingsideAttack queensideAttack intermezzo xRayAttack
zugzwang exposedKing capturingDefender clearance interference`.split(/\s+/);
const MIN_B = 400, MAX_B = 2800, STEP = 100, NB = (MAX_B - MIN_B) / STEP + 1; // last bucket is 2800+
const PER_THEME = 55, PER_OPENING = 35;

const slugOf = (f) => f.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Lichess tags drop apostrophes ("Kings_Gambit"), so normalise both sides the same way
const keyOf = (s) => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const src = fs.readFileSync(path.join(ROOT, 'src', 'sections', 'training', 'openingFamilies.ts'), 'utf8');
const FAMILIES = [...src.matchAll(/^\s*family:\s*"([^"]+)"/gm)].map((m) => m[1]);
const famByKey = new Map(FAMILIES.map((f) => [keyOf(f), slugOf(f)]));
const ALIASES = {
  'alekhine-defense': 'alekhine-s-defense',
  'semi-slav-defense': 'slav-defense',
  'russian-game': 'petrov-s-defense',
  'kings-gambit-accepted': 'king-s-gambit',
  'kings-gambit-declined': 'king-s-gambit',
  'queens-pawn-game': 'queen-s-pawn-opening',
  'queens-gambit-accepted': 'queen-s-gambit',
  'queens-gambit-declined': 'queen-s-gambit',
  'queens-gambit': 'queen-s-gambit',
};
for (const [k, v] of Object.entries(ALIASES)) famByKey.set(k, v);
// make sure alias targets are real slugs of the app's families
const slugs = new Set(FAMILIES.map(slugOf));
for (const v of famByKey.values()) if (!slugs.has(v)) throw new Error('alias target is not a family slug: ' + v);

const mk = () => Array.from({ length: NB }, () => []);
const themeB = Object.fromEntries(THEMES.map((t) => [t, mk()]));
const openB = Object.fromEntries([...slugs].map((s) => [s, mk()]));
const bucketOf = (r) => Math.min(NB - 1, Math.max(0, Math.floor((r - MIN_B) / STEP)));
const unknownTags = new Map();

let rows = 0, kept = 0, tail = '', header = true;

function handleLine(line) {
  if (header) { header = false; return; }
  if (!line) return;
  rows++;
  const c = line.split(',');
  if (c.length < 10 || c.length > 11) return;
  const rating = +c[3];
  if (!(+c[4] <= 90 && +c[5] >= 85 && +c[6] >= 300) || !Number.isFinite(rating)) return;
  kept++;
  const b = bucketOf(rating);
  const out = { rating, line: `${c[0]},${c[1]},${c[2]},${c[3]},${c[7]}` };
  for (const t of c[7].split(' ')) {
    const arr = themeB[t]?.[b];
    if (arr && arr.length < PER_THEME) arr.push(out);
  }
  const tag = c[9].split(' ')[0];
  if (tag) {
    const slug = famByKey.get(keyOf(tag));
    if (slug) { const arr = openB[slug][b]; if (arr.length < PER_OPENING) arr.push(out); }
    else unknownTags.set(keyOf(tag), (unknownTags.get(keyOf(tag)) ?? 0) + 1);
  }
}

function write(dir, name, buckets) {
  const all = buckets.flat().sort((a, b) => a.rating - b.rating);
  if (!all.length) return 0;
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.writeFileSync(path.join(OUT, dir, name + '.csv'), 'id,fen,moves,rating,themes\n' + all.map((p) => p.line).join('\n') + '\n');
  return all.length;
}

function finish() {
  const themes = {}, openings = {};
  let bytes = 0;
  for (const t of THEMES) themes[t] = write('themes', t, themeB[t]);
  for (const s of slugs) openings[s] = write('openings', s, openB[s]);
  fs.writeFileSync(
    path.join(OUT, 'packs.json'),
    JSON.stringify({ source: URL_SRC, license: 'CC0', built: new Date().toISOString().slice(0, 10), themes, openings }, null, 1) + '\n'
  );
  for (const d of ['themes', 'openings']) for (const f of fs.readdirSync(path.join(OUT, d))) bytes += fs.statSync(path.join(OUT, d, f)).size;
  console.log(`rows read: ${rows}, passed quality filter: ${kept}`);
  console.log('themes:', JSON.stringify(themes));
  console.log('openings:', JSON.stringify(openings));
  console.log('families without puzzles:', FAMILIES.filter((f) => !openings[slugOf(f)]).join(', ') || 'none');
  console.log('top unmatched opening tags:', [...unknownTags].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => `${k}:${n}`).join(' '));
  console.log(`total pack size: ${(bytes / 1048576).toFixed(2)} MB`);
}

https.get(URL_SRC, (res) => {
  if (res.statusCode !== 200) { console.error('HTTP ' + res.statusCode); process.exit(1); }
  const zs = zlib.createZstdDecompress();
  res.pipe(zs);
  zs.on('data', (chunk) => {
    const lines = (tail + chunk.toString('utf8')).split('\n');
    tail = lines.pop();
    for (const l of lines) handleLine(l.replace(/\r$/, ''));
  });
  zs.on('end', () => { handleLine(tail); finish(); });
  zs.on('error', (e) => { console.error(e); process.exit(1); });
}).on('error', (e) => { console.error(e); process.exit(1); });
