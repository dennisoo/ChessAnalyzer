import { MoveClassification } from "@/types/enums";

export interface ChartItemData {
  moveNb: number;
  /** squashed eval in [-1, 1] (White positive) */
  value: number;
  san?: string;
  /** Move number + SAN, e.g. "12... Nf6" */
  label?: string;
  cp?: number;
  mate?: number;
  moveClassification?: MoveClassification;
}
