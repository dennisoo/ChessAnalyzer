import { useEffect, useMemo, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Icon } from "@/components/icon";
import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import dynamic from "next/dynamic";
import { getArchiveGames, getArchiveUrls, TimeClass } from "@/lib/chessComHistory";
import { historyGameKey, reviewedGamesAtom } from "@/lib/reviewedGames";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useDebounce } from "@/hooks/useDebounce";
import { ELO_SCALE } from "@/lib/engine/helpers/estimateElo";
import { TIME_CLASS_ICONS } from "@/sections/home/gameHistory";

const RatingChart = dynamic(() => import("./ratingChart"), {
  ssr: false,
  loading: () => null, // parent Box has a fixed height
});

const H = "var(--ca-heading-font)";
// Geprüft mit dem Palette-Validator (dunkler Grund, CVD-sicher)
export const RATING_COLOR = "#3d9acb";
export const GAME_RATING_COLOR = "#a9dcf5"; // helle Variante der Linienfarbe
/** Ab so vielen Partien wird pro Tag zusammengefasst (sonst wird der Graph zäh) */
const MAX_POINTS = 300;
export type Bucket = "game" | "day" | "week" | "month";
const BUCKETS: [Exclude<Bucket, "game">, number][] = [
  ["day", 86400],
  ["week", 7 * 86400],
  ["month", 30 * 86400],
];
const DAY = 86400;
/** Game-Rating-Punkte anzeigen (Standard aus, gespeichert über Neustarts) */
const showGameRatingAtom = atomWithStorage<boolean>("ratingGraphShowGameRating", false, undefined, { getOnInit: true });

type Range = "30d" | "90d" | "year" | "all";
const RANGES: { value: Range; label: string; text: string; days?: number }[] = [
  { value: "30d", label: "30 days", text: "in the last 30 days", days: 30 },
  { value: "90d", label: "90 days", text: "in the last 90 days", days: 90 },
  { value: "year", label: "1 year", text: "in the past year", days: 365 },
  { value: "all", label: "All", text: "so far" },
];

/** ".../games/2026/11" -> Monatsbeginn in Unix-Sekunden */
const archiveStart = (url: string) => {
  const m = url.match(/\/(\d{4})\/(\d{2})$/);
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, 1) / 1000 : 0;
};

export interface Point {
  idx: number;
  endTime: number;
  rating: number;
  gameRating?: number;
  /** Gegner bei Einzelpartie; bei Tagespunkt undefined */
  opponent?: string;
  wins: number;
  losses: number;
  draws: number;
}

