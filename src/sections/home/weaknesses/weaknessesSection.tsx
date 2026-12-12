import { useMemo, useState } from "react";
import Image from "next/image";
import { isPhone } from "@/lib/phone";
import { useRouter } from "next/router";
import { useAtom, useAtomValue } from "jotai";
import { useQuery } from "@tanstack/react-query";
import { getArchiveGames, getArchiveUrls } from "@/lib/chessComHistory";
import { historyGameKey, reviewedGamesAtom } from "@/lib/reviewedGames";
import { Icon } from "@/components/icon";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import NavLink from "@/components/NavLink";
import CoachPanel from "@/sections/training/coachPanel";
import { nestedSx } from "@/sections/training/openingsInfo";
import BulkAnalysis, { Range } from "@/sections/database/bulkAnalysis";
import { familySide, familySlug } from "@/sections/training/openingsFamily";
import { CAUSE_LABEL, Cause } from "./causes";
import { FallenTrap } from "./traps";
import { fixLogAtom, isDue, REVIEW_MAX, streakOf, fixResultsAtom, pendingWeaknessScanAtom, weaknessFocusAtom, weaknessWindowAtom, WeaknessWindow, WINDOWS } from "./states";
import { progressSeries, trainingPositions } from "./mine";
import { LESSONS } from "@/sections/training/courses/content";
import { lessonsFor } from "@/sections/training/courses/recommend";
import { recommendedLevel, useOpenLesson } from "@/sections/training/courses/states";
import { puzzleRatingAtom } from "@/sections/training/states";
import { coachProgressAtom } from "@/sections/training/coach/states";
import { useCoach } from "@/sections/training/coach/useCoach";
import { verdictOf } from "@/sections/training/coach/progress";
import { continueLabel } from "@/sections/training/coach/texts";
import { OPENING_PLANS } from "@/sections/training/openingPlans";
import { useWeaknessData } from "./useWeaknessData";
import { Confidence, GameFeatures, Trend, Weakness, WeaknessCategory, WeaknessReport } from "./types";

const H = "var(--ca-heading-font)";
const cardSx = { background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)", borderRadius: 2 };
const innerSx = { background: "var(--ca-panel-alt)", border: "1px solid var(--ca-border)", borderRadius: 1.5 };
const DIVIDER = "1px solid var(--ca-border)";
const GREEN = { fontFamily: H, fontWeight: 800, backgroundColor: "#81b64c", "&:hover": { backgroundColor: "#6f9d40" } };
const GOOD = "#81b64c";
const BAD = "#e5624d";
const FULL = 25;
const MIN = 10;


const CATEGORY_LABELS: Record<WeaknessCategory, string> = {
  phase: "Game phases",
  tactics: "Missed tactics",
  blunders: "Blunders",
  time: "Time management",
  openings: "Openings",
  traps: "Traps",
  structure: "Pawn structures",
  endgame: "Endgames",
  conversion: "Converting wins",
  defense: "Defense",
  pieces: "Pieces",
  moveType: "Move types",
  causes: "Why mistakes happen",
  behaviour: "Habits at the board",
  repeats: "Positions you keep getting wrong",
};

const nearestRange = (n: number): Range => (n >= 100 ? "100" : n >= 50 ? "50" : "25");
const fmtImpact = (v: number) => `≈ ${v.toFixed(2)} points per game`;

/** How many of the newest FULL games are not analyzed yet (same chess.com cache as the Games tab) */
function useUnanalyzedNewest(username: string): number | undefined {
  const reviewed = useAtomValue(reviewedGamesAtom);
  const archives = useQuery({ queryKey: ["CCArchives", username], queryFn: () => getArchiveUrls(username), staleTime: 60_000 });
  const last = archives.data?.slice(-2) ?? [];
  const m1 = useQuery({ queryKey: ["CCArchiveGames", last[1] ?? last[0]], queryFn: () => getArchiveGames(last[1] ?? last[0]), enabled: last.length > 0, staleTime: 60_000 });
  const m0 = useQuery({ queryKey: ["CCArchiveGames", last[0]], queryFn: () => getArchiveGames(last[0]), enabled: last.length > 1, staleTime: 60_000 });
  if (!m1.data) return undefined;
  const newest = [...m1.data, ...(last.length > 1 ? m0.data ?? [] : [])].sort((a, b) => b.endTime - a.endTime).slice(0, FULL);
  return newest.filter((g) => !reviewed[historyGameKey(g, (k) => !!reviewed[k]?.dbId)]?.dbId).length;
}

/** What to analyze next, right under the title of the analyze card */
function AnalyzeHint({ fresh, n, label }: { fresh?: number; n: number; label: string }) {
  const notes: { icon: string; text: string }[] = [];
  if (fresh)
    notes.push({ icon: "/icons/sidebar/review.svg", text: `${fresh} of your ${FULL} newest games ${fresh === 1 ? "is" : "are"} not analyzed yet. Analyze them so your weaknesses are up to date.` });
  if (n < FULL)
    notes.push({ icon: "/icons/classification/inaccuracy.svg", text: `Only ${n} analyzed games in the ${label.toLowerCase()}. I need at least ${FULL} for a reliable judgment, more is better.` });
  if (!notes.length) return <>All your newest games are analyzed. Analysis takes a while and keeps running in the background if you leave this page.</>;
  return (
    <Stack gap={0.8} component="span">
      {notes.map((x) => (
        <Stack key={x.icon} direction="row" alignItems="center" gap={1} component="span">
          <Image src={x.icon} alt="" width={22} height={22} style={{ flexShrink: 0 }} />
          <Box component="span" fontWeight={700} sx={{ opacity: 1 }}>{x.text}</Box>
        </Stack>
      ))}
    </Stack>
  );
}

