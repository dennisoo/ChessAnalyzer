import { DotProps } from "recharts";
import { ChartItemData } from "./types";
import { CLASSIFICATION_COLORS } from "@/constants";
import { MoveClassification } from "@/types/enums";

export const KEY_MOMENTS: MoveClassification[] = [
  MoveClassification.Brilliant,
  MoveClassification.Great,
  MoveClassification.Miss,
  MoveClassification.Mistake,
  MoveClassification.Blunder,
];

/** Small plain dot for key moments only; renders nothing otherwise. */
export default function CustomDot({
  cx,
  cy,
  payload,
}: DotProps & { payload?: ChartItemData }) {
  const c = payload?.moveClassification;
  if (!c || !KEY_MOMENTS.includes(c) || cx === undefined || cy === undefined) {
    return <g />;
  }
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill={CLASSIFICATION_COLORS[c]}
    />
  );
}

/** Hover marker on the curve. */
export function HoverDot({ cx, cy }: DotProps) {
  if (cx === undefined || cy === undefined) return <g />;
  return <circle cx={cx} cy={cy} r={5} fill="#fff" />;
}
