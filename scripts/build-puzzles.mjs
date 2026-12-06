// Builds a bundled offline puzzle subset from the Lichess puzzle database.
// Source:  https://database.lichess.org/lichess_db_puzzle.csv.zst
// License: CC0
// Rerun:   node scripts/build-puzzles.mjs
// Output:  public/puzzles/lichess-puzzles.csv  (id,fen,moves,rating,themes)
import https from 'node:https';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const URL_SRC = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'puzzles', 'lichess-puzzles.csv');
const MIN_B = 400, MAX_B = 3000, STEP = 100, PER_BUCKET = 1300, MAX_ROWS = 2_000_000;
const NB = (MAX_B - MIN_B) / STEP + 1; // 27 buckets, last one is 3000+

const buckets = Array.from({ length: NB }, () => []);
let full = 0, rowsRead = 0, bytes = 0, done = false, tail = '', header = true;

const bucketOf = (r) => Math.min(NB - 1, Math.max(0, Math.floor((r - MIN_B) / STEP)));

function handleLine(line) {
  if (header) { header = false; return; }
  if (!line) return;
  rowsRead++;
  const c = line.split(',');
  if (c.length < 10 || c.length > 11) return; // source added an 11th DailyDate column
  const rating = +c[3];
  if (!(+c[4] <= 90 && +c[5] >= 85 && +c[6] >= 300) || !Number.isFinite(rating)) return;
  const b = buckets[bucketOf(rating)];
  if (b.length >= PER_BUCKET) return;
  b.push({ rating, line: `${c[0]},${c[1]},${c[2]},${c[3]},${c[7]}` });
  if (b.length === PER_BUCKET) full++;
}

function finish(req, zs) {
  if (done) return;
  done = true;
  req.destroy(); zs.destroy();
  const all = buckets.flat().sort((a, b) => a.rating - b.rating);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, 'id,fen,moves,rating,themes\n' + all.map((p) => p.line).join('\n') + '\n');
  console.log(`rows read: ${rowsRead}`);
  console.log(`compressed bytes downloaded: ${bytes}`);
  console.log(`puzzles written: ${all.length}`);
  buckets.forEach((b, i) => console.log(`bucket ${MIN_B + i * STEP}${i === NB - 1 ? '+' : ''}: ${b.length}${b.length < PER_BUCKET ? ' (underfilled)' : ''}`));
  console.log(`output size: ${fs.statSync(OUT).size} bytes`);
}

https.get(URL_SRC, (res) => {
  if (res.statusCode !== 200) { console.error('HTTP ' + res.statusCode); process.exit(1); }
  const zs = zlib.createZstdDecompress();
  res.on('data', (d) => { bytes += d.length; });
  res.pipe(zs);
  zs.on('data', (chunk) => {
    if (done) return;
    const lines = (tail + chunk.toString('utf8')).split('\n');
    tail = lines.pop();
    for (const l of lines) {
      handleLine(l.replace(/\r$/, ''));
      if (full === NB || rowsRead >= MAX_ROWS) return finish(res, zs);
    }
  });
  zs.on('end', () => { handleLine(tail); finish(res, zs); });
  zs.on('error', (e) => { if (!done) { console.error(e); process.exit(1); } });
}).on('error', (e) => { console.error(e); process.exit(1); });