export default function WeaknessesSection({ username }: { username: string }) {
  const { all, features, fallen, report, progress, days } = useWeaknessData(username);
  const fresh = useUnanalyzedNewest(username);

  // Scan requested by onboarding: captured once, cleared only when the run really starts (leaving earlier keeps it pending)
  const [pending, setPending] = useAtom(pendingWeaknessScanAtom);
  const [scan] = useState(pending);

  if (!report || !features)
    return (
      <Stack gap={1.5} p={3} sx={cardSx}>
        <Typography fontFamily={H} fontWeight={800}>
          {progress ? `Reading your analyses… ${progress[0]} / ${progress[1]}` : "Reading your analyses…"}
        </Typography>
        <LinearProgress variant={progress && progress[1] ? "determinate" : "indeterminate"} value={progress && progress[1] ? (progress[0] / progress[1]) * 100 : 0} />
      </Stack>
    );

  const n = report.games;
  const hero = n < MIN;
  const label = windowLabel(days);
  const outside = (all?.length ?? 0) - n;
  // BulkAnalysis keeps a fixed slot in the tree so a running scan survives the hero -> report switch
  return (
    <Stack gap={2.5}>
      {/* always first and visible (like on the Stats page), a card itself */}
      <BulkAnalysis
        title="Analyze my weaknesses"
        defaultRange={scan !== null ? nearestRange(scan) : "25"}
        autoStart={scan !== null}
        onAutoStart={() => setPending(null)}
        hint={<AnalyzeHint fresh={fresh} n={n} label={label} />}
      />
      <WindowBar r={report} hero={hero} />
      {hero && (
        <Stack gap={2} p={2.5} sx={cardSx}>
          <CoachPanel
            minHeight={0}
            mood="hello"
            text={`# Let's find your weaknesses\n\nI need analyzed games to find patterns in how you play. Right now ${n} of ${FULL} games ${days ? `from the ${label.toLowerCase()} ` : ""}are analyzed.${outside > 0 ? ` ${outside} more analyzed games are older; pick a longer time window above to include them.` : ""}\n\nAnalyze your last ${FULL} games above. It takes a while - keep this page open until it finishes. The more games I can look at, the more reliable my insight gets.`}
          />
          <Box>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">{n} of {FULL} games analyzed{days ? ` (${label.toLowerCase()})` : ""}</Typography>
            <LinearProgress variant="determinate" value={Math.min(100, (n / FULL) * 100)} sx={{ mt: 1, height: 8, borderRadius: 4 }} />
          </Box>
          <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap" p={1.5} borderRadius={2} sx={nestedSx}>
            <Image src="/icons/sidebar/lessons.svg" alt="" width={32} height={32} />
            <Typography flex={1} minWidth={220}>
              <b>Not enough games yet?</b> A good place to start is the Beginner course: it teaches the tactics most games are decided by.
            </Typography>
            <NavLink href="/training?mode=courses&level=beginner">
              <Button variant="contained" component="span" sx={{ ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }}>
                Beginner course
              </Button>
            </NavLink>
          </Stack>
        </Stack>
      )}
      {!hero && <ReportView r={report} features={features} fallen={fallen} />}
    </Stack>
  );
}

const windowLabel = (d: number) => WINDOWS.find((w) => w.days === d)?.label ?? "All games";

/** Time window picker + headline numbers; everything below follows the chosen window */
function WindowBar({ r, hero }: { r: WeaknessReport; hero: boolean }) {
  const [days, setDays] = useAtom(weaknessWindowAtom);
  return (
    <Stack direction="row" gap={2} flexWrap="wrap" alignItems="center" p={2} sx={cardSx}>
      <TextField
        select
        size="small"
        label="Time window"
        value={days}
        onChange={(e) => setDays(Number(e.target.value) as WeaknessWindow)}
        sx={{ minWidth: 170 }}
      >
        {WINDOWS.map((w) => (
          <MenuItem key={w.days} value={w.days}>{w.label}</MenuItem>
        ))}
      </TextField>
      <Stat label="Games" value={String(r.games)} />
      {!hero && (
        <>
          <Stat label="Avg accuracy" value={`${r.avgAccuracy.toFixed(1)}%`} />
          <Stat label="Score" value={`${r.score.toFixed(0)}%`} />
          <Stat label="Win-% lost per move" value={r.avgLoss.toFixed(1)} />
        </>
      )}
    </Stack>
  );
}

const fixHref = (id?: string) => `/training?mode=fix${id ? `&w=${encodeURIComponent(id)}` : ""}`;
/** The "train with puzzles" link of a weakness (anything but the old mistakes trainer) */
const puzzleLink = (w: Weakness) => w.train.find((t) => !t.href.includes("mode=mistakes"));
const weekStart = (weeksBack = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * weeksBack); // Monday (calendar days: a DST week is not 168 h)
  return d.getTime();
};

interface FixStats {
  total: number;
  fixed: number;
  week: number;
}

