import { Box, Button } from "@mui/material";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  clocksAtom,
  coachLineAtom,
  gameAtom,
  hintAtom,
  isGameInProgressAtom,
  playEndAtom,
  playerColorAtom,
  playEvalAtom,
  playModeAtom,
  trainingEvalsAtom,
} from "./states";
import { Icon } from "@/components/icon";
import { moveLineUciToSan } from "@/lib/chess";
import { useEffect, useRef, useState } from "react";
import UndoMoveButton from "./undoMoveButton";
import { isPhone } from "@/lib/phone";
import { getOutcome } from "./outcome";
import { CoachLineKey, coachLine } from "@/lib/playCoach";
import { Color } from "@/types/enums";
import { play } from "@/lib/sounds";
import ClockBox from "@/components/board/clockBox";

/** Shared by all game buttons (actions and game over): same height and text size */
export const BIG_BUTTON_SX = { minHeight: 48, fontSize: "1rem", whiteSpace: "nowrap" } as const;

/** Phone: all actions in one row, icon above the label */
const phoneRowSx = {
  width: "100%",
  gridAutoFlow: "column",
  gridAutoColumns: "minmax(0, 1fr)",
  "& .MuiButton-root": { flexDirection: "column", minWidth: 0, minHeight: 52, px: 0.5, py: 0.25, fontSize: "0.8rem", lineHeight: 1.2 },
  "& .MuiButton-startIcon": { m: 0 },
} as const;

const DRAW_COOLDOWN_PLIES = 8;
const DRAW_MIN_PLIES = 20;
const PIECE_NAMES: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

/** Clock shown in a player row at the board; the side to move is highlighted */
export function PlayClock({ color }: { color: Color }) {
  const game = useAtomValue(gameAtom);
  const ms = useAtomValue(clocksAtom)[color];
  const running = useAtomValue(isGameInProgressAtom);
  const active = running && game.turn() === color;
  return <ClockBox color={color} ms={ms} active={active} dimmed={running && !active} />;
}

export default function GameInProgress() {
  const game = useAtomValue(gameAtom);
  const [isGameInProgress, setIsGameInProgress] = useAtom(isGameInProgressAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const mode = useAtomValue(playModeAtom);
  const evals = useAtomValue(trainingEvalsAtom);
  const [hint, setHint] = useAtom(hintAtom);
  const playEval = useAtomValue(playEvalAtom);
  const [playEnd, setPlayEnd] = useAtom(playEndAtom);
  const setCoachLine = useSetAtom(coachLineAtom);
  const [lastOfferPly, setLastOfferPly] = useState(-DRAW_COOLDOWN_PLIES);
  const wasRunning = useRef(false);

  const plies = game.history().length;
  const coachColor = playerColor === Color.White ? Color.Black : Color.White;

  useEffect(() => {
    if (game.isGameOver()) setIsGameInProgress(false);
  }, [game, setIsGameInProgress]);

  // Coach reacts once when the game ends
  useEffect(() => {
    // Resign/flag/agreed draw: no board move ends the game, so its end sound plays here
    if (wasRunning.current && !isGameInProgress && playEnd) play("gameEnd", false);
    if (
      wasRunning.current &&
      !isGameInProgress &&
      playEnd?.reason !== "agreement"
    ) {
      const winner = getOutcome(game, playEnd)?.winner;
      const key: CoachLineKey = !winner
        ? "draw"
        : winner === playerColor
          ? "lost"
          : playEnd?.reason === "resignation"
            ? "resign"
            : playEnd?.reason === "timeout"
              ? "timeout"
              : "won";
      setCoachLine(coachLine(key));
    }
    wasRunning.current = isGameInProgress;
    if (!isGameInProgress) setLastOfferPly(-DRAW_COOLDOWN_PLIES);
  }, [isGameInProgress, game, playEnd, playerColor, setCoachLine]);

  if (!isGameInProgress) return null;

  const handleResign = () => {
    setPlayEnd({ winner: coachColor, reason: "resignation" });
    setIsGameInProgress(false);
  };

  const handleOfferDraw = () => {
    setLastOfferPly(plies);
    const line = playEval?.line;
    // line is White's view; the coach takes the draw unless it is better by more than half a pawn
    const sign = coachColor === Color.White ? 1 : -1;
    const accepts =
      plies >= DRAW_MIN_PLIES &&
      playEval?.fen === game.fen() &&
      (line?.mate !== undefined ? line.mate * sign < 0 : line?.cp !== undefined && line.cp * sign <= 50);
    if (!accepts) {
      setCoachLine(coachLine("drawDeclined"));
      return;
    }
    setCoachLine(coachLine("drawAccepted"));
    setPlayEnd({ reason: "agreement" });
    setIsGameInProgress(false);
  };

  const best = evals[game.fen()]?.lines?.[0]?.pv?.[0];
  const userToMove = game.turn() === playerColor;
  const handleHint = () => {
    if (!best) return;
    const fen = game.fen();
    const san = moveLineUciToSan(fen)(best);
    if (hint?.fen === fen) {
      setHint({ fen, uci: best, full: true });
      setCoachLine({ text: `Play ${san}. Look at the arrow.`, mood: "happy" });
      return;
    }
    const piece = game.get(best.slice(0, 2) as Parameters<typeof game.get>[0]);
    setHint({ fen, uci: best, full: false });
    setCoachLine({
      text: `Hint: look at your ${PIECE_NAMES[piece?.type ?? "p"]} on ${best.slice(0, 2)}. Ask again to see the move.`,
      mood: "neutral",
    });
  };

  const canOfferDraw =
    game.turn() === playerColor && plies - lastOfferPly >= DRAW_COOLDOWN_PLIES;

  return (
    // fixed 2x2 grid: label changes and the takeback button never move anything
    <Box
      display="grid"
      gridTemplateColumns={isPhone() ? undefined : "1fr 1fr"}
      gap={isPhone() ? 1 : 1.5}
      sx={isPhone() ? phoneRowSx : undefined}
    >
      <Button
        variant="outlined"
        onClick={handleOfferDraw}
        disabled={!canOfferDraw}
        sx={BIG_BUTTON_SX}
        startIcon={<Icon icon="mdi:handshake-outline" width={22} />}
      >
        Offer draw
      </Button>
      {mode === "training" && (
        <Button
          variant="contained"
          onClick={handleHint}
          disabled={!userToMove || !best}
          sx={BIG_BUTTON_SX}
          startIcon={<Icon icon="mdi:lightbulb-on-outline" width={22} />}
        >
          {hint?.fen === game.fen() && !hint.full ? "Show move" : "Hint"}
        </Button>
      )}
      {mode !== "challenge" && <UndoMoveButton />}
      <Button
        variant="outlined"
        onClick={handleResign}
        sx={BIG_BUTTON_SX}
        startIcon={<Icon icon="mdi:flag-outline" width={22} />}
      >
        Resign
      </Button>
    </Box>
  );
}
