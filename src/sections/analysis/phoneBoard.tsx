import { useMemo, useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { Box, Stack } from "@mui/material";
import PhoneScreen, { PhoneDrawer, PhoneTitle, PhoneTool } from "@/components/phone/phoneScreen";
import MoveStrip from "@/components/phone/moveStrip";
import { useChessActions } from "@/hooks/useChessActions";
import OpeningExplorer from "@/sections/analysisBoard/openingExplorer";
import RepertoireRow from "@/sections/training/repertoire/analysisRow";
import { BigBtn } from "@/sections/training/puzzleBoard";
import Board from "./board";
import EngineLines from "./panelBody/analysisTab/engineLines";
import MovesPanel, { useMoveRows } from "./panelBody/classificationTab/movesPanel";
import GraphTab from "./panelBody/graphTab";
import { CopyPgnButton } from "./panelToolbar/copyPgnButton";
import { useNextMove } from "./panelToolbar/nextMoveButton";
import SaveButton from "./panelToolbar/saveButton";
import { useArrowKeyStepping } from "./panelToolbar/useArrowKeyStepping";
import CoachBubble from "./review/coachBubble";
import { boardAtom, boardOrientationAtom, gameAtom } from "./states";

/** Phone: the board of the game review and of the sandbox as one fixed screen */
export default function PhoneBoard({ title, emptyText, onBack, onSetup }: {
  title: string;
  emptyText?: string;
  onBack?: () => void;
  /** Sandbox: opens the position editor, also turns on the explorer */
  onSetup?: () => void;
}) {
  const [top, setTop] = useState<"coach" | "lines" | "explorer">("coach");
  const [details, setDetails] = useState(false);
  const game = useAtomValue(gameAtom);
  const board = useAtomValue(boardAtom);
  const setOrientation = useSetAtom(boardOrientationAtom);
  const { goToMove, undoMove, resetToStartingPosition } = useChessActions(boardAtom);
  const next = useNextMove();
  useArrowKeyStepping();

  const rows = useMoveRows();
  const moves = useMemo(
    () => rows?.flatMap((r) => r.moves.flatMap((m) => (m ? [{ san: m.san, color: m.moveColor, rating: m.moveClassification, moveNb: r.moveNb }] : []))) ?? [],
    [rows]
  );
  const history = board.history();
  const main = game.history();
  // first move that differs from the game: the user plays a variation
  const fork = main.length ? history.findIndex((san, i) => san !== main[i]) : -1;
  const toggle = (t: typeof top) => setTop(top === t ? "coach" : t);

  return (
    <PhoneScreen
      title={<PhoneTitle>{title}</PhoneTitle>}
      onBack={onBack}
      coach={
        top === "explorer" ? (
          <OpeningExplorer />
        ) : (
          <Box mt="auto" py={0.5}>
            {top === "lines" ? <EngineLines size={12} /> : <CoachBubble emptyText={emptyText} />}
          </Box>
        )
      }
      board={<Board />}
      strip={
        <MoveStrip
          moves={moves}
          current={fork < 0 ? history.length : fork}
          onPick={(ply) => goToMove(ply, main.length ? game : board)}
          onPrev={history.length ? () => undoMove() : undefined}
          onNext={next}
        />
      }
      footer={
        <>
          <PhoneTool icon="mdi:chart-timeline-variant" label="Lines" active={top === "lines"} onClick={() => toggle("lines")} />
          {onSetup && <PhoneTool icon="mdi:book-open-page-variant" label="Explorer" active={top === "explorer"} onClick={() => toggle("explorer")} />}
          {onSetup && <PhoneTool icon="mdi:chess-queen" label="Setup" onClick={onSetup} />}
          <PhoneTool icon="mdi:format-list-bulleted" label="Moves" active={details} onClick={() => setDetails(true)} />
          <PhoneTool icon="eva:flip-fill" label="Flip" onClick={() => setOrientation((o) => !o)} />
          {!onSetup &&
            (fork >= 0 ? (
              <BigBtn onClick={() => (fork ? goToMove(fork, game) : resetToStartingPosition())}>To game</BigBtn>
            ) : next ? (
              <BigBtn onClick={next}>Next</BigBtn>
            ) : (
              <BigBtn onClick={onBack}>Finish</BigBtn>
            ))}
          <PhoneDrawer open={details} onClose={() => setDetails(false)}>
            {!onSetup && <RepertoireRow />}
            <Box height="40dvh" display="flex" overflow="hidden">
              <MovesPanel size={12} />
            </Box>
            <GraphTab sx={{ height: "5.5rem", minHeight: "5.5rem" }} />
            <Stack direction="row" justifyContent="center" gap={1}>
              <CopyPgnButton />
              <SaveButton />
            </Stack>
          </PhoneDrawer>
        </>
      }
    />
  );
}