function ReportView({ r, features, fallen }: { r: WeaknessReport; features: GameFeatures[]; fallen: FallenTrap[] }) {
  const top = r.weaknesses.slice(0, 3);
  const cost = top.reduce((a, w) => a + w.impact, 0);
  const [focus, setFocus] = useAtom(weaknessFocusAtom);
  const results = useAtomValue(fixResultsAtom);
  const pin = (w: Weakness) => setFocus({ id: w.id, title: w.title, value: w.value, since: Date.now() });
  const byCat = useMemo(() => {
    const m = new Map<WeaknessCategory, Weakness[]>();
    r.weaknesses.forEach((w) => m.set(w.category, [...(m.get(w.category) ?? []), w]));
    return [...m];
  }, [r.weaknesses]);
  const positions = useMemo(() => new Map(r.weaknesses.map((w) => [w.id, trainingPositions(features, w.id)])), [r.weaknesses, features]);
  const stats = (id: string): FixStats => {
    const ps = positions.get(id) ?? [];
    const ws = weekStart();
    return { total: ps.length, fixed: ps.filter((p) => results[p.key]?.credit === 1).length, week: ps.filter((p) => (results[p.key]?.at ?? 0) >= ws).length };
  };
  const focusW = (focus && r.weaknesses.find((w) => w.id === focus.id)) || r.weaknesses[0];
  const log = useAtomValue(fixLogAtom);
  const due = useMemo(() => trainingPositions(features).filter((p) => isDue(results[p.key])).length, [features, results]);
  const week = useMemo(() => {
    const ws = weekStart();
    const solved = (from: number, to: number) => log.filter((e) => e.t >= from && e.t < to && e.credit === 1).length;
    return { streak: streakOf(log), now: solved(ws, Infinity), last: solved(weekStart(1), ws), tries: log.filter((e) => e.t >= ws).length };
  }, [log]);

  return (
    <Stack gap={2.5}>
      {focusW ? (
        <WeekPlan w={focusW} features={features} pinned={focus?.id === focusW.id} stats={stats(focusW.id)} onClear={() => setFocus(null)} week={week} due={Math.min(due, REVIEW_MAX)} />
      ) : (
        <Box sx={{ ...cardSx, p: 2 }}>
          <CoachPanel text={coachSummary(r)} mood="hello" minHeight={0} />
        </Box>
      )}

      {top.length > 0 && (
        <Box px={2} py={1.2} sx={cardSx}>
          <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">Your top {top.length} weaknesses</Typography>
          <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>Ranked by how many points they cost you per game. Fix them in positions from your own games.</Typography>
          <Typography fontSize="0.92rem" fontWeight={700} mt={0.5}>
            Your top {top.length} leaks cost ≈ {cost.toFixed(2)} points per game, about {Math.round(cost * 10)} points every 10 games.
          </Typography>
        </Box>
      )}
      <CauseBar causes={r.causes} shown={top.map((w) => w.id)} />
      <Stack gap={2}>
        {top.map((w, i) => (
          <WeaknessCard key={w.id} features={features} w={w} rank={i + 1} pinned={focusW?.id === w.id} onPin={() => pin(w)} stats={stats(w.id)} series={progressSeries(features, w)} />
        ))}
      </Stack>

      {r.repeats.length > 0 && <Repeats ws={r.repeats} />}

      {r.weaknesses.length > top.length && (
        <Accordion disableGutters sx={{ ...cardSx, "&:before": { display: "none" } }}>
          <AccordionSummary expandIcon={<Icon icon="mdi:chevron-down" width={24} />}>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">All findings ({r.weaknesses.length})</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack gap={2}>
              {byCat.map(([cat, ws]) => (
                <Stack key={cat} gap={0.5} p={1.5} sx={innerSx}>
                  <Typography fontSize="0.8rem" fontWeight={800} sx={{ color: "var(--ca-accent)", textTransform: "uppercase" }}>{CATEGORY_LABELS[cat]}</Typography>
                  {ws.map((w) => {
                    const s = stats(w.id);
                    const alt = puzzleLink(w);
                    return (
                      <Stack key={w.id} direction="row" alignItems="center" gap={1.5} flexWrap="wrap" py={0.8} sx={{ borderTop: DIVIDER }}>
                        <Box flex={1} minWidth={180}>
                          <Typography fontWeight={700} fontSize="0.9rem">{w.title}</Typography>
                          <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>{w.metric}{w.baseline ? ` vs ${w.baseline}` : ""} · {fmtImpact(w.impact)}</Typography>
                        </Box>
                        <ConfChip c={w.confidence} />
                        {s.total > 0 ? (
                          <Box flexShrink={0}><NavLink href={fixHref(w.id)}>
                            <Button size="small" variant="outlined" color="inherit">Fix ({s.total - s.fixed})</Button>
                            </NavLink></Box>
                        ) : alt ? (
                          <Box flexShrink={0}><NavLink href={alt.href}>
                            <Button size="small" variant="outlined" color="inherit">Puzzles</Button>
                            </NavLink></Box>
                        ) : null}
                      </Stack>
                    );
                  })}
                </Stack>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      )}

      {r.strengths.length > 0 && (
        <Stack gap={1} p={2} sx={cardSx}>
          <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">Your strengths</Typography>
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            {r.strengths.map((s) => (
              <Box key={s.title} flex="1 1 200px" p={1.5} sx={{ ...innerSx, borderColor: GOOD }}>
                <Stack direction="row" alignItems="center" gap={0.8}>
                  <Image src="/icons/classification/good.svg" alt="" width={18} height={18} />
                  <Typography fontWeight={700} fontSize="0.9rem">{s.title}</Typography>
                </Stack>
                <Typography fontSize="0.82rem" sx={{ opacity: 0.85, mt: 0.5 }}>{s.detail}</Typography>
              </Box>
            ))}
          </Stack>
        </Stack>
      )}

      {r.openings.length > 0 && <Openings r={r} />}
      <TrapsCard fallen={fallen} />
    </Stack>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Box pr={2}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem" lineHeight={1.1}>{value}</Typography>
      <Typography fontSize="0.75rem" sx={{ opacity: 0.6 }}>{label}</Typography>
    </Box>
  );
}

const ConfChip = ({ c }: { c: Confidence }) => (
  <Chip size="small" variant="outlined" label={`${c} confidence`} sx={{ opacity: c === "low" ? 0.6 : 1 }} />
);

const TrendChip = ({ t }: { t: Trend }) => {
  if (t === "unknown") return null;
  const [label, color] = t === "improving" ? ["improving ↗", GOOD] : t === "worse" ? ["worse ↘", BAD] : ["stable", undefined];
  return <Chip size="small" label={label} sx={color ? { background: `${color}33`, color } : undefined} />;
};

type Series = ReturnType<typeof progressSeries>;
// same units as measureWeakness: events per game, score lost, not won, or error rate
const unitOf = (w: Weakness) =>
  ["tactics", "causes", "repeats"].includes(w.category) || (w.category === "blunders" && w.id !== "tunnel-vision")
    ? "/ game"
    : w.category === "openings" || w.id === "tilt-session" || w.id === "session-long"
      ? "% lost"
      : w.id === "conversion"
        ? "% not won"
        : "% errors";
const fmtV = (v: number, w: Weakness) => (unitOf(w) === "/ game" ? v.toFixed(2) : `${v.toFixed(0)}%`);
const month = (t: number) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });

/** Value of the weakness in consecutive slices of the window (oldest left); lower is better.
 * Line + dots on a y-scale fitted to the series (not to 0), all values printed, the change named in words. */
function ProgressStrip({ w, series }: { w: Weakness; series: Series }) {
  const pts = series.map((s, i) => ({ ...s, i })).filter((s) => s.value !== undefined) as (Series[number] & { i: number; value: number })[];
  if (pts.length < 2) return null;
  const vals = pts.map((p) => p.value);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = Math.max((hi - lo) * 0.25, hi * 0.04, 0.01);
  const [y0, y1] = [lo - pad, hi + pad];
  const W = 600, PH = 74, TOP = 22, n = series.length;
  const x = (i: number) => 40 + (i * (W - 80)) / Math.max(1, n - 1);
  const y = (v: number) => TOP + PH - ((v - y0) / (y1 - y0)) * PH;
  const first = pts[0].value;
  const last = pts[pts.length - 1].value;
  // "clearly" = at least 10% relative change; otherwise the same
  const better = last < first * 0.9;
  const worse = last > first * 1.1;
  const [icon, word, color] = better ? ["mdi:trending-down", "better", GOOD] : worse ? ["mdi:trending-up", "worse", BAD] : ["mdi:trending-neutral", "about the same", undefined];
  return (
    <Stack gap={0.5} p={1.5} sx={innerSx}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Typography fontSize="0.85rem" fontWeight={700}>
          Over time ({unitOf(w).replace("% ", "").replace("/ game", "per game")}, lower is better)
        </Typography>
        <Stack direction="row" alignItems="center" gap={0.5} px={1} py={0.2} sx={{ borderRadius: 4, border: `1px solid ${color ?? "var(--ca-border)"}`, color }}>
          <Icon icon={icon} width={18} />
          <Typography fontSize="0.82rem" fontWeight={800}>
            {fmtV(first, w)} → {fmtV(last, w)} {word}
          </Typography>
        </Stack>
      </Stack>
      <Box component="svg" viewBox={`0 0 ${W} ${TOP + PH + 30}`} width="100%" sx={{ display: "block", maxHeight: 140, color: "inherit" }}>
        {/* start level as a dashed reference: above it = worse than at the start */}
        <line x1={20} x2={W - 20} y1={y(first)} y2={y(first)} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" strokeWidth={1} />
        <polyline points={pts.map((p) => `${x(p.i)},${y(p.value)}`).join(" ")} fill="none" stroke="var(--ca-accent)" strokeWidth={2.5} strokeLinejoin="round" />
        {pts.map((p, k) => (
          <g key={p.i}>
            <circle cx={x(p.i)} cy={y(p.value)} r={k === pts.length - 1 ? 6 : 4.5} fill="var(--ca-accent)" stroke="var(--ca-panel)" strokeWidth={2} />
            <text x={x(p.i)} y={y(p.value) - 10} textAnchor="middle" fontSize={13} fontWeight={800} fill="currentColor">
              {fmtV(p.value, w)}
            </text>
          </g>
        ))}
        {series.map((s, i) => (
          <text key={i} x={x(i)} y={TOP + PH + 24} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.8}>
            {month(s.from)}–{month(s.to)}
          </text>
        ))}
      </Box>
    </Stack>
  );
}

