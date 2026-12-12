import { useEffect, useMemo, useState } from "react";
import { useAtomValue } from "jotai";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import Image from "next/image";
import { Icon } from "@/components/icon";
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  getArchiveGames,
  getArchiveUrls,
  TimeClass,
} from "@/lib/chessComHistory";
import { reviewedGamesAtom } from "@/lib/reviewedGames";
import { TIME_CLASS_ICONS } from "@/sections/home/gameHistory";
import { MoveClassification } from "@/types/enums";
import { CLASSIFICATION_COLORS } from "@/constants";
import { loadAnalyzedGames, Phase } from "./analyzedGames";
import { useDebounce } from "@/hooks/useDebounce";
import { useAnalysesSig } from "@/hooks/useAnalysesSig";
import BulkAnalysis from "@/sections/database/bulkAnalysis";
import RatingGraph from "@/sections/database/ratingGraph";
import {
  Color,
  computeStats,
  HighlightRow,
  OpeningRow,
  PeakRating,
  PhaseRow,
  Record3,
  scorePct,
} from "./computeStats";

const H = "var(--ca-heading-font)";
const DAY = 86400;
const cardSx = {
  background: "var(--ca-panel)",
  boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)",
  borderRadius: 2,
  overflow: "hidden",
};
const DIVIDER = "1px solid rgba(255,255,255,0.06)";
// Ergebnis-Farben wie überall in der App (Status: Sieg/Remis/Niederlage, immer mit Beschriftung)
const WIN = "#81b64c";
const DRAW = "#8b8987";
const LOSS = "#fa412d";

const TIME_CLASSES: TimeClass[] = ["rapid", "blitz", "bullet", "daily"];
type Range = "30d" | "90d" | "year" | "all";
const RANGES: { value: Range; label: string; text: string; days?: number }[] = [
  { value: "30d", label: "30 days", text: "in the last 30 days", days: 30 },
  { value: "90d", label: "90 days", text: "in the last 90 days", days: 90 },
  { value: "year", label: "1 year", text: "in the past year", days: 365 },
  { value: "all", label: "All", text: "all time" },
];

const archiveStart = (url: string) => {
  const m = url.match(/\/(\d{4})\/(\d{2})$/);
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, 1) / 1000 : 0;
};

