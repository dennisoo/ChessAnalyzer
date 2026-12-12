// Coach: /training?mode=coach[&w=<weakness id>]. A workspace per weakness: board shows the open station's position,
// the panel holds progress, the station stepper, the coach bubble and the actions.
import { useEffect, useMemo, useRef, useState } from "react";
import { isPhone } from "@/lib/phone";
import { useRouter } from "next/router";
import Image from "next/image";
import { useAtomValue } from "jotai";
import { Button, MenuItem, Select, Skeleton, Stack, Typography } from "@mui/material";
import NavLink from "@/components/NavLink";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { weaknessFocusAtom } from "@/sections/home/weaknesses/states";
import type { GameFeatures, Weakness } from "@/sections/home/weaknesses/types";
import { useOpenLesson } from "../courses/states";
import CoachPanel from "../coachPanel";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { BarBtn, BigBtn, PuzzleBoardSkeleton, TrainingLayout } from "../puzzleBoard";
import { zScore, verdictOf, StationId } from "./progress";
import { coachProgressAtom, toBaseline, useCoachActions } from "./states";
import { phaseText, stationIntro, STATION_LABEL, verdictText } from "./texts";
import { buildCoach, useCoach, useCoachCtx } from "./useCoach";
import { Bar, BeforeAfter, BoardPos, CoachBoard, GamesBox, OverviewBox, Stepper, StepItem } from "./stations";

const H = "var(--ca-heading-font)";
const fmtN = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const withQuery = (href: string, q: string) => `${href}${href.includes("?") ? "&" : "?"}${q}`;

export default function CoachMode() {
  const router = useRouter();
  const account = useAtomValue(mainAccountAtom).trim();
  const { features, report, progress } = useWeaknessData(account);
  const focus = useAtomValue(weaknessFocusAtom);
  const qw = typeof router.query.w === "string" ? router.query.w : undefined;
  const ws = report?.weaknesses;
  const w = ws?.find((x) => x.id === qw) ?? ws?.find((x) => x.id === focus?.id) ?? ws?.[0];
  if (!account || !features || !ws || !w) {
    const text = !account
      ? "# Set your account\n\nSet your chess.com main account first, so I can coach you on your own games."
      : !features || !ws
        ? `# Collecting your games...\n\n${progress ? `${progress[0]} / ${progress[1]} games read.` : "This only takes long the first time."}`
        : "# Nothing to coach yet\n\nI need a few more analysed games to find a weakness. Analyse more games in the database.";
    return (
      <TrainingLayout phone="page" board={<PuzzleBoardSkeleton />}>
        <CoachPanel text={text} mood="neutral" minHeight={90} />
        <NavLink href="/home?tab=weaknesses">
          <Button variant="outlined" color="inherit" component="span">
            Back to Weaknesses
          </Button>
        </NavLink>
      </TrainingLayout>
    );
  }
  return <CoachView key={w.id} w={w} ws={ws} features={features} />;
}

