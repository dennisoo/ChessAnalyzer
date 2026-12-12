// "Coach recommends" card on the Openings hub: one verdict per repertoire slot from the user's own games,
// plus the full coach table for the chosen level.
import { useMemo, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import type { Level } from "../courses/types";
import { ALL_LINES, FAMILIES } from "../openingsFamily";
import { adviseRepertoire, type Verdict } from "./advice";
import { choiceById, choicesFor, type RepertoireChoice, type Slot, SLOT_LABEL } from "./coachRepertoire";
import { useClubStats, myRepertoireAtom, repertoireLevelAtom } from "./states";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const KIND: Record<Verdict["kind"], { label: string; color: string; icon: string }> = {
  keep: { label: "Keep", color: GREEN, icon: "mdi:check-circle" },
  deepen: { label: "Deepen", color: "#e6b422", icon: "mdi:book-open-page-variant" },
  switch: { label: "Switch", color: "#e5624d", icon: "mdi:restart" },
  start: { label: "Start", color: "#4aa3df", icon: "mdi:flag-outline" },
};
const LEVEL_NAME: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const SLOTS: Slot[] = ["white", "vsE4", "vsD4"];
const SLOT_SHORT: Record<Slot, string> = { white: "White", vsE4: "vs 1.e4", vsD4: "vs 1.d4" };

export interface RecommendNav {
  /** Opens a line (lesson) by id */
  line: (id: string) => void;
  /** Opens a family page; counter = the "how to counter" view */
  family: (slug: string, counter?: boolean) => void;
  /** Opens the repertoire builder */
  repertoire: (slot: Slot) => void;
}

export default function RecommendCard({ nav }: { nav: RecommendNav }) {
  const account = useAtomValue(mainAccountAtom);
  const { features, report } = useWeaknessData(account);
  const [levelSel, setLevelSel] = useAtom(repertoireLevelAtom);
  const mine = useAtomValue(myRepertoireAtom);
  const club = useClubStats();
  const [showAll, setShowAll] = useState(false);

  const advice = useMemo(
    () => adviseRepertoire({ features: features ?? [], report, mine, club, level: levelSel === "auto" ? undefined : levelSel }),
    [features, report, mine, levelSel, club]
  );
  const level = advice.level;
  const picked = SLOTS.filter((s) => mine[s]);

  const familyAction = (v: Verdict) => {
    const f = v.current && FAMILIES.find((x) => x.family === v.current);
    if (!f) return undefined;
    const counter = f.lines[0]?.color !== (v.slot === "white" ? "white" : "black");
    return () => nav.family(f.slug, counter);
  };
  const action = (v: Verdict): { label: string; run: () => void } | undefined => {
    const c = choiceById(v.suggest);
    if (v.kind === "switch" || v.kind === "start") return c && { label: `Try the ${c.title}`, run: () => nav.line(c.lineIds[0]) };
    const run = familyAction(v) ?? (c && (() => nav.line(c.lineIds[0])));
    return run && { label: v.kind === "deepen" ? "Deepen this opening" : "Review your lines", run };
  };

  return (
    <Stack gap={1.5} p={2} borderRadius={2} sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)" }}>
      <Stack direction="row" alignItems="center" gap={1.2} flexWrap="wrap">
        <Icon icon="mdi:school" width={26} color={GREEN} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
          Coach recommends
        </Typography>
        <TextField
          select
          size="small"
          value={levelSel}
          onChange={(e) => setLevelSel(e.target.value as Level | "auto")}
          sx={{ ml: "auto", minWidth: 200 }}
          label="Level"
        >
          <MenuItem value="auto">From my rating ({LEVEL_NAME[level]})</MenuItem>
          {(Object.keys(LEVEL_NAME) as Level[]).map((l) => (
            <MenuItem key={l} value={l}>
              {LEVEL_NAME[l]}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Stack gap={1}>
        {advice.verdicts.map((v) => {
          const k = KIND[v.kind];
          const c = choiceById(v.suggest);
          const a = action(v);
          const name =
            v.kind === "switch" ? `${v.current} → ${c?.title}` : v.kind === "start" ? c?.title : v.current;
          return (
            <Stack
              key={v.slot}
              direction={{ xs: "column", md: "row" }}
              gap={1.5}
              p={1.5}
              borderRadius={2}
              sx={{ background: "var(--ca-panel-alt)", border: "1px solid var(--ca-border)" }}
            >
              <Stack gap={0.6} minWidth={220} maxWidth={{ md: 260 }}>
                <Stack direction="row" alignItems="center" gap={0.8}>
                  <Icon icon="mdi:chess-king" width={20} color={v.slot === "white" ? "#f0f0f0" : "#222"} style={{ filter: v.slot === "white" ? "drop-shadow(0 0 1px #000)" : "drop-shadow(0 0 1px #fff)" }} />
                  <Typography fontSize="0.85rem" fontWeight={700} sx={{ opacity: 0.8 }}>
                    {SLOT_LABEL[v.slot]}
                  </Typography>
                </Stack>
                <Typography fontWeight={800} lineHeight={1.25}>
                  {name}
                </Typography>
                <Stack direction="row" alignItems="center" gap={0.6}>
                  <Icon icon={k.icon} width={18} color={k.color} />
                  <Typography fontWeight={800} fontSize="0.85rem" color={k.color}>
                    {k.label.toUpperCase()}
                  </Typography>
                  {v.confidence === "low" && v.kind !== "start" && (
                    <Typography fontSize="0.75rem" sx={{ opacity: 0.7 }}>
                      · few games
                    </Typography>
                  )}
                </Stack>
              </Stack>
              <Stack gap={0.4} flex={1}>
                {v.reasons.map((r) => (
                  <Typography key={r} fontSize="0.9rem" lineHeight={1.35}>
                    {r}
                  </Typography>
                ))}
              </Stack>
              {a && (
                <Box alignSelf={{ md: "center" }}>
                  <Button variant="contained" onClick={a.run} sx={{ fontWeight: 800, backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" }, whiteSpace: "nowrap" }}>
                    {a.label}
                  </Button>
                </Box>
              )}
            </Stack>
          );
        })}
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ sm: "center" }}
        gap={1.5}
        p={1.5}
        borderRadius={2}
        sx={{ background: "rgba(74,163,223,0.14)", border: "1px solid rgba(74,163,223,0.45)" }}
      >
        <Icon icon="mdi:bookshelf" width={34} color="#4aa3df" />
        <Stack flex={1} minWidth={0} gap={0.3}>
          <Typography fontFamily={H} fontWeight={800}>
            My repertoire · {picked.length} of 3 picked
          </Typography>
          <Typography fontSize="0.85rem">
            {SLOTS.map((s) => `${SLOT_SHORT[s]}: ${choiceById(mine[s]?.choiceId)?.title ?? "not picked"}`).join("  ·  ")}
          </Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:hammer-wrench" width={20} />}
          onClick={() => nav.repertoire(SLOTS.find((s) => !mine[s]) ?? "white")}
          sx={{ fontFamily: H, fontWeight: 800, backgroundColor: "#4aa3df", "&:hover": { backgroundColor: "#3a8cc4" }, whiteSpace: "nowrap" }}
        >
          {picked.length ? "Open my repertoire" : "Build my repertoire"}
        </Button>
      </Stack>
      <Button size="small" onClick={() => setShowAll((s) => !s)} sx={{ alignSelf: "flex-start" }}>
        {showAll ? "Hide coach openings" : `See all coach openings (${LEVEL_NAME[level]})`}
      </Button>
      {showAll && (
        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 280px), 1fr))" gap={1.5}>
          {SLOTS.flatMap((s) => choicesFor(level, s)).map((c) => (
            <ChoiceCard key={c.id} c={c} onOpen={nav.line} />
          ))}
        </Box>
      )}
    </Stack>
  );
}

