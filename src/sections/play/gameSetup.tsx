import { Icon } from "@/components/icon";
import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";
import { useAtom, useSetAtom } from "jotai";
import { ReactNode, useState } from "react";
import { useAtomLocalStorage } from "@/hooks/useAtomLocalStorage";
import { useChessActions } from "@/hooks/useChessActions";
import { Color } from "@/types/enums";
import { coachLine } from "@/lib/playCoach";
import CoachPanel from "../training/coachPanel";
import {
  LEVELS,
  PlayMode,
  TIME_CONTROLS,
  TimeKind,
  clocksAtom,
  coachLineAtom,
  engineEloAtom,
  gameAtom,
  hintAtom,
  isGameInProgressAtom,
  levelByNumber,
  playEndAtom,
  playEvalAtom,
  playLevelAtom,
  playModeAtom,
  playerColorAtom,
  timeControlAtom,
  trainingEvalsAtom,
} from "./states";
import { useCoachName } from "./coachName";
import { MAX_ICON, MODE_ICONS, TIME_ICONS } from "./icons";

type ColorChoice = Color | "random";
const H = "var(--ca-heading-font)";

const MODES: { value: PlayMode; label: string; text: string }[] = [
  {
    value: "training",
    label: "Training",
    text: "Eval bar, hints, move ratings, tips. Takebacks.",
  },
  {
    value: "normal",
    label: "Normal",
    text: "A regular game. Takebacks allowed.",
  },
  {
    value: "challenge",
    label: "Challenge",
    text: "No takebacks, no hints.",
  },
];

const KIND: Record<TimeKind, { caption: string }> = {
  untimed: { caption: "Untimed" },
  bullet: { caption: "Bullet" },
  blitz: { caption: "Blitz" },
  rapid: { caption: "Rapid" },
};

/** Chunky selectable card: accent border + tint when selected, 3D bottom shadow. */
function Pick({
  selected,
  onClick,
  children,
  sx,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  sx?: object;
}) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={selected}
      focusRipple
      sx={{
        // same card style as the other pickers (e.g. analysis depth)
        borderRadius: 2,
        border: "2px solid",
        borderColor: selected ? "primary.main" : "divider",
        bgcolor: selected ? "action.selected" : "transparent",
        transition: "border-color 150ms, background-color 150ms",
        "&:hover": { bgcolor: selected ? "action.selected" : "var(--ca-hover)" },
        "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
        ...sx,
      }}
    >
      {children}
    </ButtonBase>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={0.8}>
      <Typography
        fontFamily={H}
        fontWeight={800}
        fontSize="0.8rem"
        letterSpacing={1}
        textTransform="uppercase"
        sx={{ opacity: 0.7 }}
      >
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

const KING = "mdi:chess-king";
const kingSx = (fill: string, stroke: string) => ({
  color: fill,
  filter: `drop-shadow(1px 0 0 ${stroke}) drop-shadow(-1px 0 0 ${stroke}) drop-shadow(0 1px 0 ${stroke}) drop-shadow(0 -1px 0 ${stroke})`,
});

function King({ choice }: { choice: ColorChoice }) {
  const size = 34;
  const white = <Icon icon={KING} width={size} style={kingSx("#fff", "#222")} />;
  const black = <Icon icon={KING} width={size} style={kingSx("#222", "#ddd")} />;
  if (choice === Color.White) return white;
  if (choice === Color.Black) return black;
  return (
    <Box position="relative" width={size} height={size}>
      <Box position="absolute" sx={{ clipPath: "inset(0 50% 0 0)" }}>
        {white}
      </Box>
      <Box position="absolute" sx={{ clipPath: "inset(0 0 0 50%)" }}>
        {black}
      </Box>
    </Box>
  );
}

import { play } from "@/lib/sounds";
import { isPhone, phoneBarSx } from "@/lib/phone";