/** Primary action: positions from the user's own games; secondary: themed puzzles */
function TrainButtons({ w, stats, compact }: { w: Weakness; stats: FixStats; compact?: boolean }) {
  const alt = puzzleLink(w);
  return (
    <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
      {stats.total > 0 ? (
        <Box>
          <NavLink href={fixHref(w.id)}>
            <Button variant="contained" sx={{ ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }} startIcon={<Image src="/icons/sidebar/fix-mistakes.svg" alt="" width={24} height={24} />}>
              Fix your mistakes ({stats.total - stats.fixed} to fix)
            </Button>
          </NavLink>
        </Box>
      ) : (
        !compact && <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>No clear winning ideas from your games for this yet.</Typography>
      )}
      {alt && (
        <Box>
          <NavLink href={alt.href}>
            <Button variant={stats.total > 0 ? "outlined" : "contained"} color="inherit" sx={stats.total > 0 ? { whiteSpace: isPhone() ? "normal" : "nowrap" } : { ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }}>
              {alt.href.includes("mode=puzzles") ? "Train this with puzzles" : alt.label}
            </Button>
          </NavLink>
        </Box>
      )}
    </Stack>
  );
}

function OpeningPlanBox({ family, href }: { family: string; href?: string }) {
  const p = OPENING_PLANS[family];
  if (!p) return null;
  return (
    <Stack gap={0.6} p={1.5} sx={innerSx}>
      <Stack direction="row" alignItems="center" gap={0.8}>
        <Icon icon="mdi:chess-pawn" width={18} color={GOOD} />
        <Typography fontWeight={800} fontSize="0.9rem">Game plan of the {family}</Typography>
      </Stack>
      <Typography fontSize="0.85rem">{p.pawns}</Typography>
      {href && (
        <Box>
          <NavLink href={href}>
            <Button size="small" color="inherit" sx={{ fontWeight: 700 }}>Structure, plans and typical mistakes</Button>
          </NavLink>
        </Box>
      )}
    </Stack>
  );
}

