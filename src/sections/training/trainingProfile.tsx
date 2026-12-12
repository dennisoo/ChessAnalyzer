import { useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { Box, Chip, Stack, Typography } from "@mui/material";
import dynamic from "next/dynamic";
import PlayerAvatar from "@/components/playerAvatar";
import { usePlayerProfile } from "@/lib/chessComProfile";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { masteryAtom } from "./openingsMastery";
import { puzzleHistoryAtom, puzzleRatingAtom, rushBestAtom, solvedMistakesAtom } from "./states";

const H = "var(--ca-heading-font)";
const TrainingChart = dynamic(() => import("./trainingChart"), {
  ssr: false,
  loading: () => null, // parent Box has a fixed height
});
const DAY = 86400000;
const RANGES = [
  { id: "7d", label: "7d", ms: 7 * DAY },
  { id: "30d", label: "30d", ms: 30 * DAY },
  { id: "all", label: "All", ms: Infinity },
] as const;

export default function TrainingProfile() {
  const account = useAtomValue(mainAccountAtom);
  const { data: profile } = usePlayerProfile(account || undefined);
  const rating = useAtomValue(puzzleRatingAtom);
  const rush = useAtomValue(rushBestAtom);
  const fixed = Object.keys(useAtomValue(solvedMistakesAtom)).length;
  const mastered = Object.values(useAtomValue(masteryAtom)).filter((m) => m.mastered).length;
  const history = useAtomValue(puzzleHistoryAtom);
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("30d");

  const data = useMemo(() => {
    const ms = RANGES.find((r) => r.id === range)!.ms;
    const from = Date.now() - ms;
    // x = laufende Nummer statt Uhrzeit: viele Puzzles in wenigen Minuten wären sonst senkrechte Zacken
    return history.filter((h) => h.t >= from).map((h, i) => ({ ...h, i }));
  }, [history, range]);
  const yDomain = useMemo(() => {
    const rs = data.map((d) => d.r);
    return [Math.floor((Math.min(...rs) - 10) / 50) * 50, Math.ceil((Math.max(...rs) + 10) / 50) * 50];
  }, [data]);
  // runde Achsenwerte (50er/100er/200er-Schritte, höchstens 5 Ticks)
  const yTicks = useMemo(() => {
    const [lo, hi] = yDomain;
    const step = [50, 100, 200, 500].find((s) => (hi - lo) / s <= 4) ?? 1000;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
    return out;
  }, [yDomain]);

  const stats = [
    ["Puzzles solved", rating.solved],
    ["Best sprint", Math.max(rush["3min"], rush["5min"], rush.survival)],
    ["Mistakes fixed", fixed],
    ["Openings mastered", mastered],
  ];

  return (
    <Box
      mb={2}
      p={2.5}
      sx={{
        background: "var(--ca-panel)",
        boxShadow: "0 4px 0 0 var(--ca-shadow)",
        borderRadius: 2,
        display: "grid",
        gap: 2.5,
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(260px, 1fr) 1.4fr" },
        alignItems: "center",
      }}
    >
      <Stack gap={1.5}>
        <Stack direction="row" alignItems="center" gap={2}>
          <PlayerAvatar src={profile?.avatar} name={account || undefined} size={72} radius={6} />
          <Stack minWidth={0}>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem" noWrap>
              {account || "Guest"}
            </Typography>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
              Puzzle rating
            </Typography>
            <Typography fontFamily={H} fontWeight={800} fontSize="2.2rem" lineHeight={1}>
              {Math.round(rating.rating)}
            </Typography>
          </Stack>
        </Stack>
        <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1}>
          {stats.map(([label, value]) => (
            <Box key={label} sx={{ background: "var(--ca-hover)", borderRadius: 1.5, px: 1.5, py: 0.8 }}>
              <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem" lineHeight={1.1}>
                {value}
              </Typography>
              <Typography fontSize="0.75rem" sx={{ opacity: 0.7 }}>
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>

      <Stack gap={1}>
        <Stack direction="row" gap={0.75} justifyContent="flex-end">
          {RANGES.map((r) => (
            <Chip
              key={r.id}
              size="small"
              clickable
              label={r.label}
              color={range === r.id ? "primary" : "default"}
              onClick={() => setRange(r.id)}
              sx={{ fontWeight: 700 }}
            />
          ))}
        </Stack>
        <Box height={170}>
          {data.length < 2 ? (
            <Stack height="100%" alignItems="center" justifyContent="center">
              <Typography sx={{ opacity: 0.6 }}>Solve rated puzzles to see your rating graph</Typography>
            </Stack>
          ) : (
            <TrainingChart data={data} yDomain={yDomain} yTicks={yTicks} />
          )}
        </Box>
      </Stack>
    </Box>
  );
}
