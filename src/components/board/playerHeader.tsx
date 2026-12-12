import { Color } from "@/types/enums";
import { Player } from "@/types/game";
import { Grid2 as Grid, Stack, Typography } from "@mui/material";
import PlayerAvatar from "@/components/playerAvatar";
import CapturedPieces from "./capturedPieces";
import { PrimitiveAtom, useAtomValue } from "jotai";
import { Chess } from "chess.js";
import { useMemo } from "react";
import ClockBox from "./clockBox";
import { getClockMs } from "@/lib/moveTimes";
import { isPhone } from "@/lib/phone";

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
      sx={isPhone() ? { flexWrap: "nowrap", gap: 1, background: "var(--ca-panel)", borderRadius: 1 } : undefined}
    >
      <Stack direction="row" minWidth={0} flexShrink={1}>
        {player.avatar ?? <PlayerAvatar src={player.avatarUrl} name={player.name} size={isPhone() ? 32 : 40} radius={4} />}

        <Stack marginLeft={1} minWidth={0}>
          <Stack direction="row" minWidth={0}>
            <Typography
              fontSize="0.95rem"
              fontWeight={600}
              noWrap
            >
              {player.name}
            </Typography>

            {player.rating && (
              <Typography
                marginLeft={0.5}
                fontSize="0.95rem"
                fontWeight={500}
                flexShrink={0}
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
