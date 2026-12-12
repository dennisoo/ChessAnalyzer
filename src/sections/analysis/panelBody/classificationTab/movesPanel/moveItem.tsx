import { isPhone } from "@/lib/phone";
import { MoveClassification } from "@/types/enums";
import { Grid2 as Grid, Typography } from "@mui/material";
import Image from "next/image";
import { atom, useAtomValue, useStore } from "jotai";
import { boardAtom, currentPositionAtom, fastSteppingAtom, gameAtom } from "../../../states";
import { useChessActions } from "@/hooks/useChessActions";
import { memo, useEffect, useMemo } from "react";
import { isInViewport } from "@/lib/helpers";
import { CLASSIFICATION_COLORS } from "@/constants";
import PrettyMoveSan from "@/components/prettyMoveSan";

interface Props {
  san: string;
  moveClassification?: MoveClassification;
  moveIdx: number;
  moveColor: "w" | "b";
  /** time spent on the move, e.g. "3.4s" */
  time?: string;
  width?: string;
}

function MoveItem({ san, moveClassification, moveIdx, moveColor, time, width = "5rem" }: Props) {
  const game = useAtomValue(gameAtom);
  const store = useStore(); // board erst beim Klick lesen: sonst rendern alle Zuege bei jedem Schritt neu
  const { goToMove } = useChessActions(boardAtom);
  // Abgeleitetes Atom: re-rendert nur, wenn sich "ist aktueller Zug" ändert
  const isCurrentAtom = useMemo(
    () => atom((get) => get(currentPositionAtom)?.currentMoveIdx === moveIdx),
    [moveIdx]
  );
  const isCurrentMove = useAtomValue(isCurrentAtom);
  const color = getMoveColor(moveClassification);

  useEffect(() => {
    if (!isCurrentMove) return;
    const moveItem = document.getElementById(`move-${moveIdx}`);
    if (!moveItem) return;

    const movePanel = document.getElementById("moves-panel");
    if (!movePanel || !isInViewport(movePanel)) return;

    // beim Halten einer Pfeiltaste kein Smooth-Scroll (sonst Dauer-Layout pro Zug)
    const behavior = store.get(fastSteppingAtom) ? "auto" : "smooth";
    const panel = moveItem.closest("#moves-panel");
    if (isPhone() && panel) {
      // Phone: the list is part of a scrolling page; move only the list, the board stays in view
      const offset = moveItem.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      panel.scrollBy({ behavior, top: offset - panel.clientHeight / 2 });
    } else moveItem.scrollIntoView({ behavior, block: "center" });
  }, [isCurrentMove, moveIdx, store]);

  const handleClick = () => {
    if (isCurrentMove) return;
    const gameToUse = game.moveNumber() > 1 ? game : store.get(boardAtom);
    goToMove(moveIdx, gameToUse);
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      gap={1}
      width={width}
      wrap="nowrap"
      onClick={handleClick}
      paddingY={0.5}
      sx={(theme) => ({
        cursor: isCurrentMove ? undefined : "pointer",
        backgroundColor:
          isCurrentMove && theme.palette.mode === "dark"
            ? "var(--ca-hover)"
            : undefined,
        border:
          isCurrentMove && theme.palette.mode === "light"
            ? "1px solid #424242"
            : undefined,
        borderRadius: 1,
      })}
      id={`move-${moveIdx}`}
    >
      {color && (
        <Image
          src={`/icons/classification/${moveClassification}.svg`}
          alt="move-icon"
          width={14}
          height={14}
          style={{
            maxWidth: "3.5vw",
            maxHeight: "3.5vw",
          }}
        />
      )}

      <PrettyMoveSan
        san={san}
        color={moveColor}
        typographyProps={{ fontSize: "0.9rem" }}
      />

      {time && (
        <Typography component="span" fontSize="0.72rem" sx={{ opacity: 0.6, fontVariantNumeric: "tabular-nums" }}>
          {time}
        </Typography>
      )}
    </Grid>
  );
}

export default memo(MoveItem);

const getMoveColor = (moveClassification?: MoveClassification) => {
  if (
    !moveClassification ||
    moveClassificationsToIgnore.includes(moveClassification)
  ) {
    return undefined;
  }

  return CLASSIFICATION_COLORS[moveClassification];
};

const moveClassificationsToIgnore: MoveClassification[] = [
  MoveClassification.Good,
  MoveClassification.Excellent,
  MoveClassification.Forced,
];
