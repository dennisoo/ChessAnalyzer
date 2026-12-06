import { TooltipProps } from "recharts";
import { ChartItemData } from "./types";
import { getLineEvalLabel } from "@/lib/chess";

export default function CustomTooltip({
  active,
  payload,
}: TooltipProps<number, number>) {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload as ChartItemData;
  const n = Math.ceil(data.moveNb / 2);
  const prefix = data.moveNb === 0 ? "Start" : (data.label ?? `${n}${data.moveNb % 2 ? "." : "..."} ${data.san ?? ""}`);

  return (
    <div
      style={{
        color: "#fff",
        fontSize: 12,
        fontWeight: 700,
        textShadow: "0 1px 3px rgba(0,0,0,0.8)",
        whiteSpace: "nowrap",
        padding: "0 6px",
      }}
    >
      {prefix} <span style={{ opacity: 0.85 }}>{getLineEvalLabel(data)}</span>
    </div>
  );
}
