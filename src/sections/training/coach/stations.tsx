// Pieces of the coach panel: board with the current station's position, the station stepper, and the
// station-specific boxes (overview, your games, check-up).
import { useEffect, useMemo } from "react";
import Image from "next/image";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import { Box, Button, LinearProgress, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import Board from "@/components/board";
import { isPhone } from "@/lib/phone";
import { useScreenSize } from "@/hooks/useScreenSize";
import { Color } from "@/types/enums";
import type { Weakness } from "@/sections/home/weaknesses/types";
import { nestedSx } from "../openingsInfo";
import { puzzleBoardSize, trainingTopAtom } from "../puzzleBoard";
import type { StationId } from "./progress";
import { fmtMeasure, STATION_ICON, STATION_LABEL } from "./texts";
import type { ErrorPos } from "./useCoach";

const H = "var(--ca-heading-font)";
export const GREEN = "#81b64c";
const START = new Chess().fen();

export interface BoardPos {
  fen: string;
  color: "white" | "black";
  /** played / best move in SAN, drawn as red / green arrows */
  san?: string;
  bestSan?: string;
}

const arrow = (fen: string, san: string | undefined, color: string): Arrow[] => {
  if (!san) return [];
  try {
    const m = new Chess(fen).move(san);
    return [[m.from, m.to, color] as Arrow];
  } catch {
    return [];
  }
};

/** One board for the whole page: the position is swapped, the board never remounts */
export function CoachBoard({ pos }: { pos?: BoardPos }) {
  const size = puzzleBoardSize(useScreenSize(), useAtomValue(trainingTopAtom));
  const fen = pos?.fen ?? START;
  const gameAtom = useMemo(() => atom(new Chess(fen)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const setGame = useSetAtom(gameAtom);
  useEffect(() => setGame(new Chess(fen)), [fen, setGame]);
  const white = (pos?.color ?? "white") === "white";
  const arrows = pos ? [...arrow(fen, pos.san, "#e5624d"), ...arrow(fen, pos.bestSan, GREEN)] : [];
  return (
    <Board
      id="CoachBoard"
      canPlay={false}
      gameAtom={gameAtom}
      boardSize={size}
      whitePlayer={white ? { name: "You" } : { name: "Opponent" }}
      blackPlayer={white ? { name: "Opponent" } : { name: "You" }}
      boardOrientation={white ? Color.White : Color.Black}
      hideCapturedPieces
      extraArrows={arrows}
    />
  );
}

export interface StepItem {
  id: StationId;
  detail?: string;
  done: boolean;
}

/** Vertical stepper: every station is clickable, the open one is highlighted */
export function Stepper({ items, open, onOpen }: { items: StepItem[]; open: StationId; onOpen: (id: StationId) => void }) {
  return (
    <Stack gap={0.8}>
      {items.map((s) => {
        const sel = s.id === open;
        return (
          <Stack
            key={s.id}
            direction="row"
            alignItems="center"
            gap={1.2}
            px={1.5}
            py={0.9}
            role="button"
            tabIndex={0}
            aria-current={sel}
            onClick={() => onOpen(s.id)}
            onKeyDown={(e) => e.key === "Enter" && onOpen(s.id)}
            sx={{
              ...nestedSx,
              cursor: "pointer",
              borderRadius: 1.5,
              background: sel ? "rgba(129,182,76,0.18)" : nestedSx.background,
              outline: sel ? `2px solid ${GREEN}` : "2px solid transparent",
              outlineOffset: -2,
              "&:hover": { background: sel ? "rgba(129,182,76,0.18)" : "rgba(255,255,255,0.16)" },
            }}
          >
            <Image src={STATION_ICON[s.id]} alt="" width={26} height={26} style={{ flexShrink: 0 }} />
            <Box flex={1} minWidth={0}>
              <Typography fontWeight={800} fontSize="0.95rem" lineHeight={1.2}>
                {STATION_LABEL[s.id]}
              </Typography>
              {s.detail && (
                <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>
                  {s.detail}
                </Typography>
              )}
            </Box>
            <Icon icon={s.done ? "mdi:check-circle" : "mdi:circle-outline"} width={24} color={s.done ? GREEN : undefined} style={s.done ? undefined : { opacity: 0.55 }} />
          </Stack>
        );
      })}
    </Stack>
  );
}

export function Bar({ label, value, right }: { label: string; value: number; right: string }) {
  return (
    <Stack gap={0.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography fontSize="0.85rem" fontWeight={700}>
          {label}
        </Typography>
        <Typography fontFamily={H} fontWeight={800} fontSize="1rem">
          {right}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.max(0, Math.min(100, value * 100))}
        aria-label={label}
        sx={{ height: 10, borderRadius: 5, bgcolor: "rgba(255,255,255,0.14)", "& .MuiLinearProgress-bar": { bgcolor: GREEN, borderRadius: 5 } }}
      />
    </Stack>
  );
}

export function OverviewBox({ w }: { w: Weakness }) {
  return (
    <Stack gap={0.8} p={1.5} borderRadius={2} sx={nestedSx}>
      <Typography fontSize="0.9rem">{w.explanation}</Typography>
      <Typography fontSize="0.85rem" sx={{ opacity: 0.9 }}>
        {w.metric}
        {w.baseline ? ` vs ${w.baseline}` : ""} · ≈ {w.impact.toFixed(2)} points per game · {w.confidence} confidence
      </Typography>
      {w.habit && (
        <Typography fontSize="0.9rem">
          <b>Habit:</b> {w.habit}
        </Typography>
      )}
    </Stack>
  );
}

/** "Your games": the current error with the played and the best move, prev / next */
export function GamesBox({ errors, idx, onIdx }: { errors: ErrorPos[]; idx: number; onIdx: (i: number) => void }) {
  const e = errors[idx];
  if (!e) return null;
  return (
    <Stack gap={1} p={1.5} borderRadius={2} sx={nestedSx}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Typography fontWeight={800}>
          Moment {idx + 1} of {errors.length}
        </Typography>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.9 }}>
          Move {Math.ceil(e.ply / 2)} · lost {Math.round(e.loss)} % win chance
        </Typography>
      </Stack>
      <Typography fontSize="0.95rem">
        You played <b style={{ color: "#e5624d" }}>{e.san ?? "?"}</b>
        {e.bestSan ? (
          <>
            , best was <b style={{ color: GREEN }}>{e.bestSan}</b>
          </>
        ) : null}
        . Red arrow: your move. Green arrow: the better one.
      </Typography>
      {/* phone: these are in the bar below the board */}
      <Stack direction="row" gap={1} flexWrap="wrap" display={isPhone() ? "none" : undefined}>
        <Button variant="outlined" color="inherit" disabled={idx === 0} onClick={() => onIdx(idx - 1)} startIcon={<Icon icon="mdi:chevron-left" />}>
          Previous
        </Button>
        <Button variant="outlined" color="inherit" disabled={idx >= errors.length - 1} onClick={() => onIdx(idx + 1)} endIcon={<Icon icon="mdi:chevron-right" />}>
          Next
        </Button>
        <Box ml="auto">
          <NavLink href={`/?gameId=${e.dbId}&move=${e.ply}`}>
            <Button variant="outlined" color="inherit" component="span" startIcon={<Icon icon="mdi:chart-line" />}>
              Open game
            </Button>
          </NavLink>
        </Box>
      </Stack>
    </Stack>
  );
}

/** Check-up numbers: before and after in the weakness's own unit */
export function BeforeAfter({ kind, before, after, gamesBefore, gamesAfter }: { kind: "rate" | "events" | "score"; before: number; after: number; gamesBefore: number; gamesAfter: number }) {
  const cell = (label: string, v: number, g: number) => (
    <Stack flex={1} gap={0.3} p={1.5} borderRadius={2} sx={nestedSx}>
      <Typography fontSize="0.8rem" fontWeight={800} sx={{ textTransform: "uppercase", opacity: 0.85 }}>
        {label}
      </Typography>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem" lineHeight={1.2}>
        {fmtMeasure(kind, v)}
      </Typography>
      <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>
        {g} games
      </Typography>
    </Stack>
  );
  return (
    <Stack direction="row" gap={1.5} alignItems="stretch">
      {cell("Before", before, gamesBefore)}
      {cell("After", after, gamesAfter)}
    </Stack>
  );
}
