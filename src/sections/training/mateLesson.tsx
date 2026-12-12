import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Button, Chip, Stack, Typography } from "@mui/material";
import Board from "@/components/board";
import { useChessActions } from "@/hooks/useChessActions";
import { useEngine } from "@/hooks/useEngine";
import { useScreenSize } from "@/hooks/useScreenSize";
import { uciMoveParams } from "@/lib/chess";
import { DEFAULT_ENGINE } from "@/constants";
import { Color } from "@/types/enums";
import { CoachMood } from "../analysis/review/coachFace";
import CoachPanel from "./coachPanel";
import { isPhone } from "@/lib/phone";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { SideBadge, nestedSx } from "./openingsInfo";
import { BarBtn, BigBtn, TrainingLayout, puzzleBoardSize, trainingTopAtom } from "./puzzleBoard";
import { goalFor, type MateLesson as Lesson } from "./mateLessons";
import { bestDefenceUci } from "./basicMateTable";
import { mateBestAtom, stars } from "./mateStates";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const YOU = { name: "You" };
const ENGINE = { name: "Engine" };

const Stars = ({ n }: { n: number }) => (
  <Typography fontSize="1.8rem" sx={{ color: "#f5c542", letterSpacing: 2 }}>
    {"★".repeat(n)}
    <span style={{ opacity: 0.25 }}>{"★".repeat(3 - n)}</span>
  </Typography>
);

