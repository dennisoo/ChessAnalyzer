import { BarBtn } from "../../puzzleBoard";
import Board from "@/components/board";
import { usePlayOut } from "../../playOutRun";
import { describeIdea } from "../../ideaWords";
import { IDEAS } from "../ideas";
import { GENERATED } from "../generated";
import type { CourseStep } from "../types";
import MissingStep from "./missing";
import { Nav, StepShell, sideOf } from "./shell";

export default function PlayoutStep({ step, nav }: { step: Extract<CourseStep, { kind: "playout" }>; nav: Nav }) {
  const g = GENERATED.positions[step.key];
  return g ? <Run step={step} nav={nav} g={g} /> : <MissingStep nav={nav} what="Position" />;
}

function Run({ step, nav, g }: { step: Extract<CourseStep, { kind: "playout" }>; nav: Nav; g: { fen: string; pv: string[]; alt?: string; win: number; gap: number; mate?: number } }) {
  const userMoves = step.moves ?? 2;
  const { boardProps, phase, k, done, hint, setHint, note, credit, showSolution, refutation } = usePlayOut({
    fen: g.fen,
    pv: g.pv,
    alt: g.alt,
    userMoves,
    rule: "edge",
    onDone: nav.onScore,
    refute: true,
  });
  // The coach explains the idea in plain words, no engine lines
  const why = IDEAS[step.key] ?? describeIdea(g.fen, g.pv);
  const coach = done
    ? `# ${credit === 1 ? "Well done" : credit ? "Half a point" : "Not this time"}\n\n${note ? `${note}\n\n` : ""}${why}`
    : phase === "checking"
      ? "# Checking your move..."
      : phase === "wrong"
        ? `# Not quite\n\n${note ?? ((refutation ? k - 1 : k) === 0 ? "That lets the chance slip. Look for checks, captures and pieces that are not defended." : "That is not the move.")}${refutation ? `\n\n${refutation.text}` : ""} Try again.`
        : phase === "reply"
          ? `# Correct, keep going\n\n${note ?? "The idea is not finished yet. Find the follow-up."}`
          : k === 0
            ? step.text
            : `# Follow it through\n\nThe idea is not finished yet. Any move that keeps the advantage counts.${note ? `\n\n${note}` : ""}`;
  return (
    <StepShell
      nav={nav}
      toMove={sideOf(g.fen)}
      board={<Board id="LessonBoard" {...boardProps} />}
      coach={coach}
      mood={done ? (credit ? "happy" : "neutral") : phase === "wrong" ? "worried" : "hello"}
      hint={hint && !done ? step.hint : undefined}
      actions={
        <>
          <BarBtn label="Hint" icon="mdi:lightbulb-on-outline" onClick={() => setHint(true)} disabled={hint || done || k > 0 || phase !== "play" || !step.hint} />
          <BarBtn label="Show solution" icon="mdi:eye-outline" onClick={showSolution} disabled={done || phase !== "play"} />
        </>
      }
    />
  );
}