function ChoiceCard({ c, onOpen }: { c: RepertoireChoice; onOpen: (id: string) => void }) {
  const lines = c.lineIds.filter((id) => ALL_LINES.some((l) => l.id === id));
  return (
    <Stack gap={0.8} p={1.5} borderRadius={2} sx={{ background: "var(--ca-panel-alt)", border: "1px solid var(--ca-border)" }}>
      <Typography fontSize="0.8rem" fontWeight={700} sx={{ opacity: 0.8 }}>
        {SLOT_LABEL[c.slot]} · {c.style}
      </Typography>
      <Typography fontWeight={800} lineHeight={1.2}>
        {c.title}
      </Typography>
      <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
        {c.tagline}
      </Typography>
      {c.why.map((w) => (
        <Typography key={w} fontSize="0.82rem" lineHeight={1.35}>
          • {w}
        </Typography>
      ))}
      <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
        Theory {"●".repeat(c.theory)}
        {"○".repeat(3 - c.theory)} · Sharpness {"●".repeat(c.sharpness)}
        {"○".repeat(3 - c.sharpness)} · {c.covers.length} answers to know
      </Typography>
      {lines[0] && (
        <Button size="small" variant="outlined" onClick={() => onOpen(lines[0])} sx={{ alignSelf: "flex-start", mt: "auto" }}>
          Learn it
        </Button>
      )}
    </Stack>
  );
}
