// Shared frame of every lesson step: header, score dots, coach, footer (Back / extra actions / Next); restarting lives in the lesson list.

import { ReactNode, useEffect, useRef, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { CoachMood } from "../../../analysis/review/coachFace";
import CoachPanel from "../../coachPanel";
import { BarBtn, BigBtn, ToMoveBanner, TrainingLayout } from "../../puzzleBoard";
import type { Lesson } from "../types";
import { isPhone } from "@/lib/phone";
import { PhoneSlot } from "@/components/phone/phoneScreen";

const H = "var(--ca-heading-font)";
/** Pause before a finished step moves on by itself */
export const AUTO_NEXT_MS = 2000;
const DOT = (p: number | undefined) => (p === undefined ? "var(--ca-hover)" : p === 1 ? "#81b64c" : p > 0 ? "#e6b422" : "#e5624d");

export interface Nav {
  lesson: Lesson;
  /** Step index */
  i: number;
  /** Points per scored step (index = scored index) */
  points: number[];
  /** Scored index of this step (-1 if not scored) and number of scored steps */
  sIdx: number;
  sTotal: number;
  canNext: boolean;
  back: () => void;
  next: () => void;
  onScore: (p: number) => void;
  /** Label of the last step's Next button (default Finish) */
  finishLabel?: string;
  /** Back on the first step leaves (e.g. the opening tour) */
  exit?: () => void;
}

export function StepShell({
  nav,
  board,
  coach,
  mood = "hello",
  hint,
  toMove,
  actions,
  above,
  children,
  stepper,
  autoNext = true,
}: {
  nav: Nav;
  board: ReactNode;
  coach: string;
  mood?: CoachMood;
  hint?: string;
  toMove?: "White" | "Black";
  /** Hint / Show solution buttons of the step */
  actions?: ReactNode;
  /** Shown between the title and the coach (fixed height content, so it never moves when the coach text grows) */
  above?: ReactNode;
  children?: ReactNode;
  /** Steps inside the step (e.g. the moves of a line): Back/Next walk these first, then change the step */
  stepper?: { back?: () => void; next?: () => void; nextLabel?: string };
  /** false: no automatic Next after solving (e.g. the solution was only shown) */
  autoNext?: boolean;
}) {
  const { lesson, i, sIdx, sTotal, points } = nav;
  const last = i === lesson.steps.length - 1;
  const auto = useAutoNext(nav, autoNext && !stepper?.next);
  return (
    <TrainingLayout
      noDetails={!children}
      board={board}
      footer={
        <>
          <BarBtn label="Back" icon="mdi:chevron-left" onClick={stepper?.back ?? (i === 0 && nav.exit ? nav.exit : nav.back)} disabled={i === 0 && !stepper?.back && !nav.exit} />
          {actions}
          {auto.left !== undefined && (
            <Button variant="outlined" onClick={auto.stop} sx={{ height: 48, fontWeight: 700 }}>
              Stay here
            </Button>
          )}
          <BigBtn onClick={stepper?.next ?? nav.next} disabled={!stepper?.next && !nav.canNext}>
            <Box component="span" position="relative" zIndex={1}>
              {stepper?.next ? (stepper.nextLabel ?? "Next move") : last ? (nav.finishLabel ?? "Finish") : "Next"}
              {auto.left !== undefined && ` in ${Math.ceil(auto.left / 1000)} s`}
            </Box>
            {auto.left !== undefined && (
              // countdown bar filling the button
              <Box position="absolute" left={0} top={0} bottom={0} width={`${100 - (auto.left / AUTO_NEXT_MS) * 100}%`} sx={{ bgcolor: "rgba(0,0,0,0.18)", borderRadius: "inherit", transition: "width 0.1s linear" }} />
            )}
          </BigBtn>
        </>
      }
    >
      {toMove && <ToMoveBanner color={toMove} />}
      <PhoneSlot name="strip">
      <Stack gap={0.8}>
        <Typography fontFamily={H} fontWeight={800} fontSize={isPhone() ? "0.9rem" : "1.3rem"} noWrap={isPhone()}>
          {lesson.title} · {sIdx >= 0 ? `Exercise ${sIdx + 1} of ${sTotal}` : `Step ${i + 1} of ${lesson.steps.length}`}
        </Typography>
        {sIdx >= 0 && (
          <Stack direction="row" gap={0.7} aria-label="Exercise scores">
            {Array.from({ length: sTotal }, (_, j) => (
              <Box key={j} width={14} height={14} borderRadius="50%" sx={{ bgcolor: DOT(points[j]), outline: j === sIdx ? "2px solid #fff" : "none", outlineOffset: 1 }} />
            ))}
          </Stack>
        )}
      </Stack>
      </PhoneSlot>
      {/* phone: the answers below the question */}
      {above && <PhoneSlot name="coach"><Box data-phone-room order={isPhone() ? 1 : undefined}>{above}</Box></PhoneSlot>}
      <CoachPanel text={coach} mood={mood} hint={hint} minHeight={110} />
      {children}
    </TrainingLayout>
  );
}

export const sideOf = (fen: string) => (fen.split(" ")[1] === "w" ? "White" : "Black");

/** Once a step gets solved (Next turns on, scored steps only with points), Next fires by itself after AUTO_NEXT_MS unless stopped. */
function useAutoNext(nav: Nav, enabled: boolean) {
  const solvedNow = nav.canNext && (nav.sIdx < 0 || (nav.points[nav.sIdx] ?? 0) > 0);
  const locked = useRef(!nav.canNext);
  const [end, setEnd] = useState<number>();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!nav.canNext) locked.current = true;
    else if (locked.current) {
      locked.current = false;
      // failed exercises stay so the solution can be read
      if (solvedNow && enabled) setEnd(Date.now() + AUTO_NEXT_MS);
    }
  }, [nav.canNext]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (end === undefined) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= end) {
        clearInterval(t);
        setEnd(undefined);
        nav.next();
      }
    }, 100);
    return () => clearInterval(t);
  }, [end]); // eslint-disable-line react-hooks/exhaustive-deps
  return { left: end === undefined ? undefined : Math.max(0, end - Math.max(now, end - AUTO_NEXT_MS)), stop: () => setEnd(undefined) };
}
