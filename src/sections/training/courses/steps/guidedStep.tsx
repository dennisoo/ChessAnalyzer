import { useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { BarBtn, WRONG_MOVE_MS } from "../../puzzleBoard";
import type { CourseStep } from "../types";
import { Refutation, REFUTE_COLOR, REFUTE_SHOW_MS, findRefutation } from "../refutation";
import { StepBoard, useStepBoard } from "./board";
import { Nav, StepShell, sideOf } from "./shell";

const REPLY_MS = 500;
const play = (fen: string, moves: string[]) => {
  const g = new Chess(fen);
  for (const m of moves) g.move(m);
  return g;
};

/** The user plays every own move of the idea (`solution`, then the user moves in `then`); the opponent's replies in `then` are played for them. */
export default function GuidedStep({ step, nav }: { step: Extract<CourseStep, { kind: "guided" }>; nav: Nav }) {
  const { gameAtom, game, setGame } = useStepBoard(step.fen);
  const [state, setState] = useState<"play" | "wrong" | "solved">("play");
  const [reply, setReply] = useState("");
  const [shown, setShown] = useState(false);
  const [refute, setRefute] = useState<Refutation>();
  // Wrong-move sequence (refutation, take-back) must survive the history changes it makes itself
  const wrongRun = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const line = [step.solution, ...(step.then ?? [])];
  const hist = game.history();
  const h = hist.length;

  useEffect(() => {
    if (h === 0 || state !== "play") return;
    const san = hist[h - 1];
    const userMove = (h - 1) % 2 === 0;
    if (!userMove) return; // our own auto reply
    const ok = san === line[h - 1] || (h === 1 && step.also?.includes(san));
    if (ok) {
      // an `also` move or the last move of the line ends the step
      if (san !== line[h - 1] || h >= line.length) return setState("solved");
      const t = setTimeout(() => {
        setGame(play(step.fen, [...hist, line[h]]));
        if (h + 1 >= line.length) setState("solved");
      }, REPLY_MS);
      return () => clearTimeout(t);
    }
    setReply(h === 1 ? (step.wrong?.[san] ?? step.offPlan ?? "Not this one. Read the coach's explanation again and look at the marked squares.") : `Not ${san}. Follow the idea from the coach's text: the next move continues it.`);
    setState("wrong");
    // Show the opponent's punishing reply (engine, short search), then take both moves back for another try
    const id = ++wrongRun.current;
    const before = hist.slice(0, -1);
    const back = () => {
      if (id !== wrongRun.current) return;
      setRefute(undefined);
      setGame(play(step.fen, before));
      setState("play");
    };
    const start = Date.now();
    findRefutation(game.fen(), san).then((r) => {
      if (id !== wrongRun.current) return;
      if (!r) {
        later(back, Math.max(0, WRONG_MOVE_MS - (Date.now() - start)));
        return;
      }
      later(() => {
        if (id !== wrongRun.current) return;
        setRefute(r);
        setGame(play(step.fen, [...hist, r.san]));
        later(back, REFUTE_SHOW_MS);
      }, Math.max(0, 600 - (Date.now() - start)));
    });
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps

  const showSolution = () => {
    wrongRun.current++;
    setRefute(undefined);
    setGame(play(step.fen, line));
    setShown(true);
    setState("solved");
  };
  const midway = state === "play" && h > 0;
  const coach =
    state === "solved"
      ? `# Correct\n\n${line.length > 1 && hist[0] === step.solution ? `${hist.join(" ")}: you played the whole idea.` : `${hist[0] ?? step.solution} is the move.`} Press Next to continue.`
      : state === "wrong"
        ? `# Not quite\n\n${reply}${refute ? `\n\n${refute.text}` : ""}`
        : midway
          ? `# Correct, keep going\n\n${h % 2 === 0 ? hist[h - 2] : hist[h - 1]} was right${h % 2 === 0 ? `, and the answer was ${hist[h - 1]}` : ""}. Play the next move of the idea.\n\n${step.text}`
          : `# ${step.title}\n\n${step.text}`;
  return (
    <StepShell
      nav={{ ...nav, canNext: state === "solved" }}
      autoNext={!shown}
      toMove={sideOf(step.fen)}
      board={<StepBoard fen={step.fen} gameAtom={gameAtom} canPlay={state === "play" && h % 2 === 0 && h < line.length} arrows={refute ? [[refute.uci.slice(0, 2), refute.uci.slice(2, 4), REFUTE_COLOR]] : undefined} />}
      coach={coach}
      mood={state === "solved" ? "happy" : state === "wrong" ? "worried" : "hello"}
      actions={<BarBtn label="Show solution" icon="mdi:eye-outline" onClick={showSolution} disabled={state !== "play"} />}
    />
  );
}
