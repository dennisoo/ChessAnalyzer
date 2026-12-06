import { Color } from "@/types/enums";
import { Player } from "@/types/game";
import { Grid2 as Grid, Stack, Typography } from "@mui/material";
import PlayerAvatar from "@/components/playerAvatar";
import CapturedPieces from "./capturedPieces";
import { PrimitiveAtom, useAtomValue } from "jotai";
import { Chess } from "chess.js";
import { useMemo } from "react";
import ClockBox from "./clockBox";

export interface Props {
  player: Player;
  color: Color;
  gameAtom: PrimitiveAtom<Chess>;
  /** true: geschlagene Figuren nicht anzeigen */
  hideCapturedPieces?: boolean;
}

export default function PlayerHeader({ color, player, gameAtom, hideCapturedPieces = false }: Props) {
  const game = useAtomValue(gameAtom);

  const gameFen = game.fen();

  // Last clock of this side: from its latest move, before its first move the start time (TimeControl header)
  const clockMs = useMemo(() => {
    const history = game.history({ verbose: true });
    const last = [...history].reverse().find((m) => m.color === color);
    if (last) return getClockMs(game.getComments().find(({ fen }) => fen === last.after)?.comment);
    // shortcut: a game with TimeControl but no %clk comments shows the start time until the first move
    const base = parseInt(game.getHeaders().TimeControl ?? "", 10);
    return base > 0 ? base * 1000 : undefined;
  }, [game, color]);
  const active = clockMs !== undefined && game.turn() === color && !game.isGameOver();

  return (
    <Grid
      container
      justifyContent="space-between"
      alignItems="center"
      size={12}
    >
      <Stack direction="row">
        {player.avatar ?? <PlayerAvatar src={player.avatarUrl} name={player.name} size={40} radius={4} />}

        <Stack marginLeft={1}>
          <Stack direction="row">
            <Typography
              fontSize="0.95rem"
              fontWeight={600}
            >
              {player.name}
            </Typography>

            {player.rating && (
              <Typography
                marginLeft={0.5}
                fontSize="0.95rem"
                fontWeight={500}
                sx={{ opacity: 0.65 }}
              >
                ({player.rating})
              </Typography>
            )}
          </Stack>

          {!hideCapturedPieces && <CapturedPieces fen={gameFen} color={color} />}
        </Stack>
      </Stack>

      {player.clock ??
        (clockMs !== undefined && <ClockBox color={color} ms={clockMs} active={active} dimmed={!active} />)}
    </Grid>
  );
}

const getClockMs = (comment: string | undefined) => {
  const match = comment?.match(/\[%clk (\d+):(\d+):(\d+)(?:\.(\d*))?\]/);
  if (!match) return undefined;
  const [, h, m, sec, frac] = match;
  return ((+h * 60 + +m) * 60 + +sec) * 1000 + (frac ? Math.round(parseFloat(`0.${frac}`) * 1000) : 0);
};
