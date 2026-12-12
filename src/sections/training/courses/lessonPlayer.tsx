// Lesson player: steps in order, progress dots for the scored ones, summary with stars and progress saving.

import { useEffect, useMemo, useRef, useState } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Button, Stack, Typography } from "@mui/material";
import { useRouter } from "next/router";
import NavLink from "@/components/NavLink";
import CoachPanel from "../coachPanel";
import { nestedSx, Bullets } from "../openingsInfo";
import { BigBtn, PuzzleBoardSkeleton, TrainingLayout } from "../puzzleBoard";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { LESSONS } from "./content";
import { courseProgressAtom, courseResumeAtom, courseUnlocksAtom, isUnlocked, PASS, starsFor } from "./states";
import { isScored, Lesson } from "./types";
import ChoiceStep from "./steps/choiceStep";
import ExplainStep from "./steps/explainStep";
import GuidedStep from "./steps/guidedStep";
import PlayoutStep from "./steps/playoutStep";
import PuzzleStep from "./steps/puzzleStep";
import { Nav } from "./steps/shell";
import BackToCoach from "../coach/backToCoach";

const H = "var(--ca-heading-font)";
const levelHref = (l: Lesson) => `/training?mode=courses&level=${l.level}`;

export default function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const [resume, setResume] = useAtom(courseResumeAtom);
  const start = resume?.lessonId === lesson.id ? resume : undefined;
  const [i, setI] = useState(Math.min(start?.step ?? 0, lesson.steps.length));
  const [points, setPoints] = useState<number[]>(start?.points ?? []);
  const [run, setRun] = useState(0);

  // Scored index per step, -1 for teaching steps
  const sIdxs = useMemo(() => {
    let n = 0;
    return lesson.steps.map((s) => (isScored(s) ? n++ : -1));
  }, [lesson]);
  const sTotal = sIdxs.filter((x) => x >= 0).length;

  useEffect(() => {
    if (i < lesson.steps.length) setResume({ lessonId: lesson.id, step: i, points });
  }, [i, points]); // eslint-disable-line react-hooks/exhaustive-deps

  if (i >= lesson.steps.length) return <Summary lesson={lesson} points={points} retry={() => (setI(0), setPoints([]), setRun((r) => r + 1))} back={() => setI(i - 1)} />;

  const sIdx = sIdxs[i];
  const nav: Nav = {
    lesson,
    i,
    points,
    sIdx,
    sTotal,
    canNext: sIdx < 0 || points[sIdx] !== undefined,
    back: () => setI(i - 1),
    next: () => setI(i + 1),
    // First result counts; replays after Back do not change it
    onScore: (p) => setPoints((ps) => (ps[sIdx] !== undefined ? ps : Object.assign([...ps], { [sIdx]: p }))),
  };
  const step = lesson.steps[i];
  const key = `${run}:${i}`;
  return step.kind === "explain" ? (
    <ExplainStep key={key} step={step} nav={nav} />
  ) : step.kind === "guided" ? (
    <GuidedStep key={key} step={step} nav={nav} />
  ) : step.kind === "puzzle" ? (
    <PuzzleStep key={key} step={step} nav={nav} />
  ) : step.kind === "playout" ? (
    <PlayoutStep key={key} step={step} nav={nav} />
  ) : (
    <ChoiceStep key={key} step={step} nav={nav} />
  );
}

function Summary({ lesson, points, retry, back }: { lesson: Lesson; points: number[]; retry: () => void; back: () => void }) {
  const router = useRouter();
  const setProgress = useSetAtom(courseProgressAtom);
  const setResume = useSetAtom(courseResumeAtom);
  const progress = useAtomValue(courseProgressAtom);
  const unlocks = useAtomValue(courseUnlocksAtom);
  const { report } = useWeaknessData(useAtomValue(mainAccountAtom).trim());
  const mine = report?.weaknesses.find((w) => lesson.weaknessIds.some((p) => w.id.startsWith(p)));
  const total = lesson.steps.filter(isScored).length;
  const score = total ? Array.from({ length: total }, (_, j) => points[j] ?? 0).reduce((a, b) => a + b, 0) / total : 1;
  const stars = starsFor(score);
  const passed = score >= PASS;

  const saved = useRef(false);
  useEffect(() => {
    // once per summary (dev StrictMode runs effects twice)
    if (saved.current) return;
    saved.current = true;
    const now = Date.now();
    setProgress((pr) => {
      const old = pr[lesson.id];
      return {
        ...pr,
        [lesson.id]: {
          best: Math.max(old?.best ?? 0, score),
          stars: Math.max(old?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
          attempts: (old?.attempts ?? 0) + 1,
          passedAt: old?.passedAt ?? (passed ? now : undefined),
          lastAt: now,
        },
      };
    });
    setResume(null);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sameLevel = LESSONS.filter((l) => l.level === lesson.level);
  const next = sameLevel[sameLevel.findIndex((l) => l.id === lesson.id) + 1];
  const nextOpen = next && isUnlocked(next, LESSONS, progress, unlocks);
  const href = (l: string) => `/training?mode=courses&lesson=${l}`;
  const text = `# ${passed ? "Lesson passed" : "Not passed yet"}\n\nYou scored ${Math.round(score * 100)} % (${points.reduce((a, b) => a + b, 0)} of ${total} points). ${passed ? "" : `You need ${Math.round(PASS * 100)} % to pass, so try again.`}`;
  return (
    <TrainingLayout phone="page" board={<PuzzleBoardSkeleton />}>
      <BackToCoach />
      <Typography fontFamily={H} fontWeight={800} fontSize="1.3rem">
        {lesson.title} · Summary
      </Typography>
      <CoachPanel text={text} mood={score >= 1 ? "amazed" : passed ? "happy" : "neutral"} minHeight={110} />
      <Typography fontSize="2rem" sx={{ color: "#f5b301", letterSpacing: 4 }} aria-label={`${stars} of 3 stars`}>
        {"★".repeat(stars)}
        <span style={{ opacity: 0.35 }}>{"★".repeat(3 - stars)}</span>
      </Typography>
      <Stack gap={1} p={1.5} borderRadius={2} sx={nestedSx}>
        <Typography fontWeight={800}>Remember</Typography>
        <Bullets items={lesson.remember} />
      </Stack>
      <Stack direction="row">
        {nextOpen ? <BigBtn onClick={() => router.push(href(next.id))}>Next lesson: {next.title}</BigBtn> : <BigBtn onClick={retry}>Try again</BigBtn>}
      </Stack>
      <Stack direction="row" gap={1} flexWrap="wrap">
        {nextOpen && (
          <Button variant="outlined" onClick={retry}>
            Retry
          </Button>
        )}
        {lesson.themes[0] && (
          <NavLink href={`/training?mode=puzzles&theme=${lesson.themes[0]}`}>
            <Button variant="outlined" component="span">Practice more</Button>
          </NavLink>
        )}
        {lesson.links?.map((l) => (
          <NavLink key={l.href} href={l.href}>
            <Button variant="outlined" component="span">{l.label}</Button>
          </NavLink>
        ))}
        {mine && (
          <NavLink href={`/training?mode=fix&w=${encodeURIComponent(mine.id)}`}>
            <Button variant="outlined" component="span">From your games</Button>
          </NavLink>
        )}
        <NavLink href={levelHref(lesson)}>
          <Button variant="outlined" component="span">Back to level</Button>
        </NavLink>
        <Button onClick={back}>Back to last step</Button>
      </Stack>
    </TrainingLayout>
  );
}
