import { Box, Grid2 as Grid, Grid2Props as GridProps } from "@mui/material";
import { useAtomValue } from "jotai";
import dynamic from "next/dynamic";
import {
  boardAtom,
  currentPositionAtom,
  gameAtom,
  gameEvalAtom,
} from "../../states";
import { useMemo } from "react";
import { ChartItemData } from "./types";
import { PositionEval } from "@/types/eval";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useChessActions } from "@/hooks/useChessActions";

const GraphChart = dynamic(() => import("./graphChart"), {
  ssr: false,
  loading: () => null, // parent Box has a fixed height
});

export default function GraphTab(props: GridProps) {
  const gameEval = useAtomValue(gameEvalAtom);
  const currentPosition = useAtomValue(currentPositionAtom);
  const { goToMove } = useChessActions(boardAtom);
  const game = useAtomValue(gameAtom);

  const chartData: ChartItemData[] = useMemo(() => {
    const moves = game.history({ verbose: true });
    return (
      gameEval?.positions.map((p, i) => {
        const m = moves[i - 1];
        // "12. Nf3" / "12... Nf6" from the move's own FEN, so games set up from a FEN number correctly
        const label = m && `${m.before.split(" ")[5]}${m.color === "w" ? "." : "..."} ${m.san}`;
        return { ...formatEvalToChartData(p, i), san: m?.san, label };
      }) ?? []
    );
  }, [gameEval, game]);

  const boardMoveColor = currentPosition.eval?.moveClassification
    ? CLASSIFICATION_COLORS[currentPosition.eval.moveClassification]
    : "grey";

  if (!gameEval) return null;

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      minHeight="min(10rem, 8vh)"
      height={{ xs: "8rem", lg: "none" }}
      maxHeight="10rem"
      {...props}
      sx={props.hidden ? { display: "none" } : props.sx}
      size={12}
    >
      <Box
        height="100%"
        width={{ xs: "100%", lg: "90%" }}
        sx={{
          background: "var(--ca-panel-alt)",
          borderRadius: "15px",
          overflow: "hidden",
        }}
      >
        <GraphChart
          chartData={chartData}
          boardMoveColor={boardMoveColor}
          currentMoveIdx={currentPosition.currentMoveIdx}
          onSelect={(moveNb) => goToMove(moveNb, game)}
        />
      </Box>
    </Grid>
  );
}

// win%-style squash: +-10 pawns ~ +-0.92, mate = full height
const squash = (cp: number) => 2 / (1 + Math.exp(-0.004 * cp)) - 1;

const formatEvalToChartData = (
  position: PositionEval,
  index: number
): ChartItemData => {
  const line = position.lines[0];
  const item: ChartItemData = {
    moveNb: index,
    value: 0,
    cp: line.cp,
    mate: line.mate,
    moveClassification: position.moveClassification,
  };
  if (line.mate) return { ...item, value: line.mate > 0 ? 1 : -1 };
  if (line.cp) return { ...item, value: squash(line.cp) };
  return item;
};