/** Per lesson key={lesson.id} remount; the trainee plays white, the engine plays black. */
export default function MateLesson({ lesson }: { lesson: Lesson }) {
  const screenSize = useScreenSize();
  const [startIdx, setStartIdx] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const fen = lesson.starts[startIdx];
  // Stabiles Atom (wie PuzzleBoard): Start/Try again setzen nur die Stellung, ein neues Atom pro Versuch griff nicht zuverlässig
  const gameAtom = useMemo(() => atom(new Chess(fen)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const setGame = useSetAtom(gameAtom);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) first.current = false;
    else setGame(new Chess(fen));
  }, [fen, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  const game = useAtomValue(gameAtom);
  const { playMove } = useChessActions(gameAtom);
  const engine = useEngine(DEFAULT_ENGINE);
  const [best, setBest] = useAtom(mateBestAtom);
  const [showSteps, setShowSteps] = useState(true);

  const history = game.history();
  const moves = Math.ceil(history.length / 2); // white moves played
  const mated = game.isCheckmate() && game.turn() === "b";
  const stalemate = game.isStalemate();
  const failed = !mated && game.isGameOver();
  const finished = mated || failed;
  const goal = goalFor(lesson, startIdx);
  const optimal = lesson.optimal?.[startIdx];
  const earned = mated ? stars(moves, goal, optimal) : 0;

  const fenNow = game.fen();
  useEffect(() => {
    if (!engine?.getIsReady() || game.turn() !== "b" || game.isGameOver()) return;
    let cancelled = false;
    (async () => {
      // K+Q/K+R vs K: exact table, always the longest resistance; other endings: strongest engine setting
      const move = bestDefenceUci(fenNow) ?? (await engine.getEngineNextMove(fenNow, 3190, 14).catch(() => undefined));
      if (!cancelled && move) setTimeout(() => !cancelled && playMove(uciMoveParams(move)), 350);
    })();
    return () => {
      cancelled = true;
      engine.stopAllCurrentJobs();
    };
  }, [fenNow, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  const saved = useRef(false);
  useEffect(() => {
    saved.current = false;
  }, [fen, attempt]);
  useEffect(() => {
    if (!mated || saved.current) return;
    saved.current = true;
    const key = `${lesson.id}`;
    const prev = best[key];
    if (!prev || earned > prev.stars || (earned === prev.stars && moves < prev.moves)) setBest((b) => ({ ...b, [key]: { moves, stars: earned } }));
  }, [mated]); // eslint-disable-line react-hooks/exhaustive-deps

  const boardSize = puzzleBoardSize(screenSize, useAtomValue(trainingTopAtom));

  const mood: CoachMood = mated ? "amazed" : failed ? "worried" : "hello";
  const bubble = mated
    ? `Checkmate in ${moves}! ${optimal !== undefined ? (moves <= optimal ? "That is the shortest possible mate!" : `The shortest mate takes ${optimal} moves.`) : earned === 3 ? "Perfect, that is within the goal." : "Try again to get closer to the goal."}`
    : stalemate
      ? "Stalemate! Careful: leave the king a square."
      : failed
        ? game.isThreefoldRepetition()
          ? "Threefold repetition, it is a draw. Make progress with every move."
          : game.isInsufficientMaterial()
            ? "Not enough material left to mate."
            : "Draw! The 50-move rule ended the game."
        : engine?.getIsReady() === false || !engine
          ? "Loading the engine..."
          : game.turn() === "b"
            ? "The engine is thinking..."
            : optimal !== undefined ? `Your move. The shortest mate takes ${optimal} moves; ${goal} or fewer counts as a pass.` : `Your move. Mate in ${goal} or fewer is a perfect score.`;

  return (
    <TrainingLayout
      phone="overview"
      footer={
        finished ? (
          <>
            <BarBtn label="Try again" icon="mdi:restart" onClick={() => setAttempt((a) => a + 1)} />
            {mated && startIdx < lesson.starts.length - 1 && (
              <BigBtn
                onClick={() => {
                  setStartIdx(startIdx + 1);
                  setAttempt((a) => a + 1);
                }}
              >
                Next position
              </BigBtn>
            )}
          </>
        ) : undefined
      }
      board={
        <Board
          id="MateBoard"
          canPlay={!finished && game.turn() === "w" ? Color.White : false}
          gameAtom={gameAtom}
          boardSize={boardSize}
          whitePlayer={YOU}
          blackPlayer={ENGINE}
          boardOrientation={Color.White}
          hideCapturedPieces
        />
      }
    >
      <Stack gap={0.8}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap">
          <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem" lineHeight={1.2}>
            {lesson.name}
          </Typography>
          <SideBadge color="white" />
        </Stack>
        <Typography fontSize="0.95rem" sx={{ opacity: 0.9 }}>
          Goal: mate in {goal} or fewer{optimal !== undefined ? ` (shortest: ${optimal})` : ""}
        </Typography>
        <Stack direction="row" gap={1} flexWrap="wrap" mt={0.5}>
          {lesson.starts.map((_, i) => (
            <Chip
              key={i}
              label={`Position ${i + 1}`}
              clickable
              color={i === startIdx ? "primary" : "default"}
              onClick={() => {
                setStartIdx(i);
                setAttempt((a) => a + 1);
              }}
            />
          ))}
        </Stack>
      </Stack>

      <CoachPanel text={bubble} mood={mood} minHeight={110} />

      {isPhone() && (
        <PhoneSlot name="footer">
          <BarBtn label="Start again" icon="mdi:restart" onClick={() => setAttempt((a) => a + 1)} disabled={!moves} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.3rem" alignSelf="center" sx={{ color: moves > goal ? "#ff7b70" : "inherit" }}>
            Move {moves} / {goal}
          </Typography>
        </PhoneSlot>
      )}

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={1}
        px={2}
        py={1.2}
        borderRadius={2}
        sx={nestedSx}
      >
        <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem" sx={{ color: moves > goal ? "#ff7b70" : "inherit" }}>
          Move {moves} / {goal}
        </Typography>
        {best[lesson.id] && (
          <Typography fontSize="0.95rem" fontWeight={700}>
            Best: {best[lesson.id].moves} <span style={{ color: "#f5c542" }}>{"★".repeat(best[lesson.id].stars)}</span>
          </Typography>
        )}
      </Stack>

      {finished && mated && <Stars n={earned} />}

      <Stack gap={1} p={2} borderRadius={2} sx={nestedSx}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography fontFamily={H} fontWeight={800} fontSize="1rem">
            Technique
          </Typography>
          <Button size="small" onClick={() => setShowSteps((s) => !s)} sx={{ fontWeight: 700 }}>
            {showSteps ? "Hide technique" : "Show technique"}
          </Button>
        </Stack>
        {showSteps && (
          <Stack component="ol" gap={1} m={0} pl={2.5}>
            {lesson.steps.map((s, i) => (
              <Typography key={i} component="li" fontSize="0.92rem" lineHeight={1.55} sx={{ "&::marker": { color: GREEN, fontWeight: 800 } }}>
                {s}
              </Typography>
            ))}
          </Stack>
        )}
      </Stack>
    </TrainingLayout>
  );
}
