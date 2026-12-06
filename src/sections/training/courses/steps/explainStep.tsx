import { useState } from "react";
import { Chess } from "chess.js";
import { Box, Stack, Typography } from "@mui/material";
import { nestedSx } from "../../openingsInfo";
import { squaresIn, routesIn } from "../../openingsTour";
import type { ArrowPair, CourseStep } from "../types";
import { Color } from "@/types/enums";
import { StepBoard, useStepBoard } from "./board";
import { Nav, sideOf, StepShell } from "./shell";

const ATTACK = "#e5624d";
const DEFEND = "#81b64c";

export default function ExplainStep({ step, nav }: { step: Extract<CourseStep, { kind: "explain" }>; nav: Nav }) {
  const { gameAtom, game, setGame } = useStepBoard(step.fen);
  const [ply, setPly] = useState(0);
  const line = step.line ?? [];
  const go = (n: number) => {
    const g = new Chess(step.fen);
    line.slice(0, n).forEach((m) => g.move(m));
    setGame(g);
    setPly(n);
  };
  const last = game.history({ verbose: true }).at(-1);
  // Start position: what the text points at. Inside the line: only the move just played.
  const arrows: ArrowPair[] = ply === 0 ? [...(step.arrows ?? []), ...routesIn(step.text)] : last ? [[last.from, last.to]] : [];
  // Attackers red, defenders green, other named squares blue
  const coloured = [...(step.attackers ?? []).map((s) => [s, ATTACK] as [string, string]), ...(step.defenders ?? []).map((s) => [s, DEFEND] as [string, string])];
  const marks = ply === 0 ? [...coloured, ...squaresIn(step.text).filter((s) => !coloured.some((c) => c[0] === s))] : [];
  const moveNo = Number(step.fen.split(" ")[5] ?? 1);
  const white = step.fen.split(" ")[1] === "w";
  const label = (j: number) => {
    const p = j + (white ? 0 : 1);
    return p % 2 === 0 ? `${moveNo + p / 2}.${line[j]}` : j === 0 ? `${moveNo}...${line[j]}` : line[j];
  };
  return (
    <StepShell
      nav={nav}
      toMove={sideOf(step.fen)}
      board={<StepBoard fen={step.fen} gameAtom={gameAtom} arrows={arrows} marks={marks} orientation={step.orientation && (step.orientation === "white" ? Color.White : Color.Black)} />}
      coach={`# ${step.title}\n\n${step.text}`}
      stepper={{ back: ply > 0 ? () => go(ply - 1) : undefined, next: ply < line.length ? () => go(ply + 1) : undefined, nextLabel: ply === 0 ? "Play the line" : "Next move" }}
    >
      {line.length > 0 && (
        <Stack gap={1} p={1.5} borderRadius={2} sx={nestedSx}>
          <Typography fontWeight={700} fontSize="0.9rem" color="text.secondary">
            {ply === 0 ? `The line: ${line.length} move${line.length === 1 ? "" : "s"}. Press Next to play it.` : ply === line.length ? "End of the line. Press Next to continue." : `Move ${ply} of ${line.length}`}
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={0.8}>
            {line.map((_, j) => (
              <Box
                key={j}
                component="button"
                onClick={() => go(j + 1)}
                sx={{
                  border: "none",
                  cursor: "pointer",
                  font: "inherit",
                  fontWeight: 700,
                  px: 1,
                  py: 0.4,
                  borderRadius: 1,
                  color: j + 1 === ply ? "#fff" : j < ply ? "text.primary" : "text.secondary",
                  bgcolor: j + 1 === ply ? "#81b64c" : "rgba(255,255,255,0.06)",
                }}
              >
                {label(j)}
              </Box>
            ))}
          </Stack>
        </Stack>
      )}
    </StepShell>
  );
}
