import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  clocksAtom,
  coachLineAtom,
  engineEloAtom,
  gameAtom,
  playerColorAtom,
  isGameInProgressAtom,
  gameDataAtom,
  enginePlayNameAtom,
  hintAtom,
  moveRatingsAtom,
  playEndAtom,
  playEvalAtom,
  playModeAtom,
  timeControlAtom,
  trainingEvalsAtom,
} from "./states";
import { useChessActions } from "@/hooks/useChessActions";
import { useEffect, useMemo, useRef } from "react";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useEngine } from "@/hooks/useEngine";
import { getEvaluateGameParams, uciMoveParams } from "@/lib/chess";
import Board from "@/components/board";
import { usePlayersData } from "@/hooks/usePlayersData";
import { sleep } from "@/lib/helpers";
import { Chess } from "chess.js";
import { Box } from "@mui/material";
import { Color, MoveClassification } from "@/types/enums";
import { getLineWinPercentage } from "@/lib/engine/helpers/winPercentage";
import { getMovesClassification } from "@/lib/engine/helpers/moveClassification";
import { commentOnMoves, firstMoveLine, teacherLine } from "@/lib/playCoach";
import { CoachAvatar } from "../analysis/review/coachBubble";
import { coachStyleAtom } from "../analysis/review/states";
import { useCustomCoachImages } from "../analysis/review/customCoach";
import { DEFAULT_ENGINE } from "@/constants";
import { getTitleBarHeight } from "@/lib/desktop";
import { isPhone } from "@/lib/phone";
import { phoneBoardSize } from "@/components/phone/phoneScreen";
import { PlayClock } from "./gameInProgress";
import { PositionEval } from "@/types/eval";
import { Arrow } from "react-chessboard/dist/chessboard/types";

const winFor = (whiteWin: number, color: Color) =>
  color === Color.White ? whiteWin : 100 - whiteWin;
const TRAINING_DEPTH = 14;
const TRAINING_BAD_LINES: Partial<Record<MoveClassification, string[]>> = {
  [MoveClassification.Inaccuracy]: ["Hmm, that wasn't the most precise. Want to take it back?", "Not quite. Do you want to try that again?"],
  [MoveClassification.Mistake]: ["Hmm, that wasn't great. Want to take it back?", "That looks like a mistake. Take it back and try again?"],
  [MoveClassification.Miss]: ["Hmm, you may have missed something. Want to take it back?"],
  [MoveClassification.Blunder]: ["Oh no, that was a blunder. Want to take it back?", "Ouch! Take it back and look again?"],
};
const SHOW_MOVE_ICON_ATOM = atom(true);

