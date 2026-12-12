import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { useRouter } from "next/router";
import { Box, Chip, LinearProgress, MenuItem, Select, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { Chess } from "chess.js";
import { uciMoveParams } from "@/lib/chess";
import PuzzleBoard, { BarBtn, BigBtn, MoveInfo, PuzzleBoardSkeleton, PuzzleStatus, ToMoveBanner, TrainingLayout, coachForMove, phoneBoardOpenAtom, useBoardShown } from "./puzzleBoard";
import { isPhone } from "@/lib/phone";
import CoachPanel from "./coachPanel";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { PackManifest, Puzzle, PuzzleFocus, humanizeTheme, isPuzzleValid, loadPackManifest, loadPuzzlePool, pickPuzzle, pickPuzzleWhere } from "./puzzles";
import { FAMILIES } from "./openingsFamily";
import { STRUCTURE_LABELS } from "../home/weaknesses/structure";
import type { Structure } from "../home/weaknesses/types";
import {
  RECENT_MAX,
  nextPuzzleIdAtom,
  puzzleHistoryAtom,
  puzzleRatingAtom,
  recentPuzzlesAtom,
} from "./states";
import { LESSONS } from "./courses/content";
import { useOpenLesson } from "./courses/states";
import { glicko2Update } from "./glicko2";
import { CoachMood } from "../analysis/review/coachFace";
import BackToCoach, { useCoachId } from "./coach/backToCoach";
import { useCoachActions } from "./coach/states";

const H = "var(--ca-heading-font)";
const PUZZLE_RD = 80;
const GREEN = "#81b64c";

/** Aufeinanderfolgende bewertete Lösungen */
export const puzzleStreakAtom = atomWithStorage<number>("trainingPuzzleStreak", 0, undefined, {
  getOnInit: true,
});

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const hello = (p: Puzzle) => ({
  text: `# Your move

Find the best move for ${new Chess(p.fen).turn() === "w" ? "Black" : "White"}.`,
  mood: "hello" as CoachMood,
});

function FocusSelect({ label, value, options, onChange }: { label: string; value: string; options: string[][]; onChange: (v: string) => void }) {
  return (
    <Select
      size="small"
      displayEmpty
      value={options.some(([k]) => k === value) ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      renderValue={(v) => (v ? options.find(([k]) => k === v)?.[1] : `${label}: all`)}
      sx={{ minWidth: 150, flex: 1, fontWeight: 700, background: "var(--ca-panel)" }}
    >
      <MenuItem value="">{label}: all (mixed)</MenuItem>
      {options.map(([k, l]) => (
        <MenuItem key={k} value={k}>
          {l}
        </MenuItem>
      ))}
    </Select>
  );
}

export default function PuzzleMode() {
  const [stats, setStats] = useAtom(puzzleRatingAtom);
  const [history, setHistory] = useAtom(puzzleHistoryAtom);
  const [streak, setStreak] = useAtom(puzzleStreakAtom);
  const recent = useAtomValue(recentPuzzlesAtom);
  const [puzzles, setPuzzles] = useState<Puzzle[]>();
  const [puzzle, setPuzzle] = useState<Puzzle>();
  const [status, setStatus] = useState<PuzzleStatus>("yourMove");
  const [result, setResult] = useState<{ success: boolean; delta: number }>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [unrated, setUnrated] = useState(false);
  const [userTurn, setUserTurn] = useState(false);
  const [movesDone, setMovesDone] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [coach, setCoach] = useState<{ text: string; mood: CoachMood }>({ text: "# Puzzles", mood: "hello" });
  // Aktueller Stand für Callbacks, die vom Brett verzögert aufgerufen werden
  const live = useRef({ stats, recent, puzzle, unrated, streak, elapsed });
  live.current = { stats, recent, puzzle, unrated, streak, elapsed };
  const recentResults = history.filter((h) => h.ok !== undefined).slice(-8).reverse();
  const ratedDone = useRef(false);
  // A wrong move was played in this attempt: the puzzle goes on (retry), but it counts as missed and Next is allowed
  const [failed, setFailed] = useState(false);
  const failedRef = useRef(false);
  const setRecentRef = useSetAtom(recentPuzzlesAtom);
  const [nextId, setNextId] = useAtom(nextPuzzleIdAtom);

  const router = useRouter();
  // ?theme=fork | ?opening=<familySlug> | ?structure=doubled: focused pool (falls back to any puzzle if none is left)
  const q1 = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);
  const theme = q1(router.query.theme);
  const opening = q1(router.query.opening);
  const structure = q1(router.query.structure) as Structure | undefined;
  const focusKey = theme ? `theme:${theme}` : opening ? `opening:${opening}` : structure ? `structure:${structure}` : "";
  const focusLabel = theme
    ? humanizeTheme(theme)
    : opening
      ? FAMILIES.find((f) => f.slug === opening)?.family ?? opening
      : structure
        ? STRUCTURE_LABELS[structure] ?? structure
        : undefined;
  const coachId = useCoachId();
  const { addPuzzle } = useCoachActions();
  const openLesson = useOpenLesson();
  const themeLesson = theme ? LESSONS.find((l) => l.themes.includes(theme)) : undefined;
  const [manifest, setManifest] = useState<PackManifest>();
  useEffect(() => {
    loadPackManifest().then(setManifest);
  }, []);
  const setFocus = (f: Record<string, string>) => router.replace({ pathname: "/training", query: { mode: "puzzles", ...(coachId ? { coach: coachId } : {}), ...f } }, undefined, { shallow: true });
  const focusRef = useRef<{ pool: Puzzle[]; pred?: (p: Puzzle) => boolean }>({ pool: [] });

  const next = useCallback(
    (all: Puzzle[], firstId?: string, asUnrated = false) => {
      const { stats, recent } = live.current;
      const { pool, pred } = focusRef.current;
      const near = (x: Puzzle) => Math.abs(x.rating - stats.rating) <= 400;
      const p =
        (firstId && all.find((x) => x.id === firstId && isPuzzleValid(x))) ||
        (pool.length &&
          ((pred && pickPuzzleWhere(pool, (x) => near(x) && pred(x), stats.rating, recent)) ||
            pickPuzzleWhere(pool, pred ?? (() => true), stats.rating, recent))) ||
        pickPuzzle(all, stats.rating, recent);
      setNextId("");
      if (!asUnrated) setRecentRef([...recent, p.id].slice(-RECENT_MAX));
      setResult(undefined);
      setStatus("yourMove");
      setAttempt(0);
      setFailed((failedRef.current = false));
      setHintLevel(0);
      setUnrated(asUnrated);
      setUserTurn(false);
      setMovesDone(0);
      setElapsed(0);
      ratedDone.current = false;
      setCoach(hello(p));
      setPuzzle(p);
    },
    [setRecentRef, setNextId]
  );

  // Erstes Puzzle: ?id=..., sonst das gespeicherte "nächste" (wie in der Vorschau)
  const first = useRef<string | undefined>(undefined);
  first.current = typeof router.query.id === "string" ? router.query.id : focusKey ? undefined : nextId || undefined;
  useEffect(() => {
    if (!router.isReady) return;
    let alive = true;
    const [kind, name] = focusKey.split(/:(.*)/s);
    loadPuzzlePool(kind ? ({ kind, name } as PuzzleFocus) : undefined)
      .then(({ all, pool, pred }) => {
        if (!alive) return;
        focusRef.current = { pool, pred };
        setPuzzles(all);
        next(all, first.current);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [next, router.isReady, focusKey]);

  // ?id= geändert (z. B. Klick in "Recent puzzles"): dieses Puzzle unbewertet erneut öffnen
  const qid = typeof router.query.id === "string" ? router.query.id : undefined;
  useEffect(() => {
    if (!puzzles || !qid || live.current.puzzle?.id === qid || !puzzles.some((p) => p.id === qid)) return;
    next(puzzles, qid, true);
  }, [qid, puzzles, next]);

  const finished = status !== "yourMove";
  const shown = useBoardShown();
  // Phone: a certain puzzle (?id=) opens on the board right away
  const openBoard = useSetAtom(phoneBoardOpenAtom);
  useEffect(() => {
    if (qid) openBoard(true);
  }, [qid, openBoard]);

  // Puzzle-Timer
  useEffect(() => {
    if (!puzzle || finished || !shown) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [puzzle, finished, attempt, shown]);

  // Nur ein bewerteter Versuch pro Puzzle; mit Hinweis/Retry unbewertet
  const onResult = useCallback(
    (success: boolean) => {
      const { stats, puzzle, unrated, streak } = live.current;
      if (!puzzle || ratedDone.current || unrated) return;
      ratedDone.current = true;
      const upd = glicko2Update(stats, puzzle.rating, PUZZLE_RD, success ? 1 : 0);
      const delta = Math.round(upd.rating) - Math.round(stats.rating);
      setResult({ success, delta });
      setStats({
        ...upd,
        played: stats.played + 1,
        solved: stats.solved + (success ? 1 : 0),
      });
      setHistory((h) =>
        [...h, { t: Date.now(), r: Math.round(upd.rating), id: puzzle.id, pr: puzzle.rating, d: delta, ok: success }].slice(-500)
      );
      setStreak(success ? streak + 1 : 0);
      if (success && coachId) addPuzzle(coachId, puzzle.id);
    },
    [setStats, setHistory, setStreak, coachId, addPuzzle]
  );

  const onMove = useCallback((m: MoveInfo) => {
    const { puzzle, stats, elapsed } = live.current;
    if (m.ok) {
      setHintLevel(0);
      setMovesDone((n) => n + 1);
    }
    if (!m.ok) setFailed((failedRef.current = true));
    if (m.ok && m.done && failedRef.current)
      return setCoach({ text: "# Solved on a retry\n\nIt counts as missed for your rating, but now you know the idea.", mood: "happy" });
    const fast = elapsed < 12 || (!!puzzle && puzzle.rating > stats.rating + 150);
    setCoach(coachForMove(m, fast));
  }, []);

  const hint = () => {
    if (finished || !puzzle || !userTurn) return;
    setUnrated(true);
    setHintLevel((l) => Math.min(2, l + 1));
    setCoach({ text: hintLevel === 0 ? "# Hint\n\nThis is the piece to move." : "# Hint\n\nThis is the move.", mood: "neutral" });
  };

  const retry = () => {
    if (!puzzle) return;
    if (!ratedDone.current) setUnrated(true);
    setAttempt((a) => a + 1);
    setFailed((failedRef.current = false));
    setStatus("yourMove");
    setHintLevel(0);
    setMovesDone(0);
    setElapsed(0);
    setCoach(hello(puzzle));
  };

  const analyse = () => {
    if (!puzzle) return;
    const g = new Chess(puzzle.fen);
    try {
      g.move(uciMoveParams(puzzle.moves[0]));
    } catch {}
    router.push({ pathname: "/analysis", query: { fen: g.fen() } });
  };

  const total = useMemo(() => (puzzle ? Math.ceil((puzzle.moves.length - 1) / 2) : 1), [puzzle]);
  const timer = puzzle ? (
    <Stack direction="row" alignItems="center" gap={0.6}>
      <Icon icon="mdi:timer-outline" height={22} />
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
        {fmt(elapsed)}
      </Typography>
    </Stack>
  ) : null;
  const progress = status === "correct" ? 100 : (movesDone / total) * 100;
  const provisional = stats.rd > 110;

  return (
    <TrainingLayout
      phone="overview"
      board={
        puzzle ? (
          <PuzzleBoard
            resetKey={`${puzzle.id}-${attempt}`}
            fen={puzzle.fen}
            moves={puzzle.moves}
            onResult={onResult}
            onStatus={setStatus}
            onTurn={setUserTurn}
            onMove={onMove}
            hintLevel={hintLevel}
            retryOnFail
          />
        ) : (
          <PuzzleBoardSkeleton />
        )
      }
      footer={
        <>
          <BarBtn label="Retry (unrated)" icon="mdi:restart" onClick={retry} disabled={!puzzle} />
          <BarBtn label="Hint (unrated)" icon="mdi:lightbulb-on-outline" onClick={hint} disabled={!puzzle || finished || !userTurn} />
          <BarBtn label="Analysis" icon="mdi:chart-line" onClick={analyse} disabled={!puzzle} />
          <BigBtn disabled={!puzzles || !(finished || failed)} onClick={() => {
              if (!puzzles) return;
              if (qid) router.replace({ pathname: "/training", query: { mode: "puzzles" } }, undefined, { shallow: true });
              next(puzzles);
            }}>
            Next
          </BigBtn>
        </>
      }
    >
      <ToMoveBanner
        color={puzzle ? (new Chess(puzzle.fen).turn() === "w" ? "Black" : "White") : undefined}
        aside={timer}
      />
      {!isPhone() && (
        <Stack direction="row" alignItems="center" gap={1}>
          <Box component="img" src="/icons/sidebar/puzzle-piece.svg" alt="" width={28} height={28} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem" flexGrow={1}>
            Puzzles
          </Typography>
          {timer}
        </Stack>
      )}

      <BackToCoach />
      <Stack direction="row" gap={1} flexWrap="wrap">
        <FocusSelect
          label="Theme"
          value={theme ?? ""}
          options={Object.entries(manifest?.themes ?? {}).map(([k, n]) => [k, `${humanizeTheme(k)} (${n})`])}
          onChange={(v) => setFocus(v ? { theme: v } : {})}
        />
        <FocusSelect
          label="Opening"
          value={opening ?? ""}
          options={Object.entries(manifest?.openings ?? {}).map(([k, n]) => [k, `${FAMILIES.find((f) => f.slug === k)?.family ?? k} (${n})`])}
          onChange={(v) => setFocus(v ? { opening: v } : {})}
        />
      </Stack>

      {focusLabel && (
        <Chip
          label={`Focus: ${focusLabel}`}
          onDelete={() => router.replace({ pathname: "/training", query: { mode: "puzzles" } }, undefined, { shallow: true })}
          sx={{ alignSelf: "flex-start", fontWeight: 700 }}
        />
      )}

      {themeLesson && <Chip clickable label={`Learn this: ${themeLesson.title}`} onClick={() => openLesson(themeLesson.id)} sx={{ alignSelf: "flex-start", fontWeight: 700 }} />}

      <CoachPanel text={coach.text} mood={coach.mood} minHeight={90} />
      {isPhone() && (
        <PhoneSlot name="strip">
          <Stack direction="row" justifyContent="space-between">
            <Typography fontWeight={800} fontSize="0.95rem">
              Rating {Math.round(stats.rating)}
              {result && (
                <Box component="span" ml={0.75} color={result.delta >= 0 ? GREEN : "#fa412d"}>
                  {result.delta >= 0 ? "+" : ""}
                  {result.delta}
                </Box>
              )}
            </Typography>
            <Typography fontWeight={800} fontSize="0.95rem">
              Streak {streak}
            </Typography>
          </Stack>
        </PhoneSlot>
      )}

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="baseline" gap={1}>
          <Typography fontFamily={H} fontWeight={800} fontSize="2.4rem" lineHeight={1}>
            {Math.round(stats.rating)}
            {provisional && "?"}
          </Typography>
          {result && (
            <Typography fontFamily={H} fontWeight={800} color={result.delta >= 0 ? GREEN : "#fa412d"}>
              {result.delta >= 0 ? "+" : ""}
              {result.delta}
            </Typography>
          )}
        </Stack>
        <Stack alignItems="flex-end">
          <Typography fontFamily={H} fontWeight={800}>
            {streak > 0 ? "🔥 " : ""}
            {streak}
          </Typography>
          <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
            Streak
          </Typography>
        </Stack>
      </Stack>
      <Typography fontSize="0.85rem" sx={{ opacity: 0.7, mt: -1.5 }}>
        {provisional ? "Provisional rating" : "Puzzle rating"} · Solved {stats.solved} / {stats.played}
      </Typography>

      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 4,
          borderRadius: 2,
          flexShrink: 0,
          bgcolor: "rgba(255,255,255,0.12)",
          "& .MuiLinearProgress-bar": { bgcolor: status === "wrong" ? "#fa412d" : GREEN },
        }}
      />

      {error && <Typography color="error">Could not load the puzzle database.</Typography>}

      {puzzle && (
        <Stack gap={1}>
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
            <Typography fontSize="0.9rem">
              {finished ? `Puzzle rating ${puzzle.rating}` : "Puzzle rating hidden until solved"}
            </Typography>
            {unrated && !ratedDone.current && <Chip size="small" label="Unrated" sx={{ fontWeight: 700 }} />}
          </Stack>
          {finished && (
            <Stack direction="row" flexWrap="wrap" gap={0.8}>
              {puzzle.themes.map((t) => (
                <Chip key={t} size="small" label={humanizeTheme(t)} />
              ))}
            </Stack>
          )}
        </Stack>
      )}

      <Stack gap={0.8}>
        <Typography fontFamily={H} fontWeight={800}>
          Recent puzzles
        </Typography>
        {recentResults.length === 0 && (
          <Typography fontSize="0.85rem" sx={{ opacity: 0.6 }}>
            Your rated puzzles show up here.
          </Typography>
        )}
        {recentResults.map((r) => (
          <Stack
            key={r.t}
            direction="row"
            alignItems="center"
            gap={1}
            onClick={() => r.id && router.push(`/training?mode=puzzles&id=${r.id}`)}
            sx={r.id ? { cursor: "pointer", borderRadius: 1, "&:hover": { bgcolor: "rgba(255,255,255,0.08)" } } : undefined}
          >
            <Icon
              icon={r.ok ? "mdi:check-circle" : "mdi:close-circle"}
              color={r.ok ? GREEN : "#fa412d"}
              height={20}
            />
            <Typography fontSize="0.9rem" flexGrow={1}>
              Puzzle {r.pr}
            </Typography>
            <Typography fontFamily={H} fontWeight={800} fontSize="0.9rem" color={(r.d ?? 0) >= 0 ? GREEN : "#fa412d"}>
              {(r.d ?? 0) >= 0 ? "+" : ""}
              {r.d}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </TrainingLayout>
  );
}
