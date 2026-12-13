import { Box, GlobalStyles, Grid2 as Grid, useMediaQuery } from "@mui/material";
import { Chessboard } from "react-chessboard";
import { Atom, PrimitiveAtom, atom, useAtomValue, useSetAtom } from "jotai";
import {
  Arrow,
  CustomPieces,
  CustomSquareRenderer,
  Piece,
  PromotionPieceOption,
  Square,
} from "react-chessboard/dist/chessboard/types";
import { useChessActions } from "@/hooks/useChessActions";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Color, MoveClassification } from "@/types/enums";
import { Chess } from "chess.js";
import { IllegalTap, boardEffectsCss, getSquareRenderer } from "./squareRenderer";
import { CurrentPosition } from "@/types/eval";
import EvaluationBar from "./evaluationBar";
import {
  CLASSIFICATION_COLORS,
  getPieceImageUrl,
} from "@/constants";
import { Player } from "@/types/game";
import PlayerHeader from "./playerHeader";
import { isPhone } from "@/lib/phone";
import { BOARD_COLORS, boardColorAtom, pieceSetAtom } from "./states";
import ArrowOverlay from "./arrowOverlay";
import BrilliantFx, { BrilliantFxState, brilliantFxCss } from "./brilliantFx";
import { playChime } from "@/lib/sounds";

export interface Props {
  id: string;
  canPlay?: Color | boolean;
  gameAtom: PrimitiveAtom<Chess>;
  boardSize?: number;
  whitePlayer: Player;
  blackPlayer: Player;
  boardOrientation?: Color;
  currentPositionAtom?: PrimitiveAtom<CurrentPosition>;
  showBestMoveArrow?: boolean;
  showPlayerMoveIconAtom?: PrimitiveAtom<boolean>;
  showEvaluationBar?: boolean;
  /** Pfeil für den besten nächsten Zug der aktuellen Stellung */
  showNextBestMoveArrow?: boolean;
  /** Zusätzliche Pfeile (z.B. Trainer-Hinweise) */
  extraArrows?: Arrow[];
  /** Blue rings around squares (same look as MiniBoard marks) */
  /** Circled squares; [square, color] for a colored circle (default blue) */
  markSquares?: (string | [string, string])[];
  /** Geschlagene Figuren/Material in den Spielerzeilen ausblenden */
  hideCapturedPieces?: boolean;
  /** Phone: show the player rows (clocks), they are left out by default */
  phonePlayers?: boolean;
  /** Dauer der Figurenanimation in ms (0 = Stellung springt sofort) */
  animationDuration?: number;
  /** Spielende ohne Brettregel (Aufgabe/Zeit/Remis) für das Game-Over-Abzeichen */
  gameEndAtom?: Atom<{ winner?: string; reason: string } | undefined>;
}

// Eigene Pointer-Drag-Schicht (statt react-dnd): Figur wird bei pointerdown sofort gegriffen.
// Bewegung unter dieser Schwelle (px) zaehlt als Klick, nicht als Zug per Drag (keine Slide-Animation).
const DRAG_THRESHOLD = 4;
const FILES = "abcdefgh";

interface DragState {
  id: number;
  from: Square;
  wasSelected: boolean;
  sx: number;
  sy: number;
  moved: boolean;
  hover: Square | null;
  rect: DOMRect;
  size: number;
  el: HTMLElement | null;
}

const EMPTY_POSITION_ATOM = atom<CurrentPosition>({});

