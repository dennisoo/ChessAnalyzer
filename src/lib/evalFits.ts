import { Chess } from "chess.js";
import { uciMoveParams } from "@/lib/chess";
import type { GameEval } from "@/types/eval";

/**
 * Does a stored analysis belong to this game? One position per FEN (start included), and the
 * engine's first move in each position must be legal there. An analysis of another game
 * (written onto the wrong row by the old truncated Chess.com ids) fails at once.
 */
export const evalFitsGame = (ev: Pick<GameEval, "positions"> | undefined, pgn: string): boolean => {
  if (!ev?.positions?.length) return false;
  const g = new Chess();
  try {
    g.loadPgn(pgn);
  } catch {
    return false;
  }
  const moves = g.history({ verbose: true });
  if (ev.positions.length !== moves.length + 1) return false;
  return moves.every((m, i) => {
    const uci = ev.positions[i]?.lines?.[0]?.pv?.[0];
    if (!uci) return true;
    try {
      new Chess(m.before).move(uciMoveParams(uci));
      return true;
    } catch {
      return false;
    }
  });
};
