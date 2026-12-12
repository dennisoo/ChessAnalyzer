import { useState } from "react";
import { Button, Stack } from "@mui/material";
import { Icon } from "@/components/icon";
import { nestedSx } from "../../openingsInfo";
import type { CourseStep } from "../types";
import { StepBoard, useStepBoard } from "./board";
import { Nav, StepShell, sideOf } from "./shell";

export default function ChoiceStep({ step, nav }: { step: Extract<CourseStep, { kind: "choice" }>; nav: Nav }) {
  const { gameAtom } = useStepBoard(step.fen);
  const [picked, setPicked] = useState<number>();
  const pick = (n: number) => {
    if (picked !== undefined) return;
    setPicked(n);
    nav.onScore(n === step.correct ? 1 : 0);
  };
  const ok = picked === step.correct;
  return (
    <StepShell
      nav={nav}
      toMove={sideOf(step.fen)}
      board={<StepBoard fen={step.fen} gameAtom={gameAtom} phoneExtra={210} />}
      coach={picked === undefined ? step.text : `# ${ok ? "Correct" : "Not quite"}\n\n${step.why}`}
      mood={picked === undefined ? "hello" : ok ? "happy" : "worried"}
      above={
      <Stack gap={1}>
        {step.options.map((o, n) => {
          const right = picked !== undefined && n === step.correct;
          const wrong = picked === n && !ok;
          return (
            <Button
              key={n}
              onClick={() => pick(n)}
              sx={{
                ...nestedSx,
                justifyContent: "flex-start",
                textAlign: "left",
                textTransform: "none",
                color: "inherit",
                py: 1.2,
                px: 1.8,
                fontWeight: 700,
                borderWidth: 2,
                gap: 1.2,
                ...(right && { background: "rgba(129,182,76,0.3)", borderColor: "#81b64c" }),
                ...(wrong && { background: "rgba(229,98,77,0.3)", borderColor: "#e5624d" }),
                ...(picked !== undefined && !right && !wrong && { opacity: 0.6 }),
              }}
            >
              {/* Fixed icon slot: no shift when the result icon appears */}
              <Icon icon={right ? "mdi:check-circle" : wrong ? "mdi:close-circle" : "mdi:circle-outline"} height={24} color={right ? "#81b64c" : wrong ? "#e5624d" : "rgba(255,255,255,0.35)"} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{o}</span>
              {picked === n && <span style={{ fontSize: "0.8rem", opacity: 0.85 }}>Your answer</span>}
            </Button>
          );
        })}
      </Stack>
      }
    />
  );
}