export default function Board({
  id: boardId,
  canPlay,
  gameAtom,
  boardSize,
  whitePlayer,
  blackPlayer,
  boardOrientation = Color.White,
  currentPositionAtom = EMPTY_POSITION_ATOM,
  showBestMoveArrow = false,
  showPlayerMoveIconAtom,
  showEvaluationBar = false,
  showNextBestMoveArrow = false,
  extraArrows,
  markSquares,
  hideCapturedPieces = false,
  phonePlayers = false,
  animationDuration = 150,
  gameEndAtom,
}: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  // Phone: thin eval bar, player rows only where asked for, so the board gets nearly the full width
  const phone = isPhone();
  const playerRows = !phone || phonePlayers;
  const game = useAtomValue(gameAtom);

  // Brett-Höhe live verfolgen, damit die Eval-Bar beim Vergrößern/Verkleinern mitwächst
  const [boardHeight, setBoardHeight] = useState<number>();
  // useLayoutEffect: vor dem ersten Paint messen, damit die Eval-Bar nicht erst falsch hoch ist
  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    // Breite statt Höhe: das Brett ist quadratisch, die Höhe steht aber erst nach
    // dem asynchronen Rendern des Chessboards fest (-> Bar sprang von boardSize auf Brett-Höhe).
    const observer = new ResizeObserver(() => setBoardHeight(el.offsetWidth));
    observer.observe(el);
    setBoardHeight(el.offsetWidth);
    return () => observer.disconnect();
  }, []);
  const { playMove } = useChessActions(gameAtom);
  const clickedSquaresAtom = useMemo(() => atom<Square[]>([]), []);
  const setClickedSquares = useSetAtom(clickedSquaresAtom);
  const playableSquaresAtom = useMemo(() => atom<Square[]>([]), []);
  const setPlayableSquares = useSetAtom(playableSquaresAtom);
  // Nur primitive Werte abonnieren, damit Teil-Evals keine neuen Pfeil-Arrays erzeugen
  const bestMove = useAtomValue(
    useMemo(
      () => atom((get) => get(currentPositionAtom)?.lastEval?.bestMove),
      [currentPositionAtom]
    )
  );
  const moveClassification = useAtomValue(
    useMemo(
      () => atom((get) => get(currentPositionAtom)?.eval?.moveClassification),
      [currentPositionAtom]
    )
  );
  const lastMoveUci = useAtomValue(
    useMemo(
      () =>
        atom((get) => {
          const m = get(currentPositionAtom)?.lastMove;
          return m ? m.from + m.to + (m.promotion ?? "") : undefined;
        }),
      [currentPositionAtom]
    )
  );
  const nextBest = useAtomValue(
    useMemo(
      () => atom((get) => get(currentPositionAtom)?.eval?.lines?.[0]?.pv?.[0]),
      [currentPositionAtom]
    )
  );
  const [showPromotionDialog, setShowPromotionDialog] = useState(false);
  const [moveClickFrom, setMoveClickFrom] = useState<Square | null>(null);
  const selectedSquareAtom = useMemo(() => atom<Square | null>(null), []);
  const setSelectedSquare = useSetAtom(selectedSquareAtom);
  const selectNonceAtom = useMemo(() => atom(0), []);
  const setSelectNonce = useSetAtom(selectNonceAtom);
  useEffect(() => {
    setSelectedSquare(moveClickFrom);
  }, [moveClickFrom, setSelectedSquare]);
  const [moveClickTo, setMoveClickTo] = useState<Square | null>(null);
  const illegalTapAtom = useMemo(() => atom<IllegalTap | null>(null), []);
  const setIllegalTap = useSetAtom(illegalTapAtom);
  const kingWiggleAtom = useMemo(() => atom(0), []);
  const setKingWiggle = useSetAtom(kingWiggleAtom);
  const pieceSet = useAtomValue(pieceSetAtom);
  const boardColors = BOARD_COLORS[useAtomValue(boardColorAtom)] ?? BOARD_COLORS.green;

  const gameFen = game.fen();

  useEffect(() => {
    // nur setzen, wenn nötig: neue leere Arrays würden bei jedem Zug alle Felder neu rendern
    const clear = <T,>(prev: T[]) => (prev.length ? [] : prev);
    setClickedSquares(clear);
    // Stellung geändert (Navigation, Gegnerzug, Reset): Klick-Auswahl/Zielfelder/Promotion-Dialog verwerfen
    setMoveClickFrom(null);
    setMoveClickTo(null);
    setShowPromotionDialog(false);
    setPlayableSquares(clear);
    setIllegalTap(null);
    live.current.cleanup();
    skipAnimRef.current = false;
  }, [gameFen, setClickedSquares, setPlayableSquares, setIllegalTap]);

  const isPiecePlayable = useCallback(
    ({ piece }: { piece: string }): boolean => {
      if (game.isGameOver() || !canPlay) return false;
      // Nur die Seite am Zug: sonst wählt ein Klick auf eine gegnerische Figur diese aus, statt sie zu schlagen
      if (piece[0] !== game.turn()) return false;
      return canPlay === true || canPlay === piece[0];
    },
    [canPlay, game]
  );

  const resetMoveClick = useCallback(
    (square?: Square | null) => {
      setMoveClickFrom(square ?? null);
      // Direkt setzen statt per Effect: Auswahl-Highlight im selben Render, ohne Zusatz-Frame
      setSelectedSquare(square ?? null);
      setMoveClickTo(null);
      setShowPromotionDialog(false);
      if (square) {
        setSelectNonce((n) => n + 1);
        const moves = game.moves({ square, verbose: true });
        setPlayableSquares(moves.map((m) => m.to));
      } else {
        setPlayableSquares([]);
      }
    },
    [setMoveClickFrom, setSelectedSquare, setSelectNonce, setMoveClickTo, setPlayableSquares, game]
  );

  // Unzulaessiges Ziel -> rotes Aufblitzen statt Sound; im Schach wackelt der König (ausser man zieht ihn)
  const flashIllegal = useCallback(
    (square: Square, from: Square) => {
      setIllegalTap((prev) => ({ square, n: (prev?.n ?? 0) + 1 }));
      if (game.isCheck() && game.get(from)?.type !== "k") setKingWiggle((n) => n + 1);
    },
    [game, setIllegalTap, setKingWiggle]
  );

  const handleSquareLeftClick = useCallback(
    (square: Square, piece?: string, from: Square | null = moveClickFrom) => {
      setClickedSquares([]);

      if (!from) {
        // Nichts gewaehlt: leere/gegnerische Felder sind ein No-op
        if (!piece || !isPiecePlayable({ piece })) return;
        resetMoveClick(square);
        return;
      }

      const validMoves = game.moves({ square: from, verbose: true });
      const move = validMoves.find((m) => m.to === square);

      if (!move) {
        flashIllegal(square, from);
        resetMoveClick();
        return;
      }

      setMoveClickTo(square);

      if (
        move.piece === "p" &&
        ((move.color === "w" && square[1] === "8") ||
          (move.color === "b" && square[1] === "1"))
      ) {
        setShowPromotionDialog(true);
        return;
      }

      const result = playMove({
        from,
        to: square,
      });

      resetMoveClick(result ? undefined : square);
    },
    [
      game,
      flashIllegal,
      isPiecePlayable,
      moveClickFrom,
      playMove,
      resetMoveClick,
      setClickedSquares,
    ]
  );

  const handleSquareRightClick = useCallback(
    (square: Square) => {
      setClickedSquares((prev) =>
        prev.includes(square)
          ? prev.filter((s) => s !== square)
          : [...prev, square]
      );
    },
    [setClickedSquares]
  );

  // --- Pointer-Drag-Schicht ---
  const wrapRef = useRef<HTMLDivElement>(null);
  // Breite vor dem ersten Paint messen und react-chessboard direkt übergeben: ohne boardWidth
  // rendert es beim Mount erst nichts und misst per ResizeObserver -> leerer Frame (Flackern).
  // Zweite Ursache (DnD-Root im useEffect) behebt scripts/patch-react-chessboard.cjs.
  const [boardPx, setBoardPx] = useState<number>();
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const set = () => setBoardPx(el.offsetWidth || undefined);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const floatRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const skipAnimRef = useRef(false);
  const hoverSquareAtom = useMemo(() => atom<Square | null>(null), []);
  const setHoverSquare = useSetAtom(hoverSquareAtom);
  const live = useRef({
    down: (_e: React.PointerEvent) => {},
    move: (_e: PointerEvent) => {},
    up: (_e: PointerEvent) => {},
    cleanup: () => {},
  });
  const winHandlers = useMemo(
    () => ({
      move: (e: PointerEvent) => live.current.move(e),
      up: (e: PointerEvent) => live.current.up(e),
    }),
    []
  );
  useEffect(
    () => () => {
      window.removeEventListener("pointermove", winHandlers.move);
      window.removeEventListener("pointerup", winHandlers.up);
      window.removeEventListener("pointercancel", winHandlers.up);
    },
    [winHandlers]
  );

  const squareAt = (x: number, y: number, rect: DOMRect): Square | null => {
    const fx = Math.floor(((x - rect.left) / rect.width) * 8);
    const fy = Math.floor(((y - rect.top) / rect.height) * 8);
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return null;
    const white = boardOrientation === Color.White;
    return `${FILES[white ? fx : 7 - fx]}${white ? 8 - fy : fy + 1}` as Square;
  };

  live.current.cleanup = () => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    window.removeEventListener("pointermove", winHandlers.move);
    window.removeEventListener("pointerup", winHandlers.up);
    window.removeEventListener("pointercancel", winHandlers.up);
    if (d.el) d.el.style.opacity = "";
    if (floatRef.current) floatRef.current.style.display = "none";
    if (wrapRef.current) wrapRef.current.style.cursor = "";
    setHoverSquare(null);
  };

  live.current.down = (e) => {
    const wrap = wrapRef.current;
    const float = floatRef.current;
    if (!wrap || !float || e.button !== 0 || !e.isPrimary || showPromotionDialog) return;
    live.current.cleanup();
    const rect = (wrap.firstElementChild ?? wrap).getBoundingClientRect();
    const sq = squareAt(e.clientX, e.clientY, rect);
    if (!sq) return;
    skipAnimRef.current = false;

    const p = game.get(sq);
    const code = p ? `${p.color}${p.type.toUpperCase()}` : undefined;
    // Nicht-eigene Felder/Figuren: normaler Klick-Zug, sofort bei pointerdown
    if (!code || !isPiecePlayable({ piece: code })) {
      handleSquareLeftClick(sq, code);
      return;
    }

    const wasSelected = moveClickFrom === sq;
    resetMoveClick(sq);
    setClickedSquares([]);
    const el = wrap.querySelector<HTMLElement>(`[data-square="${sq}"] [data-piece]`);
    if (el) el.style.opacity = "0.3";
    const size = (rect.width / 8) * 1.1;
    float.style.cssText += `;display:block;width:${size}px;height:${size}px;background-image:url(${getPieceImageUrl(pieceSet, code as Piece)});transform:translate3d(${e.clientX - size / 2}px,${e.clientY - size / 2}px,0)`;
    wrap.style.cursor = "grabbing";
    setHoverSquare(sq);
    dragRef.current = {
      id: e.pointerId,
      from: sq,
      wasSelected,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
      hover: sq,
      rect,
      size,
      el,
    };
    window.addEventListener("pointermove", winHandlers.move);
    window.addEventListener("pointerup", winHandlers.up);
    window.addEventListener("pointercancel", winHandlers.up);
  };

  live.current.move = (e) => {
    const d = dragRef.current;
    const float = floatRef.current;
    if (!d || !float || e.pointerId !== d.id) return;
    float.style.transform = `translate3d(${e.clientX - d.size / 2}px,${e.clientY - d.size / 2}px,0)`;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) >= DRAG_THRESHOLD) {
      d.moved = true;
    }
    const sq = squareAt(e.clientX, e.clientY, d.rect);
    if (sq !== d.hover) {
      d.hover = sq;
      setHoverSquare(sq);
    }
  };

  live.current.up = (e) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    const sq = e.type === "pointercancel" ? null : squareAt(e.clientX, e.clientY, d.rect);
    live.current.cleanup();

    if (sq === d.from) {
      // Gleiches Feld: Figur bleibt gewaehlt; nur ein reiner Klick auf bereits Gewaehltes hebt ab
      if (d.wasSelected && !d.moved) resetMoveClick();
    } else if (sq && game.moves({ square: d.from, verbose: true }).some((m) => m.to === sq)) {
      skipAnimRef.current = d.moved;
      handleSquareLeftClick(sq, undefined, d.from);
    } else {
      // Illegales Ziel: Flash (kein Sound), Figur springt zurueck; Drop auf eigene Figur nur abwaehlen
      if (sq && game.get(sq)?.color !== game.get(d.from)?.color) flashIllegal(sq, d.from);
      resetMoveClick();
    }
  };

  const onPromotionPieceSelect = useCallback(
    (piece?: PromotionPieceOption, from?: Square, to?: Square) => {
      if (!piece) {
        resetMoveClick(); // dialog dismissed: it must close, else the board ignores every click
        return false;
      }
      const promotionPiece = piece[1]?.toLowerCase() ?? "q";

      if (moveClickFrom && moveClickTo) {
        const result = playMove({
          from: moveClickFrom,
          to: moveClickTo,
          promotion: promotionPiece,
        });
        resetMoveClick();
        return !!result;
      }

      if (from && to) {
        const result = playMove({
          from,
          to,
          promotion: promotionPiece,
        });
        resetMoveClick();
        return !!result;
      }

      resetMoveClick(moveClickFrom);
      return false;
    },
    [moveClickFrom, moveClickTo, playMove, resetMoveClick]
  );

  // Brilliant/Great-Effekt: genau einmal pro (Stellung, Bewertung). Stellung und Bewertung kommen aus
  // demselben currentPosition-Schnappschuss; sonst feuert beim Weiterklicken die alte Bewertung auf dem neuen Zug.
  const fxKeyAtom = useMemo(
    () =>
      atom((get) => {
        const p = get(currentPositionAtom);
        const c = p?.eval?.moveClassification;
        const kind = c === MoveClassification.Brilliant ? "brilliant" : c === MoveClassification.Great ? "great" : undefined;
        return kind && p?.lastMove ? `${kind}|${p.lastMove.to}|${p.lastMove.after}` : "";
      }),
    [currentPositionAtom]
  );
  const fxKey = useAtomValue(fxKeyAtom);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [fx, setFx] = useState<BrilliantFxState | null>(null);
  const fxRef = useRef({ lastFire: 0, n: 0, seen: false });
  useEffect(() => {
    const first = !fxRef.current.seen;
    fxRef.current.seen = true;
    if (!fxKey || first) return; // nicht beim ersten Anzeigen des Bretts
    const [kind, to] = fxKey.split("|") as [BrilliantFxState["kind"], string];
    // 150-ms-Entprellung: schnelles Durchklicken löst nicht jedes Mal den Effekt aus
    const wait = Math.max(0, 150 - (performance.now() - fxRef.current.lastFire));
    const t = setTimeout(() => {
      fxRef.current.lastFire = performance.now();
      if (!reduceMotion) setFx({ square: to, kind, n: ++fxRef.current.n });
      playChime(kind);
    }, wait);
    return () => clearTimeout(t);
  }, [fxKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const customArrows: Arrow[] = useMemo(() => {
    const arrows: Arrow[] = [];
    // Gehaltene Pfeiltaste (animationDuration 0): Pfeile + isGameOver überspringen
    if (animationDuration === 0) return arrows;

    // Bester nächster Zug in der aktuellen Stellung (blau, wie ein Hinweis)
    if (showNextBestMoveArrow && nextBest && nextBest.length >= 4 && !game.isGameOver()) {
      arrows.push([
        nextBest.slice(0, 2),
        nextBest.slice(2, 4),
        "rgba(91,155,213,0.85)",
      ] as Arrow);
    }

    if (
      bestMove &&
      bestMove !== lastMoveUci && // gespielter Zug war der beste (z. B. Brilliant): kein Pfeil auf sich selbst
      showBestMoveArrow &&
      moveClassification !== MoveClassification.Best &&
      moveClassification !== MoveClassification.Book &&
      moveClassification !== MoveClassification.Forced &&
      moveClassification !== MoveClassification.Great
    ) {
      const bestMoveArrow = [
        bestMove.slice(0, 2),
        bestMove.slice(2, 4),
        CLASSIFICATION_COLORS[MoveClassification.Best],
      ] as Arrow;

      // Nicht doppelt zeichnen, falls beide Pfeile gleich sind
      if (!arrows.some((a) => a[0] === bestMoveArrow[0] && a[1] === bestMoveArrow[1])) {
        arrows.push(bestMoveArrow);
      }
    }

    if (extraArrows) arrows.push(...extraArrows);
    return arrows;
  }, [
    extraArrows,
    bestMove,
    lastMoveUci,
    moveClassification,
    nextBest,
    showBestMoveArrow,
    showNextBestMoveArrow,
    game,
    animationDuration,
  ]);

  // Größe über Atom statt Closure -> SquareRenderer bleibt beim Resize dieselbe Komponente
  const boardSizeAtom = useMemo(() => atom(boardSize || 400), []); // eslint-disable-line react-hooks/exhaustive-deps
  const setBoardSizeAtom = useSetAtom(boardSizeAtom);
  useLayoutEffect(() => {
    setBoardSizeAtom(boardSize || 400);
  }, [boardSize, setBoardSizeAtom]);

  const SquareRenderer: CustomSquareRenderer = useMemo(() => {
    return getSquareRenderer({
      currentPositionAtom: currentPositionAtom,
      clickedSquaresAtom,
      playableSquaresAtom,
      gameAtom,
      selectedSquareAtom,
      selectNonceAtom,
      showPlayerMoveIconAtom,
      boardSizeAtom,
      hoverSquareAtom,
      illegalTapAtom,
      kingWiggleAtom,
      flipped: boardOrientation === Color.Black,
      gameEndAtom,
    });
  }, [
    gameEndAtom,
    boardOrientation,
    illegalTapAtom,
    kingWiggleAtom,
    hoverSquareAtom,
    currentPositionAtom,
    clickedSquaresAtom,
    playableSquaresAtom,
    gameAtom,
    selectedSquareAtom,
    selectNonceAtom,
    showPlayerMoveIconAtom,
    boardSizeAtom,
  ]);

  const customPieces = useMemo(
    () =>
      PIECE_CODES.reduce<CustomPieces>((acc, piece) => {
        acc[piece] = ({ squareWidth }) => (
          <Box
            className="cc-piece"
            width={squareWidth}
            height={squareWidth}
            sx={{
              backgroundImage: `url(${getPieceImageUrl(pieceSet, piece)})`,
              backgroundSize: "contain",
              pointerEvents: "none",
            }}
          />
        );

        return acc;
      }, {}),
    [pieceSet]
  );

  const customBoardStyle = useMemo(() => {
    const commonBoardStyle = {
      borderRadius: "5px",
      boxShadow: "0 2px 10px rgba(0, 0, 0, 0.5)",
    };

    return commonBoardStyle;
  }, []);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      wrap="nowrap"
      width={boardSize}
      // Koordinaten, Namen etc. nicht markierbar, Figuren nicht ziehbar wie Bilder
      sx={{
        userSelect: "none",
        WebkitUserSelect: "none",
        "& img, & svg": { WebkitUserDrag: "none", userSelect: "none" },
      }}
    >
      <GlobalStyles styles={boardEffectsCss + brilliantFxCss} />
      {showEvaluationBar && (
        <EvaluationBar
          height={boardHeight || boardSize || 400}
          thin={phone}
          boardOrientation={boardOrientation}
          currentPositionAtom={currentPositionAtom}
        />
      )}

      <Grid
        container
        rowGap={phone ? 0.75 : 1.5}
        justifyContent="center"
        alignItems="center"
        paddingLeft={phone ? (showEvaluationBar ? 0.25 : 0) : { xs: 0.5, sm: showEvaluationBar ? 2 : 0 }}
        size="grow"
      >
        {playerRows && <PlayerHeader
          color={boardOrientation === Color.White ? Color.Black : Color.White}
          gameAtom={gameAtom}
          player={boardOrientation === Color.White ? blackPlayer : whitePlayer}
          hideCapturedPieces={hideCapturedPieces}
        />}

        <Grid
          container
          justifyContent="center"
          alignItems="center"
          ref={boardRef}
          size={12}
          // Platz fürs (asynchron rendernde) Brett sofort reservieren -> kein Layout-Sprung
          sx={{ aspectRatio: "1" }}
        >
          <div
            ref={wrapRef}
            onPointerDown={(e) => live.current.down(e)}
            style={{ width: "100%", aspectRatio: "1", position: "relative", touchAction: "none" }}
          >
          {boardPx !== undefined && <Chessboard
            boardWidth={boardPx}
            id={`${boardId}-${canPlay}`}
            position={gameFen}
            arePiecesDraggable={false}
            boardOrientation={
              boardOrientation === Color.White ? "white" : "black"
            }
            customBoardStyle={customBoardStyle}
            customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
            customLightSquareStyle={{ backgroundColor: boardColors.light }}
            customSquare={SquareRenderer}
            onSquareRightClick={handleSquareRightClick}
            onPromotionPieceSelect={onPromotionPieceSelect}
            showPromotionDialog={showPromotionDialog}
            promotionToSquare={moveClickTo}
            animationDuration={skipAnimRef.current ? 0 : animationDuration}
            customPieces={customPieces}
          />}
          <ArrowOverlay arrows={customArrows} flipped={boardOrientation === Color.Black} />
          {!!markSquares?.length && (
            <svg viewBox="0 0 8 8" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 3 }}>
              {markSquares.map((m) => {
                const [sq, color] = typeof m === "string" ? [m, "#2f7de1"] : m;
                const f = sq.charCodeAt(0) - 97;
                const r = Number(sq[1]);
                const flip = boardOrientation === Color.Black;
                return <circle key={sq} cx={(flip ? 7 - f : f) + 0.5} cy={(flip ? r - 1 : 8 - r) + 0.5} r={0.44} fill="none" stroke={color} strokeWidth={0.08} />;
              })}
            </svg>
          )}
          {fx && !reduceMotion && (
            <BrilliantFx fx={fx} flipped={boardOrientation === Color.Black} />
          )}
          {/* Gegriffene Figur: per Ref/transform bewegt, kein React-State pro pointermove */}
          <div
            ref={floatRef}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              display: "none",
              pointerEvents: "none",
              willChange: "transform",
              zIndex: 1000,
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
            }}
          />
          </div>
        </Grid>

        {playerRows && <PlayerHeader
          color={boardOrientation}
          gameAtom={gameAtom}
          player={boardOrientation === Color.White ? whitePlayer : blackPlayer}
          hideCapturedPieces={hideCapturedPieces}
        />}
      </Grid>
    </Grid>
  );
}

export const PIECE_CODES = [
  "wP",
  "wB",
  "wN",
  "wR",
  "wQ",
  "wK",
  "bP",
  "bB",
  "bN",
  "bR",
  "bQ",
  "bK",
] as const satisfies Piece[];
