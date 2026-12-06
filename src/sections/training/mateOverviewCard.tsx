import { useAtomValue } from "jotai";
import { Icon } from "@/components/icon";
import { Button, LinearProgress, Stack, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { MATE_LESSONS } from "./mateLessons";
import { mateBestAtom, matePatternSolvedAtom } from "./mateStates";

const H = "var(--ca-heading-font)";

export default function MateOverviewCard() {
  const best = useAtomValue(mateBestAtom);
  const solved = useAtomValue(matePatternSolvedAtom);
  const done = MATE_LESSONS.filter((l) => best[l.id]).length;
  const patterns = Object.values(solved).reduce((n, a) => n + a.length, 0);
  return (
    <Stack direction="row" gap={2.5} alignItems="center" flexWrap="wrap">
      <MiniBoard fen="8/8/8/4k3/8/8/8/3QK3 w - - 0 1" size={160} />
      <Stack gap={1} flexGrow={1} minWidth={180}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon icon="mdi:chess-king" width={32} height={32} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
            Checkmates
          </Typography>
        </Stack>
        <Typography fontWeight={700}>
          {done} / {MATE_LESSONS.length} lessons completed
        </Typography>
        <LinearProgress variant="determinate" value={(done / MATE_LESSONS.length) * 100} sx={{ height: 6, borderRadius: 3 }} />
        <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
          {patterns} pattern puzzles solved
        </Typography>
        <Stack direction="row" gap={1}>
          <Button variant="contained" startIcon={<Icon icon="mdi:school" />} sx={{ fontFamily: H, fontWeight: 800, backgroundColor: "#81b64c", "&:hover": { backgroundColor: "#6f9d40" } }}>
            Learn mates
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