/** Rating-Verlauf der letzten Partien und analysierter Partien */
export default function RatingGraph({
  timeClass: fixedTimeClass,
  range: fixedRange,
}: { timeClass?: TimeClass; range?: Range } = {}) {
  const mainAccount = useAtomValue(mainAccountAtom);
  // Während einer Bulk-Analyse ändert sich `reviewed` nach jeder Partie: Graph gebündelt neu berechnen
  const reviewed = useDebounce(useAtomValue(reviewedGamesAtom), 1500);
  const me = mainAccount.toLowerCase();
  const [showGameRating, setShowGameRating] = useAtom(showGameRatingAtom);

  const archives = useQuery({
    queryKey: ["CCArchives", mainAccount],
    queryFn: () => getArchiveUrls(mainAccount),
    staleTime: 1000 * 60,
    enabled: !!mainAccount,
  });
  const [pickedRange, setPickedRange] = useState<Range>("90d");
  // Mit vorgegebenem Zeitraum (Stats-Tab) filtert die Seite, nicht der Graph
  const range = fixedRange ?? pickedRange;
  const rangeInfo = RANGES.find((r) => r.value === range)!;
  // Jetzt in ganzen Minuten, damit sich der Grenzwert nicht bei jedem Rendern ändert
  const cutoff = rangeInfo.days ? Math.floor(Date.now() / 60000) * 60 - rangeInfo.days * DAY : 0;

  // Nur die Monatsarchive laden, die in den Zeitraum fallen
  const neededArchives = useMemo(
    () => (archives.data ?? []).filter((url) => archiveStart(url) + 31 * DAY >= cutoff),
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
  // Monate trudeln einzeln ein: erst neu berechnen, wenn es kurz ruhig ist (sonst O(n²))
  const settledMonthGames = useDebounce(liveMonthGames, 300);
  const monthGames = liveMonthGames.some((m) => m === undefined) ? settledMonthGames : liveMonthGames;
  const allGames = useMemo(
    () =>
      monthGames
        .flatMap((m) => m ?? [])
        .filter((g) => g.endTime >= cutoff)
        .sort((a, b) => a.endTime - b.endTime),
    // combine liefert ein strukturell geteiltes (stabiles) Ergebnis
    // eslint-disable-next-line @tanstack/query/no-unstable-deps
    [monthGames, cutoff]
  );

  // Standard: die am häufigsten gespielte Zeitkontrolle
  const counts = useMemo(() => {
    const c: Partial<Record<TimeClass, number>> = {};
    allGames.forEach((g) => (c[g.timeClass] = (c[g.timeClass] ?? 0) + 1));
    return c;
  }, [allGames]);
  const TIME_CLASSES: TimeClass[] = ["rapid", "blitz", "bullet", "daily"];
  const [picked, setPicked] = useState<TimeClass>();
  // Ohne Auswahl: die am häufigsten gespielte Zeitkontrolle
  const timeClass: TimeClass =
    fixedTimeClass ?? picked ??[...TIME_CLASSES].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))[0];
  const isLoading = archives.isLoading || liveMonthGames.some((m) => m === undefined);

  const computed = useMemo(() => {
    const games: Point[] = allGames
      .filter((g) => g.timeClass === timeClass)
      .flatMap((g) => {
        const isWhite = g.white.name.toLowerCase() === me;
        if (!isWhite && g.black.name.toLowerCase() !== me) return [];
        const rev = reviewed[historyGameKey(g, (k) => k in reviewed)];
        const gameRating =
          showGameRating && rev?.eloScale === ELO_SCALE ? (isWhite ? rev.eloWhite : rev.eloBlack) : undefined;
        const draw = g.result === "1/2-1/2";
        const win = !draw && (g.result === "1-0") === isWhite;
        return [
          {
            idx: 0,
            endTime: g.endTime,
            rating: isWhite ? g.white.rating : g.black.rating,
            gameRating: gameRating ? Math.round(gameRating) : undefined,
            opponent: isWhite ? g.black.name : g.white.name,
            wins: win ? 1 : 0,
            losses: !win && !draw ? 1 : 0,
            draws: draw ? 1 : 0,
          },
        ];
      });

    if (games.length <= MAX_POINTS) {
      return {
        data: games.map((p, idx) => ({ ...p, idx })),
        gameCount: games.length,
        bucket: "game" as Bucket,
        key: `${timeClass}-${range}`,
      };
    }

    // Viele Partien: zusammenfassen (Rating am Ende des Zeitraums, Ø Game Rating).
    // Erst pro Tag, bei sehr vielen Tagen pro Woche bzw. Monat (sonst wird der Graph zäh)
    const tzOffset = new Date().getTimezoneOffset() * 60;
    let data: Point[] = [];
    let bucket: Bucket = "day";
    for (const [name, size] of BUCKETS) {
      bucket = name;
      const groups = new Map<number, Point & { grSum: number; grN: number }>();
      for (const p of games) {
        const key = Math.floor((p.endTime - tzOffset) / size);
        const d =
          groups.get(key) ?? { ...p, opponent: undefined, wins: 0, losses: 0, draws: 0, grSum: 0, grN: 0 };
        d.endTime = p.endTime;
        d.rating = p.rating;
        d.wins += p.wins;
        d.losses += p.losses;
        d.draws += p.draws;
        if (p.gameRating) {
          d.grSum += p.gameRating;
          d.grN++;
        }
        groups.set(key, d);
      }
      data = [...groups.values()].map(({ grSum, grN, ...d }, idx) => ({
        ...d,
        idx,
        gameRating: grN ? Math.round(grSum / grN) : undefined,
      }));
      if (data.length <= MAX_POINTS) break;
    }
    return { data, gameCount: games.length, bucket, key: `${timeClass}-${range}` };
  }, [allGames, timeClass, me, reviewed, range, showGameRating]);

  // Während Monate nachladen den letzten fertigen Graphen stehen lassen,
  // statt ihn mehrmals neu aufzubauen bzw. durch "Loading" zu ersetzen
  const [shown, setShown] = useState(computed);
  useEffect(() => {
    if (!isLoading || !shown.data.length) setShown(computed);
  }, [computed, isLoading, shown.data.length]);
  const { data, gameCount, bucket } = shown;
  // Nur Einblend-Animation pro Ansicht; Datenupdates danach ohne Morph-Übergang
  const [animatedKey, setAnimatedKey] = useState<string>();
  const perDay = bucket !== "game";

  const ticks = useMemo(() => makeTimeTicks(data), [data]);
  const span = data.length ? data[data.length - 1].endTime - data[0].endTime : 0;
  const tickLabel = (t: number) =>
    new Date(t * 1000).toLocaleDateString(
      undefined,
      span > 540 * DAY
        ? { day: "numeric", month: "short", year: "numeric" }
        : span > 100 * DAY
          ? { month: "short", year: "2-digit" }
          : { day: "numeric", month: "short" }
    );

  // Y-Achse: runde Schritte passend zur Spanne (kurzer Zeitraum -> feiner)
  const { yDomain, yTicks } = useMemo(() => {
    const values = data.flatMap((d) => (d.gameRating ? [d.rating, d.gameRating] : [d.rating]));
    if (!values.length) return { yDomain: [0, 1] as [number, number], yTicks: undefined };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const spread = max - min;
    const step = spread > 900 ? 250 : spread > 400 ? 100 : spread > 150 ? 50 : 25;
    const lo = Math.floor((min - step / 2) / step) * step;
    const hi = Math.ceil((max + step / 2) / step) * step;
    const yTicks: number[] = [];
    for (let v = lo; v <= hi; v += step) yTicks.push(v);
    // Höchstens ~6 Beschriftungen
    const every = Math.ceil(yTicks.length / 6);
    return { yDomain: [lo, hi] as [number, number], yTicks: yTicks.filter((_, i) => i % every === 0) };
  }, [data]);

  if (!mainAccount) return null;

  const hasChart = data.length >= 2;
  const last = data.at(-1)?.rating;
  const diff = hasChart ? data[data.length - 1].rating - data[0].rating : 0;
  const hasGameRatings = showGameRating && data.some((d) => d.gameRating);
  const tc = TIME_CLASS_ICONS[timeClass];

  return (
    <Box sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)", borderRadius: 2, overflow: "hidden" }}>
      {/* Filterleiste */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        px={2.5}
        py={1.2}
        sx={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Mit vorgegebener Zeitkontrolle (Stats-Tab) filtert die Seite, nicht der Graph */}
        {!fixedTimeClass && (
          <ToggleButtonGroup size="small" exclusive value={timeClass} onChange={(_, v: TimeClass | null) => v && setPicked(v)}>
            {TIME_CLASSES.map((t) => (
              <ToggleButton key={t} value={t} sx={{ textTransform: "capitalize", gap: 0.6, px: 1.3, py: 0.3 }}>
                <Icon icon={TIME_CLASS_ICONS[t].icon} color={TIME_CLASS_ICONS[t].color} height={16} />
                {t}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        )}
        {!fixedRange && (
          <ToggleButtonGroup size="small" exclusive value={range} onChange={(_, v: Range | null) => v && setPickedRange(v)}>
            {RANGES.map((r) => (
              <ToggleButton key={r.value} value={r.value} sx={{ px: 1.3, py: 0.3 }}>
                {r.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        )}
        <ToggleButtonGroup
          size="small"
          exclusive
          value={showGameRating ? "gameRating" : null}
          onChange={(_, v: string | null) => setShowGameRating(v !== null)}
        >
          <ToggleButton
            value="gameRating"
            sx={{ px: 1.3, py: 0.3 }}
            title="Estimated from engine analysis of your analyzed games — not your account rating"
          >
            Estimated rating (from analyzed games)
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Box px={2.5} pt={2} pb={1.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
          <Stack direction="row" alignItems="center" gap={1.2}>
            <Icon icon={tc.icon} color={tc.color} height={34} />
            <Typography fontFamily={H} fontWeight={800} fontSize="1.7rem" sx={{ textTransform: "capitalize" }}>
              {timeClass}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="baseline" gap={1}>
            {last !== undefined && (
              <Typography fontFamily={H} fontWeight={800} fontSize="1.7rem">
                {last}
              </Typography>
            )}
            {hasChart && diff !== 0 && (
              <Typography
                fontFamily={H}
                fontWeight={800}
                fontSize="1rem"
                title={`${diff > 0 ? "+" : ""}${diff} over ${gameCount} games ${rangeInfo.text}`}
                sx={{ color: diff > 0 ? "#81b64c" : "#fa412d" }}
              >
                {diff > 0 ? "↑" : "↓"} {Math.abs(diff)}
              </Typography>
            )}
          </Stack>
        </Stack>

        <Stack direction="row" gap={2.5} mb={0.5} fontSize="0.78rem" sx={{ opacity: 0.8, visibility: hasChart ? "visible" : "hidden" }}>
          <span>
            {gameCount} games {rangeInfo.text}
          </span>
          <LegendItem color={RATING_COLOR} label="Account rating" line />
          {hasGameRatings && <LegendItem color={GAME_RATING_COLOR} label="Estimated rating (analyzed games)" />}
        </Stack>

        <Box
          height={230}
          sx={{
            borderRadius: 1.5,
            backgroundColor: "rgba(0,0,0,0.18)",
            opacity: isLoading && hasChart ? 0.55 : 1,
            transition: "opacity 200ms ease",
          }}
        >
          {!hasChart ? (
            <Stack height="100%" alignItems="center" justifyContent="center" gap={0.8} sx={{ opacity: 0.7 }}>
              <Icon icon="mdi:chart-line-variant" height={36} />
              <Typography fontWeight={700}>
                {isLoading
                  ? "Loading games…"
                  : data.length === 1
                    ? `Only 1 ${timeClass} game ${rangeInfo.text}`
                    : `No ${timeClass} games ${rangeInfo.text}`}
              </Typography>
              {!isLoading && <Typography fontSize="0.82rem">Pick another time control or a longer range.</Typography>}
            </Stack>
          ) : (
            <Box
              key={shown.key}
              height="100%"
              sx={{
                animation: "ratingFadeIn 200ms ease-out",
                "@keyframes ratingFadeIn": { from: { opacity: 0 }, to: { opacity: 1 } },
              }}
            >
            <RatingChart
              data={data}
              ticks={ticks}
              tickLabel={tickLabel}
              yDomain={yDomain}
              yTicks={yTicks}
              perDay={perDay}
              bucket={bucket}
              hasGameRatings={hasGameRatings}
              animate={animatedKey !== shown.key}
              onAnimationEnd={() => setAnimatedKey(shown.key)}
            />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

/** Schöne Zeit-Ticks: Jahresanfänge, Monatsanfänge oder Wochen je nach Spanne */
function makeTimeTicks(data: Point[]): number[] {
  if (data.length < 2) return [];
  const start = data[0].endTime * 1000;
  const end = data[data.length - 1].endTime * 1000;
  const days = (end - start) / 86400000;
  const ticks: number[] = [];
  const d = new Date(start);
  if (days > 540) {
    d.setMonth(0, 1);
    d.setHours(0, 0, 0, 0);
    for (d.setFullYear(d.getFullYear() + 1); d.getTime() <= end; d.setFullYear(d.getFullYear() + 1)) ticks.push(d.getTime());
  } else if (days > 100) {
    const step = days > 300 ? 2 : 1;
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    for (d.setMonth(d.getMonth() + 1); d.getTime() <= end; d.setMonth(d.getMonth() + step)) ticks.push(d.getTime());
  } else {
    const step = days > 45 ? 14 : 7;
    d.setHours(0, 0, 0, 0);
    for (d.setDate(d.getDate() + 1); d.getTime() <= end; d.setDate(d.getDate() + step)) ticks.push(d.getTime());
  }
  return ticks.map((t) => t / 1000);
}

function LegendItem({ color, label, line }: { color: string; label: string; line?: boolean }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.8}>
      <Box
        sx={
          line
            ? { width: 16, height: 2, borderRadius: 1, backgroundColor: color }
            : { width: 9, height: 9, borderRadius: "50%", backgroundColor: color }
        }
      />
      {label}
    </Stack>
  );
}
