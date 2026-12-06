import { useMemo } from "react";
import { atom, PrimitiveAtom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import Board from "@/components/board";
import { useScreenSize } from "@/hooks/useScreenSize";
import { Color } from "@/types/enums";
import type { ArrowPair } from "../types";
import { puzzleBoardSize, trainingTopAtom } from "../../puzzleBoard";

const WHITE = { name: "White" };
const BLACK = { name: "Black" };

/** Own game atom per position (the Board plays user moves into it) */
export function useStepBoard(fen: string) {
  const gameAtom = useMemo(() => atom(new Chess(fen)), [fen]);
  return { gameAtom, game: useAtomValue(gameAtom), setGame: useSetAtom(gameAtom) };
}

export const colorOf = (fen: string) => (fen.split(" ")[1] === "w" ? Color.White : Color.Black);

/** Board at the shared training size, oriented to the side to move */
export function StepBoard({
  fen,
  gameAtom,
  canPlay = false,
  arrows,
  marks,
  orientation,
}: {
  fen: string;
  gameAtom: PrimitiveAtom<Chess>;
  canPlay?: boolean;
  arrows?: ArrowPair[];
  marks?: (string | [string, string])[];
  /** Default: the side to move */
  orientation?: Color;
}) {
  const boardSize = puzzleBoardSize(useScreenSize(), useAtomValue(trainingTopAtom));
  const color = colorOf(fen);
  return (
    <Board
      id="LessonBoard"
      canPlay={canPlay ? color : false}
      gameAtom={gameAtom}
      boardSize={boardSize}
      whitePlayer={WHITE}
      blackPlayer={BLACK}
      boardOrientation={orientation ?? color}
      hideCapturedPieces
      extraArrows={arrows as Arrow[] | undefined}
      markSquares={marks}
      animationDuration={200}
    />
  );
}
