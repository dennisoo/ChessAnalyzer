// Board + engine play-out shared by "Fix your mistakes" and the course lessons: the user finds the key move of a stored
// line (or its near-equivalent `alt`), then keeps the advantage for the remaining moves against the engine.
// Credit: 0 if any move was rejected or the solution shown, 0.5 if `alt` or the hint was used, else 1.

import { useEffect, useMemo, useRef, useState } from "react";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import { useChessActions } from "@/hooks/useChessActions";
import { useEngine } from "@/hooks/useEngine";
import { useScreenSize } from "@/hooks/useScreenSize";
import { DEFAULT_ENGINE } from "@/constants";
import { uciMoveParams } from "@/lib/chess";
import { playPuzzleFailedSound } from "@/lib/sounds";
import { Color, MoveClassification } from "@/types/enums";
import { CurrentPosition } from "@/types/eval";
import { puzzleBoardSize, trainingTopAtom, WRONG_MOVE_MS } from "./puzzleBoard";
import { evView, san } from "./explainIdea";
import { shouldContinue } from "./ideaWords";
import { keepsEdge, keepsWin, moverView } from "./ideaRules";
import { Refutation, REFUTE_COLOR, REFUTE_SHOW_MS, findRefutation, refutationText } from "./courses/refutation";

const YOU = { name: "You" };
const ENGINE = { name: "Engine" };
const SHOW_ICON = atom(true);
const DEPTH = 14;

export type Grade = "best" | "ok";
export type Phase = "preview" | "play" | "checking" | "wrong" | "reply" | "done";

interface Opts {
  fen: string;
  /** Stored best line (UCI), the user follows it as long as they play it */
  pv: string[];
  /** Near-equivalent first move (half credit) */
  alt?: string;
  /** Upper limit: the play-out ends earlier once the idea is executed (see shouldContinue) */
  userMoves: number;
  /** Always ask for all `userMoves` (e.g. holding / defensive lessons without a material gain) */
  fullPlayOut?: boolean;
  /** How later play-out moves are judged: Fix keeps a clear win, lessons only keep the edge */
  rule: "win" | "edge";
  /** Start in "preview" (the caller shows something first and then calls setPhase("play")) */
  preview?: boolean;
  onDone?: (credit: 0 | 0.5 | 1) => void;
  /** Courses: after a wrong move play the opponent's punishing reply (arrow + one line), then take both back */
  refute?: boolean;
}

