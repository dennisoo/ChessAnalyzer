import { useAtomValue } from "jotai";
import { boardAtom, gameAtom } from "../states";
import { useChessActions } from "@/hooks/useChessActions";
import { useCallback } from "react";
import { ToolbarButton } from "@/components/ToolbarButton";

/** Next move of the loaded game; undefined at its end or inside a variation */
export function useNextMove() {
  const { playMove: playBoardMove } = useChessActions(boardAtom);
  const game = useAtomValue(gameAtom);
  const board = useAtomValue(boardAtom);

  const gameHistory = game.history();
  const boardHistory = board.history();

  const isButtonEnabled =
    boardHistory.length < gameHistory.length &&
    gameHistory.slice(0, boardHistory.length).join() === boardHistory.join();

  const addNextGameMoveToBoard = useCallback(() => {
    if (!isButtonEnabled) return;

    const nextMoveIndex = boardHistory.length;
    const nextMove = game.history({ verbose: true })[nextMoveIndex];
    const comment = game
      .getComments()
      .find((c) => c.fen === nextMove.after)?.comment;

    if (nextMove) {
      playBoardMove({
        from: nextMove.from,
        to: nextMove.to,
        promotion: nextMove.promotion,
        comment,
      });
    }
  }, [isButtonEnabled, boardHistory, game, playBoardMove]);

  return isButtonEnabled ? addNextGameMoveToBoard : undefined;
}

export default function NextMoveButton() {
  const next = useNextMove();
  return (
    <ToolbarButton
      tooltip="Go to next move"
      onClick={() => next?.()}
      icon="ri:arrow-right-s-line"
      disabled={!next}
      iconHeight={30}
    />
  );
}