const CAUSE_FINDING: Partial<Record<Cause, string>> = { ignoredThreat: "threat", greedy: "greedy", unsoundSac: "sac", quiet: "quiet" };
const CAUSE_COLOR: Record<Cause, string> = {
  missedWin: "#e6b422", ignoredThreat: "#e5624d", hung: "#c0392b", greedy: "#e68a3c", unsoundSac: "#b36bd6", allowedMate: "#4a9fe0", quiet: "#4fb3a5", other: "#8a8a8a",
};

/** All errors by cause as one stacked bar; a segment opens the finding of that cause (if shown) or trains it */
function CauseBar({ causes, shown }: { causes: Partial<Record<Cause, number>>; shown: string[] }) {
  const router = useRouter();
  const items = (Object.entries(causes) as [Cause, number][]).filter(([c, n]) => c !== "other" && n > 0).sort((a, b) => b[1] - a[1]);
  const total = items.reduce((a, [, n]) => a + n, 0);
  if (!total) return null;
  const go = (c: Cause) => {
    const id = `cause-${CAUSE_FINDING[c]}`;
    if (CAUSE_FINDING[c] && shown.includes(id)) document.getElementById(`w-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    else router.push(`/training?mode=fix&cause=${c}`);
  };
  return (
    <Stack gap={1} p={2} sx={cardSx}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">Your mistakes by cause</Typography>
      <Stack direction="row" sx={{ height: 22, borderRadius: 1, overflow: "hidden" }}>
        {items.map(([c, n]) => (
          <Box key={c} component="button" type="button" aria-label={`${CAUSE_LABEL[c]}: ${n}`} onClick={() => go(c)} sx={{ flex: n, minWidth: 4, border: 0, p: 0, cursor: "pointer", background: CAUSE_COLOR[c], "&:hover": { filter: "brightness(1.15)" } }} />
        ))}
      </Stack>
      <Stack direction="row" gap={1} flexWrap="wrap">
        {items.map(([c, n]) => (
          <Stack key={c} direction="row" alignItems="center" gap={0.8} px={1.2} py={0.6} component="button" type="button" onClick={() => go(c)} sx={{ ...innerSx, color: "inherit", font: "inherit", cursor: "pointer", "&:hover": { background: "var(--ca-panel-hi)" } }}>
            <Box sx={{ width: 12, height: 12, borderRadius: "50%", background: CAUSE_COLOR[c], flexShrink: 0 }} />
            <Typography fontSize="0.85rem">{CAUSE_LABEL[c]}: <b>{n}</b> ({Math.round((n / total) * 100)} %)</Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

/** Same position gone wrong in several games, beyond the cards */
function Repeats({ ws }: { ws: Weakness[] }) {
  return (
    <Stack gap={1} p={2} sx={cardSx}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">Positions you keep getting wrong</Typography>
      {ws.map((w) => {
        const e = w.examples[0];
        return (
          <Box key={w.id} display="grid" gridTemplateColumns="90px minmax(0,1fr) auto" alignItems="center" columnGap={1.5} py={0.8} sx={{ borderTop: DIVIDER }}>
            {e && (
              <Box>
                <NavLink href={`/?gameId=${e.dbId}&move=${e.ply}`}>
                  <MiniBoard fen={e.fen} size={90} orientation={e.color} />
                </NavLink>
              </Box>
            )}
            <Box>
              <Typography fontWeight={700} fontSize="0.9rem">{w.metric}</Typography>
              {e && <Typography fontSize="0.82rem" sx={{ opacity: 0.85 }}>played {e.san ?? "?"}{e.bestSan ? `, better ${e.bestSan}` : ""}</Typography>}
            </Box>
            <NavLink href={w.train[0]?.href ?? fixHref(w.id)}>
              <Button size="small" variant="outlined" color="inherit">Fix this position</Button>
            </NavLink>
          </Box>
        );
      })}
    </Stack>
  );
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** One W4 line: small bold label + text */
const Line = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box display="grid" gridTemplateColumns="56px minmax(0,1fr)" columnGap={1.5}>
    <Typography fontSize="0.78rem" fontWeight={800} sx={{ color: "var(--ca-accent)", textTransform: "uppercase", pt: "2px" }}>{label}</Typography>
    <Box fontSize="0.9rem">{children}</Box>
  </Box>
);

function Proof({ w }: { w: Weakness }) {
  const [worst, setWorst] = useState(false);
  const list = [...w.examples.slice(0, 3), ...(worst && w.worst ? [w.worst] : [])];
  if (!list.length) return null;
  return (
    <Stack gap={0.5} alignItems="flex-start">
      <Stack direction="row" gap={1.5} flexWrap="wrap">
        {list.map((e) => (
          // move=ply shows the position after the user's move (goToMove keeps `ply` moves played)
          <Box key={`${e.dbId}-${e.ply}`} width={120}>
            <NavLink href={`/?gameId=${e.dbId}&move=${e.ply}`}>
              <Stack gap={0.5} alignItems="center">
                <MiniBoard fen={e.fen} size={120} orientation={e.color} />
                <Typography fontSize="0.75rem" textAlign="center" sx={{ opacity: 0.8 }}>
                  played {e.san ?? "?"}{e.bestSan ? `, best ${e.bestSan}` : ""}
                </Typography>
              </Stack>
            </NavLink>
          </Box>
        ))}
      </Stack>
      {w.worst && !worst && !w.examples.some((e) => e.dbId === w.worst!.dbId && e.ply === w.worst!.ply) && (
        <Button size="small" color="inherit" onClick={() => setWorst(true)} sx={{ fontWeight: 700 }}>Show the worst one</Button>
      )}
    </Stack>
  );
}

/** Coach record, its state and the text of the main coach button for one weakness */
function useCoachLine(w: Weakness, features: GameFeatures[]) {
  const rec = useAtomValue(coachProgressAtom)[w.id];
  const st = useCoach(w, features, rec)?.state;
  const label = st && continueLabel(st.phase, w.title, st.pct, Math.max(0, st.gamesNeeded - st.gamesAfter));
  const fixed = !!rec && rec.checkups.length > 0 && verdictOf(rec.checkups[rec.checkups.length - 1].z) === "clearlyBetter";
  return { rec, st, label, fixed, href: `/training?mode=coach&w=${encodeURIComponent(w.id)}` };
}

function WeaknessCard({ w, rank, pinned, onPin, stats, series, features }: { features: GameFeatures[]; w: Weakness; rank: number; pinned: boolean; onPin: () => void; stats: FixStats; series: Series }) {
  const rating = useAtomValue(puzzleRatingAtom).rating;
  const lesson = lessonsFor(LESSONS, w.id, recommendedLevel(rating))[0];
  const openLesson = useOpenLesson();
  const coach = useCoachLine(w, features);
  return (
    <Stack id={`w-${w.id}`} gap={1.5} p={2.5} sx={cardSx}>
      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Typography fontFamily={H} fontWeight={800} fontSize="1.8rem" sx={{ color: GOOD, lineHeight: 1 }}>{rank}</Typography>
        <Box flex={1} minWidth={180}>
          <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">{w.title}</Typography>
          <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }}>{fmtImpact(w.impact)}</Typography>
        </Box>
        {coach.fixed && <Chip size="small" label="Fixed" sx={{ background: `${GOOD}33`, color: GOOD, fontWeight: 800 }} />}
        <ConfChip c={w.confidence} />
        <TrendChip t={w.trend} />
      </Stack>
      <Line label="What">{w.explanation}</Line>
      {w.when && <Line label="When">{w.when}</Line>}
      {w.why && w.why.length > 0 && (
        <Line label="Why">{w.why.map((x) => `${Math.round(x.share * 100)} % ${lower(CAUSE_LABEL[x.cause])}`).join(" · ")}</Line>
      )}
      {w.habit && !w.advice.startsWith(w.habit.replace(/\.$/, "")) && <Line label="Habit">{w.habit}</Line>}
      <Stack direction="row" gap={1} alignItems="flex-start">
        <Image src="/icons/sidebar/lessons.svg" alt="" width={22} height={22} style={{ flexShrink: 0 }} />
        <Typography fontSize="0.9rem" fontStyle="italic" sx={{ opacity: 0.9 }}>{w.advice}</Typography>
      </Stack>
      {w.category === "openings" && w.family && <OpeningPlanBox family={w.family} href={w.train[0]?.href.includes("mode=openings") ? w.train[0].href : undefined} />}
      {(w.examples.length > 0) && <Line label="Proof"><Proof w={w} /></Line>}
      {w.also && w.also.length > 0 && <Line label="Also">shows up as: {w.also.join(", ")}</Line>}
      <ProgressStrip w={w} series={series} />
      {stats.total > 0 && (
        <Typography fontSize="0.82rem" sx={{ opacity: 0.85 }}>
          {stats.fixed} of {stats.total} positions from your games fixed{stats.week ? ` · ${stats.week} trained this week` : ""}
        </Typography>
      )}
      {coach.st && (
        <Stack gap={0.5}>
          <Typography fontSize="0.82rem" fontWeight={700}>
            Coach: {coach.st.phase === "active" || coach.st.phase === "waitReview" ? `${Math.round(coach.st.pct * 100)} %` : coach.label}
          </Typography>
          <LinearProgress variant="determinate" value={coach.st.pct * 100} aria-label="Coach progress" sx={{ height: 6, borderRadius: 3, bgcolor: "var(--ca-hover)", "& .MuiLinearProgress-bar": { bgcolor: GOOD } }} />
        </Stack>
      )}
      <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
        <NavLink href={coach.href}>
          <Button variant={coach.rec ? "outlined" : "contained"} color={coach.rec ? "inherit" : "primary"} component="span" sx={coach.rec ? { whiteSpace: isPhone() ? "normal" : "nowrap" } : { ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }} startIcon={<Image src="/icons/sidebar/coach.svg" alt="" width={24} height={24} />}>
            Coach me
          </Button>
        </NavLink>
        <TrainButtons w={w} stats={stats} />
        {lesson && (
          <Button variant="outlined" color="inherit" sx={{ whiteSpace: isPhone() ? "normal" : "nowrap", textAlign: "left" }} onClick={() => openLesson(lesson.id)} startIcon={<Image src="/icons/sidebar/lessons.svg" alt="" width={22} height={22} />}>
            Lesson: {lesson.title}
          </Button>
        )}
        <Button size="small" color="inherit" disabled={pinned} onClick={onPin} sx={{ ml: "auto", opacity: 0.8 }}>
          {pinned ? "This week's focus" : "Make this my focus"}
        </Button>
      </Stack>
    </Stack>
  );
}

const WEEK_GOAL = 10;

type Week = { streak: number; now: number; last: number; tries: number };

function SideStat({ icon, title, sub, children }: { icon: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <Stack direction="row" alignItems="center" gap={1.2}>
      <Image src={icon} alt="" width={28} height={28} style={{ flexShrink: 0 }} />
      <Box flex={1} minWidth={0}>
        <Typography fontWeight={800} fontSize="0.95rem" lineHeight={1.2}>{title}</Typography>
        {sub && <Typography fontSize="0.78rem" sx={{ opacity: 0.8 }}>{sub}</Typography>}
      </Box>
      {children}
    </Stack>
  );
}

/** "What to work on this week": one weakness, one goal with a visible counter, one main button */
function WeekPlan({ w, pinned, stats, onClear, week, due, features }: { features: GameFeatures[]; w: Weakness; pinned: boolean; stats: FixStats; onClear: () => void; week: Week; due: number }) {
  const alt = puzzleLink(w);
  const coach = useCoachLine(w, features);
  const goal = Math.min(WEEK_GOAL, stats.total);
  const done = Math.min(stats.week, goal);
  const left = goal - done;
  const puzzlesText = alt ? (alt.href.includes("mode=puzzles") ? `Solve 10 ${alt.label.toLowerCase()}` : alt.label) : undefined;
  return (
    <Stack gap={2} p={2.5} sx={{ ...cardSx, borderColor: GOOD }}>
      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Image src="/icons/sidebar/calendar.svg" alt="" width={34} height={34} />
        <Box flex={1} minWidth={200}>
          <Typography fontSize="0.75rem" fontWeight={800} sx={{ letterSpacing: 1, textTransform: "uppercase", color: GOOD }}>
            This week&apos;s focus{pinned ? " (your pick)" : ""}
          </Typography>
          <Typography fontFamily={H} fontWeight={800} fontSize="1.35rem" lineHeight={1.2}>{w.title}</Typography>
        </Box>
        {pinned && <Button size="small" color="inherit" onClick={onClear}>Let the coach pick</Button>}
      </Stack>

      <Box display="grid" gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "minmax(0,3fr) minmax(0,2fr)" }} gap={2}>
        <Stack gap={1.2} p={2} sx={innerSx}>
          {goal > 0 ? (
            <>
              <Typography fontWeight={700}>Goal: fix {goal} positions from your own games</Typography>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <Typography fontFamily={H} fontWeight={800} fontSize="2rem" lineHeight={1} sx={{ whiteSpace: "nowrap" }}>
                  {done}<span style={{ fontSize: "1.1rem", opacity: 0.7 }}> / {goal}</span>
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(done / goal) * 100}
                  aria-label={`${done} of ${goal} positions this week`}
                  sx={{ flex: 1, height: 12, borderRadius: 6, bgcolor: "var(--ca-hover)", "& .MuiLinearProgress-bar": { bgcolor: GOOD, borderRadius: 6 } }}
                />
              </Stack>
              <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
                {left > 0 ? `${left} to go. Each position takes about a minute, and the ones you miss come back in your review.` : "Goal reached. Keep the streak going with your daily review."}
              </Typography>
              <Box>
                {coach.rec && coach.label ? (
                  <NavLink href={coach.href}>
                    <Button variant="contained" size="large" component="span" sx={{ ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }} startIcon={<Image src="/icons/sidebar/coach.svg" alt="" width={28} height={28} />}>
                      {coach.label}
                    </Button>
                  </NavLink>
                ) : (
                  <NavLink href={fixHref(w.id)}>
                    <Button variant="contained" size="large" sx={{ ...GREEN, whiteSpace: isPhone() ? "normal" : "nowrap" }} startIcon={<Image src="/icons/sidebar/fix-mistakes.svg" alt="" width={28} height={28} />}>
                      {done === 0 ? "Start fixing" : left > 0 ? "Continue fixing" : "Fix more"}
                    </Button>
                  </NavLink>
                )}
              </Box>
            </>
          ) : (
            <>
              <Typography fontWeight={700}>No clear positions from your games for this yet</Typography>
              <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>Train the pattern with puzzles this week instead.</Typography>
              {coach.rec && coach.label ? (
                <Box>
                  <NavLink href={coach.href}>
                    <Button variant="contained" size="large" component="span" sx={GREEN}>{coach.label}</Button>
                  </NavLink>
                </Box>
              ) : (
                alt && (
                  <Box>
                    <NavLink href={alt.href}>
                      <Button variant="contained" size="large" sx={GREEN}>{puzzlesText}</Button>
                    </NavLink>
                  </Box>
                )
              )}
            </>
          )}
        </Stack>

        <Stack gap={1.6} p={2} justifyContent="center" sx={innerSx}>
          <SideStat icon="/icons/sidebar/flame.svg" title={week.streak ? `${week.streak} day streak` : "No streak yet"} sub={week.streak ? "Train today to keep it" : "Fix one position today to start one"} />
          <SideStat
            icon="/icons/classification/good.svg"
            title={`${week.now} fixed this week`}
            sub={`Last week: ${week.last}${week.now > week.last ? ", ahead of last week" : ""}`}
          />
          <SideStat icon="/icons/sidebar/review.svg" title={due ? `${due} due for review` : "No review due"} sub={due ? `About ${due + 2} minutes` : "Missed positions come back after 1, 3 and 7 days"}>
            {due > 0 && (
              <Box flexShrink={0}>
                <NavLink href="/training?mode=fix&review=1">
                  <Button size="small" variant="outlined" color="inherit">Review</Button>
                </NavLink>
              </Box>
            )}
          </SideStat>
        </Stack>
      </Box>

      {goal > 0 && alt && (
        <Stack direction="row" alignItems="center" gap={1.5} p={1.2} sx={innerSx}>
          <Image src="/icons/sidebar/puzzle-piece.svg" alt="" width={24} height={24} style={{ flexShrink: 0 }} />
          <Typography fontSize="0.9rem" sx={{ flex: 1, minWidth: 0 }}>
            <b>Extra:</b> {puzzlesText}
          </Typography>
          <Box flexShrink={0}>
            <NavLink href={alt.href}>
              <Button size="small" variant="outlined" color="inherit">Open</Button>
            </NavLink>
          </Box>
        </Stack>
      )}
    </Stack>
  );
}

const tone = (v: number, good: number, ok: number) => (v >= good ? GOOD : v >= ok ? "#e6b422" : "#e8603c");
const COLS = { xs: "40px 1fr 92px", md: "40px minmax(0,1fr) 92px 150px 118px" };

function Openings({ r }: { r: WeaknessReport }) {
  return (
    <Stack gap={1.5} p={2} sx={cardSx}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Image src="/icons/classification/book.svg" alt="" width={24} height={24} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">Your openings</Typography>
      </Stack>
      <Box display="grid" gridTemplateColumns={COLS} columnGap={2} px={1.5} sx={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: 0.6, textTransform: "uppercase", opacity: 0.7 }}>
        <span /><span>Opening</span><Box textAlign="center">Score</Box>
        <Box display={{ xs: "none", md: "block" }}>Accuracy</Box><span />
      </Box>
      <Stack gap={0.8}>
        {r.openings.map((o) => {
          const sc = tone(o.score, 55, 45);
          const ac = tone(o.accuracy, 80, 72);
          const white = o.color === "white";
          return (
            <Box
              key={`${o.family}-${o.color}`}
              display="grid"
              gridTemplateColumns={COLS}
              columnGap={2}
              alignItems="center"
              px={1.5}
              py={1}
              sx={{ ...innerSx, "&:hover": { background: "var(--ca-panel-hi)" } }}
            >
              <Box
                title={white ? "You play White" : "You play Black"}
                sx={{ width: 36, height: 36, borderRadius: "50%", display: "grid", placeItems: "center", background: white ? "#f2f0ea" : "#1b1a18", border: "2px solid", borderColor: white ? "#c9c5bb" : "#5a5650" }}
              >
                <Icon icon="mdi:chess-king" width={22} color={white ? "#2a2724" : "#f2f0ea"} />
              </Box>
              <Box minWidth={0}>
                <Typography fontWeight={800} noWrap>{o.family}</Typography>
                <Stack direction="row" gap={1.5} sx={{ fontSize: "0.8rem", opacity: 0.85 }} flexWrap="wrap">
                  <span>{white ? "White" : "Black"} · {o.games} game{o.games === 1 ? "" : "s"}</span>
                  {o.avgExitPly !== undefined && (
                    <Stack direction="row" alignItems="center" gap={0.5}>
                      <Image src="/icons/classification/book.svg" alt="" width={15} height={15} />
                      leaves theory at move {Math.ceil(o.avgExitPly / 2)}
                    </Stack>
                  )}
                </Stack>
              </Box>
              <Box textAlign="center" sx={{ fontWeight: 800, fontSize: "0.95rem", color: sc, background: `linear-gradient(${sc}33, ${sc}33), rgba(0,0,0,0.28)`, border: `1px solid ${sc}99`, borderRadius: 5, py: 0.4 }}>
                {o.score.toFixed(0)}%
              </Box>
              <Stack gap={0.5} display={{ xs: "none", md: "flex" }}>
                <Stack direction="row" alignItems="center" gap={0.6}>
                  <Icon icon="mdi:target" width={16} color={ac} />
                  <Typography fontWeight={800} fontSize="0.9rem" color={ac}>{o.accuracy.toFixed(0)}%</Typography>
                </Stack>
                <Box sx={{ height: 6, borderRadius: 3, background: "var(--ca-hover)", overflow: "hidden" }}>
                  <Box sx={{ width: `${Math.min(100, o.accuracy)}%`, height: "100%", background: ac }} />
                </Box>
              </Stack>
              <Box display={{ xs: "none", md: "block" }} textAlign="right">
                {o.href && (
                  <NavLink href={o.href}>
                    <Button size="small" variant="contained" sx={GREEN} startIcon={<Icon icon="mdi:school" width={18} />}>Train</Button>
                  </NavLink>
                )}
              </Box>
            </Box>
          );
        })}
      </Stack>
    </Stack>
  );
}

function TrapsCard({ fallen }: { fallen: FallenTrap[] }) {
  if (!fallen.length) return null;
  return (
    <Stack gap={1} p={2} sx={cardSx}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">Opening traps you fell for</Typography>
      {fallen.map((f) => {
        const t = f.trap;
        const counter = t.family && (t.victim === "w" ? "white" : "black") !== familySide(t.family);
        const href = t.family ? `/training?mode=openings&family=${familySlug(t.family)}${counter ? "&view=counter" : ""}` : undefined;
        return (
          <Stack key={t.id} direction="row" alignItems="center" gap={1.5} flexWrap="wrap" py={0.8} sx={{ borderTop: DIVIDER }}>
            <Box flex={1} minWidth={180}>
              <Typography fontWeight={700} fontSize="0.9rem">{t.name}</Typography>
              {t.explanation && <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>{t.explanation}</Typography>}
            </Box>
            <Typography fontSize="0.85rem">{f.gameIds.length}x</Typography>
            {href && (
              <NavLink href={href}>
                <Button size="small" variant="outlined" color="inherit">Train</Button>
              </NavLink>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
}

/** 2-3 sentences from the top weaknesses */
function coachSummary(r: WeaknessReport): string {
  const [a, b] = r.weaknesses;
  if (!a) return `# Your report\n\nI looked at ${r.games} games and found no clear weakness. Keep playing and analyzing.`;
  const s = r.strengths[0];
  return `# Your report\n\nAcross ${r.games} games your biggest leak is "${a.title}" (${fmtImpact(a.impact)}).${b ? ` Next comes "${b.title}".` : ""}${s ? ` On the bright side, you do well in \"${s.title}\".` : ""} Start with the first card and use "Train this".`;
}
