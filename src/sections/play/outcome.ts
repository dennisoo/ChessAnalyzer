import { Color } from "@/types/enums";
import { Chess } from "chess.js";
import { PlayEnd } from "./states";

/** Result of a finished game (board rules or `playEnd`); undefined while it is still running */
export const getOutcome = (
  game: Chess,
  playEnd?: PlayEnd
): { winner?: Color; termination: string } | undefined => {
  const names = { w: game.getHeaders().White, b: game.getHeaders().Black };
  const won = (winner: Color, by: string) => ({
    winner,
    termination: `${names[winner]} won by ${by}`,
  });

  if (game.isCheckmate())
    return won(game.turn() === "w" ? Color.Black : Color.White, "checkmate");
  if (game.isStalemate()) return { termination: "Draw by stalemate" };
  if (game.isInsufficientMaterial())
    return { termination: "Draw by insufficient material" };
  if (game.isThreefoldRepetition())
    return { termination: "Draw by threefold repetition" };
  if (game.isDraw()) return { termination: "Draw by fifty-move rule" };
  if (!playEnd) return undefined;
  if (playEnd.winner) return won(playEnd.winner, playEnd.reason);
  return {
    termination:
      playEnd.reason === "timeout"
        ? "Draw (timeout vs. insufficient material)"
        : "Draw by agreement",
  };
};
