import { Button } from "@mui/material";
import { coachLineAtom, gameAtom, playerColorAtom } from "./states";
import { useAtomValue, useSetAtom } from "jotai";
import { useChessActions } from "@/hooks/useChessActions";
import { Color } from "@/types/enums";
import { Icon } from "@/components/icon";
import { BIG_BUTTON_SX } from "./gameInProgress";

export default function UndoMoveButton() {
  const game = useAtomValue(gameAtom);
  const { goToMove, undoMove } = useChessActions(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const setCoachLine = useSetAtom(coachLineAtom);

  const handleClick = () => {
    const gameHistory = game.history();
    const turnColor = game.turn();
    if (
      (turnColor === "w" && playerColor === Color.White) ||
      (turnColor === "b" && playerColor === Color.Black)
    ) {
      if (gameHistory.length < 2) return;
      goToMove(gameHistory.length - 2, game);
    } else {
      if (!gameHistory.length) return;
      undoMove();
    }
    setCoachLine({ text: "Your move.", mood: "neutral" });
  };

  return (
    <Button
      variant="outlined"
      onClick={handleClick}
      disabled={game.history().length < (game.turn() === playerColor ? 2 : 1)}
      sx={BIG_BUTTON_SX}
      startIcon={<Icon icon="mdi:undo-variant" width={22} />}
    >
      Takeback
    </Button>
  );
}
