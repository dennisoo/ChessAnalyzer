// "Fix your mistakes": positions from the user's own games (current Weaknesses time window) where a clear winning
// idea was missed. Find the idea (strict grading, ideaRules.ts), then play it out for up to 3 moves against the engine:
// there any move that stays clearly winning counts. Texts talk in engine evaluation; win-% is only used for the rules.

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Box, Chip, LinearProgress, Skeleton, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import Board from "@/components/board";
import { playPuzzleSolvedSound } from "@/lib/sounds";
import { MoveClassification } from "@/types/enums";
import { CurrentPosition } from "@/types/eval";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { trainingPositions, TrainingPosition } from "@/sections/home/weaknesses/mine";
import { FIX_LOG_MAX, fixLogAtom, fixResultsAtom, isDue, REVIEW_MAX, WINDOWS } from "@/sections/home/weaknesses/states";
import { CAUSE_LABEL, Cause } from "@/sections/home/weaknesses/causes";
import { detectMotif } from "@/sections/home/weaknesses/motifs";
import type { Weakness } from "@/sections/home/weaknesses/types";
import { CoachMood } from "../analysis/review/coachFace";
import { isPhone } from "@/lib/phone";
import CoachPanel from "./coachPanel";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { BarBtn, BigBtn, PuzzleBoardSkeleton, ToMoveBanner, TrainingLayout, useBoardShown } from "./puzzleBoard";
import { dropText, explain, MOTIF_HINT, word } from "./explainIdea";
import { plannedUserMoves } from "./ideaWords";
import { usePlayOut } from "./playOutRun";
import BackToCoach from "./coach/backToCoach";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
/** Moves the user plays out (the idea plus its follow-up) */
const MAX_USER_MOVES = 3;

export default function FixMode() {
  const router = useRouter();
  const review = router.query.review === "1";
  const wid = !review && typeof router.query.w === "string" ? router.query.w : undefined;
  const account = useAtomValue(mainAccountAtom).trim();
  const { features, report, days, progress } = useWeaknessData(account);
  const results = useAtomValue(fixResultsAtom);
  const weakness = wid ? report?.weaknesses.find((w) => w.id === wid) : undefined;
  const cause = !review && typeof router.query.cause === "string" && router.query.cause in CAUSE_LABEL ? (router.query.cause as Cause) : undefined;
  const all = useMemo(() => {
    const ps = features ? trainingPositions(features, wid) : undefined;
    return cause ? ps?.filter((p) => p.m.cause === cause) : ps;
  }, [features, wid, cause]);
  // Review: the positions due when the page opened (spaced repetition 1/3/7 days), at most REVIEW_MAX
  const started = useRef(Date.now());
  const dueRef = useRef<Set<string>>(undefined);
  if (review && all && !dueRef.current) dueRef.current = new Set(all.filter((p) => isDue(results[p.key])).slice(0, REVIEW_MAX).map((p) => p.key));
  const positions = review ? all?.filter((p) => dueRef.current!.has(p.key)) : all;
  // Session queue: open positions first (never solved with full credit), then the rest for review
  const [skipped, setSkipped] = useState<string[]>([]);
  const [curKey, setCurKey] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const queue = useMemo(() => {
    if (!positions) return [];
    if (review) return positions.filter((p) => (results[p.key]?.at ?? 0) < started.current && !skipped.includes(p.key));
    const open = positions.filter((p) => results[p.key]?.credit !== 1);
    return (open.length ? open : positions).filter((p) => !skipped.includes(p.key));
  }, [positions, results, skipped, review]);
  useEffect(() => {
    if (positions?.length && !queue.length && skipped.length) setSkipped([]);
  }, [positions, queue, skipped]);
  const current = positions?.find((p) => p.key === curKey) ?? queue[0];
  const fixed = positions?.filter((p) => results[p.key]?.credit === 1).length ?? 0;

  const next = () => {
    if (current) setSkipped((s) => [...s, current.key]);
    setCurKey(undefined);
    setAttempt((a) => a + 1);
  };
  const windowLabel = WINDOWS.find((x) => x.days === days)?.label.toLowerCase() ?? "all games";

  const header = (
    <Stack gap={0.8}>
      {!isPhone() && (
        <Stack direction="row" alignItems="center" gap={1}>
          <Image src="/icons/sidebar/fix-mistakes.svg" alt="" width={30} height={30} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">Fix your mistakes</Typography>
        </Stack>
      )}
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <Chip size="small" label={review ? "Today's review" : weakness ? weakness.title : cause ? CAUSE_LABEL[cause] : "All weaknesses"} sx={{ fontWeight: 700 }} />
        {(wid || review || cause) && (
          <NavLink href="/training?mode=fix">
            <Chip size="small" variant="outlined" clickable label="Show all weaknesses" />
          </NavLink>
        )}
        <Typography fontSize="0.8rem" sx={{ opacity: 0.8 }}>Games from the {windowLabel}</Typography>
      </Stack>
    </Stack>
  );

  if (!account || !positions || !current) {
    const body = !account ? (
      <Typography>Set your chess.com main account first to train on your own games.</Typography>
    ) : !positions ? (
      <CoachPanel text={`# Collecting your positions...\n\n${progress ? `${progress[0]} / ${progress[1]} games read.` : "This only takes long the first time."}`} mood="neutral" minHeight={90} />
    ) : review ? (
      <>
        <CoachPanel
          text={`# Review done for today

${positions.length ? `You went through ${positions.length} position${positions.length === 1 ? "" : "s"} from earlier.` : "Nothing is due right now."} Positions you did not fully solve come back after 1, 3 and 7 days.`}
          mood="happy"
          minHeight={90}
        />
        <NavLink href="/home?tab=weaknesses">
          <BigBtn>Back to Weaknesses</BigBtn>
        </NavLink>
      </>
    ) : (
      <>
        <CoachPanel
          text={`# Nothing to fix here yet\n\nI only pick positions where one clear winning idea stood out and you missed it. None of your analyzed games from the ${windowLabel} has one${wid ? " for this weakness" : ""}. Analyze more games, choose a longer time window in Weaknesses, or train with puzzles.`}
          mood="hello"
          minHeight={90}
        />
        <NavLink href="/home?tab=weaknesses">
          <BigBtn>Back to Weaknesses</BigBtn>
        </NavLink>
      </>
    );
    return (
      <TrainingLayout phone="page" board={<PuzzleBoardSkeleton />}>
        <BackToCoach />
        {header}
        {positions === undefined && account ? <Skeleton variant="rounded" height={18} /> : null}
        {body}
      </TrainingLayout>
    );
  }

  return (
    <FixRun
      key={`${current.key}:${attempt}`}
      pos={current}
      weakness={weakness ?? report?.weaknesses.find((w) => w.examples.some((e) => `${e.dbId}:${e.ply}` === current.key))}
      header={header}
      count={{ fixed, total: positions.length }}
      onKeep={() => setCurKey(current.key)}
      onNext={next}
      onRetry={() => {
        setCurKey(current.key);
        setAttempt((a) => a + 1);
      }}
    />
  );
}