function CoachView({ w, ws, features }: { w: Weakness; ws: Weakness[]; features: GameFeatures[] }) {
  const router = useRouter();
  const records = useAtomValue(coachProgressAtom);
  const rec = records[w.id];
  const act = useCoachActions();
  const ctx = useCoachCtx();
  const openLesson = useOpenLesson();

  // First open creates the record; lastVisit is read once, so "new positions" survives the touch below
  const started = useRef(false);
  useEffect(() => {
    if (!rec && !started.current) {
      started.current = true;
      act.start(w, features);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const since = useRef<number | undefined>(undefined);
  if (rec && since.current === undefined) since.current = rec.lastVisit;
  const hasRec = !!rec;
  useEffect(() => {
    if (hasRec) act.touch(w.id);
  }, [hasRec]); // eslint-disable-line react-hooks/exhaustive-deps

  const data = useCoach(w, features, rec, since.current);
  const [open, setOpen] = useState<StationId>("overview");
  const [idx, setIdx] = useState(0);

  const state = data?.state;
  const pick = (id: StationId) => {
    setOpen(id);
    if (id === "games" && data) setIdx(Math.max(0, data.errors.findIndex((e) => !rec?.seen.includes(e.key))));
    if (rec) act.setStation(w.id, id);
  };
  // Games station: the position on the board counts as seen
  const err = data?.errors[idx];
  useEffect(() => {
    if (open === "games" && err) act.markSeen(w.id, err.key);
  }, [open, err?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check-up: after = games played after startedAt (game date, not analysis date)
  const after = useMemo(() => (rec ? toBaseline(features.filter((g) => g.time > rec.startedAt), w) : undefined), [features, rec, w]);
  const z = rec && after ? zScore(rec.baseline, after) : 0;
  const ready = !!state && state.gamesAfter >= state.gamesNeeded;
  const recorded = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (open !== "checkup" || !ready || !rec || !after || recorded.current === rec.round) return;
    recorded.current = rec.round;
    act.addCheckup(w.id, { before: rec.baseline.value, after: after.value, z });
  }, [open, ready, rec?.round]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextWeakness = () => {
    const others = ws.filter((x) => x.id !== w.id);
    const fresh = others.find((x) => !records[x.id]);
    const lowest = others
      .filter((x) => records[x.id])
      .map((x) => ({ x, pct: buildCoach(x, features, records[x.id], { ...ctx, now: Date.now() }).state.pct }))
      .sort((a, b) => a.pct - b.pct)[0]?.x;
    const t = fresh ?? lowest;
    if (t) router.replace({ pathname: "/training", query: { mode: "coach", w: t.id } });
  };
  const go = (id: StationId) => {
    if (id === "fix") router.push(`/training?mode=fix&w=${encodeURIComponent(w.id)}&coach=1`);
    else if (id === "puzzles" && data?.puzzleHref) router.push(withQuery(data.puzzleHref, `coach=${encodeURIComponent(w.id)}`));
    else if (id === "lesson" && data?.lesson) openLesson(data.lesson.id, w.id);
    else if (id === "rush") router.push(`/training?mode=rush&coach=${encodeURIComponent(w.id)}`);
    else pick(id);
  };

  const switcher = (
    <Select
      size="small"
      value={w.id}
      onChange={(e) => router.replace({ pathname: "/training", query: { mode: "coach", w: e.target.value } })}
      inputProps={{ "aria-label": "Weakness" }}
      sx={{ maxWidth: 190, fontWeight: 700, background: "rgba(255,255,255,0.1)" }}
    >
      {ws.map((x) => (
        <MenuItem key={x.id} value={x.id}>
          {x.title}
        </MenuItem>
      ))}
    </Select>
  );

  // Board: the station's position (games: the current error; fix: first fix position; else the worst example)
  const worst = w.worst ?? w.examples[0];
  const boardPos: BoardPos | undefined =
    open === "games" && err
      ? err
      : open === "fix" && data?.fixPositions[0]
        ? { fen: data.fixPositions[0].fen, color: data.fixPositions[0].color }
        : worst
          ? { fen: worst.fen, color: worst.color, san: worst.san, bestSan: worst.bestSan }
          : data?.errors[0];

  const header = (
    <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
      {!isPhone() && (
        <>
          <Image src="/icons/sidebar/coach.svg" alt="" width={30} height={30} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.3rem" flex={1} minWidth={160}>
            Coach · {w.title}
          </Typography>
        </>
      )}
      {switcher}
    </Stack>
  );

  if (!rec || !data || !state || !after) {
    return (
      <TrainingLayout phone="page" board={<CoachBoard pos={boardPos} />}>
        {header}
        <Skeleton variant="rounded" height={200} />
      </TrainingLayout>
    );
  }

  const st = (id: StationId) => state.stations.find((s) => s.id === id);
  const checkedUp = (rec.checkups.at(-1)?.at ?? 0) > rec.startedAt;
  const detail = (id: StationId): string | undefined => {
    const s = st(id);
    switch (id) {
      case "games":
        return s && `${fmtN(s.done)}/${s.total} seen`;
      case "fix":
        return s && `${fmtN(s.done)}/${s.total}${data.waiting ? ` · ${data.waiting} come back later` : ""}`;
      case "puzzles":
        return s && `${fmtN(s.done)}/${s.total} solved`;
      case "lesson":
        return data.lesson?.title;
      case "rush":
        return s && `${fmtN(s.done)}/${s.total} runs`;
      case "checkup":
        return ready ? `${state.gamesAfter} new games, ready` : `${state.gamesAfter} of ${state.gamesNeeded} new games`;
      default:
        return undefined;
    }
  };
  const items: StepItem[] = [
    { id: "overview", done: false },
    ...state.stations.map((s) => ({ id: s.id, done: s.done >= s.total, detail: detail(s.id) })),
    { id: "checkup", done: checkedUp, detail: detail("checkup") },
  ];
  const nextOpen = (state.stations.find((s) => s.id === rec.station && s.done < s.total) ?? state.stations.find((s) => s.done < s.total))?.id;
  const pct = Math.round(state.pct * 100);

  const ph = phaseText(state.phase, { title: w.title, gamesNeeded: state.gamesNeeded, gamesAfter: state.gamesAfter, nextReviewAt: state.nextReviewAt, waiting: data.waiting, added: data.added });
  const verdict = verdictText(verdictOf(z), { title: w.title, kind: rec.baseline.kind, before: rec.baseline.value, after: after.value, games: state.gamesAfter, lesson: data.lesson?.title });
  const count = (id: StationId) => st(id)?.total ?? 0;
  const bubble =
    open === "overview"
      ? ph
      : open === "checkup" && ready
        ? verdict
        : { text: stationIntro(open, { title: w.title, count: open === "games" ? data.errors.length : count(open), habit: w.habit, lesson: data.lesson?.title }), mood: "hello" as const };

  const analyse = () => router.push("/home?tab=weaknesses");
  type Act = { label: string; run: () => void };
  const next = (id?: StationId): Act => (id ? { label: `Continue: ${STATION_LABEL[id]}`, run: () => go(id) } : { label: "Back to overview", run: () => pick("overview") });
  let primary: Act;
  let secondary: Act | undefined;
  if (open === "overview") {
    if (state.phase === "checkup") primary = { label: "Check-up", run: () => pick("checkup") };
    else if (state.phase === "needGames") (primary = { label: "Analyse new games", run: analyse }), (secondary = { label: "Next weakness", run: nextWeakness });
    else if (state.phase === "waitReview") primary = { label: "Next weakness", run: nextWeakness };
    else primary = next(nextOpen);
  } else if (open === "games") {
    primary = idx < data.errors.length - 1 ? { label: "Next position", run: () => setIdx(idx + 1) } : next(nextOpen === "games" ? undefined : nextOpen);
  } else if (open === "checkup") {
    if (ready) (primary = { label: "New round", run: () => (act.newRound(w.id, after), recorded.current = undefined, setIdx(0), pick("overview")) }), (secondary = { label: "Next weakness", run: nextWeakness });
    else (primary = { label: "Analyse new games", run: analyse }), (secondary = { label: "Next weakness", run: nextWeakness });
  } else primary = { label: `Open ${STATION_LABEL[open]}`, run: () => go(open) };

  return (
    <TrainingLayout
      // phone: only the own games need the board, the other stations are lists
      phone={open === "games" && err ? "board" : "page"}
      onBack={() => pick("overview")}
      board={<CoachBoard pos={boardPos} />}
      footer={
        <>
          {isPhone() && open === "games" && err ? (
            <>
              <BarBtn label="Previous position" icon="mdi:chevron-left" disabled={!idx} onClick={() => setIdx(idx - 1)} />
              <BarBtn label="Open game" icon="mdi:chart-line" onClick={() => router.push(`/?gameId=${err.dbId}&move=${err.ply}`)} />
            </>
          ) : (
            open !== "overview" && <BarBtn label="Back to overview" icon="mdi:arrow-left" onClick={() => pick("overview")} />
          )}
          <BigBtn onClick={primary.run}>{primary.label}</BigBtn>
        </>
      }
    >
      {header}
      <Bar label="Progress" value={state.pct} right={`${pct} %`} />
      <Stepper items={items} open={open} onOpen={pick} />
      {!(isPhone() && open === "games") && <CoachPanel text={bubble.text} mood={bubble.mood} minHeight={110} />}
      {open === "overview" && <OverviewBox w={w} />}
      {open === "games" && (
        <PhoneSlot name="coach">
          <GamesBox errors={data.errors} idx={idx} onIdx={setIdx} />
        </PhoneSlot>
      )}
      {(open === "checkup" || (open === "overview" && (state.phase === "needGames" || state.phase === "checkup"))) && !(open === "checkup" && ready) && (
        <Bar label="New games" value={state.gamesNeeded ? Math.min(1, state.gamesAfter / state.gamesNeeded) : 0} right={`${Math.min(state.gamesAfter, state.gamesNeeded)} / ${state.gamesNeeded}`} />
      )}
      {open === "checkup" && ready && (
        <BeforeAfter kind={rec.baseline.kind} before={rec.baseline.value} after={after.value} gamesBefore={rec.baseline.g} gamesAfter={after.g} />
      )}
      {secondary && (
        <Button variant="outlined" color="inherit" onClick={secondary.run} sx={{ alignSelf: "flex-start", fontWeight: 700 }}>
          {secondary.label}
        </Button>
      )}
    </TrainingLayout>
  );
}
