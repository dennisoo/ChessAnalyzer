import { useAtomValue } from "jotai";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { CoachAvatar } from "../analysis/review/coachBubble";
import { coachStyleAtom } from "../analysis/review/states";
import { useCustomCoachImages } from "../analysis/review/customCoach";
import { ALL_LINES } from "./openingsFamily";
import { STAGES, finalPosition, isDue, masteryAtom, recommendedStage } from "./openingsMastery";

const H = "var(--ca-heading-font)";

/** Last played line + number of due reviews (shared with the card link in training.tsx) */
export function useOpeningsOverview() {
  const mastery = useAtomValue(masteryAtom);
  const lastId = Object.keys(mastery).sort((a, b) => mastery[b].lastPlayed - mastery[a].lastPlayed)[0];
  const line = ALL_LINES.find((l) => l.id === lastId);
  const due = ALL_LINES.filter((l) => isDue(mastery[l.id])).length;
  const stage = line && recommendedStage(mastery[line.id]);
  const href = line ? `/training?mode=openings&line=${line.id}` : "/training?mode=openings";
  return { line, due, stage, href };
}

export default function OpeningsOverviewCard() {
  const { line, due, stage } = useOpeningsOverview();
  const pos = line && finalPosition(line);
  const coachStyle = useAtomValue(coachStyleAtom);
  const { urls } = useCustomCoachImages();
  return (
    <Stack direction="row" alignItems="center" gap={2} height="100%">
      <Stack gap={1} flexGrow={1}>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
          Openings
        </Typography>
        {line && pos ? (
          <Stack direction="row" gap={1.5} alignItems="center">
            <MiniBoard fen={pos.fen} size={72} orientation={line.color} lastMove={pos.lastMove} />
            <Box minWidth={0}>
              <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
                Continue
              </Typography>
              <Typography fontWeight={700} lineHeight={1.2}>
                {line.name}
              </Typography>
              <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }}>
                Next: {STAGES.find((s) => s.id === stage)?.label}
              </Typography>
            </Box>
          </Stack>
        ) : (
          <Typography sx={{ opacity: 0.75 }}>Learn the main lines with your coach</Typography>
        )}
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Button variant="contained" sx={{ fontFamily: H, fontWeight: 800 }}>
            {line ? "Continue" : "Start learning"}
          </Button>
          {due > 0 && <Chip size="small" color="warning" label={`${due} due for review`} />}
        </Stack>
      </Stack>
      {!line && <CoachAvatar style={coachStyle} mood="hello" customUrls={urls} size={80} />}
    </Stack>
  );
}
