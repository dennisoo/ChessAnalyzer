import { useEffect, useMemo, useState } from "react";
import { isPhone } from "@/lib/phone";
import { useAtomValue } from "jotai";
import { useRouter } from "next/router";
import { Icon } from "@/components/icon";
import { Box, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import NavLink from "@/components/NavLink";
import MateLesson from "./mateLesson";
import MatePatternTrainer from "./matePatterns";
import { GOAL_MARGIN, MATE_LESSONS, MATE_PATTERNS } from "./mateLessons";
import { mateBestAtom, matePatternSolvedAtom } from "./mateStates";
import { loadPuzzles } from "./puzzles";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const panelSx = {
  background: "var(--ca-panel)",
  boxShadow: "0 4px 0 0 var(--ca-shadow)",
  borderRadius: 2,
} as const;
const rowSx = {
  background: "var(--ca-panel)",
  boxShadow: "0 4px 0 0 var(--ca-shadow)",
  borderRadius: 2,
  p: 2,
  height: "100%",
  transition: "transform 0.15s, background 0.15s",
  "&:hover": { background: "var(--ca-hover)", transform: "translateY(-2px)" },
} as const;

export default function MateMode() {
  const router = useRouter();
  const { lesson, pattern } = router.query;
  if (!router.isReady) return null;
  const l = MATE_LESSONS.find((x) => x.id === lesson);
  // phone: the bar above leads back
  const back = !isPhone() && (
    <Box mb={1.5}>
      <NavLink href="/training?mode=mates">
        <Box sx={{ ...panelSx, display: "inline-block", px: 2, py: 0.8 }}>
          <Typography fontWeight={700}>&larr; Checkmates</Typography>
        </Box>
      </NavLink>
    </Box>
  );
  if (l) return <>{back}<MateLesson key={l.id} lesson={l} /></>;
  if (typeof pattern === "string" && pattern)
    return <>{back}<MatePatternTrainer key={pattern} theme={pattern} /></>;
  return <MateIndex />;
}

function MateIndex() {
  const best = useAtomValue(mateBestAtom);
  const solved = useAtomValue(matePatternSolvedAtom);
  const [counts, setCounts] = useState<Record<string, number>>();
  useEffect(() => {
    loadPuzzles()
      .then((all) => {
        const c: Record<string, number> = {};
        for (const p of all) for (const t of p.themes) c[t] = (c[t] ?? 0) + 1;
        setCounts(c);
      })
      .catch(() => undefined);
  }, []);
  const doneCount = MATE_LESSONS.filter((l) => best[l.id]).length;
  const grid = useMemo(() => ({ display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "1fr 1fr" } }), []);

  return (
    <Stack gap={3}>
      <Box sx={{ ...panelSx, p: 2.5 }}>
        {!isPhone() && (
          <Stack direction="row" alignItems="center" gap={1}>
            <Icon icon="mdi:chess-king" width={32} height={32} />
            <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
              Checkmates
            </Typography>
          </Stack>
        )}
        <Typography sx={{ opacity: 0.8 }} mt={0.5}>
          Learn the basic mates against the engine's best defense, then recognize common mating patterns.
        </Typography>
        <Stack direction="row" alignItems="center" gap={1.5} mt={1.5}>
          <LinearProgress variant="determinate" value={(doneCount / MATE_LESSONS.length) * 100} sx={{ flexGrow: 1, height: 8, borderRadius: 4 }} />
          <Typography fontSize="0.85rem" fontWeight={700}>
            {doneCount} / {MATE_LESSONS.length} lessons
          </Typography>
        </Stack>
      </Box>

      <SectionTitle icon="mdi:crown" text="Basic checkmates" />
      <Box sx={grid}>
        {MATE_LESSONS.map((l) => {
          const b = best[l.id];
          return (
            <NavLink key={l.id} href={`/training?mode=mates&lesson=${l.id}`}>
              <Stack direction="row" gap={2} alignItems="center" sx={{ ...rowSx, cursor: "pointer" }}>
                <MiniBoard fen={l.starts[0]} size={96} />
                <Box flexGrow={1} minWidth={0}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                    <Typography fontFamily={H} fontWeight={800} fontSize="1.15rem">
                      {l.name}
                    </Typography>
                    {l.advanced && <Chip size="small" label="Advanced" />}
                  </Stack>
                  <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
                    {l.optimal ? `Goal: within ${GOAL_MARGIN} moves of the shortest mate` : `Goal: mate in ${l.goal} or fewer`}
                  </Typography>
                  <Typography fontSize="0.9rem" mt={0.5} sx={{ color: b ? GREEN : undefined, opacity: b ? 1 : 0.5 }}>
                    {b ? `Best: ${b.moves} moves ${"★".repeat(b.stars)}` : "Not completed yet"}
                  </Typography>
                  <LinearProgress variant="determinate" value={b ? 100 : 0} color="success" sx={{ mt: 0.8, height: 5, borderRadius: 3 }} />
                </Box>
              </Stack>
            </NavLink>
          );
        })}
      </Box>

      <SectionTitle icon="mdi:puzzle" text="Mate patterns" />
      <Box sx={grid}>
        {MATE_PATTERNS.map((p) => (
          <NavLink key={p.theme} href={`/training?mode=mates&pattern=${p.theme}`}>
            <Box sx={{ ...rowSx, cursor: "pointer" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Icon icon="mdi:chess-king" width={22} height={22} color={GREEN} />
                  <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
                    {p.name}
                  </Typography>
                </Stack>
                <Typography fontSize="0.8rem" sx={{ opacity: 0.7, whiteSpace: "nowrap" }}>
                  {solved[p.theme]?.length ?? 0} solved{counts ? ` / ${counts[p.theme] ?? 0}` : ""}
                </Typography>
              </Stack>
              <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }} mt={0.5}>
                {p.text}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={counts?.[p.theme] ? Math.min(100, ((solved[p.theme]?.length ?? 0) / counts[p.theme]) * 100) : 0}
                color="success"
                sx={{ mt: 1, height: 5, borderRadius: 3 }}
              />
            </Box>
          </NavLink>
        ))}
      </Box>
    </Stack>
  );
}

function SectionTitle({ icon, text }: { icon: string; text: string }) {
  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ ...panelSx, px: 2, py: 1, alignSelf: "flex-start" }}>
      <Icon icon={icon} width={22} height={22} color={GREEN} />
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
        {text}
      </Typography>
    </Stack>
  );
}
