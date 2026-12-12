import { Stack, useMediaQuery } from "@mui/material";
import { useAtomValue } from "jotai";
import { boardAtom } from "../states";
import { useChessActions } from "@/hooks/useChessActions";
import FlipBoardButton from "./flipBoardButton";
import NextMoveButton from "./nextMoveButton";
import GoToLastPositionButton from "./goToLastPositionButton";
import SaveButton from "./saveButton";
import { useArrowKeyStepping } from "./useArrowKeyStepping";
import { ToolbarButton } from "@/components/ToolbarButton";
import { CopyPgnButton } from "./copyPgnButton";
import { isPhone } from "@/lib/phone";

export default function PanelToolBar() {
  const board = useAtomValue(boardAtom);
  const { resetToStartingPosition: resetBoard, undoMove: undoBoardMove } =
    useChessActions(boardAtom);

  const boardHistory = board.history();

  useArrowKeyStepping();

  const isSm = useMediaQuery((theme) => theme.breakpoints.up("sm"));
  const isSmOrGreater = isSm || isPhone(); // phone: one row of seven tiles

  return (
    <>
      <Stack
        direction="row"
        justifyContent="space-around"
        alignItems="center"
        width="100%"
        minWidth={0}
        // buttons carry 20px side padding (~64px each); let them shrink to fit narrow panels
        sx={{ "& .MuiIconButton-root": { px: "clamp(2px, 1vw, 20px)" } }}
      >
        {isSmOrGreater && <FlipBoardButton />}

        <ToolbarButton
          tooltip="Reset board"
          onClick={() => resetBoard()}
          icon="ri:skip-back-line"
          disabled={boardHistory.length === 0}
        />

        <ToolbarButton
          tooltip="Go to previous move"
          onClick={() => undoBoardMove()}
          icon="ri:arrow-left-s-line"
          disabled={boardHistory.length === 0}
          iconHeight={30}
        />

        <NextMoveButton />

        <GoToLastPositionButton />

        {isSmOrGreater && (
          <>
            <CopyPgnButton />
            <SaveButton />
          </>
        )}
      </Stack>

      {!isSmOrGreater && (
        <Stack
          direction="row"
          justifyContent="space-around"
          alignItems="center"
          width="100%"
        >
          <FlipBoardButton />
          <CopyPgnButton />
          <SaveButton />
        </Stack>
      )}
    </>
  );
}
