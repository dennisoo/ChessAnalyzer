// Exact retrograde solver for K+Q vs K and K+R vs K (3 pieces, 64^3 x 2 positions), computed lazily once.
// Values are plies to mate under best play on both sides (white to move: odd, black to move: even); 0 = unsolved/draw.
type Kind = "q" | "r";
interface Table {
  w: Uint8Array;
  b: Uint8Array;
}
const cache: Partial<Record<Kind, Table>> = {};
const idx = (wk: number, bk: number, p: number) => (wk * 64 + bk) * 64 + p;
const adj = (a: number, b: number) => Math.abs((a & 7) - (b & 7)) <= 1 && Math.abs((a >> 3) - (b >> 3)) <= 1;
const KING_D: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const ROOK_D = KING_D.slice(0, 4);

const dirsOf = (kind: Kind) => (kind === "q" ? KING_D : ROOK_D);
/** Squares the piece attacks, sliders stopped by the blockers (the first blocker is attacked too). */
function pieceAttacks(kind: Kind, p: number, blockers: number[]): number[] {
  const out: number[] = [];
  for (const [df, dr] of dirsOf(kind)) {
    let f = (p & 7) + df,
      r = (p >> 3) + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8) {
      const s = f + r * 8;
      out.push(s);
      if (blockers.includes(s)) break;
      f += df;
      r += dr;
    }
  }
  return out;
}
const kingSquares = (k: number) =>
  KING_D.map(([df, dr]) => [(k & 7) + df, (k >> 3) + dr]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => f + r * 8);

/** Black king moves from a black-to-move position: target squares (p itself = capture of the piece). */
function blackMoves(kind: Kind, wk: number, bk: number, p: number): number[] {
  const att = pieceAttacks(kind, p, [wk]); // black king removed from blockers: it cannot hide behind itself
  return kingSquares(bk).filter((s) => s !== wk && !adj(s, wk) && (s === p ? true : !att.includes(s)));
}
/** White moves as [wk, p] results (white to move, legal by construction: only the black king could give check). */
function whiteMoves(kind: Kind, wk: number, bk: number, p: number): [number, number][] {
  const out: [number, number][] = [];
  for (const s of kingSquares(wk)) if (s !== p && s !== bk && !adj(s, bk)) out.push([s, p]);
  for (const s of pieceAttacks(kind, p, [wk, bk])) if (s !== wk && s !== bk) out.push([wk, s]);
  return out;
}

function solve(kind: Kind): Table {
  const N = 64 ** 3;
  const w = new Uint8Array(N);
  const b = new Uint8Array(N);
  const valid: number[] = []; // position indices with distinct squares and non-adjacent kings
  for (let wk = 0; wk < 64; wk++)
    for (let bk = 0; bk < 64; bk++)
      for (let p = 0; p < 64; p++) if (wk !== bk && p !== wk && p !== bk && !adj(wk, bk)) valid.push(idx(wk, bk, p));
  // Successor lists computed once (flat, fixed stride), so the ~30 passes below are plain array scans
  const WS = 35, BS = 8; // queen 27 + king 8 = 35 White moves at most
  const wSucc = new Int32Array(N * WS);
  const wCnt = new Uint8Array(N); // 255 = illegal (black in check with white to move)
  const bSucc = new Int32Array(N * BS); // -1 = black captures the piece (draw)
  const bCnt = new Uint8Array(N);
  for (const i of valid) {
    const p = i & 63, bk = (i >> 6) & 63, wk = i >> 12;
    const check = pieceAttacks(kind, p, [wk]).includes(bk);
    const bm = blackMoves(kind, wk, bk, p);
    bCnt[i] = bm.length;
    bm.forEach((sq, j) => (bSucc[i * BS + j] = sq === p ? -1 : idx(wk, sq, p)));
    if (check && !bm.length) b[i] = 1; // mated: plies = value - 1
    if (check) { wCnt[i] = 255; continue; }
    const wm = whiteMoves(kind, wk, bk, p);
    if (wm.length > WS) throw new Error("basicMateTable: White move buffer overflow");
    wCnt[i] = wm.length;
    wm.forEach(([nwk, np], j) => (wSucc[i * WS + j] = idx(nwk, bk, np)));
  }
  for (let ply = 1; ; ply++) {
    let changed = false;
    if (ply % 2 === 1) {
      for (const i of valid) {
        if (w[i] || wCnt[i] === 255) continue;
        for (let j = 0; j < wCnt[i]; j++)
          if (b[wSucc[i * WS + j]] === ply) {
            w[i] = ply + 1;
            changed = true;
            break;
          }
      }
    } else {
      for (const i of valid) {
        const n = bCnt[i];
        if (b[i] || !n) continue; // solved, or mate/stalemate
        let worst = 0;
        for (let j = 0; j < n; j++) {
          const t = bSucc[i * BS + j];
          const v = t < 0 ? 0 : w[t]; // capture = draw, unsolved = draw
          if (!v) { worst = 0; break; }
          if (v > worst) worst = v;
        }
        if (worst === ply) {
          b[i] = ply + 1;
          changed = true;
        }
      }
    }
    if (!changed && ply > 2) break;
  }
  return { w, b };
}
const table = (kind: Kind) => (cache[kind] ??= solve(kind));

interface Pos {
  kind: Kind;
  wk: number;
  bk: number;
  p: number;
  white: boolean;
}
function parse(fen: string): Pos | null {
  const [board, turn] = fen.split(" ");
  let wk = -1, bk = -1, p = -1, n = 0, kind: Kind | null = null;
  const rows = board.split("/");
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of rows[7 - r]) {
      if (/\d/.test(ch)) f += +ch;
      else {
        const s = f++ + r * 8;
        if (ch === "K") wk = s;
        else if (ch === "k") bk = s;
        else if (ch === "Q" || ch === "R") { p = s; kind = ch.toLowerCase() as Kind; n++; }
        else return null;
      }
    }
  }
  return wk < 0 || bk < 0 || n !== 1 || !kind ? null : { kind, wk, bk, p, white: turn === "w" };
}

/** Distance to mate in full moves (white's moves), or null if not K+Q/K+R vs K or not a win. */
export function mateDistance(fen: string): number | null {
  const pos = parse(fen);
  if (!pos) return null;
  const t = table(pos.kind);
  const i = idx(pos.wk, pos.bk, pos.p);
  const v = pos.white ? t.w[i] : t.b[i];
  if (!v) return null;
  return Math.ceil((v - 1) / 2); // plies = v-1
}

const sqName = (s: number) => "abcdefgh"[s & 7] + ((s >> 3) + 1);
/** Black's move (UCI) that maximizes the distance to mate (random among ties; a capture or stalemate counts as best). */
export function bestDefenceUci(fen: string): string | null {
  const pos = parse(fen);
  if (!pos || pos.white) return null;
  const { kind, wk, bk, p } = pos;
  const t = table(kind);
  let best = -1;
  let picks: number[] = [];
  for (const s of blackMoves(kind, wk, bk, p)) {
    const v = s === p ? 999 : t.w[idx(wk, s, p)] || 999;
    if (v > best) { best = v; picks = [s]; } else if (v === best) picks.push(s);
  }
  if (!picks.length) return null;
  return sqName(bk) + sqName(picks[Math.floor(Math.random() * picks.length)]);
}
