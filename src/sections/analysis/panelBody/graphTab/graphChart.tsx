import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import CustomTooltip from "./tooltip";
import { ChartItemData } from "./types";
import CustomDot, { HoverDot } from "./dot";

export default function GraphChart({
  chartData,
  boardMoveColor,
  currentMoveIdx,
  onSelect,
}: {
  chartData: ChartItemData[];
  boardMoveColor: string;
  currentMoveIdx?: number;
  onSelect: (moveNb: number) => void;
}) {
  return (
  <ResponsiveContainer width="100%" height="100%">
    <AreaChart
      data={chartData}
      margin={{ top: 0, left: 0, right: 0, bottom: 0 }}
      onClick={(e) => {
        const payload = e?.activePayload?.[0]?.payload as
          | ChartItemData
          | undefined;
        if (!payload) return;

        onSelect(payload.moveNb);
      }}
      style={{ cursor: "pointer" }}
    >
      <XAxis dataKey="moveNb" hide type="number" domain={[0, "dataMax"]} />
      <YAxis domain={[-1, 1]} hide />
      <Tooltip
        content={<CustomTooltip />}
        isAnimationActive={false}
        cursor={{ stroke: "#fff", strokeWidth: 1, strokeOpacity: 0.5 }}
        position={{ y: 2 }}
        wrapperStyle={{ pointerEvents: "none", outline: "none" }}
      />
      {/* White fills up to the curve; the dark panel shows where Black is better */}
      <Area
        type="monotone"
        dataKey="value"
        baseValue={-1}
        stroke="#9a9894"
        strokeWidth={1}
        fill="#ffffff"
        fillOpacity={1}
        dot={<CustomDot />}
        activeDot={<HoverDot />}
        isAnimationActive={false}
      />
      <ReferenceLine
        y={0}
        stroke="grey"
        strokeWidth={1}
        strokeOpacity={0.4}
      />
      {/* at the start position the marker would sit on the left edge as a stray line */}
      {!!currentMoveIdx && <ReferenceLine
        x={currentMoveIdx}
        stroke={boardMoveColor}
        strokeWidth={1.5}
        strokeOpacity={0.9}
      />}
    </AreaChart>
  </ResponsiveContainer>
  );
}