export default function BoardContainer() {
  const screenSize = useScreenSize();
  const engineName = useAtomValue(enginePlayNameAtom);
  const engine = useEngine(engineName);
  const mode = useAtomValue(playModeAtom);
  const training = mode === "training";
  // Training: a second, full-strength engine for eval bar, hints and move ratings
  const analysisEngine = useEngine(training ? DEFAULT_ENGINE : undefined);
  const game = useAtomValue(gameAtom);
  const { white, black } = usePlayersData(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const { playMove } = useChessActions(gameAtom);
  const engineElo = useAtomValue(engineEloAtom);
  const [isGameInProgress, setIsGameInProgress] = useAtom(isGameInProgressAtom);
  const timeControl = useAtomValue(timeControlAtom);
  const [clocks, setClocks] = useAtom(clocksAtom);
  const setPlayEnd = useSetAtom(playEndAtom);
  const setPlayEval = useSetAtom(playEvalAtom);
  const [coachLine, setCoachLine] = useAtom(coachLineAtom);
  const coachStyle = useAtomValue(coachStyleAtom);
  const { urls: customCoachUrls } = useCustomCoachImages();
  const [evals, setEvals] = useAtom(trainingEvalsAtom);
  const [hint, setHint] = useAtom(hintAtom);
  const setGameData = useSetAtom(gameDataAtom);

  const gameFen = game.fen();
  const isGameFinished = game.isGameOver();
  const plies = game.history().length;
  const timed = timeControl.base > 0;
  const coachColor = playerColor === Color.White ? Color.Black : Color.White;
  // Read inside the coach-move effect without re-running it every clock tick
  const clocksRef = useRef(clocks);
  clocksRef.current = clocks;

  // White win% of the position after the coach's last move (the "before" eval for the user's reply)
  const prevEval = useRef<{ fen: string; win: number } | undefined>(undefined);
  const lastPlanPly = useRef(0);

  useEffect(() => {
    if (
      !engine?.getIsReady() ||
      game.turn() === playerColor ||
      isGameFinished ||
      !isGameInProgress
    ) {
      return;
    }

    let cancelled = false;
    (async () => {
      // Timed: the whole move (search + pause) takes ~1/40 of the own clock plus most of the
      // increment, so the coach practically never flags (bullet = fast). Untimed: a calm pause.
      const think = timed
        ? Math.min(3000, Math.max(60, clocksRef.current[coachColor] / 40 + timeControl.inc * 800))
        : 1500;
      const delay = timed ? think : training ? 1200 : 600;
      const [{ move, lines }] = await Promise.all([
        engine.getCoachMove(gameFen, engineElo, Math.min(think, 2000)),
        sleep(delay),
      ]);
      if (cancelled || !move) return;

      // The search of this position doubles as the eval after the user's move
      const userMove = game.history({ verbose: true }).at(-1);
      const afterUser = lines[0] ? getLineWinPercentage(lines[0]) : undefined;
      const chosen = lines.find((l) => l.pv[0] === move) ?? lines[0];
      const chosenWin = chosen ? getLineWinPercentage(chosen) : undefined;
      const before =
        prevEval.current?.fen === userMove?.before
          ? prevEval.current?.win
          : undefined;
      const coachMove = new Chess(gameFen).move(uciMoveParams(move));

      const known = before !== undefined && afterUser !== undefined;
      const ply = game.history().length;
      const planDue = ply - lastPlanPly.current >= 10;
      if (planDue) lastPlanPly.current = ply;
      // Training: the teacher comments on the user's move instead (see below)
      const line = training
        ? undefined
        : ply === 1 && userMove
          ? firstMoveLine(userMove.san)
          : commentOnMoves({
              userMove,
              coachMove,
              swing: known
                ? winFor(afterUser, playerColor) - winFor(before, playerColor)
                : undefined,
              userWin:
                afterUser === undefined
                  ? undefined
                  : winFor(afterUser, playerColor),
              coachGain:
                known && chosenWin !== undefined
                  ? winFor(chosenWin, coachColor) - winFor(before, coachColor)
                  : undefined,
              planDue,
              game,
              coach: coachColor,
            });
      if (line) setCoachLine(line);

      prevEval.current =
        chosenWin === undefined
          ? undefined
          : { fen: coachMove.after, win: chosenWin };
      setPlayEval(chosen ? { fen: coachMove.after, line: chosen } : undefined);
      playMove({ ...uciMoveParams(move), opponent: true });
    })().catch(console.error);

    return () => {
      cancelled = true;
      engine.stopAllCurrentJobs();
    };
  }, [engine, gameFen, isGameInProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  // Training: evaluate the position before the last move (if missing) and the current one
  useEffect(() => {
    if (!training || !analysisEngine?.getIsReady()) return;
    const last = game.history({ verbose: true }).at(-1);
    const todo = [last?.before, gameFen].filter(
      (f): f is string => !!f && !evals[f]
    );
    if (!todo.length) return;
    let cancelled = false;
    (async () => {
      for (const fen of todo) {
        // Mate/stalemate has nothing to search: a fixed eval keeps the move ratings of the whole game
        const end = new Chess(fen);
        const ev: PositionEval = end.isGameOver()
          ? { lines: [{ pv: [], depth: 0, multiPv: 1, ...(end.isCheckmate() ? { mate: end.turn() === "w" ? -1 : 1 } : { cp: 0 }) }] }
          : await analysisEngine.evaluatePositionWithUpdate({ fen, depth: TRAINING_DEPTH, multiPv: 3 });
        if (cancelled) return;
        // stopped searches come back empty or shallow
        if ((ev.lines[0]?.depth ?? 0) < 10 && !end.isGameOver()) continue;
        setEvals((e) => ({ ...e, [fen]: ev }));
      }
    })().catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [training, analysisEngine, gameFen, evals]); // eslint-disable-line react-hooks/exhaustive-deps

  // Classification of every move (training), from the full-strength evals of the whole game
  const allClassified = useMemo(() => {
    if (!training || !plies) return undefined;
    const { fens, uciMoves } = getEvaluateGameParams(game);
    const positions = fens.map((f) => evals[f]);
    // positions without an eval (user moved too fast) count as "no info": use a neutral copy
    const filled = positions.map(
      (p, i) => p ?? positions[i + 1] ?? positions[i - 1] ?? ({ lines: [] } as PositionEval)
    );
    try {
      const all = getMovesClassification(filled, uciMoves, fens);
      // only moves with real evals before and after count
      return all.map((p, i) => (i > 0 && positions[i - 1] && positions[i] ? p.moveClassification : undefined));
    } catch {
      return undefined;
    }
  }, [training, game, evals, plies]);
  const setMoveRatings = useSetAtom(moveRatingsAtom);
  useEffect(() => setMoveRatings(allClassified?.slice(1) ?? []), [allClassified, setMoveRatings]);
  const lastRating = allClassified?.[plies];
  const classified = useMemo(
    () => (lastRating ? { moveClassification: lastRating } : undefined),
    [lastRating, plies] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Board data: last move, in training also the eval (bar) and the user's move icon
  useEffect(() => {
    const lastMove = game.history({ verbose: true }).at(-1);
    const current = evals[gameFen];
    const userMoved = !!lastMove && lastMove.color === playerColor;
    setGameData(
      training
        ? {
            lastMove,
            eval: current
              ? {
                  ...current,
                  moveClassification: userMoved ? classified?.moveClassification : undefined,
                }
              : undefined,
          }
        : { lastMove }
    );
  }, [game, evals, classified, training]); // eslint-disable-line react-hooks/exhaustive-deps

  // Training: teacher comment once per user move
  const commentedPly = useRef(0);
  useEffect(() => {
    const lastMove = game.history({ verbose: true }).at(-1);
    if (!training || !isGameInProgress || !lastMove || lastMove.color !== playerColor) return;
    if (commentedPly.current === plies || !classified?.moveClassification) return;
    commentedPly.current = plies;
    // Training partner: never names the best move (hints exist for that)
    const bad = TRAINING_BAD_LINES[classified.moveClassification];
    const line = bad
      ? ({ text: bad[Math.floor(Math.random() * bad.length)], mood: classified.moveClassification === MoveClassification.Blunder ? "shocked" : "worried" } as const)
      : teacherLine(classified.moveClassification, lastMove.san, undefined);
    if (line) setCoachLine(line);
  }, [classified]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // takeback: the same ply count must be commented again
    commentedPly.current = Math.min(commentedPly.current, plies);
  }, [plies]);

  // Hints only belong to the position they were asked for
  useEffect(() => {
    if (hint && hint.fen !== gameFen) setHint(undefined);
  }, [gameFen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Increment for the side that just moved (not on takebacks)
  const prevPlies = useRef(0);
  useEffect(() => {
    if (timed && isGameInProgress && plies > prevPlies.current) {
      const mover = game.turn() === "w" ? Color.Black : Color.White;
      setClocks((c) => ({ ...c, [mover]: c[mover] + timeControl.inc * 1000 }));
    }
    prevPlies.current = plies;
  }, [gameFen]); // eslint-disable-line react-hooks/exhaustive-deps

  // The clock of the side to move runs from the first move on
  useEffect(() => {
    if (!timed || !isGameInProgress) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      const side = game.turn() as Color;
      setClocks((c) => ({ ...c, [side]: Math.max(0, c[side] - dt) }));
    }, 100);
    return () => clearInterval(id);
  }, [timed, isGameInProgress, game, setClocks]);

  // Flag: loss, or a draw when the winner only has a king left
  useEffect(() => {
    if (!timed || !isGameInProgress || (clocks.w > 0 && clocks.b > 0)) return;
    const winner = clocks.w <= 0 ? Color.Black : Color.White;
    const onlyKing = !game
      .board()
      .flat()
      .some((p) => p && p.color === winner && p.type !== "k");
    setPlayEnd({ winner: onlyKing ? undefined : winner, reason: "timeout" });
    setIsGameInProgress(false);
  }, [clocks]); // eslint-disable-line react-hooks/exhaustive-deps

  const boardSize = useMemo(() => {
    const width = screenSize.width;
    const height = screenSize.height;

    if (isPhone()) return phoneBoardSize(80); // two player rows

    // 900 is the md layout breakpoint
    if (window?.innerWidth < 900) {
      return Math.min(width, height - 150);
    }

    // Same numbers as Game Analysis (520px panel, eval bar included), so both pages share proportions
    const fullHeight = window.innerHeight - getTitleBarHeight();
    return Math.min(width - 520 - 24, fullHeight - 84);
  }, [screenSize]);

  const clockFor = (c: Color) => (timed ? <PlayClock color={c} /> : undefined);
  const coach = {
    ...(coachColor === Color.White ? white : black),
    clock: clockFor(coachColor),
    avatar: (
      <Box
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderRadius: "4px",
          background: "var(--ca-panel)",
        }}
      >
        <CoachAvatar
          style={coachStyle}
          mood={coachLine?.mood ?? "neutral"}
          customUrls={customCoachUrls}
          size={36}
        />
      </Box>
    ),
  };
  const user = {
    ...(playerColor === Color.White ? white : black),
    clock: clockFor(playerColor),
  };

  const hintArrows = useMemo(
    () =>
      hint?.full && hint.fen === gameFen
        ? [
            [hint.uci.slice(0, 2), hint.uci.slice(2, 4), "#81b64c"] as Arrow,
          ]
        : undefined,
    [hint, gameFen]
  );

  const evalBar = training && (isGameInProgress || plies > 0);
  // Without the bar its 48px stay reserved on the left: board size and position never change between modes
  const barSpace = evalBar || isPhone() || window.innerWidth < 900 ? 0 : 48;
  return (
    <Box width={boardSize} pl={`${barSpace}px`} flexShrink={0}>
    <Board
      id="PlayBoard"
      canPlay={isGameInProgress ? playerColor : false}
      gameAtom={gameAtom}
      boardSize={boardSize - barSpace}
      whitePlayer={coachColor === Color.White ? coach : user}
      blackPlayer={coachColor === Color.Black ? coach : user}
      boardOrientation={playerColor}
      currentPositionAtom={gameDataAtom}
      showEvaluationBar={evalBar}
      showPlayerMoveIconAtom={training ? SHOW_MOVE_ICON_ATOM : undefined}
      extraArrows={hintArrows}
      gameEndAtom={playEndAtom}
      phonePlayers
    />
    </Box>
  );
}
