import { useAtomValue } from "jotai";
import {
  boardAtom,
  boardOrientationAtom,
  currentPositionAtom,
  fastSteppingAtom,
  gameAtom,
  showBestMoveArrowAtom,
  showNextBestMoveArrowAtom,
  showPlayerMoveIconAtom,
} from "../states";
import { useMemo } from "react";
import { useScreenSize } from "@/hooks/useScreenSize";
import { getTitleBarHeight } from "@/lib/desktop";
import { isPhone } from "@/lib/phone";
import { phoneBoardSize } from "@/components/phone/phoneScreen";
import { Color } from "@/types/enums";
import Board from "@/components/board";
import { usePlayersData } from "@/hooks/usePlayersData";

export default function BoardContainer() {
  const screenSize = useScreenSize();
  const boardOrientation = useAtomValue(boardOrientationAtom);
  const showBestMoveArrow = useAtomValue(showBestMoveArrowAtom);
  const showNextBestMoveArrow = useAtomValue(showNextBestMoveArrowAtom);
  const { white, black } = usePlayersData(gameAtom);
  const fastStepping = useAtomValue(fastSteppingAtom);

  const boardSize = useMemo(() => {
    const width = screenSize.width;
    const height = screenSize.height;

    if (isPhone()) return phoneBoardSize();

    // 1200 is the lg layout breakpoint
    if (window?.innerWidth < 1200) {
      return Math.min(width, height - 150);
    }

    // Vertikal: Spielerzeilen (2x40) + Abstände (24) + Rand (24) - Eval-Bar-Breite (48)
    const fullHeight = window.innerHeight - getTitleBarHeight();
    return Math.min(width - 520 - 24, fullHeight - 84);
  }, [screenSize]);

  return (
    <Board
      id="AnalysisBoard"
      boardSize={boardSize}
      canPlay={true}
      gameAtom={boardAtom}
      whitePlayer={white}
      blackPlayer={black}
      boardOrientation={boardOrientation ? Color.White : Color.Black}
      currentPositionAtom={currentPositionAtom}
      showBestMoveArrow={showBestMoveArrow}
      showNextBestMoveArrow={showNextBestMoveArrow}
      showPlayerMoveIconAtom={showPlayerMoveIconAtom}
      showEvaluationBar={true}
      animationDuration={fastStepping ? 0 : undefined}
    />
  );
}
