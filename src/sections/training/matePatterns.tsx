import { useCallback, useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { useRouter } from "next/router";
import { useAtom, useAtomValue } from "jotai";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import PuzzleBoard, { BarBtn, BigBtn, PuzzleStatus, TrainingLayout, coachForMove } from "./puzzleBoard";
import CoachPanel from "./coachPanel";
import { SideBadge } from "./openingsInfo";
import { CoachMood } from "../analysis/review/coachFace";
import { Puzzle, loadPuzzles, pickPuzzleByTheme } from "./puzzles";
import { puzzleRatingAtom } from "./states";
import { matePatternSolvedAtom } from "./mateStates";
import { MATE_PATTERNS } from "./mateLessons";

const H = "var(--ca-heading-font)";

/** Runs puzzles of one theme; the puzzle rating is deliberately not touched. */
export default function MatePatternTrainer({ theme }: { theme: string }) {
  const pattern = MATE_PATTERNS.find((p) => p.theme === theme);
  const rating = useAtomValue(puzzleRatingAtom).rating;
  const [solved, setSolved] = useAtom(matePatternSolvedAtom);
  const [all, setAll] = useState<Puzzle[]>();
  const [puzzle, setPuzzle] = useState<Puzzle>();
  const [status, setStatus] = useState<PuzzleStatus>("yourMove");
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [coach, setCoach] = useState<{ text: string; mood: CoachMood }>({ text: "# Find the checkmate", mood: "hello" });
  const seen = useRef<string[]>([]);
  const ignoreSolved = useRef(false);
  const router = useRouter();
  const live = useRef({ solved, puzzle });
  live.current = { solved, puzzle };

  const next = useCallback(
    (puzzles: Puzzle[]) => {
      const p = pickPuzzleByTheme(puzzles, theme, rating, [...(ignoreSolved.current ? [] : live.current.solved[theme] ?? []), ...seen.current]);
      // everything seen this session: allow repeats of unsolved/solved ones
      const q = p ?? pickPuzzleByTheme(puzzles, theme, rating, seen.current.slice(-20));
      if (!q) {
        setPuzzle(undefined);
        return setEmpty(true);
      }
      setEmpty(false);
      seen.current.push(q.id);
      setAttempt(0);
      setStatus("yourMove");
      setCoach({ text: "# Find the checkmate", mood: "hello" });
      setPuzzle(q);
    },
    [theme, rating] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    loadPuzzles()
      .then((p) => {
        setAll(p);
        next(p);
      })
      .catch(() => setError(true));
  }, [next]);

  const onResult = useCallback(
    (ok: boolean) => {
      const { solved, puzzle } = live.current;
      if (ok && puzzle && !solved[theme]?.includes(puzzle.id)) {
        setSolved({ ...solved, [theme]: [...(solved[theme] ?? []), puzzle.id] });
      }
    },
    [theme, setSolved]
  );

  // Back to the start position; a puzzle already solved or failed stays recorded
  const retry = () => {
    setAttempt((a) => a + 1);
    setStatus("yourMove");
    setCoach({ text: "# Find the checkmate", mood: "hello" });
  };
  const finished = status !== "yourMove";
  return (
    <TrainingLayout
      phone={empty || error ? "page" : "overview"}
      footer={
        <>
          <BarBtn label="Retry" icon="mdi:restart" onClick={retry} disabled={!puzzle} />
          <BigBtn disabled={!all || !finished} onClick={() => all && next(all)}>
            Next puzzle
          </BigBtn>
        </>
      }
      board={
        puzzle ? (
          <PuzzleBoard resetKey={`${puzzle.id}-${attempt}`} fen={puzzle.fen} moves={puzzle.moves} onResult={onResult} onStatus={setStatus} onMove={(m) => setCoach(coachForMove(m, true))} />
        ) : (
          <Box minWidth={300} minHeight={300} />
        )
      }
    >
      <Stack gap={0.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap">
          <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem">
            {pattern?.name ?? theme}
          </Typography>
          {puzzle && <SideBadge color={new Chess(puzzle.fen).turn() === "w" ? "black" : "white"} />}
        </Stack>
        <Typography fontSize="0.9rem" sx={{ opacity: 0.8 }}>
          {pattern?.text}
        </Typography>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
          Solved in this pattern: {solved[theme]?.length ?? 0}. Your puzzle rating is not affected.
        </Typography>
      </Stack>
      {error && <Typography color="error">Could not load the puzzle database.</Typography>}
      {empty && (
        <Stack gap={1.5} alignItems="flex-start">
          <Typography>You&apos;ve solved all puzzles of this pattern.</Typography>
          <Button variant="contained" onClick={() => router.push("/training?mode=mates")}>
            Back to Checkmates
          </Button>
          <Button
            onClick={() => {
              // gespeicherte Gelöst-Liste bleibt, wird nur für diesen Durchlauf ignoriert
              ignoreSolved.current = true;
              seen.current = [];
              if (all) next(all);
            }}
          >
            Practice again
          </Button>
        </Stack>
      )}
      {puzzle && (
        <>
          <CoachPanel text={coach.text} mood={coach.mood} minHeight={90} />
          <Chip size="small" label={`Puzzle rating ${puzzle.rating}`} sx={{ alignSelf: "flex-start" }} />
        </>
      )}
    </TrainingLayout>
  );
}