interface RunProps {
  pos: TrainingPosition;
  weakness?: Weakness;
  header: React.ReactNode;
  count: { fixed: number; total: number };
  onKeep: () => void;
  onNext: () => void;
  onRetry: () => void;
}

function FixRun({ pos, weakness, header, count, onKeep, onNext, onRetry }: RunProps) {
  const idea = pos.m.idea!;
  const white = pos.color === "white";
  const userMoves = Math.max(1, Math.min(MAX_USER_MOVES, Math.ceil(idea.pv.length / 2)));
  // The play-out ends once the idea is executed, so only announce the moves the stored line will actually ask for
  const planned = useMemo(() => plannedUserMoves(pos.fen, idea.pv, userMoves), [pos.fen, idea, userMoves]);
  const setResults = useSetAtom(fixResultsAtom);
  const setLog = useSetAtom(fixLogAtom);
  const { boardProps, phase, setPhase, setGame, setPosition, k, done, grades, hint, setHint, note, credit, showSolution } = usePlayOut({
    fen: pos.fen,
    pv: idea.pv,
    alt: idea.alt,
    userMoves,
    rule: "win",
    preview: true,
    onDone: (c) => {
      setResults((r) => ({ ...r, [pos.key]: { credit: c, at: Date.now(), tries: (r[pos.key]?.tries ?? 0) + 1 } }));
      setLog((l) => [...l, { t: Date.now(), credit: c }].slice(-FIX_LOG_MAX));
      onKeep();
      if (c) playPuzzleSolvedSound();
    },
  });

  // Show the move from the game first, then take it back (phone: once the board is open)
  const boardShown = useBoardShown();
  const [started, setStarted] = useState(boardShown);
  if (boardShown && !started) setStarted(true);
  useEffect(() => {
    if (!started) return;
    const g = new Chess(pos.fen);
    let last;
    try {
      last = g.move(pos.san);
    } catch {
      setPhase("play");
      return;
    }
    const ts = [
      setTimeout(() => {
        setGame(g);
        setPosition({ lastMove: last, eval: { moveClassification: pos.m.cls ?? MoveClassification.Mistake } } as unknown as CurrentPosition);
      }, 600),
      setTimeout(() => {
        setPosition({});
        setGame(new Chess(pos.fen));
      }, 2000),
      setTimeout(() => setPhase("play"), 2300),
    ];
    return () => ts.forEach(clearTimeout);
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps

  const motif = useMemo(() => detectMotif(pos.fen, idea.pv, idea.mate), [pos.fen, idea]);
  let coach: { text: string; mood: CoachMood };
  if (done)
    coach = {
      text: `${explain(pos, weakness)}`,
      mood: credit === 1 ? "amazed" : credit ? "happy" : "neutral",
    };
  else if (phase === "preview")
    coach = { text: `# You played ${pos.san} here\n\n${dropText(pos)} There was a much stronger idea.`, mood: "worried" };
  else if (phase === "checking") coach = { text: "# Checking your move...", mood: "neutral" };
  else if (phase === "wrong") {
    const why = note ?? (k > 0 ? "That lets the advantage slip." : idea.mate ? `That lets the mate in ${idea.mate} slip.` : `That lets the advantage slip.`);
    coach = { text: `# Not quite\n\n${why} Try again.`, mood: "worried" };
  }
  else if (phase === "reply") coach = { text: `# ${grades.at(-1) === "ok" ? "Good" : "Correct"}, keep going\n\n${note ?? "Now find the follow-up."}`, mood: "happy" };
  else if (k === 0)
    coach = {
      text: `# Find the winning idea\n\n${idea.mate ? `There is a forced mate in ${idea.mate}.` : `${idea.alt ? "Only two moves keep" : "Only one move keeps"} ${word(idea.win) === "winning" ? "a winning position" : word(idea.win)} here; every other move lets it slip.`}${planned > 1 ? ` The idea takes ${planned} moves of yours, so follow it through.` : ""}${hint ? `\n\nHint: ${MOTIF_HINT[motif]}` : ""}${note ? `\n\n${note}` : ""}`,
      mood: "hello",
    };
  else coach = { text: `# Follow it through\n\nFinish the idea: any move that keeps the advantage counts.${note ? `\n\n${note}` : ""}`, mood: "hello" };

  const result = done && (
    <Stack direction="row" alignItems="center" gap={1} p={1.2} borderRadius={2} sx={{ background: "var(--ca-panel-alt)", border: "1px solid var(--ca-border)" }}>
      <Icon icon={credit === 1 ? "mdi:check-circle" : credit ? "mdi:circle-half-full" : "mdi:close-circle-outline"} width={24} color={credit === 1 ? GREEN : credit ? "#e6b422" : "#e5624d"} />
      <Typography fontWeight={800}>
        {credit === 1 ? "Fixed! Full credit." : credit ? "Half credit - nearly the best play." : "Not solved this time - it stays in your queue."}
      </Typography>
    </Stack>
  );

  return (
    <TrainingLayout
      phone="overview"
      footer={
        <>
          <BarBtn label="Hint" icon="mdi:lightbulb-on-outline" onClick={() => setHint(true)} disabled={hint || done || k > 0 || phase !== "play"} />
          <Box flexShrink={0} width={48}>
            <NavLink href={`/?gameId=${pos.dbId}&move=${pos.ply}`}>
              <BarBtn label="Open the game in Game Analysis" icon="mdi:chart-line" onClick={() => {}} />
            </NavLink>
          </Box>
          <BarBtn label="Show solution" icon="mdi:eye-outline" onClick={showSolution} disabled={done || phase !== "play"} />
          <BarBtn label="Replay your game move" icon="mdi:history" onClick={onRetry} disabled={phase === "preview"} />
          <BigBtn onClick={onNext}>{!done ? "Skip" : isPhone() ? "Next" : "Next position"}</BigBtn>
        </>
      }
      board={
        <Board id="FixBoard" {...boardProps} />
      }
    >
      <ToMoveBanner color={white ? "White" : "Black"} />
      <BackToCoach />
      {header}
      <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
        Your game{pos.time ? ` from ${new Date(pos.time).toLocaleDateString()}` : ""}, move {Math.ceil(pos.ply / 2)}
      </Typography>
      <CoachPanel text={coach.text} mood={coach.mood} minHeight={110} />
      {isPhone() ? (
        <PhoneSlot name="strip">
          <Typography fontWeight={800} fontSize="0.9rem" color={!done ? undefined : credit === 1 ? GREEN : credit ? "#e6b422" : "#e5624d"}>
            {!done ? `${count.fixed} of ${count.total} positions fixed` : credit === 1 ? "Fixed! Full credit." : credit ? "Half credit, nearly the best play." : "Not solved, it stays in your queue."}
          </Typography>
        </PhoneSlot>
      ) : (
        result
      )}
      <Stack gap={0.6}>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>
          {count.fixed} of {count.total} positions fixed
        </Typography>
        <LinearProgress
          variant="determinate"
          value={count.total ? (count.fixed / count.total) * 100 : 0}
          sx={{ height: 6, borderRadius: 3, bgcolor: "var(--ca-hover)", "& .MuiLinearProgress-bar": { bgcolor: GREEN } }}
        />
      </Stack>
    </TrainingLayout>
  );
}
