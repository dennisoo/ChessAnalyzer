import { useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { describeIdea } from "../../ideaWords";
import { IDEAS } from "../ideas";
import PuzzleBoard, { BarBtn } from "../../puzzleBoard";
import { GENERATED } from "../generated";
import type { CourseStep } from "../types";
import { findRefutation } from "../refutation";
import MissingStep from "./missing";
import { Nav, StepShell, sideOf } from "./shell";

export default function PuzzleStep({ step, nav }: { step: Extract<CourseStep, { kind: "puzzle" }>; nav: Nav }) {
  const p = GENERATED.puzzles[step.id];
  return p ? <Run step={step} nav={nav} p={p} /> : <MissingStep nav={nav} what="Puzzle" />;
}

function Run({ step, nav, p }: { step: Extract<CourseStep, { kind: "puzzle" }>; nav: Nav; p: { fen: string; moves: string[] } }) {
  const [attempt, setAttempt] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  // hintLevel resets after each correct move (hints are per move); this keeps the half-point rule
  const [hinted, setHinted] = useState(false);
  const [shown, setShown] = useState(false);
  const [result, setResult] = useState<boolean>();
  // A wrong move in this attempt: it scores 0 at once, the board shows the refutation and the user tries again
  const [missed, setMissed] = useState(false);
  const missedRef = useRef(false);
  const [refuteText, setRefuteText] = useState<string>();
  const [lastOk, setLastOk] = useState(false);
  const finished = result !== undefined || shown;
  // The user moves after the setup move, so the side to move in the FEN is the opponent
  const user = sideOf(p.fen) === "White" ? "Black" : "White";
  const retry = () => {
    setAttempt((a) => a + 1);
    setResult(undefined);
    setMissed((missedRef.current = false));
    setShown(false);
    setHintLevel(0);
    setHinted(false);
  };
  // Plain-words idea of the solution, from the position after the setup move
  const idea = useMemo(() => {
    if (IDEAS[step.id]) return IDEAS[step.id];
    const g = new Chess(p.fen);
    const m = p.moves[0];
    g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    return describeIdea(g.fen(), p.moves.slice(1));
  }, [p, step.id]);
  const coach = result
    ? `# Solved\n\n${attempt || missed ? "Well done (practice run, no points)." : hinted ? "Solved with a hint, half a point." : "Solved at the first try."}\n\n${idea}`
    : finished
      ? `# Not this time\n\nThe solution is on the board. ${idea} Try again if you like, it will not change your score.`
      : missed && lastOk
        ? `# Correct, keep going\n\nThis one already counts as missed, so finish it for practice.`
        : missed
        ? `# Not quite\n\n${refuteText ?? "That is not the move."} Try again, or use Hint.`
        : `# Find the best move\n\n${user} to move.`;
  return (
    <StepShell
      nav={nav}
      toMove={user}
      board={
        <PuzzleBoard
          fen={p.fen}
          moves={p.moves}
          resetKey={`${step.id}:${attempt}`}
          hintLevel={hintLevel}
          showSolution={shown}
          retryOnFail
          refute={findRefutation}
          onRefute={(t) => t && setRefuteText(t)}
          onMove={(m) => {
            setLastOk(m.ok);
            if (m.ok) setHintLevel(0);
            if (!m.ok) setRefuteText(undefined);
          }}
          onResult={(ok) => {
            if (!ok) {
              // first miss scores 0; a later solve is practice
              if (!missedRef.current && !attempt) nav.onScore(0);
              setMissed((missedRef.current = true));
              return;
            }
            setResult(true);
            if (!attempt && !missedRef.current) nav.onScore(hinted ? 0.5 : 1);
          }}
        />
      }
      coach={coach}
      mood={result ? "happy" : finished || missed ? "worried" : "hello"}
      hint={hintLevel && !finished ? step.hint : undefined}
      actions={
        <>
          <BarBtn label="Hint" icon="mdi:lightbulb-on-outline" onClick={() => {
              setHintLevel((l) => Math.min(2, l + 1));
              setHinted(true);
            }} disabled={finished || hintLevel >= 2} />
          <BarBtn
            label="Show solution"
            icon="mdi:eye-outline"
            onClick={() => {
              setShown(true);
              if (!attempt) nav.onScore(0);
            }}
            disabled={finished}
          />
          {finished && !result && <BarBtn label="Try again" icon="mdi:restart" onClick={retry} />}
        </>
      }
    />
  );
}
