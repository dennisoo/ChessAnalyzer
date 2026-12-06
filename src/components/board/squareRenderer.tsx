import { CurrentPosition } from "@/types/eval";
import { MoveClassification } from "@/types/enums";
import { Atom, PrimitiveAtom, atom, useAtomValue } from "jotai";
import { Chess } from "chess.js";
import Image from "next/image";
import {
  CSSProperties,
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  CustomSquareProps,
  Square,
} from "react-chessboard/dist/chessboard/types";
import { CLASSIC_COLORS, CLASSIFICATION_COLORS } from "@/constants";
import { gameAtom as analysisGameAtom } from "@/sections/analysis/states";
import { areObjectsEqual, isObject } from "@/lib/object";
import { useMediaQuery } from "@mui/material";

export interface Props {
  currentPositionAtom: PrimitiveAtom<CurrentPosition>;
  clickedSquaresAtom: PrimitiveAtom<Square[]>;
  playableSquaresAtom: PrimitiveAtom<Square[]>;
  /** Für Fallback-Letzter-Zug und Schlag-Erkennung */
  gameAtom?: PrimitiveAtom<Chess>;
  /** Aktuell ausgewähltes Feld (Klick-Auswahl oder Drag) */
  selectedSquareAtom?: PrimitiveAtom<Square | null>;
  /** Zaehlt bei jeder (Neu-)Auswahl hoch, damit Auswahl-/Hinweis-Animation auch bei gleichem Feld neu startet */
  selectNonceAtom?: PrimitiveAtom<number>;
  showPlayerMoveIconAtom?: PrimitiveAtom<boolean>;
  /** Brettgröße als Atom, damit die Komponenten-Identität bei Resize stabil bleibt */
  boardSizeAtom: PrimitiveAtom<number>;
  /** Feld unter der gezogenen Figur (Hover-Rahmen) */
  hoverSquareAtom?: PrimitiveAtom<Square | null>;
  /** Letztes unzulaessiges Zielfeld (n zaehlt hoch, damit die Animation neu startet) */
  illegalTapAtom?: PrimitiveAtom<IllegalTap | null>;
  /** Zaehler: erneutes Koenig-Wackeln (Schach + unzulaessiger Versuch) */
  kingWiggleAtom?: PrimitiveAtom<number>;
  /** Brett aus Sicht von Schwarz (fuer das Game-Over-Abzeichen am Rand) */
  flipped?: boolean;
  /** Spielende ohne Brettregel (Aufgabe/Zeit/Remis), z. B. aus Play; sonst Result-Header der Analyse */
  gameEndAtom?: Atom<{ winner?: string; reason: string } | undefined>;
}

// mateW/mateB: matte Seite (Matt, Aufgabe, Zeit) = Farbe des gefallenen Koenigs
type GameOverKind = "mateW" | "mateB" | "win" | "draw" | "resign" | "time";
const GAME_OVER_COLORS: Record<GameOverKind, string> = {
  resign: "224,40,40",
  time: "224,40,40",
  mateW: "224,40,40",
  mateB: "224,40,40",
  win: "131,184,79",
  draw: "85,83,81",
};

export interface IllegalTap {
  square: Square;
  n: number;
}

const NO_PLAYER_MOVE_ICON_ATOM = atom(false);
const NO_SELECTED_ATOM = atom<Square | null>(null);
const NO_ILLEGAL_ATOM = atom<IllegalTap | null>(null);
const NO_WIGGLE_ATOM = atom(0);

