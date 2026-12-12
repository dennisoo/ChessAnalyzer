import { Icon, type IconifyIcon } from "@/components/icon";
import { Box, Stack, Typography } from "@mui/material";
import PrettyMoveSan from "@/components/prettyMoveSan";
import { MoveClassification } from "@/types/enums";
import { useAtomValue } from "jotai";
import MoveStrip from "@/components/phone/moveStrip";
import { PhoneTitle } from "@/components/phone/phoneScreen";
import { useEffect, useRef } from "react";
import {
  LEVELS,
  MAX_LEVEL_ELO,
  engineEloAtom,
  gameAtom,
  moveRatingsAtom,
  playModeAtom,
  timeControlAtom,
} from "./states";
import { LEVEL_ICON, MAX_ICON, MODE_ICONS, TIME_ICONS } from "./icons";

const MODE_LABEL = { training: "Training", normal: "Normal", challenge: "Challenge" } as const;

/** Like the review move list: these ratings get no icon */
const QUIET = [MoveClassification.Good, MoveClassification.Excellent, MoveClassification.Forced];

function Chip({ icon, color, text }: { icon: string | IconifyIcon; color: string; text: string }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.6}
      px={1.1}
      py={0.5}
      borderRadius={1.5}
      sx={{
        background: "var(--ca-button-secondary)",
        boxShadow: "0 3px 0 0 var(--ca-button-secondary-shadow)",
      }}
    >
      <Icon icon={icon} color={color} width={16} />
      <Typography fontSize="0.8rem" fontWeight={700}>
        {text}
      </Typography>
    </Stack>
  );
}

const levelLabel = (elo: number) => {
  const level = LEVELS.find((l) => l.elo === elo);
  return elo >= MAX_LEVEL_ELO ? "Max" : level ? `Level ${level.level} · ~${elo}` : `~${elo}`;
};

/** Phone: mode and level as the title of the game screen */
export function PhoneGameTitle() {
  const mode = useAtomValue(playModeAtom);
  const elo = useAtomValue(engineEloAtom);
  return (
    <PhoneTitle>
      {MODE_LABEL[mode]} · {levelLabel(elo)}
    </PhoneTitle>
  );
}

/** Phone: the moves in one line */
export function PhoneMoves() {
  const game = useAtomValue(gameAtom);
  const training = useAtomValue(playModeAtom) === "training";
  const ratings = useAtomValue(moveRatingsAtom);
  const moves = game.history().map((san, i) => ({ san, color: i % 2 ? ("b" as const) : ("w" as const), moveNb: Math.floor(i / 2) + 1, rating: training ? ratings[i] : undefined }));
  return <MoveStrip moves={moves} current={moves.length} />;
}

/** Mode / level / time control of the running game, plus the move list */
export default function GameInfo() {
  const game = useAtomValue(gameAtom);
  const mode = useAtomValue(playModeAtom);
  const elo = useAtomValue(engineEloAtom);
  const tc = useAtomValue(timeControlAtom);
  const ratings = useAtomValue(moveRatingsAtom);
  const listRef = useRef<HTMLDivElement>(null);
  const history = game.history();

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [history.length]);

  const levelText = levelLabel(elo);
  const rows = Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => i);

  const cell = (ply: number) => {
    const san = history[ply];
    if (!san) return <Box width="5rem" />;
    const rating = mode === "training" ? ratings[ply] : undefined;
    const showIcon = rating && !QUIET.includes(rating);
    const last = ply === history.length - 1;
    // same look as the Game Analysis move list
    return (
      <Stack
        direction="row"
        justifyContent="center"
        alignItems="center"
        gap={1}
        width="5rem"
        py={0.5}
        borderRadius={1}
        sx={(t) => ({
          backgroundColor: last && t.palette.mode === "dark" ? "var(--ca-hover)" : undefined,
          border: last && t.palette.mode === "light" ? "1px solid #424242" : undefined,
        })}
      >
        {showIcon && (
          <img src={`/icons/classification/${rating}.svg`} alt={rating} width={14} height={14} />
        )}
        <PrettyMoveSan san={san} color={ply % 2 ? "b" : "w"} typographyProps={{ fontSize: "0.9rem" }} />
      </Stack>
    );
  };

  return (
    <Stack gap={1.5} flexGrow={1} minHeight={0}>
      <Stack direction="row" flexWrap="wrap" gap={0.8}>
        <Chip {...MODE_ICONS[mode]} text={MODE_LABEL[mode]} />
        <Chip {...(elo >= MAX_LEVEL_ELO ? MAX_ICON : LEVEL_ICON)} text={levelText} />
        <Chip {...TIME_ICONS[tc.kind]} text={tc.kind === "untimed" ? "Untimed" : tc.label} />
      </Stack>

      <Box ref={listRef} flexGrow={1} minHeight={120} sx={{ overflowY: "auto", scrollbarWidth: "thin" }}>
        {history.length === 0 ? (
          <Stack height="100%" alignItems="center" justifyContent="center" gap={0.5} sx={{ opacity: 0.6 }}>
            <Icon icon="mdi:format-list-numbered" width={24} />
            <Typography fontSize="0.85rem">Moves will appear here</Typography>
          </Stack>
        ) : (
          <Stack gap={0.5} py={1}>
            {rows.map((r) => (
              <Stack key={r} direction="row" justifyContent="space-evenly" alignItems="center">
                <Typography width="2rem" fontSize="0.9rem">
                  {r + 1}.
                </Typography>
                {cell(2 * r)}
                {cell(2 * r + 1)}
              </Stack>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
