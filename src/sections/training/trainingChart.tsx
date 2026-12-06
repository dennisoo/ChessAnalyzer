import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const COLOR = "#3d9acb";

export default function TrainingChart({
  data,
  yDomain,
  yTicks,
}: {
  data: { i: number; t: number; r: number }[];
  yDomain: number[];
  yTicks: number[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 5, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="trainRating" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLOR} stopOpacity={0.5} />
            <stop offset="100%" stopColor={COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="i"
          type="number"
          domain={["dataMin", "dataMax"]}
          allowDecimals={false}
          tickFormatter={(i) => {
            const t = data[i as number]?.t;
            return t ? new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
          }}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.6 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={yDomain}
          ticks={yTicks}
          width={40}
          tickFormatter={(v) => String(Math.round(v))}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.6 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ background: "var(--ca-panel)", border: "none", borderRadius: 6 }}
          labelFormatter={(i) => {
            const t = data[i as number]?.t;
            return t ? `Puzzle ${(i as number) + 1} · ${new Date(t).toLocaleDateString()}` : "";
          }}
          formatter={(v) => [Math.round(v as number), "Rating"]}
        />
        <Area type="linear" dataKey="r" stroke={COLOR} strokeWidth={2.5} fill="url(#trainRating)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