// Eigene Board-Effekte (Keyframes/Timings selbst gewaehlt); einmal per <GlobalStyles> im Board eingebunden
export const boardEffectsCss = `
@keyframes ca-check-bump { 0% { transform: scale(1) } 20% { transform: scale(1.12) } 100% { transform: scale(1) } }
@keyframes ca-check-glow { 0%, 100% { opacity: .55 } 50% { opacity: .3 } }
@keyframes ca-king-shake { 0% { transform: scale(1) rotate(0) } 10% { transform: scale(1.08) rotate(0) } 25% { transform: scale(1.08) rotate(-3deg) } 40% { transform: scale(1.08) rotate(3deg) } 55% { transform: scale(1.08) rotate(-3deg) } 70% { transform: scale(1.08) rotate(3deg) } 85% { transform: scale(1.08) rotate(0) } 100% { transform: scale(1) rotate(0) } }
@keyframes ca-select-grow { to { transform: translate(-50%,-50%) scale(1.42) } }
@keyframes ca-hint-in { 0% { opacity: 0; transform: scale(0) } 100% { opacity: 1; transform: scale(1) } }
@keyframes ca-illegal-flash { from { opacity: .5 } to { opacity: 0 } }
@keyframes ca-illegal-dim { from { opacity: .08 } to { opacity: 0 } }
@keyframes ca-illegal-ring { from { transform: translate(-50%,-50%) scale(.55) } to { opacity: 0; transform: translate(-50%,-50%) scale(1.45) } }
.ca-go { --target-icon-size: 18.75%; --icon-starting-y: 62.5%; --inset-x-factor: -5%; --inset-y-factor: 5%; --x-position: calc(100% + var(--inset-x-factor)); --y-position: calc(0% + var(--inset-y-factor)); position: absolute; inset: 0; z-index: 7; pointer-events: none; }
.ca-go-top { --y-position: calc(0% + var(--target-icon-size)); --inset-y-factor: 0%; }
.ca-go-right { --x-position: calc(100% - var(--target-icon-size)); --inset-x-factor: 0%; }
.ca-go-square { position: absolute; width: 100%; height: 100%; background-color: rgba(var(--go-rgb), .8); opacity: 0; animation: ca-go-sqin .3s 0s forwards, ca-go-sqout .3s 1s forwards; }
.ca-go-icon { position: absolute; left: 50%; top: var(--icon-starting-y); width: 70%; height: 70%; transform: translate(-50%,-50%); z-index: 2; opacity: 0; filter: drop-shadow(rgba(0,0,0,.35) 0 1px 0); animation: ca-go-grow .3s cubic-bezier(0,0,.2,1) 0s forwards, ca-go-slide .3s cubic-bezier(.42,0,.58,1) 1s forwards; }
.ca-go-bg { position: absolute; left: var(--x-position); top: var(--y-position); border-radius: 50%; background-color: rgb(var(--go-rgb)); box-shadow: rgba(0,0,0,.35) 0 1px; opacity: 0; transform: translate(-50%,-50%); z-index: 1; animation: ca-go-bgin .3s 1s forwards; }
@keyframes ca-go-grow { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.4) } 100% { opacity: 1; transform: translate(-50%,-50%) scale(1) } }
@keyframes ca-go-slide { 0% { left: 50%; top: var(--icon-starting-y); transform: translate(-50%,-50%) } 100% { left: var(--x-position); top: calc(var(--y-position) + 1%); transform: translate(-50%,-50%) scale(.55) } }
@keyframes ca-go-sqin { 0% { opacity: 0 } 100% { opacity: 1 } }
@keyframes ca-go-sqout { 0% { opacity: 1 } 100% { opacity: 0 } }
@keyframes ca-go-bgin { 0% { opacity: 0; padding: var(--target-icon-size) 40% } 100% { opacity: 1; padding: var(--target-icon-size) } }
@media (prefers-reduced-motion: reduce) {
  .ca-go-square { display: none }
  .ca-go-icon { animation: none; opacity: 1; left: var(--x-position); top: calc(var(--y-position) + 1%); transform: translate(-50%,-50%) scale(.55) }
  .ca-go-bg { animation: none; opacity: 1; padding: var(--target-icon-size) }
}
.ca-check-square { animation: ca-check-bump .35s cubic-bezier(.2,.8,.3,1); }
.ca-check-overlay { animation: ca-check-glow 1.8s ease-in-out .4s infinite; }
.ca-king-check .cc-piece { animation: ca-king-shake .9s ease-in-out forwards; }
`;

