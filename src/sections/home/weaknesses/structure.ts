// Pawn-structure / endgame tags straight from a FEN. Shared by the weakness engine and the
// puzzle filter (?structure=...), so "doubled pawns" means the same thing in both places.

import type { EndgameType, Structure } from "./types";

type Side = "w" | "b";

/** Piece placement as rows[rank 8..1][file a..h], "" = empty, else FEN letter */
const parseBoard = (fen: string): string[][] =>
  fen
    .split(" ")[0]
    .split("/")
    .map((row) => row.replace(/\d/g, (d) => " ".repeat(Number(d))).split("").map((c) => (c === " " ? "" : c)));

/** Pawn files with ranks (1..8) per side */
const pawns = (board: string[][], side: Side) => {
  const res: { file: number; rank: number }[] = [];
  board.forEach((row, r) => row.forEach((c, f) => c === (side === "w" ? "P" : "p") && res.push({ file: f, rank: 8 - r })));
  return res;
};

const isPassed = (p: { file: number; rank: number }, side: Side, opp: { file: number; rank: number }[]) =>
  !opp.some((o) => Math.abs(o.file - p.file) <= 1 && (side === "w" ? o.rank > p.rank : o.rank < p.rank));

const kingFile = (board: string[][], side: Side) => {
  for (const row of board) {
    const f = row.indexOf(side === "w" ? "K" : "k");
    if (f >= 0) return f;
  }
  return 4;
};

/** Structure tags from the point of view of `side` */
export const structuresOf = (fen: string, side: Side): Structure[] => {
  const board = parseBoard(fen);
  const opp: Side = side === "w" ? "b" : "w";
  const mine = pawns(board, side);
  const theirs = pawns(board, opp);
  const files = Array(8).fill(0);
  mine.forEach((p) => files[p.file]++);
  const tags: Structure[] = [];

  if (files.some((n) => n >= 2)) tags.push("doubled");
  if (mine.some((p) => !files[p.file - 1] && !files[p.file + 1])) tags.push("isolated");
  // Backward: no own pawn on a neighbouring file level with or behind it, and the stop square is covered by an enemy pawn
  const dir = side === "w" ? 1 : -1;
  if (
    mine.some(
      (p) =>
        (files[p.file - 1] || files[p.file + 1]) &&
        !mine.some((q) => Math.abs(q.file - p.file) === 1 && (side === "w" ? q.rank <= p.rank : q.rank >= p.rank)) &&
        theirs.some((o) => Math.abs(o.file - p.file) === 1 && o.rank === p.rank + 2 * dir)
    )
  )
    tags.push("backward");
  if (mine.some((p) => isPassed(p, side, theirs))) tags.push("passed");
  if (theirs.some((p) => isPassed(p, opp, mine))) tags.push("oppPassed");

  const hasQueens = board.some((row) => row.includes("Q") || row.includes("q"));
  const wk = kingFile(board, "w");
  const bk = kingFile(board, "b");
  if (hasQueens && ((wk >= 5 && bk <= 2) || (wk <= 2 && bk >= 5))) tags.push("oppositeCastling");
  return tags;
};

/** Endgame type by the non-pawn material left; undefined when it is not an endgame (> 6 pieces) */
export const endgameTypeOf = (fen: string): EndgameType | undefined => {
  const placement = fen.split(" ")[0];
  const pieces = placement.replace(/[^nbrqNBRQ]/g, "");
  if (pieces.length > 6) return undefined;
  if (!pieces.length) return "pawn";
  const kinds = new Set(pieces.toLowerCase());
  if (kinds.size === 1 && kinds.has("r")) return "rook";
  if (kinds.size === 1 && kinds.has("q")) return "queen";
  if ([...kinds].every((k) => k === "n" || k === "b")) return "minor";
  return "mixed";
};

export const STRUCTURE_LABELS: Record<Structure, string> = {
  doubled: "Doubled pawns",
  isolated: "Isolated pawns",
  backward: "Backward pawns",
  passed: "Your passed pawn",
  oppPassed: "Opponent's passed pawn",
  oppositeCastling: "Opposite-side castling",
};

export const ENDGAME_LABELS: Record<EndgameType, string> = {
  pawn: "Pawn endgames",
  rook: "Rook endgames",
  minor: "Minor-piece endgames",
  queen: "Queen endgames",
  mixed: "Mixed endgames",
};