export default function GameSetup() {
  const [storedLevel, setLevel] = useAtomLocalStorage("play-level", playLevelAtom);
  const [mode, setMode] = useAtomLocalStorage("play-mode", playModeAtom);
  const lvl = levelByNumber(storedLevel);
  const [, setEngineElo] = useAtomLocalStorage("engine-elo", engineEloAtom);
  const [playerColor, setPlayerColor] = useAtom(playerColorAtom);
  const [choice, setChoice] = useState<ColorChoice>(Color.White);
  const [timeControl, setTimeControl] = useAtom(timeControlAtom);
  const setIsGameInProgress = useSetAtom(isGameInProgressAtom);
  const setClocks = useSetAtom(clocksAtom);
  const setPlayEnd = useSetAtom(playEndAtom);
  const setPlayEval = useSetAtom(playEvalAtom);
  const setCoachLine = useSetAtom(coachLineAtom);
  const setTrainingEvals = useSetAtom(trainingEvalsAtom);
  const setHint = useSetAtom(hintAtom);
  const { reset: resetGame } = useChessActions(gameAtom);
  const coachName = useCoachName();

  const pickColor = (c: ColorChoice) => {
    setChoice(c);
    if (c !== "random") setPlayerColor(c);
  };

  const handleStart = () => {
    const color =
      choice === "random"
        ? Math.random() < 0.5
          ? Color.White
          : Color.Black
        : choice;
    const rating = lvl.level === 14 ? undefined : lvl.elo;
    const you = (c: Color) =>
      c === color ? { name: "You" } : { name: coachName, rating };

    setPlayerColor(color);
    setEngineElo(lvl.elo);
    resetGame({ white: you(Color.White), black: you(Color.Black) });
    setPlayEnd(undefined);
    setPlayEval(undefined);
    setTrainingEvals({});
    setHint(undefined);
    setClocks({ w: timeControl.base * 1000, b: timeControl.base * 1000 });
    setCoachLine(
      lvl.level === 14
        ? { text: "Full strength, no limits. Good luck!", mood: "hello" }
        : coachLine("greeting", lvl.elo)
    );
    setIsGameInProgress(true);
    play("gameStart", false);
  };

  const summary =
    lvl.level === 14 ? `Max · ~${lvl.elo}` : `Level ${lvl.level} · ~${lvl.elo}`;
  const greeting =
    lvl.level === 14
      ? "Let's play! Full strength, no mercy."
      : `Let's play! Level ${lvl.level} is about ${lvl.elo}. Pick a mode and I'm ready.`;
  const phone = isPhone();
  const colorValue = choice === "random" ? "random" : playerColor;

  return (
    <Stack gap={1.6} flexGrow={1} justifyContent="space-between">
      <CoachPanel text={greeting} mood="hello" minHeight={110} avatarSize={104} />

      <Section title="Mode">
        <Box display="grid" gridTemplateColumns="repeat(3, minmax(0, 1fr))" gap={0.8}>
          {MODES.map((m) => (
            <Pick
              key={m.value}
              selected={mode === m.value}
              onClick={() => setMode(m.value)}
              sx={{ flexDirection: "column", justifyContent: "flex-start", p: 0.8, gap: 0.3 }}
            >
              <Stack direction={phone ? "column" : "row"} alignItems="center" gap={phone ? 0.2 : 0.6}>
                <Icon icon={MODE_ICONS[m.value].icon} color={MODE_ICONS[m.value].color} width={22} style={{ flexShrink: 0 }} />
                <Typography fontFamily={H} fontWeight={800} lineHeight={1.2}>
                  {m.label}
                </Typography>
              </Stack>
              {!phone && (
                <Typography fontSize="0.7rem" lineHeight={1.2} textAlign="center" sx={{ opacity: 0.8 }}>
                  {m.text}
                </Typography>
              )}
            </Pick>
          ))}
        </Box>
        {phone && (
          <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
            {MODES.find((m) => m.value === mode)?.text}
          </Typography>
        )}
      </Section>

      <Section title={summary}>
        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={0.7}>
          {LEVELS.map((l) => (
            <Pick
              key={l.level}
              selected={lvl.level === l.level}
              onClick={() => setLevel(l.level)}
              sx={{
                height: 34,
              }}
            >
              {l.level === 14 ? (
                <Stack alignItems="center" lineHeight={1}>
                  <Icon icon={MAX_ICON.icon} color={MAX_ICON.color} width={16} />
                  <Typography fontSize="0.6rem" fontWeight={800} lineHeight={1}>
                    Max
                  </Typography>
                </Stack>
              ) : (
                <Typography fontFamily={H} fontWeight={800}>
                  {l.level}
                </Typography>
              )}
            </Pick>
          ))}
        </Box>
      </Section>

      <Section title="You play">
        <Stack direction="row" gap={1}>
          {(
            [
              [Color.White, "White"],
              [Color.Black, "Black"],
              ["random", "Random"],
            ] as [ColorChoice, string][]
          ).map(([c, label]) => (
            <Pick
              key={c}
              selected={colorValue === c}
              onClick={() => pickColor(c)}
              sx={{ flex: 1, flexDirection: "column", py: 0.6, gap: 0.2 }}
            >
              <King choice={c} />
              <Typography fontSize="0.78rem" fontWeight={700}>
                {label}
              </Typography>
            </Pick>
          ))}
        </Stack>
      </Section>

      <Section title="Time control">
        <Box display="grid" gridTemplateColumns={phone ? "repeat(3, minmax(0, 1fr))" : "repeat(6, 1fr)"} gap={0.6}>
          {TIME_CONTROLS.map((t) => (
            <Pick
              key={t.label}
              selected={timeControl.label === t.label}
              onClick={() => setTimeControl(t)}
              sx={{ flexDirection: "column", py: 0.6, gap: 0.1 }}
            >
              <Icon icon={TIME_ICONS[t.kind].icon} color={TIME_ICONS[t.kind].color} width={20} />
              <Typography fontFamily={H} fontWeight={800} lineHeight={1.1}>
                {t.kind === "untimed" ? "Off" : t.label}
              </Typography>
              <Typography fontSize="0.68rem" sx={{ opacity: 0.75 }}>
                {KIND[t.kind].caption}
              </Typography>
            </Pick>
          ))}
        </Box>
      </Section>

      <Box sx={phone ? { ...phoneBarSx, mx: -1.5, mb: -1.5, p: 1 } : undefined}>
        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={handleStart}
          startIcon={<Icon icon="mdi:play" />}
          sx={{ py: 1.2, fontSize: "1.05rem" }}
        >
          Start game
        </Button>
      </Box>
    </Stack>
  );
}