export function getSquareRenderer({
  currentPositionAtom,
  clickedSquaresAtom,
  playableSquaresAtom,
  gameAtom,
  selectedSquareAtom = NO_SELECTED_ATOM,
  selectNonceAtom = NO_WIGGLE_ATOM,
  showPlayerMoveIconAtom =NO_PLAYER_MOVE_ICON_ATOM,
  boardSizeAtom,
  hoverSquareAtom = NO_SELECTED_ATOM,
  illegalTapAtom = NO_ILLEGAL_ATOM,
  kingWiggleAtom = NO_WIGGLE_ATOM,
  flipped = false,
  gameEndAtom,
}: Props) {
  // Koenigsfelder der beendeten Partie (Matt: Verlierer/Sieger, sonst beide Remis)
  const gameOverAtom = atom((get) => {
    if (!gameAtom) return undefined;
    const g = get(gameAtom);
    // Aufgabe/Zeit: nicht Matt/Remis auf dem Brett, aber Result-Header der Partie entscheidet und wir stehen im Endstand
    const end = gameEndAtom ? get(gameEndAtom) : undefined;
    const full = get(analysisGameAtom);
    // mit gameEndAtom (Play) nie den Result-Header der Analyse-Partie lesen
    const sameGame = gameEndAtom ? !!end : full.fen() === g.fen();
    const headers = end ? {} : sameGame ? full.getHeaders() : {};
    const res = end ? (end.winner === "w" ? "1-0" : end.winner === "b" ? "0-1" : "1/2-1/2") : headers.Result;
    const term = end ? end.reason : (headers.Termination ?? "").toLowerCase();
    let winner: "w" | "b" | undefined;
    let draw = false;
    if (g.isCheckmate()) winner = g.turn() === "w" ? "b" : "w";
    else if (g.isDraw()) draw = true;
    else if (sameGame && (res === "1-0" || res === "0-1")) winner = res === "1-0" ? "w" : "b";
    else if (sameGame && res === "1/2-1/2") draw = true;
    else return undefined;
    // Verlierer-Abzeichen je nach Endart: Matt = Matt-Symbol, Zeit = Uhr, sonst (Aufgabe/Abbruch) Flagge
    const loseKind: GameOverKind = g.isCheckmate()
      ? g.turn() === "w" ? "mateW" : "mateB"
      : /time/.test(term) ? "time" : "resign";
    const win = draw ? undefined : winner;
    const kings: Partial<Record<Square, GameOverKind>> = {};
    for (const row of g.board())
      for (const p of row)
        if (p && p.type === "k")
          kings[p.square] = !win ? "draw" : p.color === win ? "win" : loseKind;
    return { fen: g.fen(), kings };
  });
  // Einmal pro Spielstand berechnet (history() spielt die Partie nach), nicht je Feld
  const gameLastMoveAtom = atom((get) => {
    if (!gameAtom) return undefined;
    const m = get(gameAtom).history({ verbose: true }).at(-1);
    return m ? { from: m.from, to: m.to } : undefined;
  });
  // Feld des Königs der Seite am Zug, wenn sie im Schach steht (auch Matt)
  const checkedKingAtom = atom((get) => {
    if (!gameAtom) return undefined;
    const g = get(gameAtom);
    if (!g.isCheck() || g.isCheckmate()) return undefined; // Matt: Game-Over-Effekt statt Schach-Puls
    const turn = g.turn();
    for (const row of g.board())
      for (const p of row)
        if (p && p.type === "k" && p.color === turn)
          return { square: p.square, fen: g.fen() };
    return undefined;
  });
  const squareRenderer = memo(
    forwardRef<HTMLDivElement, CustomSquareProps>((props, ref) => {
      const { children, square, style } = props;
      const innerRef = useRef<HTMLDivElement | null>(null);
      const setRefs = useCallback(
        (el: HTMLDivElement | null) => {
          innerRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        },
        [ref]
      );
      const boardSize = useAtomValue(boardSizeAtom);

      const isClicked = useAtomValue(
        useMemo(
          () => atom((get) => get(clickedSquaresAtom).includes(square)),
          [square]
        )
      );

      const isPlayable = useAtomValue(
        useMemo(
          () => atom((get) => get(playableSquaresAtom).includes(square)),
          [square]
        )
      );

      const isFromSquare = useAtomValue(
        useMemo(
          () =>
            atom(
              (get) =>
                (get(currentPositionAtom).lastMove ?? get(gameLastMoveAtom))
                  ?.from === square
            ),
          [square]
        )
      );

      const isToSquare = useAtomValue(
        useMemo(
          () =>
            atom(
              (get) =>
                (get(currentPositionAtom).lastMove ?? get(gameLastMoveAtom))
                  ?.to === square
            ),
          [square]
        )
      );

      const isSelected = useAtomValue(
        useMemo(
          () => atom((get) => get(selectedSquareAtom) === square),
          [square]
        )
      );

      // Key fuer Auswahlkreis/Hinweise: neue Auswahl -> Elemente neu mounten -> CSS-Animation startet erneut
      const selKey = useAtomValue(
        useMemo(
          () =>
            atom((get) =>
              get(selectedSquareAtom) === square || get(playableSquaresAtom).includes(square)
                ? get(selectNonceAtom)
                : 0
            ),
          [square]
        )
      );

      // Legale Zielfelder mit Figur sind immer Schlagzüge
      const isCapture = useAtomValue(
        useMemo(
          () =>
            atom(
              (get) => isPlayable && !!gameAtom && !!get(gameAtom).get(square)
            ),
          [isPlayable, square]
        )
      );

      // Feld unter der gezogenen Figur (nur dieses Feld rendert neu)
      const isDragHover = useAtomValue(
        useMemo(
          () => atom((get) => get(hoverSquareAtom) === square),
          [square]
        )
      );
      // FEN der Stellung, solange der König auf diesem Feld im Schach steht (Key -> Animation je neuer Stellung)
      const checkKey = useAtomValue(
        useMemo(
          () =>
            atom((get) => {
              const c = get(checkedKingAtom);
              return c?.square === square ? c.fen : undefined;
            }),
          [square]
        )
      );
      const isChecked = !!checkKey;
      // "<art>|<fen>" solange dieses Feld ein Koenig der beendeten Partie ist (Key -> Animation neu)
      const gameOverKey = useAtomValue(
        useMemo(
          () =>
            atom((get) => {
              const o = get(gameOverAtom);
              const k = o?.kings[square];
              return k ? `${k}|${o.fen}` : undefined;
            }),
          [square]
        )
      );
      const goKind = gameOverKey?.split("|")[0] as GameOverKind | undefined;
      const kingWiggle = useAtomValue(kingWiggleAtom);
      // Königsanimation neu starten: neue Schachstellung oder unzulaessiger Versuch im Schach
      useEffect(() => {
        if (!checkKey) return;
        innerRef.current
          ?.querySelector(".cc-piece")
          ?.getAnimations()
          .forEach((a) => {
            a.currentTime = 0;
            a.play();
          });
      }, [checkKey, kingWiggle]);

      const illegalN = useAtomValue(
        useMemo(
          () =>
            atom((get) => {
              const t = get(illegalTapAtom);
              return t?.square === square ? t.n : 0;
            }),
          [square]
        )
      );

      const showPlayerMoveIcon = useAtomValue(
        useMemo(
          () =>
            atom((get) => {
              const showIcon = get(showPlayerMoveIconAtom);
              return isToSquare ? showIcon : false;
            }),
          [isToSquare]
        )
      );

      const moveClassification = useAtomValue(
        useMemo(
          () =>
            atom((get) => {
              const evalData = get(currentPositionAtom).eval;

              const isNeeded = isFromSquare || isToSquare;
              if (!isNeeded) return undefined;

              return evalData?.moveClassification;
            }),
          [isFromSquare, isToSquare]
        )
      );

      const highlightSquareStyle: CSSProperties | undefined = useMemo(
        () =>
          isClicked
            ? rightClickSquareStyle
            : !isSelected && (isFromSquare || isToSquare)
              ? previousMoveSquareStyle(moveClassification)
              : undefined,
        [isClicked, isSelected, isFromSquare, isToSquare, moveClassification]
      );

      const isLgOrGreater = useMediaQuery((theme) =>
        theme.breakpoints.up("lg")
      );

      const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
      // Letzten Highlight-Stil merken, damit die Farbe beim Ausblenden nicht springt
      const lastHighlight = useRef<CSSProperties>(rightClickSquareStyle);
      if (highlightSquareStyle) lastHighlight.current = highlightSquareStyle;
      const fade = (visible: boolean, extra: CSSProperties): CSSProperties => ({
        ...extra,
        pointerEvents: "none",
        opacity: visible ? (extra.opacity ?? 1) : 0,
        transition: reduceMotion
          ? "none"
          : `opacity ${visible ? 120 : 160}ms ease-out, transform 160ms ease-out`,
      });

      const isBorderColumn = square[0] === "a" || square[0] === "h";
      const iconOffset = isBorderColumn && !isLgOrGreater ? 8 : 0;
      const iconSize = Math.round(Math.max(14, (boardSize / 8) * 0.375));
      const iconInset = Math.round(iconSize / 2 - (boardSize / 8) * 0.05);

      return (
        <div
          ref={setRefs}
          className={isChecked ? "ca-king-check" : undefined}
          style={{
            ...style,
            position: "relative",
            // über Nachbarfeldern, solange das Feld "poppt"
            zIndex: isChecked || goKind ? 2 : undefined,
          }}
        >
          {isChecked && (
            <div
              key={checkKey}
              className="ca-check-square"
              style={{
                position: "absolute",
                inset: 0,
                zIndex: -1,
                pointerEvents: "none",
                backgroundColor: String(style?.backgroundColor ?? ""),
              }}
            >
              <div
                className="ca-check-overlay"
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "rgb(230,57,70)",
                  opacity: 0.55,
                }}
              />
            </div>
          )}
          {children}
          <div style={fade(!!highlightSquareStyle, lastHighlight.current)} />
          {isSelected && (
            <div key={selKey} style={selectedWrapStyle}>
              <div style={selectedCircleStyle} />
            </div>
          )}
          <div style={fade(isDragHover, hoverSquareStyle)} />
          {isPlayable && !isCapture && <div key={selKey} style={playableSquareStyles} />}
          {isPlayable && isCapture && <div key={selKey} style={captureSquareStyles} />}
          {illegalN > 0 && (
            <div key={illegalN} style={illegalWrapStyle}>
              <div style={illegalOverlayStyle} />
              <div style={illegalCircleStyle} />
            </div>
          )}
          {goKind && (
            <GameOverEffect
              key={gameOverKey}
              kind={goKind}
              tuckRight={square[0] === (flipped ? "a" : "h")}
              tuckTop={square[1] === (flipped ? "1" : "8")}
            />
          )}
          {moveClassification && showPlayerMoveIcon && isToSquare && (
            <Image
              src={`/icons/classification/${moveClassification}.svg`}
              alt="move-icon"
              width={iconSize}
              height={iconSize}
              className={
                moveClassification === MoveClassification.Brilliant || moveClassification === MoveClassification.Great
                  ? "ca-badge-pop"
                  : undefined
              }
              style={{
                position: "absolute",
                top: -iconInset + iconOffset + "px",
                right: -iconInset + iconOffset + "px",
                zIndex: 100,
              }}
            />
          )}
        </div>
      );
    }),
    (prevProps, nextProps) => {
      if (prevProps === nextProps) return true;
      if (prevProps.square !== nextProps.square) return false;
      if (prevProps.squareColor !== nextProps.squareColor) return false;
      if (prevProps.key !== nextProps.key) return false;
      if (prevProps.ref !== nextProps.ref) return false;
      if (!areObjectsEqual(prevProps.style, nextProps.style)) return false;
      if (!areChildrensEqual(prevProps.children, nextProps.children)) {
        return false;
      }
      return true;
    }
  );

  squareRenderer.displayName = "SquareRenderer";

  return squareRenderer;
}

