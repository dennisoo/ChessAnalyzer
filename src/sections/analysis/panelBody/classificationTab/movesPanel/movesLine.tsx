import { MoveClassification } from "@/types/enums";
import { Box, Grid2 as Grid, Typography } from "@mui/material";
import { memo } from "react";
import MoveItem from "./moveItem";

interface Props {
  moves: ({ san: string; moveClassification?: MoveClassification; moveIdx: number; moveColor: "w" | "b" } | undefined)[];
  moveNb: number;
}

function MovesLine({ moves, moveNb }: Props) {
  return (
    <Grid
      container
      justifyContent="space-evenly"
      alignItems="center"
      wrap="nowrap"
      size={12}
    >
      <Typography width="2rem" fontSize="0.9rem">
        {moveNb}.{moves[0] ? "" : ".."}
      </Typography>

      {moves[0] ? <MoveItem {...moves[0]} /> : <Box width="5rem" />}

      {moves[1] ? (
        <MoveItem {...moves[1]} />
      ) : (
        <Box width="5rem" />
      )}
    </Grid>
  );
}

export default memo(MovesLine);