export function usePlayOut({ fen, pv, alt, userMoves, rule, fullPlayOut, preview, onDone, refute }: Opts) {
  const white = fen.split(" ")[1] === "w";
  const userColor = white ? Color.White : Color.Black;
  const gameAtom = useMemo(() => atom(new Chess(fen)), [fen]);
  const positionAtom = useMemo(() => atom<CurrentPosition>({}), []);
  const game = useAtomValue(gameAtom);
  const setGame = useSetAtom(gameAtom);
  const setPosition = useSetAtom(positionAtom);
  const { playMove } = useChessActions(gameAtom);
  const engine = useEngine(DEFAULT_ENGINE);
  const boardSize = puzzleBoardSize(useScreenSize(), useAtomValue(trainingTopAtom));

  const [phase, setPhase] = useState<Phase>(preview ? "preview" : "play");
  const [grades, setGrades] = useState<Grade[]>([]);
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState(false);
  const [note, setNote] = useState<string>();
  const onPv = useRef(true);
  const solution = useRef<string | undefined>(undefined);
  const saved = useRef(false);
  const [refutation, setRefutation] = useState<Refutation>();
  const pendingRefute = useRef<Promise<Refutation | undefined> | undefined>(undefined);

  const history = game.history({ verbose: true });
  const h = history.length;
  const fenNow = game.fen();

  const mark = (c: MoveClassification) => {
    const last = history.at(-1);
    if (last) setPosition({ lastMove: last, eval: { moveClassification: c } } as unknown as CurrentPosition);
  };
  /** History length whose last (user) move is being or was judged; -1 after a take-back */
  const judged = useRef(-1);
  const run = useRef(0);

  const takeBack = () => {
    const g = new Chess(fen);
    history.slice(0, h - 1).forEach((m) => g.move(m.lan));
    judged.current = -1;
    setPosition({});
    setGame(g);
  };

  const finish = (gs: Grade[]) => {
    setPhase("done");
    if (saved.current) return;
    saved.current = true;
    onDone?.(failed ? 0 : gs.includes("ok") || hint ? 0.5 : 1);
  };
  const credit: 0 | 0.5 | 1 = failed ? 0 : grades.includes("ok") || hint ? 0.5 : 1;

  // A hung search must not leave the run on "checking" forever: give up after 20 s (callers show "try again")
  const evalLines = (f: string) =>
    Promise.race([
      engine!.evaluatePositionWithUpdate({ fen: f, depth: DEPTH, multiPv: 1 }).then((r) => r.lines),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("engine timeout")), 20_000)),
    ]);

  // Judge each user move (odd history length = the user just moved)
  useEffect(() => {
    if (phase !== "play" || h === 0 || h % 2 === 0 || judged.current === h) return;
    judged.current = h;
    const id = ++run.current;
    const k = (h - 1) / 2;
    const mv = history[h - 1];
    const accept = (g: Grade, msg?: string) => {
      mark(g === "best" ? MoveClassification.Best : MoveClassification.Excellent);
      const gs = [...grades, g];
      setGrades(gs);
      setNote(g === "ok" ? `Good, nearly as strong. ${solution.current ? san(mv.before, solution.current) : "The engine's move"} was a bit more precise, so this counts as half credit.` : msg);
      if (game.isGameOver() || (fullPlayOut ? k + 1 >= userMoves : !shouldContinue(fen, history.map((m) => m.lan), pv, onPv.current, userMoves))) return finish(gs);
      setPhase("reply");
    };
    const reject = (msg?: string, after?: { pv: string[]; cp?: number; mate?: number }) => {
      if (refute)
        pendingRefute.current = after?.pv?.length
          ? Promise.resolve(refutationText(mv.after, mv.san, after.pv, after))
          : findRefutation(mv.after, mv.san);
      setNote(msg);
      mark(MoveClassification.Blunder);
      setFailed(true);
      setPhase("wrong");
      playPuzzleFailedSound();
    };
    if (game.isCheckmate()) return accept("best");
    if (onPv.current && mv.lan === pv[h - 1]) {
      solution.current = pv[h - 1];
      return accept("best");
    }
    if (k === 0) {
      // First move: only the stored near-equivalent counts; every other move is >= IDEA_GAP worse by selection
      solution.current = pv[0];
      if (mv.lan !== alt) return reject();
      onPv.current = false;
      return accept("ok");
    }
    if (!engine?.getIsReady()) {
      setNote("The engine is still loading - try that move again in a moment.");
      takeBack();
      return;
    }
    setPhase("checking");
    (async () => {
      try {
        // The engine only sees the FEN: repetition / stalemate / 50-move draws are graded as a draw here
        const drawn = game.isDraw();
        const before = await evalLines(mv.before);
        const after = drawn ? [{ pv: [], depth: 0, multiPv: 1, cp: 0 }] : await evalLines(mv.after);
        if (id !== run.current) return;
        if (!before[0] || !after[0]) throw new Error("no eval");
        solution.current = before[0].pv[0];
        onPv.current = false;
        if (!drawn && before[0].pv[0] === mv.lan) return accept("best");
        // Play-out: any move that keeps the advantage counts in full; the strict rule is only for the key move
        const [b, a] = [moverView(before[0], white), moverView(after[0], white)];
        if ((rule === "win" ? keepsWin : keepsEdge)(b, a)) return accept("best", `Good, that keeps it at ${evView(a)}. The engine's choice was ${san(mv.before, before[0].pv[0])} (${evView(b)}).`);
        reject(
          drawn
            ? `That is a draw by ${game.isStalemate() ? "stalemate" : game.isThreefoldRepetition() ? "repetition" : "the rules"}, not ${evView(b)}.`
            : `That drops it from ${evView(b)} to ${evView(a)}.`,
          after[0]
        );
      } catch {
        if (id === run.current) {
          setPhase("play");
          setNote("Could not check that move - try again.");
          takeBack();
        }
      }
    })();
  }, [h, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Wrong move: show it briefly, then take it back for another try
  useEffect(() => {
    if (phase !== "wrong") return;
    const base = history.slice(0, h - 1).map((m) => m.lan);
    const wrong = history[h - 1]?.lan;
    const back = () => {
      const g = new Chess(fen);
      base.forEach((m) => g.move(m));
      judged.current = -1;
      setRefutation(undefined);
      setPosition({});
      setGame(g);
      setNote(undefined);
      setPhase("play");
    };
    const pending = pendingRefute.current;
    pendingRefute.current = undefined;
    if (!pending || !wrong) {
      const t = setTimeout(back, WRONG_MOVE_MS);
      return () => clearTimeout(t);
    }
    // Refutation: the reply is played (this effect only depends on the phase, so the history change does not cancel it)
    const timers: ReturnType<typeof setTimeout>[] = [];
    let alive = true;
    const started = Date.now();
    pending.then((r) => {
      if (!alive) return;
      if (!r) {
        timers.push(setTimeout(back, Math.max(0, WRONG_MOVE_MS - (Date.now() - started))));
        return;
      }
      timers.push(
        setTimeout(() => {
          const g = new Chess(fen);
          try {
            [...base, wrong, r.uci].forEach((m) => g.move(uciMoveParams(m)));
          } catch {
            return back();
          }
          setRefutation(r);
          setGame(g);
          timers.push(setTimeout(back, REFUTE_SHOW_MS));
        }, Math.max(0, 600 - (Date.now() - started)))
      );
    });
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opponent's reply: the stored line while the user follows it, else the engine
  useEffect(() => {
    if (phase !== "reply") return;
    let cancelled = false;
    (async () => {
      const stored = onPv.current ? pv[h] : undefined;
      const move = stored ?? (engine?.getIsReady() ? await engine.getEngineNextMove(fenNow, 3190, DEPTH).catch(() => undefined) : undefined);
      if (cancelled) return;
      if (!move) return finish(grades);
      setTimeout(() => {
        if (cancelled) return;
        setPosition({});
        playMove({ ...uciMoveParams(move), opponent: true });
        // The reply may end the game: nothing left to play, so finish instead of freezing on "play"
        const over = (() => {
          try {
            const g = new Chess(fenNow);
            g.move(uciMoveParams(move));
            return g.isGameOver();
          } catch {
            return false;
          }
        })();
        if (over) return finish(grades);
        setPhase("play");
      }, 450);
    })();
    return () => {
      cancelled = true;
    };
  }, [phase, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  const showSolution = async () => {
    setFailed(true);
    let move = onPv.current ? pv[h] : undefined;
    if (!move && engine?.getIsReady()) move = (await evalLines(fenNow).catch(() => []))[0]?.pv[0];
    if (!move) return;
    solution.current = move;
    playMove(uciMoveParams(move));
  };

  const done = phase === "done";
  /** Props for <Board> (the caller adds `id`) */
  const boardProps = {
    canPlay: phase === "play" && h % 2 === 0 && !done ? userColor : false,
    gameAtom,
    boardSize,
    whitePlayer: white ? YOU : ENGINE,
    blackPlayer: white ? ENGINE : YOU,
    boardOrientation: userColor,
    hideCapturedPieces: true,
    currentPositionAtom: positionAtom,
    showPlayerMoveIconAtom: SHOW_ICON,
    animationDuration: h === 0 ? 0 : 200,
    extraArrows: refutation ? [[refutation.uci.slice(0, 2), refutation.uci.slice(2, 4), REFUTE_COLOR] as Arrow] : undefined,
  };

  return { boardProps, phase, setPhase, setGame, setPosition, h, k: Math.floor(h / 2), done, grades, failed, hint, setHint, note, credit, showSolution, takeBack, refutation };
}
