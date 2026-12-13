import { useCallback, useEffect, useRef, useState } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useRouter } from "next/router";
import { Box, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { Chess } from "chess.js";
import { uciMoveParams } from "@/lib/chess";
import { SideBadge } from "./openingsInfo";
import PuzzleBoard, { BarBtn, BigBtn, PuzzleStatus, PuzzleBoardSkeleton, ToMoveBanner, TrainingLayout, coachForMove } from "./puzzleBoard";
import { isPhone } from "@/lib/phone";
import CoachPanel from "./coachPanel";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { CoachMood } from "../analysis/review/coachFace";
import { Puzzle, loadPuzzles, pickPuzzle } from "./puzzles";
import { RECENT_MAX, RushMode, recentPuzzlesAtom, rushBestAtom, rushRunsAtom } from "./states";
import BackToCoach from "./coach/backToCoach";
import { OpeningPos, openingPositions } from "./repertoire/openingRush";
import { myRepertoireAtom, openingRushBestAtom, repertoireLevelAtom } from "./repertoire/states";

const H = "var(--ca-heading-font)";
const MODES: { id: RushMode; label: string; seconds?: number }[] = [
  { id: "3min", label: "3 min", seconds: 180 },
  { id: "5min", label: "5 min", seconds: 300 },
  { id: "survival", label: "Survival" },
];
const MAX_STRIKES = 3;
const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

interface Entry {
  rating: number;
  ok: boolean;
  /** kept for the review after the run */
  puzzle: Puzzle;
}

/** Solution line in SAN, e.g. "1... Qxf7+ Kh8 Qf8#" (first move is the opponent's setup move) */
// The first move is the opponent's setup move: play it, then list only the solving line
const solutionText = (p: Puzzle) => {
  const g = new Chess(p.fen);
  const out: string[] = [];
  try {
    p.moves.forEach((m, i) => { const san = g.move(uciMoveParams(m)).san; if (i > 0) out.push(san); });
  } catch {}
  return out.join(" ");
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Coach-Text im Auswahl-/Ergebnis-Screen */
const rushCoach = (
  phase: string,
  solved: number,
  prevBest: number,
  bestOverall: number,
  openings = false
): { text: string; mood: CoachMood } => {
  if (phase === "over") {
    if (solved > prevBest) return { mood: "amazed", text: `# New record: ${solved}!\n\nThat's your best run so far. Can you beat it again?` };
    if (solved >= prevBest * 0.7 && solved > 0) return { mood: "happy", text: `# ${solved} solved, close to your best!\n\nOne more run, you're almost there.` };
    return { mood: "neutral", text: "# Shake it off\n\nSpeed comes from pattern recognition. Look for checks, captures and threats first." };
  }
  if (openings)
    return { mood: "hello", text: "# Opening Rush\n\nPlay the next move of your repertoire lines. Three mistakes end the run. Pick a mode to begin!" };
  return bestOverall > 0
    ? { mood: "hello", text: `# Ready for another sprint?\n\nYour best is ${bestOverall}. Puzzles get harder with every solve, and three mistakes end the run.` }
    : { mood: "hello", text: "# Puzzle Sprint\n\nSolve as many puzzles as you can. They start easy and get harder, and three mistakes end the run. Pick a mode to begin!" };
};

/** Countdown-Overlay; füllt seinen (exakt brettgroßen) Container */
function Countdown({ n }: { n: number }) {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        containerType: "size",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        userSelect: "none",
        pointerEvents: "all",
        bgcolor: "rgba(0,0,0,.3)",
        "@keyframes countdown-come-in": {
          "0%": { opacity: 0, transform: "scale(2.5)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        "@keyframes countdown-go-out": {
          "0%": { opacity: 1, transform: "scale(1)" },
          "100%": { opacity: 0, transform: "scale(.5)" },
        },
      }}
    >
      <Box
        key={n}
        sx={{
          color: "#fff",
          fontFamily: H,
          fontWeight: 800,
          fontSize: "25cqw",
          opacity: 0,
          transformOrigin: "center",
          textShadow: "rgba(0,0,0,.2) .2rem .2rem .2rem",
          animation: `countdown-come-in .3s cubic-bezier(.2,1,.3,1) 0s forwards, countdown-go-out .2s cubic-bezier(.8,0,1,1) ${n === 0 ? ".5s" : ".8s"} forwards`,
        }}
      >
        {n === 0 ? "Go!" : n}
      </Box>
    </Box>
  );
}

