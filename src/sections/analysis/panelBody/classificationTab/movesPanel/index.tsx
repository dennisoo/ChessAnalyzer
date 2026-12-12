import { Grid2 as Grid } from "@mui/material";
import MovesLine from "./movesLine";
import { useMemo } from "react";
import { atom, useAtomValue } from "jotai";
import { boardAtom, gameAtom, gameEvalAtom } from "../../../states";
import { formatMoveTime, getMoveTimes } from "@/lib/moveTimes";

// Brett-Züge nur, wenn keine Partie geladen ist; sonst rendert die Liste bei jedem Schritt komplett neu
const boardMovesAtom = atom((get) => (get(gameAtom).history().length ? "" : get(boardAtom).history().join(" ")));

/** Moves of the loaded game, else of the board, in rows of two */
export function useMoveRows() {
  const game = useAtomValue(gameAtom);
  const boardMoves = useAtomValue(boardMovesAtom);
  const gameEval = useAtomValue(gameEvalAtom);

  return useMemo(() => {
    const gameHistory = game.history();
    const boardHistory = boardMoves ? boardMoves.split(" ") : [];
    const history = gameHistory.length ? gameHistory : boardHistory;

    if (!history.length) return undefined;

    // FEN-Start mit Schwarz am Zug: erste Zeile "N... Zug", Weiss-Feld leer
    const fenParts = gameHistory.length ? (game.header().FEN ?? "").split(" ") : [];
    const blackFirst = fenParts[1] === "b";
    const times = gameHistory.length ? getMoveTimes(game) : [];
    const firstNb = blackFirst ? Number(fenParts[5]) || 1 : 1;
    const entries = history.map((san, i) => ({
      san,
      moveIdx: i + 1,
      moveColor: ((i % 2 === 0) === blackFirst ? "b" : "w") as "w" | "b",
      moveClassification: gameHistory.length ? gameEval?.positions[i + 1]?.moveClassification : undefined,
      time: times[i] === undefined ? undefined : formatMoveTime(times[i]!),
    }));
    const moves: { moves: (typeof entries[number] | undefined)[]; moveNb: number }[] = [];
    const padded = blackFirst ? [undefined, ...entries] : entries;
    for (let i = 0; i < padded.length; i += 2) moves.push({ moves: [padded[i], padded[i + 1]], moveNb: firstNb + i / 2 });
    return moves;
  }, [game, boardMoves, gameEval]);
}

export default function MovesPanel({ size = 6 }: { size?: number }) {
  const gameMoves = useMoveRows();

  if (!gameMoves?.length) return null;

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="start"
      // Zeilen oben stapeln statt über die ganze Höhe verteilen
      alignContent="flex-start"
      gap={0.5}
      paddingY={1}
      sx={{ scrollbarWidth: "thin", overflowY: "auto" }}
      maxHeight="100%"
      size={size}
      id="moves-panel"
    >
      {gameMoves?.map(({ moves, moveNb }, idx) => (
        <MovesLine
          key={`${moves.map((m) => m?.san).join()}-${idx}`}
          moves={moves}
          moveNb={moveNb}
        />
      ))}
    </Grid>
  );
}