const fmtDate = (unix: number) =>
  new Date(unix * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const pct = (n: number, of: number) => (of ? (n / of) * 100 : 0);
const fmtPct = (n: number, of: number) => `${pct(n, of).toFixed(0)}%`;

/** Statistik-Tab der Startseite: Bilanz, Bestwerte, Eröffnungen, Schwächen, analysierte Partien */
export default function StatsSection({ username }: { username: string }) {
  const me = username.toLowerCase();
  const reviewedLive = useAtomValue(reviewedGamesAtom);
  // Während einer Bulk-Analyse ändert sich `reviewed` nach jeder Partie: Statistik gebündelt neu berechnen
  const reviewed = useDebounce(reviewedLive, 1500);
  const [range, setRange] = useState<Range>("all");
  const [picked, setPicked] = useState<TimeClass>();
  const rangeInfo = RANGES.find((r) => r.value === range)!;
  const cutoff = rangeInfo.days
    ? Math.floor(Date.now() / 60000) * 60 - rangeInfo.days * DAY
    : 0;

  const archives = useQuery({
    queryKey: ["CCArchives", username],
    queryFn: () => getArchiveUrls(username),
    staleTime: 1000 * 60,
  });
  const neededArchives = useMemo(
    () =>
      (archives.data ?? []).filter(
        (url) => archiveStart(url) + 31 * DAY >= cutoff
      ),
    [archives.data, cutoff]
  );
  const liveMonthGames = useQueries({
    queries: neededArchives.map((url) => ({
      queryKey: ["CCArchiveGames", url],
      queryFn: () => getArchiveGames(url),
      staleTime: 1000 * 60,
    })),
    combine: (results) => results.map((r) => r.data),
  });
  const loadedMonths = liveMonthGames.filter((m) => m !== undefined).length;
  // Monate trudeln einzeln ein: nicht nach jedem Monat alles neu berechnen (sonst O(n²)), erst wenn es kurz ruhig ist
  const settledMonthGames = useDebounce(liveMonthGames, 300);
  const monthGames =
    loadedMonths < neededArchives.length ? settledMonthGames : liveMonthGames;
  const isLoading = archives.isLoading || loadedMonths < neededArchives.length;
  const games = useMemo(
    () => monthGames.flatMap((m) => m ?? []).filter((g) => g.endTime >= cutoff),
    // eslint-disable-next-line @tanstack/query/no-unstable-deps
    [monthGames, cutoff]
  );

  // Analysierte Partien aus der lokalen Datenbank; neu laden, wenn neue Analysen dazukommen
  const analyzedSig = useAnalysesSig();
  const analyzed = useQuery({
    queryKey: ["HomeAnalyzedGames", me, analyzedSig],
    queryFn: () => loadAnalyzedGames(me),
    staleTime: Infinity,
    placeholderData: (prev) => prev,
  });

  const counts = useMemo(() => {
    const c: Partial<Record<TimeClass, number>> = {};
    games.forEach((g) => (c[g.timeClass] = (c[g.timeClass] ?? 0) + 1));
    return c;
  }, [games]);
  const timeClass: TimeClass =
    picked ??
    [...TIME_CLASSES].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))[0];

  const liveStats = useMemo(
    () => ({
      ...computeStats({
        games,
        me,
        timeClass,
        reviewed,
        analyzed: analyzed.data ?? [],
      }),
      shownTimeClass: timeClass,
      rangeText: rangeInfo.text,
    }),
    [games, me, timeClass, reviewed, analyzed.data, rangeInfo.text]
  );

  // Während Monate nachladen die letzten fertigen Zahlen stehen lassen
  // (sonst springen Balken und Zahlen mehrmals hintereinander)
  const [stats, setStats] = useState(liveStats);
  useEffect(() => {
    if (!isLoading || stats.total.n === 0) setStats(liveStats);
  }, [liveStats, isLoading, stats.total.n]);

  // Ladeanzeige nur, wenn es wirklich dauert (erstes Laden),
  // nicht beim kurzen Lesen aus dem Cache
  const [slowLoading, setSlowLoading] = useState(false);
  useEffect(() => {
    if (!isLoading) {
      setSlowLoading(false);
      return;
    }
    const t = setTimeout(() => setSlowLoading(true), 1200);
    return () => clearTimeout(t);
  }, [isLoading]);

  return (
    <Stack gap={2.5}>
      {/* Filter in einer Zeile, wie beim Rating-Graph */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        px={2}
        py={1.2}
        sx={cardSx}
      >
        <ToggleButtonGroup
          size="small"
          exclusive
          value={timeClass}
          onChange={(_, v: TimeClass | null) => v && setPicked(v)}
        >
          {TIME_CLASSES.map((t) => (
            <ToggleButton
              key={t}
              value={t}
              sx={{ textTransform: "capitalize", gap: 0.6, px: 1.3, py: 0.3 }}
            >
              <Icon
                icon={TIME_CLASS_ICONS[t].icon}
                color={TIME_CLASS_ICONS[t].color}
                height={16}
              />
              {t}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Stack direction="row" alignItems="center" gap={1.5}>
          {slowLoading && (
            <Stack
              direction="row"
              alignItems="center"
              gap={0.8}
              fontSize="0.8rem"
              sx={{ opacity: 0.75 }}
            >
              <CircularProgress size={14} color="inherit" />
              {neededArchives.length
                ? `We're setting things up… loading your game history: ${loadedMonths}/${neededArchives.length} months`
                : "Loading…"}
            </Stack>
          )}
          <ToggleButtonGroup
            size="small"
            exclusive
            value={range}
            onChange={(_, v: Range | null) => v && setRange(v)}
          >
            {RANGES.map((r) => (
              <ToggleButton
                key={r.value}
                value={r.value}
                sx={{ px: 1.3, py: 0.3 }}
              >
                {r.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      {archives.isError ? (
        <Typography color="error" p={2} sx={cardSx}>
          Could not load games from Chess.com.
        </Typography>
      ) : (
        <>
          <RatingGraph timeClass={timeClass} range={range} />
          <ResultsCard
            total={stats.total}
            byColor={stats.byColor}
            timeClass={stats.shownTimeClass}
            rangeText={stats.rangeText}
            isLoading={isLoading}
          />
          <PeaksCard
            peaks={stats.peaks}
            selected={stats.shownTimeClass}
            rangeText={stats.rangeText}
          />
          {stats.total.n > 0 && (
            <OpeningsCard openings={stats.openings} byColor={stats.byColor} />
          )}
          {stats.total.n > 0 && (
            <WeaknessCard
              weaknesses={stats.weaknesses}
              minGames={stats.minGames}
              byColor={stats.byColor}
            />
          )}
          <BulkAnalysis
            timeClass={timeClass}
            title={`Analyze more ${timeClass} games`}
            hint={`${stats.analyzed?.games ?? 0} of ${stats.total.n.toLocaleString("en-US")} ${stats.shownTimeClass} games ${stats.rangeText} are analyzed. The more you analyze, the more reliable the mistake patterns and accuracy numbers below get.`}
          />
          <AnalyzedCard
            analyzed={stats.analyzed}
            isLoading={analyzed.isLoading}
            timeClass={stats.shownTimeClass}
          />
        </>
      )}
    </Stack>
  );
}

function CardTitle({
  children,
  sub,
}: {
  children: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <Stack
      direction="row"
      alignItems="baseline"
      justifyContent="space-between"
      gap={2}
      px={2.5}
      pt={1.8}
      pb={1.2}
    >
      <Typography fontFamily={H} fontWeight={800} fontSize="1.15rem">
        {children}
      </Typography>
      {sub && (
        <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }} textAlign="right">
          {sub}
        </Typography>
      )}
    </Stack>
  );
}

/** Gestapelter Sieg/Remis/Niederlage-Balken mit 2px Abstand zwischen den Segmenten */
function ResultBar({ r, height = 10 }: { r: Record3; height?: number }) {
  // Immer alle drei Segmente rendern, damit Breitenänderungen weich animieren
  const parts = [
    { v: r.w, color: WIN, label: "Wins" },
    { v: r.d, color: DRAW, label: "Draws" },
    { v: r.l, color: LOSS, label: "Losses" },
  ];
  const lastVisible = parts.map((p) => p.v > 0).lastIndexOf(true);
  return (
    <Box
      display="flex"
      height={height}
      width="100%"
      sx={{
        borderRadius: 1,
        overflow: "hidden",
        backgroundColor: "rgba(255,255,255,0.06)",
      }}
    >
      {parts.map((p, i) => (
        <Tooltip
          key={p.label}
          title={`${p.label}: ${p.v} (${fmtPct(p.v, r.n)})`}
          placement="top"
          arrow
        >
          <Box
            sx={{
              flexGrow: p.v,
              flexShrink: 1,
              flexBasis: 0,
              minWidth: p.v > 0 ? 3 : 0,
              // 2px Abstand zum nächsten sichtbaren Segment
              borderRight:
                p.v > 0 && i < lastVisible
                  ? "2px solid transparent"
                  : "0px solid transparent",
              backgroundClip: "padding-box",
              backgroundColor: p.color,
              transition:
                "flex-grow 550ms cubic-bezier(0.22, 1, 0.36, 1), min-width 550ms ease",
            }}
          />
        </Tooltip>
      ))}
    </Box>
  );
}

function ResultsCard({
  total,
  byColor,
  timeClass,
  rangeText,
  isLoading,
}: {
  total: Record3;
  byColor: Record<Color, Record3>;
  timeClass: TimeClass;
  rangeText: string;
  isLoading: boolean;
}) {
  const tc = TIME_CLASS_ICONS[timeClass];
  return (
    <Box sx={cardSx}>
      <Stack direction="row" alignItems="center" gap={1.2} px={2.5} pt={2}>
        <Icon icon={tc.icon} color={tc.color} height={30} />
        <Typography
          fontFamily={H}
          fontWeight={800}
          fontSize="1.5rem"
          sx={{ textTransform: "capitalize" }}
          flexGrow={1}
        >
          {timeClass} results
        </Typography>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }}>
          {total.n.toLocaleString("en-US")} rated games {rangeText}
        </Typography>
      </Stack>

      {total.n === 0 ? (
        <Typography px={2.5} py={3} sx={{ opacity: 0.7 }}>
          {isLoading
            ? "Loading games…"
            : `No ${timeClass} games ${rangeText}. Pick another time control or a longer range.`}
        </Typography>
      ) : (
        <Box px={2.5} pt={1.5} pb={2.2}>
          {/* Kennzahlen: absolut + Prozent */}
          {/* Feste, gleich breite Spalten: die Kacheln springen nicht, wenn sich die Zahlen ändern */}
          <Box
            display="grid"
            gridTemplateColumns={{ xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" }}
            gap={1.5}
            mb={1.5}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            <BigNumber label="Won" value={total.w} of={total.n} color={WIN} />
            <BigNumber
              label="Drawn"
              value={total.d}
              of={total.n}
              color={DRAW}
            />
            <BigNumber label="Lost" value={total.l} of={total.n} color={LOSS} />
            <Stack
              px={1.8}
              py={1.1}
              gap={0.3}
              sx={{
                borderRadius: 1.5,
                backgroundColor: "rgba(255,255,255,0.07)",
              }}
              minWidth={0}
            >
              <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem">
                {scorePct(total).toFixed(1)}%
              </Typography>
              <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
                Score (draw = ½)
              </Typography>
            </Stack>
          </Box>
          <ResultBar r={total} height={14} />

          <Stack mt={2} gap={1.2}>
            {(["white", "black"] as Color[]).map((c) => (
              <Box
                key={c}
                display="grid"
                gridTemplateColumns="7.5rem 1fr 17rem"
                alignItems="center"
                gap={1.5}
              >
                <Stack direction="row" alignItems="center" gap={1}>
                  <ColorSquare color={c} />
                  <Typography fontWeight={700} fontSize="0.92rem">
                    As {c === "white" ? "White" : "Black"}
                  </Typography>
                </Stack>
                <ResultBar r={byColor[c]} />
                <Typography
                  fontSize="0.82rem"
                  textAlign="right"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  <b>{byColor[c].n.toLocaleString("en-US")}</b> ·{" "}
                  <span style={{ color: WIN }}>
                    {byColor[c].w}W {fmtPct(byColor[c].w, byColor[c].n)}
                  </span>{" "}
                  · <span style={{ opacity: 0.8 }}>{byColor[c].d}D</span> ·{" "}
                  <span style={{ color: LOSS }}>
                    {byColor[c].l}L {fmtPct(byColor[c].l, byColor[c].n)}
                  </span>
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}

function BigNumber({
  label,
  value,
  of,
  color,
}: {
  label: string;
  value: number;
  of: number;
  color: string;
}) {
  return (
    <Stack
      px={1.8}
      py={1.1}
      gap={0.3}
      minWidth={0}
      sx={{
        borderRadius: 1.5,
        backgroundColor: "rgba(255,255,255,0.07)",
        borderLeft: `4px solid ${color}`,
      }}
    >
      <Stack direction="row" alignItems="baseline" gap={1}>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem">
          {value.toLocaleString("en-US")}
        </Typography>
        <Typography fontWeight={700} fontSize="0.95rem" sx={{ opacity: 0.8 }}>
          {fmtPct(value, of)}
        </Typography>
      </Stack>
      <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
        {label}
      </Typography>
    </Stack>
  );
}

const ColorSquare = ({ color }: { color: Color }) => (
  <Box
    sx={{
      width: 13,
      height: 13,
      flexShrink: 0,
      borderRadius: "2px",
      boxSizing: "border-box",
      ...(color === "white"
        ? { border: "2px solid #8b8987", backgroundColor: "#ffffff" }
        : { backgroundColor: "#6f6d6a" }),
    }}
  />
);

function PeaksCard({
  peaks,
  selected,
  rangeText,
}: {
  peaks: Partial<Record<TimeClass, PeakRating>>;
  selected: TimeClass;
  rangeText: string;
}) {
  const shown = TIME_CLASSES.filter((t) => peaks[t]);
  if (!shown.length) return null;
  return (
    <Box sx={cardSx}>
      <CardTitle
        sub={
          rangeText === "all time"
            ? "From your Chess.com game history"
            : rangeText
        }
      >
        Highest rating
      </CardTitle>
      <Box
        display="grid"
        gridTemplateColumns={{
          xs: "1fr 1fr",
          md: "repeat(4, 1fr)",
        }}
        gap={1.5}
        px={2.5}
        pb={2.2}
      >
        {shown.map((t) => {
          const p = peaks[t]!;
          const tc = TIME_CLASS_ICONS[t];
          return (
            <Stack
              key={t}
              px={1.8}
              py={1.2}
              gap={0.4}
              sx={{
                borderRadius: 1.5,
                backgroundColor: "rgba(255,255,255,0.07)",
                outline:
                  t === selected
                    ? "2px solid rgba(255,255,255,0.35)"
                    : undefined,
              }}
            >
              <Stack direction="row" alignItems="center" gap={0.8}>
                <Icon icon={tc.icon} color={tc.color} height={20} />
                <Typography
                  fontWeight={700}
                  fontSize="0.9rem"
                  sx={{ textTransform: "capitalize" }}
                >
                  {t}
                </Typography>
              </Stack>
              <Typography
                fontFamily={H}
                fontWeight={800}
                fontSize="1.6rem"
                lineHeight={1.1}
              >
                {p.rating}
              </Typography>
              <Typography fontSize="0.78rem" sx={{ opacity: 0.75 }}>
                Reached {fmtDate(p.endTime)}
              </Typography>
            </Stack>
          );
        })}
      </Box>
    </Box>
  );
}

const OPENINGS_SHOWN = 8;

function OpeningsCard({
  openings,
  byColor,
}: {
  openings: Record<Color, OpeningRow[]>;
  byColor: Record<Color, Record3>;
}) {
  const [showAll, setShowAll] = useState(false);
  const canExpand =
    openings.white.length > OPENINGS_SHOWN ||
    openings.black.length > OPENINGS_SHOWN;
  return (
    <Box sx={cardSx}>
      <CardTitle sub="Win rate and average accuracy per opening">
        Your openings
      </CardTitle>
      <Box
        display="grid"
        gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "1fr 1fr" }}
        gap={2.5}
        px={2.5}
        pb={canExpand ? 0.5 : 2.2}
      >
        {(["white", "black"] as Color[]).map((c) => (
          <Box key={c} minWidth={0}>
            <Stack direction="row" alignItems="center" gap={1} mb={0.8}>
              <ColorSquare color={c} />
              <Typography fontWeight={800} fontSize="0.95rem">
                As {c === "white" ? "White" : "Black"}
              </Typography>
            </Stack>
            <OpeningTable
              rows={openings[c].slice(0, showAll ? 25 : OPENINGS_SHOWN)}
              total={byColor[c].n}
            />
          </Box>
        ))}
      </Box>
      {canExpand && (
        <Stack alignItems="center" py={0.8} sx={{ borderTop: DIVIDER }}>
          <Button
            color="inherit"
            size="small"
            onClick={() => setShowAll((v) => !v)}
            endIcon={
              <Icon icon={showAll ? "mdi:chevron-up" : "mdi:chevron-down"} />
            }
            sx={{ opacity: 0.85 }}
          >
            {showAll ? "Show less" : "Show more openings"}
          </Button>
        </Stack>
      )}
    </Box>
  );
}

const OPENING_COLS = "minmax(0,1fr) 3.2rem 5.5rem 3.6rem";

function OpeningTable({ rows, total }: { rows: OpeningRow[]; total: number }) {
  if (!rows.length)
    return (
      <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
        No opening data.
      </Typography>
    );
  return (
    <Box>
      <Box
        display="grid"
        gridTemplateColumns={OPENING_COLS}
        gap={1}
        py={0.6}
        fontSize="0.75rem"
        sx={{ opacity: 0.65 }}
      >
        <span>Opening</span>
        <span style={{ textAlign: "right" }}>Games</span>
        <span style={{ textAlign: "center" }}>Win rate</span>
        <span style={{ textAlign: "right" }}>Acc.</span>
      </Box>
      {rows.map((r) => (
        <Box
          key={r.name}
          display="grid"
          gridTemplateColumns={OPENING_COLS}
          gap={1}
          alignItems="center"
          py={0.75}
          sx={{ borderTop: DIVIDER }}
        >
          <Typography fontSize="0.86rem" fontWeight={600} noWrap title={r.name}>
            {r.name}
          </Typography>
          <Typography
            fontSize="0.82rem"
            textAlign="right"
            title={`${fmtPct(r.n, total)} of your games with this color`}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {r.n}
          </Typography>
          <Tooltip
            title={`${r.w} won · ${r.d} drawn · ${r.l} lost`}
            placement="top"
            arrow
          >
            <Stack gap={0.3}>
              <Typography
                fontSize="0.78rem"
                textAlign="center"
                fontWeight={700}
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {fmtPct(r.w, r.n)}
              </Typography>
              <ResultBar r={r} height={5} />
            </Stack>
          </Tooltip>
          <Typography
            fontSize="0.82rem"
            textAlign="right"
            sx={{
              opacity: r.accN ? 1 : 0.5,
              fontVariantNumeric: "tabular-nums",
            }}
            title={
              r.accN
                ? `Average over ${r.accN} analyzed game${r.accN === 1 ? "" : "s"}`
                : "No analyzed games"
            }
          >
            {r.accN ? (r.accSum / r.accN).toFixed(1) : "–"}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function WeaknessCard({
  weaknesses,
  minGames,
  byColor,
}: {
  weaknesses: (OpeningRow & { color: Color; delta: number })[];
  minGames: number;
  byColor: Record<Color, Record3>;
}) {
  return (
    <Box sx={cardSx}>
      <CardTitle
        sub={`Lines with at least ${minGames} games, scoring below your average`}
      >
        Openings you often fall for
      </CardTitle>
      {!weaknesses.length ? (
        <Typography px={2.5} pb={2.2} fontSize="0.9rem" sx={{ opacity: 0.75 }}>
          No clear weak spots — no line with {minGames}+ games scores clearly
          below your average.
        </Typography>
      ) : (
        <Stack px={2.5} pb={2.2} gap={1}>
          {weaknesses.map((w) => (
            <Box
              key={`${w.color}-${w.name}`}
              display="grid"
              gridTemplateColumns={{
                xs: "minmax(0, 1fr)",
                sm: "minmax(0,1fr) 9rem 8.5rem",
              }}
              alignItems="center"
              gap={1.5}
              px={1.5}
              py={1}
              sx={{
                borderRadius: 1.5,
                backgroundColor: "rgba(255,255,255,0.05)",
              }}
            >
              <Stack direction="row" alignItems="center" gap={1} minWidth={0}>
                <Icon
                  icon="mdi:alert-circle-outline"
                  height={20}
                  color={LOSS}
                  style={{ flexShrink: 0 }}
                />
                <ColorSquare color={w.color} />
                <Typography
                  fontWeight={700}
                  fontSize="0.88rem"
                  noWrap
                  title={w.name}
                >
                  {w.name}
                </Typography>
              </Stack>
              <Stack gap={0.3}>
                <ResultBar r={w} height={6} />
                <Typography
                  fontSize="0.75rem"
                  sx={{ opacity: 0.75, fontVariantNumeric: "tabular-nums" }}
                >
                  {w.n} games · {w.w}W {w.d}D {w.l}L
                </Typography>
              </Stack>
              <Typography
                fontSize="0.82rem"
                textAlign={{ xs: "left", sm: "right" }}
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                <b>{scorePct(w).toFixed(0)}%</b> score{" "}
                <span
                  style={{ color: LOSS }}
                  title={`Your average as ${w.color}: ${scorePct(byColor[w.color]).toFixed(0)}%`}
                >
                  ({w.delta.toFixed(0)})
                </span>
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}

const PHASE_LABELS: Record<Phase, string> = {
  opening: "Opening",
  middlegame: "Middlegame",
  endgame: "Endgame",
};
const ERROR_KINDS: {
  key: keyof Omit<PhaseRow, "phase" | "moves">;
  cls: MoveClassification;
  label: string;
}[] = [
  { key: "blunders", cls: MoveClassification.Blunder, label: "Blunders" },
  { key: "mistakes", cls: MoveClassification.Mistake, label: "Mistakes" },
  { key: "misses", cls: MoveClassification.Miss, label: "Misses" },
  {
    key: "inaccuracies",
    cls: MoveClassification.Inaccuracy,
    label: "Inaccuracies",
  },
];

function AnalyzedCard({
  analyzed,
  isLoading,
  timeClass,
}: {
  analyzed: ReturnType<typeof computeStats>["analyzed"];
  isLoading: boolean;
  timeClass: TimeClass;
}) {
  if (!analyzed) {
    return (
      <Box sx={cardSx}>
        <CardTitle>Analyzed games</CardTitle>
        <Typography px={2.5} pb={2.2} fontSize="0.9rem" sx={{ opacity: 0.75 }}>
          {isLoading
            ? "Reading analyzed games…"
            : `No analyzed ${timeClass} games in this range. Analyze games (or use “Analyze my games” on the Database page) to see your mistakes by game phase and your best moves.`}
        </Typography>
      </Box>
    );
  }

  const { games, phases, misses, gamesWithMiss } = analyzed;
  // Gleiche Skala für alle Phasen einer Fehlerart, damit die Balken vergleichbar sind
  return (
    <>
      <Box sx={cardSx}>
        <CardTitle
          sub={`${games} analyzed game${games === 1 ? "" : "s"} · per game`}
        >
          Mistakes by game phase
        </CardTitle>
        <Box
          display="grid"
          gridTemplateColumns={{ xs: "1fr 1fr", md: "repeat(4, 1fr)" }}
          gap={1.5}
          px={2.5}
          pb={1.5}
        >
          {ERROR_KINDS.map((k) => {
            const max = Math.max(...phases.map((p) => p[k.key] / games), 0.01);
            return (
              <Box
                key={k.key}
                px={1.5}
                py={1.2}
                sx={{
                  borderRadius: 1.5,
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                <Stack direction="row" alignItems="center" gap={0.8} mb={1}>
                  <Image
                    src={`/icons/classification/${k.cls}.svg`}
                    alt=""
                    width={20}
                    height={20}
                  />
                  <Typography fontWeight={800} fontSize="0.9rem">
                    {k.label}
                  </Typography>
                </Stack>
                <Stack gap={0.8}>
                  {phases.map((p) => {
                    const perGame = p[k.key] / games;
                    return (
                      <Tooltip
                        key={p.phase}
                        placement="top"
                        arrow
                        title={`${PHASE_LABELS[p.phase]}: ${p[k.key]} ${k.label.toLowerCase()} in ${games} games · ${p.moves ? ((p[k.key] / p.moves) * 100).toFixed(1) : "0"} per 100 of your moves`}
                      >
                        <Box>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            fontSize="0.75rem"
                            mb={0.3}
                          >
                            <span style={{ opacity: 0.75 }}>
                              {PHASE_LABELS[p.phase]}
                            </span>
                            <b style={{ fontVariantNumeric: "tabular-nums" }}>
                              {perGame.toFixed(2)}
                            </b>
                          </Stack>
                          <Box
                            height={6}
                            sx={{
                              borderRadius: 1,
                              backgroundColor: "rgba(255,255,255,0.06)",
                            }}
                          >
                            <Box
                              height="100%"
                              width={`${(perGame / max) * 100}%`}
                              sx={{
                                borderRadius: 1,
                                backgroundColor: CLASSIFICATION_COLORS[k.cls],
                                minWidth: perGame ? 3 : 0,
                                transition:
                                  "width 550ms cubic-bezier(0.22, 1, 0.36, 1)",
                              }}
                            />
                          </Box>
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Stack>
              </Box>
            );
          })}
        </Box>
        <Stack
          direction="row"
          alignItems="center"
          gap={1.2}
          px={2.5}
          py={1.4}
          sx={{ borderTop: DIVIDER }}
        >
          <Image
            src={`/icons/classification/${MoveClassification.Miss}.svg`}
            alt=""
            width={22}
            height={22}
          />
          <Typography fontSize="0.88rem">
            You missed a winning chance <b>{misses}</b> time
            {misses === 1 ? "" : "s"} — in <b>{gamesWithMiss}</b> of {games}{" "}
            games ({fmtPct(gamesWithMiss, games)}),{" "}
            {(misses / games).toFixed(2)} per game.
          </Typography>
        </Stack>
      </Box>

      <HighlightsCard highlights={analyzed.highlights} />
    </>
  );
}

const HIGHLIGHTS_SHOWN = 8;

function HighlightsCard({ highlights }: { highlights: HighlightRow[] }) {
  const router = useRouter();
  const [visible, setVisible] = useState(HIGHLIGHTS_SHOWN);
  const brilliant = highlights.filter(
    (h) => h.cls === MoveClassification.Brilliant
  ).length;
  return (
    <Box sx={cardSx}>
      <CardTitle
        sub={`${brilliant} brilliant · ${highlights.length - brilliant} great`}
      >
        Your best moves
      </CardTitle>
      {!highlights.length ? (
        <Typography px={2.5} pb={2.2} fontSize="0.9rem" sx={{ opacity: 0.75 }}>
          No brilliant or great moves in your analyzed games yet.
        </Typography>
      ) : (
        <>
          {highlights.slice(0, visible).map((h) => {
            const moveNo = Math.ceil(h.ply / 2);
            return (
              <Stack
                key={`${h.dbId}-${h.ply}`}
                direction="row"
                alignItems="center"
                gap={1.5}
                px={2.5}
                py={1}
                onClick={() =>
                  router.push({
                    pathname: "/",
                    query: { gameId: h.dbId, move: h.ply },
                  })
                }
                title="Open the analysis at this move"
                sx={{
                  cursor: "pointer",
                  borderTop: DIVIDER,
                  "&:hover": { backgroundColor: "var(--ca-hover)" },
                }}
              >
                <Image
                  src={`/icons/classification/${h.cls}.svg`}
                  alt={h.cls}
                  width={24}
                  height={24}
                />
                <Typography
                  fontFamily={H}
                  fontWeight={800}
                  fontSize="1rem"
                  minWidth="6.5rem"
                >
                  {moveNo}
                  {h.ply % 2 === 1 ? ". " : "... "}
                  {h.san}
                </Typography>
                <Typography
                  fontSize="0.82rem"
                  fontWeight={700}
                  sx={{ opacity: 0.85 }}
                  minWidth="4.5rem"
                >
                  {h.cls === MoveClassification.Brilliant
                    ? "Brilliant"
                    : "Great"}
                </Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={0.8}
                  flexGrow={1}
                  minWidth={0}
                >
                  <ColorSquare color={h.color} />
                  <Typography fontSize="0.85rem" noWrap>
                    vs {h.opponent}
                  </Typography>
                </Stack>
                <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }} noWrap>
                  {fmtDate(h.endTime)}
                </Typography>
                <Icon
                  icon="mdi:chevron-right"
                  height={20}
                  style={{ opacity: 0.6 }}
                />
              </Stack>
            );
          })}
          {highlights.length > visible && (
            <Stack alignItems="center" py={0.8} sx={{ borderTop: DIVIDER }}>
              <Button
                color="inherit"
                size="small"
                onClick={() => setVisible((v) => v + HIGHLIGHTS_SHOWN * 2)}
                endIcon={<Icon icon="mdi:chevron-down" />}
                sx={{ opacity: 0.85 }}
              >
                Show more ({highlights.length - visible})
              </Button>
            </Stack>
          )}
        </>
      )}
    </Box>
  );
}
