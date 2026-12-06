// Course card ("Start here" / "Start learning"): preview board, progress, the stops in order and one button
// that opens the next stop.
import { useAtomValue } from "jotai";
import { Box, Button, LinearProgress, Stack, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { Icon } from "@/components/icon";
import { courseProgressAtom } from "./courses/states";
import { courseState, type CourseState, lineStage, type Stop, stopDone, stopLabel, tourDoneAtom } from "./openingCourse";
import { finalTestAtom, masteryAtom, type Stage } from "./openingsMastery";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const BLUE = "#4aa3df";
const STAGE: Record<Stage, string> = { learn: "Learn", practice: "Practice", test: "Test" };

export const useCourseState = (): CourseState => ({
  mastery: useAtomValue(masteryAtom),
  tourDone: useAtomValue(tourDoneAtom),
  finals: useAtomValue(finalTestAtom),
  passed: useAtomValue(courseProgressAtom),
});

/** What the button does for a stop */
export function stopAction(s: Stop, st: CourseState) {
  if (s.kind === "tour") return { label: "Start the tour", text: "First the idea: a tour of the first moves, the structure and the plans." };
  if (s.kind === "line") {
    const stage = lineStage(s.line, st.mastery);
    return {
      label: `${STAGE[stage]}: ${stopLabel(s)}`,
      text: stage === "learn" ? `Next: learn ${stopLabel(s)} move by move.` : `Next: play ${stopLabel(s)} from memory once.`,
    };
  }
  if (s.kind === "lesson") return { label: `Plan: ${s.lesson.title}`, text: "Next: how the game goes on after the opening moves." };
  return { label: "Take the final test", text: "Last stop: a test across many variations of everything you learned." };
}

export default function CourseCard({
  title,
  summary,
  preview,
  stops,
  onStop,
}: {
  title: string;
  summary: string;
  preview: { fen: string; orientation: "white" | "black"; lastMove?: [string, string] };
  stops: Stop[];
  onStop: (s: Stop) => void;
}) {
  const st = useCourseState();
  const { next, done, total } = courseState(stops, st);
  const final = stops.find((s) => s.kind === "final");
  const action = next ? stopAction(next, st) : { label: "Take the final test again", text: "Course complete. Lines come back for review when they are due." };
  const run = () => (next ? onStop(next) : final && onStop(final));
  return (
    <Stack direction={{ xs: "column", sm: "row" }} gap={2} p={2} borderRadius={2} sx={{ background: "var(--ca-panel)", boxShadow: "0 3px 0 0 var(--ca-shadow)", border: `2px solid ${GREEN}` }}>
      <Box flexShrink={0} alignSelf={{ xs: "center", sm: "flex-start" }}>
        <MiniBoard fen={preview.fen} size={170} orientation={preview.orientation} lastMove={preview.lastMove} />
      </Box>
      <Stack flex={1} minWidth={0} gap={1}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon icon="mdi:map-marker-path" width={26} color={GREEN} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.15rem">
            {title}
          </Typography>
        </Stack>
        <Typography fontSize="0.88rem">{summary}</Typography>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box flex={1} maxWidth={320}>
            <LinearProgress variant="determinate" value={(done / total) * 100} color="success" sx={{ height: 8, borderRadius: 4 }} />
          </Box>
          <Typography fontSize="0.85rem" fontWeight={700}>
            {done}/{total} steps
          </Typography>
        </Stack>
        <Stack direction="row" gap={0.6} flexWrap="wrap">
          {stops.map((s, i) => {
            const ok = stopDone(s, st);
            const active = s === next;
            return (
              <Stack
                key={i}
                direction="row"
                alignItems="center"
                gap={0.5}
                px={1}
                py={0.3}
                borderRadius={4}
                sx={{ background: "rgba(255,255,255,0.1)", border: `1px solid ${active ? BLUE : "rgba(255,255,255,0.16)"}` }}
              >
                <Icon icon={ok ? "mdi:check-circle" : active ? "mdi:play-circle" : "mdi:circle-outline"} width={16} color={ok ? GREEN : active ? BLUE : "#bbb"} />
                <Typography fontSize="0.78rem" fontWeight={active ? 800 : 600}>
                  {i + 1}. {stopLabel(s)}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
        <Stack direction={{ xs: "column", md: "row" }} alignItems={{ md: "center" }} gap={1.5} mt={0.5}>
          <Typography fontSize="0.88rem" flex={1}>
            {action.text}
          </Typography>
          <Button
            variant="contained"
            onClick={run}
            startIcon={<Icon icon="mdi:play" width={20} />}
            sx={{ fontFamily: H, fontWeight: 800, backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" }, whiteSpace: "nowrap" }}
          >
            {done === 0 ? "Start learning" : action.label}
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
