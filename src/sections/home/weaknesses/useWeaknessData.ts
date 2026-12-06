// One query for the Weaknesses tab and the "Fix your mistakes" trainer: features of all analyzed games,
// cut to the chosen time window, and the report built from them. Both views share the cache.

import { useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { useQuery } from "@tanstack/react-query";
import { useAnalysesSig } from "@/hooks/useAnalysesSig";
import { OPENING_FAMILIES } from "@/sections/training/openingFamilies";
import { familyTrapList, trapSans } from "@/sections/training/openingExtras";
import { detectFallenTraps, Trap } from "./traps";
import { loadGameFeatures } from "./featureCache";
import { buildReport } from "./mine";
import { weaknessWindowAtom } from "./states";
import type { GameFeatures } from "./types";

// Only traps with a clear victim; exact move-order match (shortcut: transpositions not detected, compare FENs if needed)
const TRAPS: Trap[] = OPENING_FAMILIES.flatMap((f) =>
  familyTrapList(f.family, f.traps).flatMap((t, i) =>
    t.falls === "white" || t.falls === "black"
      ? [{ id: `${f.family}-${i}`, name: t.name, family: f.family, moves: trapSans(t.moves), victim: t.falls === "white" ? "w" : "b", explanation: t.explanation } as Trap]
      : []
  )
);

const DAY_MS = 86_400_000;
/** Games inside the window (days 0 = all; games without a date only count for "all") */
export const inWindow = (fs: GameFeatures[], days: number) => (days ? fs.filter((g) => g.time >= Date.now() - days * DAY_MS) : fs);

export function useWeaknessData(username: string) {
  const me = username.toLowerCase();
  const sig = useAnalysesSig();
  const days = useAtomValue(weaknessWindowAtom);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const { data: all } = useQuery({
    queryKey: ["Weaknesses", me, sig],
    queryFn: () => loadGameFeatures(me, (d, t) => setProgress([d, t])),
    staleTime: Infinity,
    placeholderData: (prev) => prev,
    enabled: !!me,
  });
  const features = useMemo(() => all && inWindow(all, days), [all, days]);
  const fallen = useMemo(() => (features ? detectFallenTraps(features.map((f) => ({ id: f.dbId, color: f.color, sans: f.sans })), TRAPS) : []), [features]);
  const report = useMemo(() => (features ? buildReport(features, { traps: fallen }) : undefined), [features, fallen]);
  return { all, features, fallen, report, progress, days };
}