export default function PuzzleSprint() {
  const router = useRouter();
  // ?rush=openings: same shell, positions come from the user's repertoire lines
  const openings = router.query.rush === "openings";
  const [best, setBest] = useAtom(openings ? openingRushBestAtom : rushBestAtom);
  const mine = useAtomValue(myRepertoireAtom);
  const level = useAtomValue(repertoireLevelAtom);
  const recent = useAtomValue(recentPuzzlesAtom);
  const setRecent = useSetAtom(recentPuzzlesAtom);
  const setRuns = useSetAtom(rushRunsAtom);
  const [puzzles, setPuzzles] = useState<Puzzle[]>();
  const [phase, setPhase] = useState<"select" | "play" | "over">("select");
  const [mode, setMode] = useState<RushMode>("3min");
  const [puzzle, setPuzzle] = useState<Puzzle>();
  const [results, setResults] = useState<Entry[]>([]);
  // Bumped per served puzzle so the same puzzle twice in a row (small opening pool) still resets the board
  const [served, setServed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [prevBest, setPrevBest] = useState(0);
  const [error, setError] = useState(false);
  // Review after the run: replays a finished puzzle, never touches score, best or puzzle rating
  const [review, setReview] = useState<{ i: number; attempt: number; solution: boolean }>();
  const [reviewStatus, setReviewStatus] = useState<PuzzleStatus>("yourMove");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [coach, setCoach] = useState<{ text: string; mood: CoachMood }>({
    text: "# Go!\n\nSolve as many as you can.",
    mood: "hello",
  });

  // puzzle.fen = Stellung vor dem Setup-Zug des Gegners, Löser = Gegenseite (wie puzzleMode.tsx)
  const toMove = puzzle && new Chess(puzzle.fen).turn() === "w" ? "Black" : "White";
  const solved = results.filter((r) => r.ok).length;
  const strikes = results.length - solved;
  const live = useRef({ solved, strikes, recent, phase, puzzle });
  live.current = { solved, strikes, recent, phase, puzzle };
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    // router.query is empty before the router is ready: `openings` is not known yet
    if (!router.isReady) return;
    if (openings) {
      const ps = openingPositions(mine, level);
      setPuzzles(ps);
      setError(!ps.length);
      return;
    }
    // a late load must not overwrite the opening positions
    let cancelled = false;
    loadPuzzles()
      .then((ps) => !cancelled && setPuzzles(ps))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openings, router.isReady]);

  const nextPuzzle = useCallback(() => {
    if (!puzzles) return;
    const { solved, recent } = live.current;
    if (openings) {
      const prev = live.current.puzzle?.id;
      const pool = puzzles.length > 1 ? puzzles.filter((x) => x.id !== prev) : puzzles;
      setPuzzle(pool[Math.floor(Math.random() * pool.length)]);
      return;
    }
    const target = 600 + 70 * solved + Math.round(Math.random() * 60 - 30);
    const p = pickPuzzle(puzzles, target, recent);
    setRecent([...recent, p.id].slice(-RECENT_MAX));
    setPuzzle(p);
  }, [puzzles, setRecent, openings]);

  const finish = useCallback(() => {
    if (live.current.phase !== "play") return;
    const s = live.current.solved;
    setCountdown(null);
    setPhase("over");
    setBest((b) => (s > b[mode] ? { ...b, [mode]: s } : b));
    setRuns((r) => [...r, Date.now()].slice(-200));
  }, [mode, setBest, setRuns]);

  const start = (m: RushMode) => {
    setMode(m);
    setPrevBest(best[m]);
    setResults([]);
    setReview(undefined);
    setTimeLeft(MODES.find((x) => x.id === m)?.seconds ?? 0);
    setPuzzle(undefined);
    timers.current.forEach(clearTimeout);
    setCountdown(3);
    setPhase("play");
  };

  // 3, 2, 1, Go! (0) – Timer und Brett bleiben bis zum Ende gesperrt
  useEffect(() => {
    if (countdown === null) return;
    const t = setTimeout(() => setCountdown(countdown > 0 ? countdown - 1 : null), countdown === 0 ? 700 : 1000);
    return () => clearTimeout(t); // "End run"/Verlassen räumt auf
  }, [countdown]);

  // ?rush=3min|5min|survival startet direkt (einmalig)
  const autoStarted = useRef(false);
  useEffect(() => {
    const m = MODES.find((x) => x.id === router.query.rush);
    if (!m || !puzzles || autoStarted.current) return;
    autoStarted.current = true;
    start(m.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzles, router.query.rush]);

  // Puzzle für den Start eines Durchgangs
  useEffect(() => {
    if (phase === "play" && results.length === 0 && !puzzle) nextPuzzle();
  }, [phase, results.length, puzzle, nextPuzzle]);

  // Countdown (Survival hat keinen Timer)
  useEffect(() => {
    if (phase !== "play" || mode === "survival" || countdown !== null) return;
    // Endzeitpunkt statt Tick-Zählen: kein Drift bei gedrosselten Timern
    const end = Date.now() + timeLeft * 1000;
    const t = setInterval(() => setTimeLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode, countdown]);
  useEffect(() => {
    if (phase === "play" && countdown === null && mode !== "survival" && timeLeft <= 0) finish();
  }, [timeLeft, phase, countdown, mode, finish]);

  const onResult = (success: boolean) => {
    const p = live.current.puzzle;
    if (!p) return;
    setResults((r) => [...r, { rating: p.rating, ok: success, puzzle: p }]);
    later(
      () => {
        if (live.current.strikes >= MAX_STRIKES) finish();
        else if (live.current.phase === "play") {
          setPuzzle(undefined);
          setServed((n) => n + 1);
          nextPuzzle();
        }
      },
      success ? 400 : 1800 // bei Fehler Lösung kurz zeigen
    );
  };

  const resultList = (onPick = false) => (
    <Box
      ref={(el: HTMLElement | null) => {
        if (el) el.scrollTop = el.scrollHeight; // neueste Ergebnisse (am Ende) sichtbar
      }}
      sx={{ display: "flex", flexWrap: "wrap", gap: 0.8, maxHeight: 200, overflowY: "auto", alignContent: "flex-start", flexShrink: 0, p: 0.5 }}
    >
      {results.length === 0 && (
        <Typography fontSize="0.85rem" sx={{ opacity: 0.6 }}>
          Your solved puzzles show up here.
        </Typography>
      )}
      {results.map((r, i) => (
        <Stack
          key={i}
          alignItems="center"
          gap={0.3}
          width={44}
          {...(onPick && { component: "button", type: "button", "aria-label": `Review puzzle ${i + 1}`, onClick: () => { setReviewStatus("yourMove"); setReview({ i, attempt: 0, solution: false }); } })}
          sx={onPick ? { cursor: "pointer", background: "none", border: 0, p: 0, color: "inherit", font: "inherit" } : undefined}
        >
          <Box
            display="flex"
            sx={review?.i === i && onPick ? { outline: "3px solid #fff", outlineOffset: 1 } : undefined}
            alignItems="center"
            justifyContent="center"
            width={34}
            height={34}
            borderRadius="6px"
            bgcolor={r.ok ? "#81b64c" : "#fa412d"}
          >
            <Icon icon={r.ok ? "mdi:check-bold" : "mdi:close-thick"} color="#fff" height={22} />
          </Box>
          <Typography fontSize="0.7rem" lineHeight={1} sx={{ opacity: 0.7 }}>
            {r.rating}
          </Typography>
        </Stack>
      ))}
    </Box>
  );

  const rp = review && results[review.i]?.puzzle;
  const reviewPanel = (
    <Stack gap={0.6} p={1.5} borderRadius={2} sx={{ bgcolor: "rgba(0,0,0,0.3)" }}>
      {rp && review ? (
        <>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
            <Typography fontFamily={H} fontWeight={800}>
              Puzzle {review.i + 1} · {openings ? `move ${rp.rating}` : `rating ${rp.rating}`} · {results[review.i].ok ? "solved" : "failed"} in the run
            </Typography>
            <SideBadge color={new Chess(rp.fen).turn() === "w" ? "black" : "white"} />
          </Stack>
          <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>
            {review.solution
              ? `Solution: ${solutionText(rp)}`
              : reviewStatus === "correct"
                ? "Solved. This replay does not count."
                : reviewStatus === "wrong"
                  ? "Not the move. Press Retry puzzle or Show solution."
                  : "Your move. This replay does not count."}
          </Typography>
        </>
      ) : (
        <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>
          Click a result tile to replay that puzzle or see its solution. Reviews do not count.
        </Typography>
      )}
    </Stack>
  );

  const strikeIcons = (h: number) => (
    <Stack direction="row" gap={0.3}>
      {Array.from({ length: MAX_STRIKES }, (_, i) => (
        <Icon key={i} icon="mdi:close-thick" height={h} color={i < strikes ? "#fa412d" : "rgba(255,255,255,0.2)"} />
      ))}
    </Stack>
  );

  if (phase === "select" || phase === "over") {
    return (
      <TrainingLayout
        phone={review ? "board" : "page"}
        onBack={() => setReview(undefined)}
        board={
          // Vor dem Start: Grundstellung im selben PuzzleBoard (gleiche Namenszeilen/Größe wie im Spiel), Logik pausiert
          phase === "over" && review ? (
            <PuzzleBoard
              resetKey={`review-${review.i}-${review.attempt}`}
              fen={results[review.i].puzzle.fen}
              moves={results[review.i].puzzle.moves}
              acceptMoves={(results[review.i].puzzle as OpeningPos).accept}
              showSolution={review.solution}
              onResult={() => {}}
              onStatus={setReviewStatus}
            />
          ) : (
            <PuzzleBoard paused fen={START_FEN} moves={[]} setupMove={false} onResult={() => {}} />
          )
        }
        footer={
          phase === "over" ? (
            <>
              {review && (
                <>
                  <BarBtn label="Retry puzzle" icon="mdi:restart" onClick={() => { setReviewStatus("yourMove"); setReview({ ...review, attempt: review.attempt + 1, solution: false }); }} />
                  <BarBtn label="Show solution" icon="mdi:lightbulb-on-outline" disabled={review.solution} onClick={() => setReview({ ...review, solution: true })} />
                </>
              )}
              <BigBtn disabled={!puzzles?.length} onClick={() => start(mode)}>
                Play again
              </BigBtn>
            </>
          ) : isPhone() ? (
            <BigBtn disabled={!puzzles?.length} onClick={() => start(mode)}>
              Start
            </BigBtn>
          ) : undefined
        }
      >
        <BackToCoach />
        {phase === "over" && (
          <Stack gap={0.5}>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
              {solved > prevBest ? "New best!" : "Run over"}
            </Typography>
            <Typography fontFamily={H} fontWeight={800} fontSize="3rem" lineHeight={1.1}>
              {solved}
            </Typography>
            <Typography sx={{ opacity: 0.7 }}>
              Best ({MODES.find((m) => m.id === mode)?.label}): {Math.max(best[mode], solved)}
            </Typography>
          </Stack>
        )}
        {phase === "over" && resultList(true)}
        {phase === "over" && <PhoneSlot name="coach">{reviewPanel}</PhoneSlot>}
        <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem" display={isPhone() && phase === "select" ? "none" : undefined}>
          {phase === "over" ? "Or pick another mode" : openings ? "Opening Rush" : "Puzzle Sprint"}
        </Typography>
        {error && <Typography color="error">{openings ? "No repertoire lines to train yet." : "Could not load the puzzle database."}</Typography>}
        {MODES.map((m) => {
          const sel = m.id === mode;
          return (
            <Stack
              key={m.id}
              direction="row"
              alignItems="center"
              gap={1.5}
              px={2}
              py={isPhone() ? 1 : 1.4}
              role="button"
              tabIndex={0}
              aria-pressed={sel}
              onClick={() => setMode(m.id)}
              onDoubleClick={() => puzzles && start(m.id)}
              onKeyDown={(e) => e.key === "Enter" && puzzles && start(m.id)}
              sx={{
                cursor: "pointer",
                borderRadius: 2,
                bgcolor: sel ? "rgba(129,182,76,0.14)" : "rgba(0,0,0,0.3)",
                outline: sel ? "2px solid #81b64c" : "2px solid transparent",
                outlineOffset: -2,
                "&:hover": { bgcolor: sel ? "rgba(129,182,76,0.14)" : "rgba(255,255,255,0.08)" },
              }}
            >
              <Icon icon={m.seconds ? "mdi:timer-outline" : "mdi:infinity"} height={30} color="#81b64c" />
              <Stack flexGrow={1}>
                <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem" lineHeight={1.2}>
                  {m.label}
                </Typography>
                <Typography fontSize="0.8rem" sx={{ opacity: 0.6 }}>
                  {m.seconds ? `${m.seconds / 60} minutes, ${MAX_STRIKES} strikes` : `No clock, ${MAX_STRIKES} strikes`}
                </Typography>
              </Stack>
              <Stack alignItems="center">
                <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem" lineHeight={1}>
                  {best[m.id]}
                </Typography>
                <Typography fontSize="0.7rem" sx={{ opacity: 0.6 }}>
                  Best
                </Typography>
              </Stack>
            </Stack>
          );
        })}
        {phase === "select" && !isPhone() && (
          <Box display="flex">
            <BigBtn disabled={!puzzles?.length} onClick={() => start(mode)}>
              Start
            </BigBtn>
          </Box>
        )}
        {!(isPhone() && review) && (
          <Box pt={1}>
            <CoachPanel minHeight={90} {...rushCoach(phase, solved, prevBest, Math.max(...Object.values(best)), openings)} />
          </Box>
        )}
      </TrainingLayout>
    );
  }

  return (
    <TrainingLayout
      noDetails
      onBack={finish}
      board={
        puzzle ? (
          // paused: Gegnerzug + Sound erst nach "Go!"; overlay sitzt exakt auf dem Brett
          <PuzzleBoard
            paused={countdown !== null}
            resetKey={`${puzzle.id}-${served}`}
            fen={puzzle.fen}
            moves={puzzle.moves}
            acceptMoves={(puzzle as OpeningPos).accept}
            onResult={onResult}
            onMove={(m) => setCoach(coachForMove(m, m.done))}
            overlay={countdown !== null ? <Countdown n={countdown} /> : undefined}
          />
        ) : (
          <PuzzleBoardSkeleton />
        )
      }
      footer={
        <BigBtn onClick={finish}>
          End run
        </BigBtn>
      }
    >
      <ToMoveBanner
        color={puzzle ? toMove : undefined}
        aside={
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.3rem" lineHeight={1}>
              {mode === "survival" ? "∞" : fmt(Math.max(0, timeLeft))}
            </Typography>
            {strikeIcons(22)}
          </Stack>
        }
      />
      {openings && (
        <Typography fontFamily={H} fontWeight={800} noWrap sx={{ height: 24, mt: -1 }}>
          {(puzzle as OpeningPos | undefined)?.name ?? ""}
        </Typography>
      )}
      {!isPhone() && (
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography fontFamily={H} fontWeight={800} fontSize="3rem" lineHeight={1}>
            {mode === "survival" ? "∞" : fmt(Math.max(0, timeLeft))}
          </Typography>
          {strikeIcons(30)}
        </Stack>
      )}
        <CoachPanel
          text={countdown !== null && countdown > 0 ? "# Get ready\n\nThe clock starts after the countdown." : coach.text}
          mood={coach.mood}
          minHeight={70}
        />
      {isPhone() && (
        <PhoneSlot name="strip">
          <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem" noWrap>
            Score {solved}
            {openings && puzzle ? ` · ${(puzzle as OpeningPos).name}` : ""}
          </Typography>
        </PhoneSlot>
      )}
      <Stack alignItems="center">
        <Typography fontFamily={H} fontWeight={800} fontSize="3.5rem" lineHeight={1}>
          {solved}
        </Typography>
        <Typography fontSize="0.8rem" sx={{ opacity: 0.6 }}>
          Score
        </Typography>
      </Stack>
      {resultList()}
    </TrainingLayout>
  );
}
