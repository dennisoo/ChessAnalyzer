import { useEffect } from "react";
import { Typography } from "@mui/material";
import { nestedSx } from "../../openingsInfo";
import { PuzzleBoardSkeleton } from "../../puzzleBoard";
import { Nav, StepShell } from "./shell";

/** Content that build-courses.mjs has not generated yet: scored 0 so Next is available */
export default function MissingStep({ nav, what }: { nav: Nav; what: string }) {
  useEffect(() => nav.onScore(0), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <StepShell nav={nav} toMove="White" board={<PuzzleBoardSkeleton />} coach={`# ${what} not generated yet\n\nRun scripts/build-courses.mjs to create it. This exercise counts 0 and you can skip it.`} mood="neutral">
      <Typography p={1.2} borderRadius={2} sx={nestedSx} fontSize="0.9rem">
        Missing generated data.
      </Typography>
    </StepShell>
  );
}