function GameOverEffect({
  kind,
  tuckRight,
  tuckTop,
}: {
  kind: GameOverKind;
  tuckRight: boolean;
  tuckTop: boolean;
}) {
  return (
    <div
      className={`ca-go${tuckTop ? " ca-go-top" : ""}${tuckRight ? " ca-go-right" : ""}`}
      style={{ "--go-rgb": GAME_OVER_COLORS[kind] } as CSSProperties}
    >
      <div className="ca-go-square" />
      {/* Datei statt Inline-SVG: ein Asset-Pack kann die Badges ersetzen */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ca-go-icon" src={`/icons/game-over/${kind}.svg`} alt="" draggable={false} />
      <div className="ca-go-bg" />
    </div>
  );
}

const rightClickSquareStyle: CSSProperties = {
  position: "absolute",
  width: "100%",
  height: "100%",
  backgroundColor: "#eb6150",
  opacity: 0.8,
};

const playableSquareStyles: CSSProperties = {
  position: "absolute",
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0,0,0,.14)",
  padding: "35%",
  backgroundClip: "content-box",
  borderRadius: "50%",
  boxSizing: "border-box",
  pointerEvents: "none",
  opacity: 0,
  transform: "scale(0)",
  animation: "ca-hint-in .14s cubic-bezier(.3,1.4,.5,1) forwards",
};

const selectedWrapStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  pointerEvents: "none",
};
const selectedCircleStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  width: "100%",
  height: "100%",
  borderRadius: "50%",
  backgroundColor: CLASSIC_COLORS.lastMove,
  opacity: 0.5,
  transform: "translate(-50%,-50%) scale(.4)",
  animation: "ca-select-grow .18s ease-out forwards",
};

const illegalWrapStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  pointerEvents: "none",
  zIndex: 1,
};
const illegalOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundColor: "rgb(230,57,70)",
  opacity: 0.55,
  zIndex: 1,
  animation: "ca-illegal-flash .6s ease-out forwards",
};
const illegalCircleStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  width: "100%",
  height: "100%",
  borderRadius: "100%",
  backgroundColor: "#000",
  zIndex: 2,
  animation:
    "ca-illegal-dim .28s ease-in-out forwards, ca-illegal-ring .38s ease-out forwards",
};

const hoverSquareStyle: CSSProperties = {
  position: "absolute",
  width: "100%",
  height: "100%",
  boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.65)",
};

// Ring am Feldrand, damit er um die Figur herum sichtbar bleibt
const captureSquareStyles: CSSProperties = {
  position: "absolute",
  width: "100%",
  height: "100%",
  background:
    "radial-gradient(circle closest-side at center, transparent 0 90%, rgba(0,0,0,.14) 90% 100%)",
  pointerEvents: "none",
  opacity: 0,
  transform: "scale(.4)",
  animation: "ca-hint-in .14s cubic-bezier(.3,1.4,.5,1) forwards",
};

