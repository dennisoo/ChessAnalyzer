import {
  Area,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Box, Typography } from "@mui/material";
import { Bucket, GAME_RATING_COLOR, Point, RATING_COLOR } from "./ratingGraph";

export default function RatingChart({
  data,
  ticks,
  tickLabel,
  yDomain,
  yTicks,
  perDay,
  bucket,
  hasGameRatings,
  animate,
  onAnimationEnd,
}: {
  data: Point[];
  ticks: number[];
  tickLabel: (t: number) => string;
  yDomain: [number, number];
  yTicks?: number[];
  perDay: boolean;
  bucket: Bucket;
  hasGameRatings: boolean;
  animate: boolean;
  onAnimationEnd: () => void;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 14, right: 14, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id="ratingFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={RATING_COLOR} stopOpacity={0.45} />
            <stop offset="100%" stopColor={RATING_COLOR} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
        <XAxis
          dataKey="endTime"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          ticks={ticks}
          tickFormatter={tickLabel}
          tick={{ fill: "currentColor", opacity: 0.6, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          minTickGap={24}
        />
        <YAxis
          domain={yDomain}
          ticks={yTicks}
          allowDecimals={false}
          tick={{ fill: "currentColor", opacity: 0.6, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={44}
        />
        <Tooltip content={<RatingTooltip perDay={perDay} bucket={bucket} />} cursor={{ stroke: "rgba(255,255,255,0.3)", strokeDasharray: "3 3" }} />
        <Area
          dataKey="rating"
          type="linear"
          stroke={RATING_COLOR}
          strokeWidth={2}
          fill="url(#ratingFill)"
          dot={false}
          activeDot={{ r: 5, stroke: "#1a1a19", strokeWidth: 2, fill: RATING_COLOR }}
          isAnimationActive={animate}
          onAnimationEnd={onAnimationEnd}
        />
        {hasGameRatings && (
          <Scatter
            dataKey="gameRating"
            fill={GAME_RATING_COLOR}
            stroke="#1a1a19"
            strokeWidth={2}
            shape="circle"
            isAnimationActive={false}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function RatingTooltip({
  active,
  payload,
  perDay,
  bucket,
}: {
  active?: boolean;
  payload?: { payload: Point }[];
  perDay?: boolean;
  bucket?: Bucket;
}) {
  const p = payload?.[0]?.payload;
  if (!active || !p) return null;
  const day = new Date(p.endTime * 1000).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const date =
    bucket === "week"
      ? `Week of ${day}`
      : bucket === "month"
        ? new Date(p.endTime * 1000).toLocaleDateString(undefined, { month: "long", year: "numeric" })
        : day;
  const n = p.wins + p.losses + p.draws;
  return (
    <Box sx={{ px: 1.5, py: 1, borderRadius: 1.5, backgroundColor: "#1f1e1c", color: "#fff", fontSize: "0.8rem" }}>
      <Typography fontWeight={800} fontSize="0.85rem">
        {perDay
          ? `${date} · ${n} game${n === 1 ? "" : "s"} (${p.wins}W ${p.losses}L ${p.draws}D)`
          : `${date} · vs ${p.opponent} (${p.wins ? "Win" : p.losses ? "Loss" : "Draw"})`}
      </Typography>
      <Box>Account rating: {p.rating}</Box>
      {p.gameRating && (
        <>
          <Box>{perDay ? "Avg. estimated rating" : "Estimated rating"}: {p.gameRating}</Box>
          <Box sx={{ opacity: 0.65, fontSize: "0.72rem" }}>
            Estimated from engine analysis of {perDay ? "these games" : "this game"} — not your account rating
          </Box>
        </>
      )}
    </Box>
  );
}
