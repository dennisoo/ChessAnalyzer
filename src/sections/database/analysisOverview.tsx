import { useMemo } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { isPhone } from "@/lib/phone";
import { Icon } from "@/components/icon";
import type { Game } from "@/types/game";
import type { GameEval } from "@/types/eval";
import { CURRENT_EVAL_VERSION } from "@/lib/reviewedGames";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";
import { isClassificationOutdated } from "@/lib/engine/helpers/upgradeGameEval";

/** "d18" or "d14+22" (adaptive) */
export const evalDepthLabel = (e: GameEval): string =>
  `d${e.settings?.depth ?? "?"}${e.settings?.criticalDepth ? `+${e.settings.criticalDepth}` : ""}`;

export const isEvalOutdated = (e?: GameEval): boolean =>
  !!e && (isClassificationOutdated(e) || isEvalNewer(CURRENT_EVAL_VERSION, e));

const H = "var(--ca-heading-font)";

// Same tile look as "My analyzed games" above: colored icon + value, label below
function Stat({ label, value, sub, icon, color }: { label: string; value: string; sub?: string; icon: string; color: string }) {
  return (
    <Stack minWidth={isPhone() ? 0 : 130} px={1.8} py={1.2} gap={0.4} sx={{ borderRadius: 1.5, backgroundColor: "rgba(255,255,255,0.07)" }}>
      <Stack direction="row" alignItems="center" gap={0.8}>
        <Icon icon={icon} width={20} height={20} color={color} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.35rem" sx={{ color }}>
          {value}
        </Typography>
      </Stack>
      <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
        {label}
      </Typography>
      {sub && (
        <Typography fontSize="0.72rem" sx={{ opacity: 0.55 }}>
          {sub}
        </Typography>
      )}
    </Stack>
  );
}

/** Compact overview of the stored analyses in the game database */
// Genauigkeit steht schon in "My analyzed games" darüber -> hier nur Analyse-Status
export default function AnalysisOverview({ games }: { games: Game[] }) {
  const s = useMemo(() => {
    const analyzed = games.filter((g) => g.eval);
    const modes = new Map<string, number>();
    let outdated = 0;
    let last = 0;
    for (const g of analyzed) {
      const e = g.eval!;
      const k = evalDepthLabel(e);
      modes.set(k, (modes.get(k) ?? 0) + 1);
      if (isEvalOutdated(e)) outdated++;
      last = Math.max(last, Date.parse(e.settings?.date ?? "") || 0);
    }
    return {
      total: games.length,
      analyzed: analyzed.length,
      outdated,
      last,
      modes: [...modes].sort((a, b) => b[1] - a[1]),
    };
  }, [games]);

  return (
    <Box p={2.5} sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)", borderRadius: 2 }}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem" mb={1.5}>
        Analysis overview
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={1.5} sx={isPhone() ? { display: "grid", gridTemplateColumns: "1fr 1fr" } : undefined}>
        <Stat label="Games" value={String(s.total)} icon="mdi:chess-pawn" color="#c9c9c9" />
        <Stat label="Analyzed" value={String(s.analyzed)} sub={`${s.total - s.analyzed} not analyzed`} icon="mdi:check-circle" color="#81b64c" />
        <Stat label="Outdated" value={String(s.outdated)} sub={s.outdated ? "re-analyze to update" : "all up to date"} icon="mdi:refresh" color={s.outdated ? "#f7a347" : "#81b64c"} />
        <Stat label="Last analysis" value={s.last ? new Date(s.last).toLocaleDateString() : "–"} icon="mdi:calendar" color="#5ca0d3" />
      </Stack>
      {s.modes.length > 0 && (
        <Stack direction="row" flexWrap="wrap" gap={1} mt={2} alignItems="center">
          <Icon icon="mdi:stairs" width={18} height={18} color="#a98bd8" />
          <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
            By depth
          </Typography>
          {s.modes.map(([k, n]) => (
            <Box key={k} sx={{ px: 1, borderRadius: 1.5, fontSize: "0.8rem", fontWeight: 700, background: "rgba(169,139,216,0.18)", color: "#cdb8f0" }}>
              {k} · {n}
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