const previousMoveSquareStyle = (
  moveClassification?: MoveClassification
): CSSProperties => ({
  position: "absolute",
  width: "100%",
  height: "100%",
  backgroundColor: moveClassification
    ? CLASSIFICATION_COLORS[moveClassification]
    : CLASSIC_COLORS.lastMove,
  opacity: 0.5,
});

const areChildrensEqual = (
  prevChildren: React.ReactNode,
  nextChildren: React.ReactNode
): boolean => {
  if (prevChildren === nextChildren) return true;
  if (!Array.isArray(prevChildren) || !Array.isArray(nextChildren)) {
    return false;
  }
  if (prevChildren.length !== nextChildren.length) return false;

  for (let i = 0; i < prevChildren.length; i++) {
    const prevChild: unknown = prevChildren[i];
    const nextChild: unknown = nextChildren[i];

    if (prevChild === nextChild) continue;

    if (!isElementWithProps(prevChild) || !isElementWithProps(nextChild)) {
      return false;
    }

    for (const key of ["row", "col", "piece", "square"]) {
      if (prevChild.props[key] !== nextChild.props[key]) {
        return false;
      }
    }
  }

  return true;
};

const isElementWithProps = (
  node: unknown
): node is React.ReactElement<Record<string, unknown>> => {
  return isObject(node) && "props" in node && isObject(node.props);
};
