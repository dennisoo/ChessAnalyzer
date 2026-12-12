import { Box, Stack } from "@mui/material";
import CoachBubble from "./coachBubble";
import EngineLines from "../panelBody/analysisTab/engineLines";
import MovesPanel from "../panelBody/classificationTab/movesPanel";
import GraphTab from "../panelBody/graphTab";
import PanelToolBar from "../panelToolbar";
import { isPhone, phoneBarSx } from "@/lib/phone";
import RepertoireRow from "@/sections/training/repertoire/analysisRow";

/** Steuerung mit gleich breiten Kacheln, die in die Box passen */
export const toolbarTilesSx = {
  "& > .MuiStack-root": {
    gap: "6px !important",
    justifyContent: "space-between !important",
  },
  "& > .MuiStack-root > *": { flex: "1 1 0", minWidth: 0 },
  "& .MuiIconButton-root": {
    width: "100% !important",
    px: "0 !important",
    borderRadius: "6px !important",
    background: "var(--ca-button-secondary)",
    boxShadow: "0 3px 0 0 var(--ca-button-secondary-shadow)",
    "&:hover": { background: "var(--ca-hover)" },
  },
};

/** Zug-für-Zug-Ansicht */
export default function ReviewMoves() {
  const phone = isPhone();
  return (
    <Stack width="100%" flexGrow={1} gap={1.5} minHeight={0}>
      <CoachBubble />

      <EngineLines size={12} />

      <RepertoireRow />

      <Box flexGrow={1} minHeight={0} height={phone ? 220 : undefined} display="flex" overflow="hidden">
        <MovesPanel size={12} />
      </Box>

      <GraphTab sx={{ height: "5.5rem", minHeight: "5.5rem" }} />

      <Box sx={phone ? { ...toolbarTilesSx, ...phoneBarSx, py: 1 } : toolbarTilesSx}>
        <PanelToolBar />
      </Box>
    </Stack>
  );
}
