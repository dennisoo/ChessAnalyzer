import { Chess } from "chess.js";
import { chessComId, splitPgnGames } from "@/lib/gameKeys";

export type SharedGame = { pgn: string } | { lichess: string } | { chessCom: string };

/** Text another app shared: a PGN (first game) or a text with a Lichess / Chess.com game link */
export const parseSharedText = (text: string): SharedGame | undefined => {
  const pgn = splitPgnGames(text)[0] ?? "";
  try {
    const game = new Chess();
    game.loadPgn(pgn);
    if (game.history().length) return { pgn };
  } catch {
    // not a PGN, look for a link
  }
  // 8 characters, or 12 for the player's own view of the game
  const lichess = text.match(/lichess\.org\/(?:embed\/)?(?:game\/)?([A-Za-z0-9]{8})(?:[A-Za-z0-9]{4})?(?![A-Za-z0-9])/)?.[1];
  if (lichess) return { lichess };
  const chessCom = chessComId(text);
  return chessCom ? { chessCom } : undefined;
};
