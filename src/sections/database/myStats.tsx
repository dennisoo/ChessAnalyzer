import { useMemo } from "react";
import { useAtom, useAtomValue } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { useQuery } from "@tanstack/react-query";
import { useAnalysesSig } from "@/hooks/useAnalysesSig";
import { loadAnalyzedGames, PHASES } from "@/sections/home/stats/analyzedGames";
import { isPhone } from "@/lib/phone";
import Image from "next/image";
import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { MoveClassification } from "@/types/enums";
import { CLASSIFICATION_COLORS, CLASSIFICATION_LABELS } from "@/constants";

const H = "var(--ca-heading-font)";

const PER_GAME = [
  MoveClassification.Blunder,
  MoveClassification.Miss,
  MoveClassification.Mistake,
  MoveClassification.Inaccuracy,
];
const PLURALS: Partial<Record<MoveClassification, string>> = {
  [MoveClassification.Blunder]: "Blunders",
  [MoveClassification.Miss]: "Misses",
  [MoveClassification.Mistake]: "Mistakes",
  [MoveClassification.Inaccuracy]: "Inaccuracies",
};
const TOTALS = [MoveClassification.Brilliant, MoveClassification.Great, MoveClassification.Best];

const RANGES = [
  { value: "30d", label: "30 days", days: 30 },
  { value: "90d", label: "90 days", days: 90 },
  { value: "year", label: "1 year", days: 365 },
  { value: "all", label: "All" },
] as const;
type Range = (typeof RANGES)[number]["value"];
const rangeAtom = atomWithStorage<Range>("myStatsRange", "all", undefined, { getOnInit: true });

/** Durchschnittswerte über alle in der App analysierten Partien des Hauptaccounts (gleiche Datenquelle wie Home → Stats) */
export default function MyStats() {
  const mainAccount = useAtomValue(mainAccountAtom);
  const [range, setRange] = useAtom(rangeAtom);
  const me = mainAccount?.trim().toLowerCase();

  // Gleicher Query-Key wie auf Home: geteilter Cache, neu laden bei neuen Analysen
  const sig = useAnalysesSig();
  const analyzed = useQuery({
    queryKey: ["HomeAnalyzedGames", me, sig],
    queryFn: () => loadAnalyzedGames(me!),
    enabled: !!me,
    staleTime: Infinity,
    // Nur bei gleichem Konto (queryKey[1]) die alten Daten behalten
    placeholderData: (prev, prevQuery) =>
      prevQuery?.queryKey[1] === me ? prev : undefined,
  });

  const stats = useMemo(() => {
    const days = (RANGES.find((r) => r.value === range) as { days?: number }).days;
    const cutoff = days ? Math.floor(Date.now() / 60000) * 60000 - days * 86400000 : 0;
    const mine = (analyzed.data ?? []).filter((g) => !days || g.time >= cutoff);
    if (!mine.length) return undefined;

    const avg = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : undefined);
    const sum = (c: MoveClassification) =>
      mine.reduce((a, g) => a + PHASES.reduce((s, p) => s + (g.counts[p][c] ?? 0), 0), 0);

    return {
      games: mine.length,
      accuracy: avg(mine.map((g) => g.accuracy)),
      elo: avg(mine.flatMap((g) => (g.elo ? [g.elo] : []))),
      perGame: PER_GAME.map((c) => ({ c, value: sum(c) / mine.length })),
      totals: TOTALS.map((c) => ({ c, value: sum(c) })),
    };
  }, [analyzed.data, range]);

  if (!me || (!stats && range === "all")) return null;

  return (
    <Box p={2.5} sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)", borderRadius: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={1.5}>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
          My analyzed games <span style={{ fontSize: "0.8rem", fontWeight: 400, opacity: 0.65 }}>all time controls</span>
        </Typography>
        <ToggleButtonGroup size="small" exclusive value={range} onChange={(_, v: Range | null) => v && setRange(v)}>
          {RANGES.map((r) => (
            <ToggleButton key={r.value} value={r.value} sx={{ px: 1.3, py: 0.3 }}>
              {r.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {!stats ? (
        <Typography sx={{ opacity: 0.7 }}>No analyzed games in this range.</Typography>
      ) : (
      <Stack direction="row" gap={1.5} flexWrap="wrap" sx={isPhone() ? { display: "grid", gridTemplateColumns: "1fr 1fr" } : undefined}>
        <Tile label="Games analyzed" value={`${stats.games}`} />
        {stats.accuracy !== undefined && <Tile label="Avg. accuracy" value={stats.accuracy.toFixed(1)} highlight />}
        {stats.elo !== undefined && <Tile label="Avg. game rating" value={`${Math.round(stats.elo)}`} />}

        {stats.perGame.map(({ c, value }) => (
          <Tile key={c} icon={c} label={`${PLURALS[c]} / game`} value={value.toFixed(2)} color={CLASSIFICATION_COLORS[c]} />
        ))}
        {stats.totals.map(({ c, value }) => (
          <Tile key={c} icon={c} label={`${CLASSIFICATION_LABELS[c]} moves`} value={`${value}`} color={CLASSIFICATION_COLORS[c]} />
        ))}
      </Stack>
      )}
    </Box>
  );
}

function Tile({
  label,
  value,
  icon,
  color,
  highlight,
}: {
  label: string;
  value: string;
  icon?: MoveClassification;
  color?: string;
  highlight?: boolean;
}) {
  return (
    <Stack
      minWidth={isPhone() ? 0 : 130}
      px={1.8}
      py={1.2}
      gap={0.4}
      sx={{ borderRadius: 1.5, backgroundColor: highlight ? "#ffffff" : "rgba(255,255,255,0.07)", color: highlight ? "#312e2b" : undefined }}
    >
      <Stack direction="row" alignItems="center" gap={0.8}>
        {icon && <Image src={`/icons/classification/${icon}.svg`} alt="" width={20} height={20} />}
        <Typography fontFamily={H} fontWeight={800} fontSize="1.35rem" sx={{ color }}>
          {value}
        </Typography>
      </Stack>
      <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
        {label}
      </Typography>
    </Stack>
  );
}
