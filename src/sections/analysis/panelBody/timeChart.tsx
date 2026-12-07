import { Box, Stack, Typography } from "@mui/material";
import { useAtomValue } from "jotai";
import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { boardAtom, currentPositionAtom, gameAtom } from "../states";
import { useChessActions } from "@/hooks/useChessActions";
import { formatMoveTime, getClockLine, getMoveTimes } from "@/lib/moveTimes";

const WHITE = "#ecebe7";
const BLACK = "#9a968f";
const CURRENT = "#7cc04b";

interface Point {
  moveNb: number;
  w?: number;
  b?: number;
  /** "24. Ra1" for the move that led here */
  label?: string;
}

interface SideStats {
  name: string;
  total: number;
  longest?: { ms: number; label: string };
}

/** "3:00", "0:45" for the axis and tooltip */
const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s >= 3600
    ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
    : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Remaining clock of both players over the game (one line each): time trouble and who
 * was ahead on the clock at a glance. Click jumps to the move.
 */
export default function TimeChart() {
  const game = useAtomValue(gameAtom);
  const currentMoveIdx = useAtomValue(currentPositionAtom).currentMoveIdx;
  const { goToMove } = useChessActions(boardAtom);

  const { data, stats, max } = useMemo(() => {
    const headers = game.getHeaders();
    const stats: Record<"w" | "b", SideStats> = {
      w: { name: headers.White || "White", total: 0 },
      b: { name: headers.Black || "Black", total: 0 },
    };
    const line = getClockLine(game);
    if (!line.length) return { data: [] as Point[], stats, max: 0 };
    const history = game.history({ verbose: true });
    const times = getMoveTimes(game);
    const data: Point[] = line.map((p) => {
      const m = history[p.moveNb - 1];
      return m ? { ...p, label: `${m.before.split(" ")[5]}${m.color === "w" ? "." : "..."} ${m.san}` } : p;
    });
    history.forEach((m, i) => {
      const ms = times[i] ?? 0;
      const side = stats[m.color];
      side.total += ms;
      if (!side.longest || ms > side.longest.ms) side.longest = { ms, label: data[i + 1].label! };
    });
    const max = Math.max(...line.flatMap((p) => [p.w ?? 0, p.b ?? 0]), 1000);
    return { data, stats, max };
  }, [game]);

  if (!data.length) return null;

  return (
    <Stack gap={0.75}>
      <SectionTitle>Clock</SectionTitle>
      <Box height="8rem" sx={{ background: "var(--ca-panel-alt)", borderRadius: "15px", overflow: "hidden", pt: 1.25, pr: 1.5, pb: 0.5 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 4, left: 0, right: 0, bottom: 0 }}
            onClick={(e) => {
              const p = e?.activePayload?.[0]?.payload as Point | undefined;
              if (p) goToMove(p.moveNb, game);
            }}
            style={{ cursor: "pointer" }}
          >
            <CartesianGrid vertical={false} stroke="#ffffff" strokeOpacity={0.08} />
            <XAxis
              dataKey="moveNb"
              type="number"
              domain={[0, "dataMax"]}
              tickFormatter={(ply: number) => String(Math.ceil(ply / 2))}
              ticks={moveTicks(data.length - 1)}
              tick={{ fill: "#ffffff", fillOpacity: 0.55, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              height={18}
            />
            <YAxis
              domain={[0, max]}
              ticks={[0, max / 2, max]}
              tickFormatter={fmtClock}
              tick={{ fill: "#ffffff", fillOpacity: 0.55, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "#ffffff", strokeOpacity: 0.35 }}
              position={{ y: 0 }}
              wrapperStyle={{ pointerEvents: "none", outline: "none" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as Point;
                return (
                  <div style={{ color: "#fff", fontSize: 12, fontWeight: 700, textShadow: "0 1px 3px rgba(0,0,0,0.9)", whiteSpace: "nowrap", padding: "0 6px" }}>
                    {p.label ?? "Start"} · {fmtClock(p.w ?? 0)} / {fmtClock(p.b ?? 0)}
                  </div>
                );
              }}
            />
            {!!currentMoveIdx && <ReferenceLine x={currentMoveIdx} stroke={CURRENT} strokeWidth={1.5} />}
            <Line dataKey="w" stroke={WHITE} strokeWidth={2.2} dot={false} activeDot={{ r: 3 }} isAnimationActive={false} connectNulls />
            <Line dataKey="b" stroke={BLACK} strokeWidth={2.2} strokeDasharray="5 3" dot={false} activeDot={{ r: 3 }} isAnimationActive={false} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </Box>
      <Stack gap={0.4} px={0.5}>
        <SideRow color={WHITE} stats={stats.w} />
        <SideRow color={BLACK} dashed stats={stats.b} />
      </Stack>
    </Stack>
  );
}

/** Ply positions of every 10th move (or every 5th in short games) */
const moveTicks = (plies: number) => {
  const step = plies > 60 ? 10 : 5;
  const ticks = [];
  for (let move = step; move * 2 - 1 <= plies; move += step) ticks.push(move * 2 - 1);
  return ticks;
};

export const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Typography fontSize="0.85rem" fontWeight={700} pl={0.5} sx={{ opacity: 0.8, letterSpacing: "0.02em" }}>
    {children}
  </Typography>
);

const SideRow = ({ color, dashed, stats }: { color: string; dashed?: boolean; stats: SideStats }) => (
  <Stack direction="row" alignItems="center" gap={1} fontSize="0.8rem" minWidth={0}>
    <Box
      width={16}
      height={0}
      flexShrink={0}
      sx={{ borderTop: `2.5px ${dashed ? "dashed" : "solid"} ${color}` }}
    />
    <Typography fontSize="inherit" fontWeight={700} noWrap sx={{ minWidth: 0, flexShrink: 1 }}>
      {stats.name}
    </Typography>
    <Typography fontSize="inherit" noWrap sx={{ opacity: 0.75, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
      {formatMoveTime(stats.total)} used
      {stats.longest && stats.longest.ms > 0 && ` · longest ${formatMoveTime(stats.longest.ms)} (${stats.longest.label})`}
    </Typography>
  </Stack>
);
