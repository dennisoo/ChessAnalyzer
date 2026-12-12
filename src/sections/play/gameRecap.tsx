import { useRef } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import {
  gameAtom,
  isGameInProgressAtom,
  playEndAtom,
  timeControlAtom,
} from "./states";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Color } from "@/types/enums";
import { setGameHeaders } from "@/lib/chess";
import { useGameDatabase } from "@/hooks/useGameDatabase";
import { useChessActions } from "@/hooks/useChessActions";
import { useRouter } from "next/router";
import { getOutcome } from "./outcome";
import { BIG_BUTTON_SX } from "./gameInProgress";
import { isPhone, phoneBarSx } from "@/lib/phone";

export default function GameRecap() {
  const game = useAtomValue(gameAtom);
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const playEnd = useAtomValue(playEndAtom);
  const timeControl = useAtomValue(timeControlAtom);
  const setPlayEnd = useSetAtom(playEndAtom);
  const { reset } = useChessActions(gameAtom);
  const { addGame } = useGameDatabase();
  const router = useRouter();
  const saving = useRef(false); // a double click must not save the game twice

  const outcome = getOutcome(game, playEnd);
  if (isGameInProgress || !game.history().length || !outcome) return null;

  const handleOpenGameAnalysis = async () => {
    if (saving.current) return;
    saving.current = true;
    setGameHeaders(game);
    game.setHeader(
      "Result",
      outcome.winner
        ? outcome.winner === Color.White
          ? "1-0"
          : "0-1"
        : "1/2-1/2"
    );
    game.setHeader("Termination", outcome.termination);
    if (timeControl.base)
      game.setHeader("TimeControl", `${timeControl.base}+${timeControl.inc}`);
    const gameId = await addGame(game);

    router.push({ pathname: "/", query: { gameId } });
  };

  const handleNewGame = () => {
    setPlayEnd(undefined);
    reset();
  };

  return (
    <Stack gap={1.5} sx={isPhone() ? { ...phoneBarSx, mx: -1.5, mb: -1.5, p: 1 } : undefined}>
      <Typography
        fontFamily="var(--ca-heading-font)"
        fontWeight={800}
        fontSize="1.1rem"
      >
        {outcome.termination}
      </Typography>
      <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1.5}>
        <Button variant="contained" onClick={handleOpenGameAnalysis} sx={BIG_BUTTON_SX}>
          Analyze this game
        </Button>
        <Button variant="outlined" onClick={handleNewGame} sx={BIG_BUTTON_SX}>
          New game
        </Button>
      </Box>
    </Stack>
  );
}
