// Tactical motif of the first move of an engine line. Pure chess.js, never throws.

import { Chess } from "chess.js";
import type { Color, PieceSymbol, Square } from "chess.js";
import type { Motif } from "./types";

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const FILES = "abcdefgh";
const sq = (f: number, r: number) => (f < 0 || f > 7 || r < 0 || r > 7 ? undefined : ((FILES[f] + (r + 1)) as Square));
const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

const enemyPieces = (chess: Chess, enemy: Color) =>
  chess.board().flat().filter((p) => p && p.color === enemy) as { square: Square; type: PieceSymbol; color: Color }[];

const isBackRank = (square: string, color: Color) => square[1] === (color === "w" ? "1" : "8");

/**
 * Classifies the first move of `pvUci` played from `fen`.
 * `mate` is the line's mate score from the point of view of the side to move in `fen` (positive = the mover mates).
 */
export const detectMotif = (fen: string, pvUci: string[], mate?: number): Motif => {
  try {
    const chess = new Chess(fen);
    const me = chess.turn();
    const enemy: Color = me === "w" ? "b" : "w";
    const first = pvUci[0];
    if (!first) return "other";

    if (mate !== undefined && mate > 0 && mate <= 3) {
      const g = new Chess(fen);
      let last: ReturnType<Chess["move"]> | undefined;
      try {
        for (const u of pvUci.slice(0, mate * 2 - 1)) last = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      } catch {
        // pv not playable to the end -> plain "mate"
      }
      if (last && g.isCheckmate()) {
        const king = g.board().flat().find((p) => p?.type === "k" && p.color === g.turn());
        // king on its own back rank, mated along that rank by a rook/queen (not Scholar's, Fool's or smothered mate)
        const heavy = (last.promotion ?? last.piece) === "r" || (last.promotion ?? last.piece) === "q";
        if (heavy && king && isBackRank(king.square, enemy) && isBackRank(last.to, enemy)) return "backRankMate";
      }
      return "mate";
    }

    const defended = (square: Square) => chess.attackers(square, enemy).length > 0;
    const move = chess.move({ from: first.slice(0, 2), to: first.slice(2, 4), promotion: first[4] });

    if (move.captured && move.captured !== "p" && !move.flags.includes("e")) {
      // defenders of the victim, evaluated on the board before the capture
      // recapturers after the capture (an x-ray defender may only see the square once the capturer has left); a king cannot take a protected piece
      const rec = chess.attackers(move.to, enemy);
      const kingOnly = rec.every((s) => chess.get(s)?.type === "k");
      if (!rec.length || (kingOnly && chess.attackers(move.to, me).length)) return "hangingPiece";
    }

    const own = VALUE[move.promotion ?? move.piece];
    const targets = enemyPieces(chess, enemy).filter(
      (p) => p.type !== "k" && p.type !== "p" && chess.attackers(p.square, me).includes(move.to) && (VALUE[p.type] > own || !defended(p.square))
    );
    // only a check from the moved piece (not a discovered one) makes the king a fork target
    const king = enemyPieces(chess, enemy).find((p) => p.type === "k");
    const givesCheck = !!king && chess.attackers(king.square, me).includes(move.to);
    if (targets.length >= 2 || (givesCheck && targets.length >= 1)) return "fork";

    const type = move.promotion ?? move.piece;
    if (type === "b" || type === "r" || type === "q") {
      const f0 = FILES.indexOf(move.to[0]);
      const r0 = Number(move.to[1]) - 1;
      const dirs = type === "b" ? DIAG : type === "r" ? ORTHO : [...DIAG, ...ORTHO];
      for (const [df, dr] of dirs) {
        let a: { type: PieceSymbol } | undefined;
        let aSq: Square | undefined;
        for (let k = 1; ; k++) {
          const s = sq(f0 + df * k, r0 + dr * k);
          if (!s) break;
          const p = chess.get(s);
          if (!p) continue;
          if (p.color === me) break;
          if (!a) (a = p), (aSq = s);
          else {
            // a pawn in front only counts when the king is behind it; a skewer's back piece must be worth winning (the front piece stepping aside does not count as its defender)
            if (VALUE[p.type] > VALUE[a.type] && (a.type !== "p" || p.type === "k")) return "pin";
            if (VALUE[p.type] < VALUE[a.type] && VALUE[a.type] > own && p.type !== "p" && (VALUE[p.type] > own || !chess.attackers(s, enemy).some((x) => x !== aSq))) return "skewer";
            break;
          }
        }
      }
    }
    return "other";
  } catch {
    return "other";
  }
};
