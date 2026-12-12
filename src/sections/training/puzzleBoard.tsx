import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PrimitiveAtom, atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Box, Button, IconButton, Skeleton, Stack, Tooltip, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import { CurrentPosition } from "@/types/eval";
import { CoachMood } from "../analysis/review/coachFace";
import Board from "@/components/board";
import { useChessActions } from "@/hooks/useChessActions";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useBoardRect } from "@/hooks/useBoardRect";
import { uciMoveParams } from "@/lib/chess";
import { getTitleBarHeight } from "@/lib/desktop";
import { isPhone, phoneBarSx } from "@/lib/phone";
import PhoneScreen, { PhoneDrawer, PhoneSlot, PhoneSlots, PhoneSlotsContext, PhoneTitle, phoneBoardSize } from "@/components/phone/phoneScreen";
import { useRouter } from "next/router";
import { trainingLabel } from "./trainingNav";
import { playPuzzleFailedSound, playPuzzleSolvedSound } from "@/lib/sounds";
import { Color, MoveClassification } from "@/types/enums";
import { REFUTE_COLOR, REFUTE_SHOW_MS } from "./courses/refutation";

export type PuzzleStatus = "yourMove" | "correct" | "wrong";

export interface MoveInfo {
  ok: boolean;
  /** Puzzle ist mit diesem Zug beendet (gelöst oder gescheitert) */
  done: boolean;
}

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Coach-Text + Stimmung nach einem Nutzerzug (fast: schnell gelöst -> amazed) */
export function coachForMove({ ok, done }: MoveInfo, fast = false): { text: string; mood: CoachMood } {
  if (!ok)
    return {
      text: `# Incorrect — try again

${pick(["That is not the move.", "Not quite.", "That does not work here."])}${done ? "" : " Use Hint if you are stuck."}`,
      mood: pick<CoachMood>(["worried", "skeptical"]),
    };
  if (!done)
    return {
      text: `# ${pick(["Correct, keep going", "Good move", "Nice, go on"])}`,
      mood: "happy",
    };
  return fast
    ? { text: `# Solved — ${pick(["Spot on!", "Lightning fast!", "Brilliant!"])}`, mood: "amazed" }
    : { text: `# Solved — ${pick(["Well done!", "Nice work!", "That's it!"])}`, mood: "happy" };
}

const SHOW_ICON = atom(true);
/** So lange bleibt ein falscher Zug samt Badge sichtbar, bevor die Stellung zurückgesetzt wird */
export const WRONG_MOVE_MS = 1300;

interface Props {
  /** Wird nach jedem Nutzerzug aufgerufen */
  onMove?: (m: MoveInfo) => void;
  /** 0 = kein Hinweis, 1 = Figur markieren, 2 = Pfeil (gilt nur für den aktuellen Zug) */
  hintLevel?: number;
  fen: string;
  /** UCI-Züge; bei setupMove (Standard) ist der erste Zug der Zug des Gegners */
  moves: string[];
  setupMove?: boolean;
  /** Weitere akzeptierte Züge (UCI) für den ersten Nutzerzug */
  acceptMoves?: string[];
  /** uci = der falsch gespielte Zug (nur bei success=false) */
  onResult: (success: boolean, uci?: string) => void;
  onStatus?: (status: PuzzleStatus) => void;
  /** true, solange der Nutzer ziehen darf (nicht bei Setup-Zug, Gegnerantwort, Vorschau, Ende) */
  onTurn?: (userToMove: boolean) => void;
  /** false: bei falschem Zug den falschen Zug zurücknehmen statt den richtigen zu zeigen */
  revealOnFail?: boolean;
  /** true: falscher Zug beendet das Puzzle nicht; er wird zurückgenommen und der Nutzer versucht es erneut (onResult(false) bei jedem Fehler) */
  retryOnFail?: boolean;
  /** Mit retryOnFail: Antwort des Gegners auf den falschen Zug (wird mit Pfeil gespielt, dann beide Züge zurück); onRefute bekommt den Text */
  refute?: (fenAfter: string, san: string) => Promise<{ uci: string; text: string } | undefined>;
  onRefute?: (text?: string) => void;
  /** UCI: Zug wird nach 600ms gespielt, 1.2s gezeigt und zurückgenommen; erst danach darf der Nutzer ziehen */
  previewMove?: string;
  /** Icon (z. B. Blunder) auf dem Vorschau-Zug */
  previewClassification?: MoveClassification;
  onPreviewChange?: (active: boolean) => void;
  /** true: erwarteten Zug auf dem Brett spielen und Eingabe sperren (zählt nicht als gelöst) */
  showSolution?: boolean;
  /** Wird exakt über das Brett (ohne Namenszeilen) gelegt, z.B. Countdown */
  overlay?: ReactNode;
}

const YOU = { name: "You" };
const PUZZLE = { name: "Puzzle" };

interface Ui {
  open: boolean;
  arrows?: Arrow[];
}

/**
 * Brett bleibt zwischen Puzzles gemountet (stabile Atome, nur die Stellung wird getauscht).
 * `resetKey` ändern (z.B. puzzle.id, Versuchszähler) setzt das Puzzle zurück; ohne neu = fen+moves.
 */
// Zuletzt gezeigte Stellung: der Lade-Platzhalter zeigt sie, damit beim Moduswechsel nie ein leeres Feld aufblitzt
let lastShown: { fen: string; color: Color } = { fen: new Chess().fen(), color: Color.White };

export default function PuzzleBoard(props: Props & { resetKey?: string | number; paused?: boolean }) {
  const { fen, moves, setupMove = true, resetKey = "", paused = false } = props;
  const puzzleKey = `${resetKey}|${fen}|${moves.join(" ")}`;
  const screenSize = useScreenSize();
  const gameAtom = useMemo(() => atom(new Chess(fen)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const positionAtom = useMemo(() => atom<CurrentPosition>({}), []);
  const game = useAtomValue(gameAtom);
  const setGame = useSetAtom(gameAtom);
  const setPosition = useSetAtom(positionAtom);
  const [active, setActive] = useState<string | null>(null);
  const [ui, setUi] = useState<Ui>({ open: false });

  // Vor dem Paint: alten Controller entfernen (Timer weg), neue Stellung sofort setzen, dann neuen Controller mounten.
  // Der Controller startet so garantiert mit frischer Stellung (keine veralteten h-Effekte).
  useLayoutEffect(() => {
    setUi({ open: false });
    setGame(new Chess(fen));
    setPosition({});
    setActive(puzzleKey);
  }, [puzzleKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const userColor = useMemo(() => {
    const turn = new Chess(fen).turn();
    return (setupMove ? (turn === "w" ? "b" : "w") : turn) as Color;
  }, [fen, setupMove]);
  lastShown = { fen: game.fen(), color: userColor };
  const boardSize = puzzleBoardSize(screenSize, useAtomValue(trainingTopAtom));

  // Overlay-Rechteck = echtes Brett-Element relativ zum Wrapper (folgt jedem Resize)
  const [wrapRef, rect] = useBoardRect(!!props.overlay, [boardSize]);

  return (
    <Box ref={wrapRef} position="relative" width={boardSize}>
      {/* paused: Brett zeigt die Stellung, Logik/Setup-Zug startet erst danach */}
      {active === puzzleKey && !paused && (
        <PuzzleController
          key={puzzleKey}
          {...props}
          gameAtom={gameAtom}
          positionAtom={positionAtom}
          onUi={setUi}
        />
      )}
      <Board
        id="PuzzleBoard"
        canPlay={ui.open ? userColor : false}
        gameAtom={gameAtom}
        boardSize={boardSize}
        whitePlayer={userColor === Color.White ? YOU : PUZZLE}
        blackPlayer={userColor === Color.White ? PUZZLE : YOU}
        boardOrientation={userColor}
        hideCapturedPieces
        currentPositionAtom={positionAtom}
        showPlayerMoveIconAtom={SHOW_ICON}
        extraArrows={ui.arrows}
        // Stellungswechsel zum nächsten Puzzle (keine Züge) ohne Animation, Züge danach animiert
        animationDuration={game.history().length === 0 ? 0 : 200}
      />
      {props.overlay && rect && (
        <Box position="absolute" top={rect.top} left={rect.left} width={rect.size} height={rect.size} zIndex={10}>
          {props.overlay}
        </Box>
      )}
    </Box>
  );
}

/** Spiellogik eines Puzzles ohne eigenes UI; wird pro Puzzle neu gemountet (key) und setzt so alle States/Timer/Refs zurück */
function PuzzleController({
  fen,
  moves,
  setupMove = true,
  acceptMoves,
  onResult,
  onStatus,
  onTurn,
  revealOnFail = true,
  retryOnFail = false,
  refute,
  onRefute,
  previewMove: previewProp,
  previewClassification,
  onPreviewChange,
  showSolution = false,
  onMove,
  hintLevel = 0,
  gameAtom,
  positionAtom,
  onUi,
}: Props & {
  gameAtom: PrimitiveAtom<Chess>;
  positionAtom: PrimitiveAtom<CurrentPosition>;
  onUi: (ui: Ui) => void;
}) {
  // Vorschau + Setup-Zug zusammen wird nicht unterstützt (Setup liefe nie nach der Vorschau): Vorschau ignorieren
  const previewMove = setupMove ? undefined : previewProp;
  const game = useAtomValue(gameAtom);
  const setGame = useSetAtom(gameAtom);
  const { playMove } = useChessActions(gameAtom);
  const [status, setStatus] = useState<PuzzleStatus>("yourMove");
  const finished = useRef(false);
  const [previewing, setPreviewing] = useState(!!previewMove);
  const previewRef = useRef(!!previewMove);
  const cb = useRef({ onResult, onStatus, playMove, onPreviewChange, onMove, onTurn, refute, onRefute });
  cb.current = { onResult, onStatus, playMove, onPreviewChange, onMove, onTurn, refute, onRefute };
  // Fehlerfolge (Widerlegung, Zurücknehmen) überlebt die History-Änderungen, die sie selbst macht
  const [refuteArrow, setRefuteArrow] = useState<Arrow>();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const setPosition = useSetAtom(positionAtom);
  const [hintPly, setHintPly] = useState(-1);

  const userParity = setupMove ? 1 : 0;

  useEffect(() => cb.current.onStatus?.(status), [status]);

  useEffect(() => {
    if (!previewMove) return cb.current.onPreviewChange?.(false);
    const g = new Chess(fen);
    const end = () => {
      previewRef.current = false;
      setPreviewing(false);
      cb.current.onPreviewChange?.(false);
    };
    try {
      g.move(uciMoveParams(previewMove));
    } catch {
      end();
      return;
    }
    const last = g.history({ verbose: true }).at(-1);
    const ts = [
      setTimeout(() => {
        setGame(g);
        if (previewClassification && last)
          setPosition({ lastMove: last, eval: { moveClassification: previewClassification } } as unknown as CurrentPosition);
      }, 600),
      setTimeout(() => {
        setPosition({});
        setGame(new Chess(fen));
      }, 1800),
      setTimeout(end, 2200),
    ];
    return () => ts.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const solutionShown = useRef(false);
  useEffect(() => {
    if (!showSolution) return;
    solutionShown.current = true;
    finished.current = true;
    const g = new Chess(fen);
    try {
      moves.slice(0, setupMove ? 2 : 1).forEach((m) => g.move(uciMoveParams(m)));
    } catch {}
    setGame(g);
  }, [showSolution]); // eslint-disable-line react-hooks/exhaustive-deps

  const history = game.history({ verbose: true });
  const h = history.length;

  // Gegnerzug gespielt -> Badge/Hinweis des letzten Nutzerzugs entfernen
  useEffect(() => {
    if (h > 0 && (h - 1) % 2 !== userParity) setPosition({});
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps

  const userTurn = status === "yourMove" && !previewing && !showSolution && h % 2 === userParity;
  useEffect(() => cb.current.onTurn?.(userTurn), [userTurn]);

  useEffect(() => {
    if (hintLevel > 0) setHintPly(h);
  }, [hintLevel]); // eslint-disable-line react-hooks/exhaustive-deps
  const hintMove =
    hintLevel > 0 && hintPly === h && status === "yourMove" && !previewing && h % 2 === userParity
      ? moves[h]
      : undefined;
  useEffect(() => {
    if (!hintMove) return;
    const from = hintMove.slice(0, 2);
    setPosition({ lastMove: { from, to: from } } as unknown as CurrentPosition);
  }, [hintMove, setPosition]);
  const hintArrows = useMemo<Arrow[] | undefined>(
    () =>
      hintMove && hintLevel >= 2
        ? [[hintMove.slice(0, 2), hintMove.slice(2, 4), "rgba(129,182,76,0.9)"] as Arrow]
        : undefined,
    [hintMove, hintLevel]
  );

  useEffect(() => {
    if (finished.current || previewRef.current) return;
    const { playMove } = cb.current;

    if (h === 0 && setupMove) {
      const t = setTimeout(() => playMove({ ...uciMoveParams(moves[0]), opponent: true }), 350);
      return () => clearTimeout(t);
    }
    // Gegnerzug gespielt (oder Start ohne Setup) -> Nutzer ist dran
    if (h === 0 || (h - 1) % 2 !== userParity) return;

    // Nutzer hat Zug h-1 gespielt (Lichess-Regel: auch jedes Matt zählt)
    const lan = history[h - 1].lan;
    const ok = lan === moves[h - 1] || !!acceptMoves?.includes(lan) || game.isCheckmate();
    const mark = (c: MoveClassification) =>
      setPosition({ lastMove: history[h - 1], eval: { moveClassification: c } } as unknown as CurrentPosition);
    if (!ok && retryOnFail) {
      // Nur den falschen Zug zurücknehmen und weiterspielen lassen (Lösung erst über den Hinweis)
      mark(MoveClassification.Blunder);
      cb.current.onMove?.({ ok: false, done: false });
      setStatus("wrong");
      playPuzzleFailedSound();
      cb.current.onResult(false, lan);
      const before = history.slice(0, h - 1).map((m) => m.lan);
      const back = () => {
        if (solutionShown.current) return;
        setRefuteArrow(undefined);
        cb.current.onRefute?.(undefined);
        setPosition({});
        const g = new Chess(fen);
        before.forEach((m) => g.move(m));
        setGame(g);
        setStatus("yourMove");
      };
      const started = Date.now();
      const fenAfter = game.fen();
      (cb.current.refute?.(fenAfter, history[h - 1].san) ?? Promise.resolve(undefined)).then((r) => {
        if (!r) {
          later(back, Math.max(0, WRONG_MOVE_MS - (Date.now() - started)));
          return;
        }
        later(() => {
          if (solutionShown.current) return;
          const g = new Chess(fenAfter);
          try {
            g.move(uciMoveParams(r.uci));
          } catch {
            return back();
          }
          const replay = new Chess(fen);
          [...before, lan, r.uci].forEach((m) => replay.move(uciMoveParams(m)));
          setRefuteArrow([r.uci.slice(0, 2), r.uci.slice(2, 4), REFUTE_COLOR] as Arrow);
          cb.current.onRefute?.(r.text);
          setGame(replay);
          later(back, REFUTE_SHOW_MS);
        }, Math.max(0, 600 - (Date.now() - started)));
      });
      return;
    }
    if (!ok) {
      finished.current = true;
      mark(MoveClassification.Blunder);
      cb.current.onMove?.({ ok: false, done: true });
      setStatus("wrong");
      playPuzzleFailedSound();
      cb.current.onResult(false, lan);
      const t = setTimeout(() => {
        if (solutionShown.current) return;
        setPosition({});
        // Lösung zeigen: falschen Zug durch den richtigen ersetzen
        const g = new Chess(fen);
        moves.slice(0, revealOnFail ? h : h - 1).forEach((m) => g.move(uciMoveParams(m)));
        setGame(g);
      }, WRONG_MOVE_MS);
      return () => clearTimeout(t);
    }
    const done = h >= moves.length || game.isCheckmate();
    mark(MoveClassification.Best);
    cb.current.onMove?.({ ok: true, done });
    if (done) {
      finished.current = true;
      setStatus("correct");
      playPuzzleSolvedSound();
      cb.current.onResult(true);
      return;
    }
    const t = setTimeout(() => playMove({ ...uciMoveParams(moves[h]), opponent: true }), 400);
    return () => clearTimeout(t);
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = status === "yourMove" && !previewing && !showSolution;
  const arrows = useMemo(() => (refuteArrow ? [refuteArrow] : hintArrows), [refuteArrow, hintArrows]);
  useLayoutEffect(() => onUi({ open, arrows }), [open, arrows, onUi]);

  return null;
}

const GREEN = "#81b64c";

/** Brett links, Panel rechts: so hoch wie das Brett, Inhalt scrollt, `footer` (Aktionsleiste) unten fixiert */
/** Brettgröße der Trainingsseiten; 900 ist der md-Layout-Breakpoint (wie play/board.tsx) */
export const puzzleBoardSize = (screenSize: { width: number; height: number }, top: number) =>
  isPhone()
    ? phoneBoardSize()
    : window.innerWidth < 900
    ? Math.min(screenSize.width, screenSize.height - 150)
    : // Same proportions as Game Analysis (520px panel, 24px gap, 48px left where analysis has its eval bar);
      // the layout starts `top - ANALYSIS_TOP` lower than the analysis board (tab bar, headers), so that much less height
      Math.min(screenSize.width - 520 - 24, window.innerHeight - getTitleBarHeight() - 84 - (top - ANALYSIS_TOP)) - 48;

/** Viewport y where the Game Analysis board column starts */
const ANALYSIS_TOP = 46;
/** Viewport y where TrainingLayout starts; measured before paint, kept across tabs */
export const trainingTopAtom = atom(110);

/** Platzhalter in exakter Größe von PuzzleBoard (Brett + 2 Namenszeilen à 40px + 2 Abstände à 12px) */
/** Platzhalter beim Laden: dasselbe Brett (nicht bespielbar) mit der zuletzt gezeigten Stellung */
export function PuzzleBoardSkeleton() {
  const size = puzzleBoardSize(useScreenSize(), useAtomValue(trainingTopAtom));
  const [{ fen, color }] = useState(lastShown);
  const gameAtom = useMemo(() => atom(new Chess(fen)), [fen]);
  return (
    <Box position="relative" width={size}>
      <Board
        id="PuzzleBoard"
        canPlay={false}
        gameAtom={gameAtom}
        boardSize={size}
        whitePlayer={color === Color.White ? YOU : PUZZLE}
        blackPlayer={color === Color.White ? PUZZLE : YOU}
        boardOrientation={color}
        hideCapturedPieces
        animationDuration={0}
      />
    </Box>
  );
}

interface LayoutProps {
  board: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * Phone only. "board" (default): the board screen right away, the panel behind its info button.
   * "overview": the panel as a page, its Start button opens the board screen. "page": no board at all.
   */
  phone?: "board" | "overview" | "page";
  /** Phone: the panel has nothing to show besides coach, title and buttons */
  noDetails?: boolean;
  /** Phone: back arrow of the board screen; default: the overview, else the previous page */
  onBack?: () => void;
}

/** Phone: the board screen of an "overview" layout is open (reset by the training page) */
export const phoneBoardOpenAtom = atom(false);

/** The board is on screen: on the phone only after Start (timers and autoplay wait for it) */
export const useBoardShown = () => {
  const open = useAtomValue(phoneBoardOpenAtom);
  return !isPhone() || open;
};

function PhoneTraining({ board, children, footer, phone = "board", noDetails, onBack }: LayoutProps) {
  const label = trainingLabel(useRouter().query.mode);
  const [open, setOpen] = useAtom(phoneBoardOpenAtom);
  const [details, setDetails] = useState(false);
  const [slots, setSlots] = useState<PhoneSlots>({});
  const refs = useMemo(() => {
    const ref = (name: keyof PhoneSlots) => (el: HTMLElement | null) => setSlots((s) => ({ ...s, [name]: el }));
    return { title: ref("title"), coach: ref("coach"), strip: ref("strip"), footer: ref("footer") };
  }, []);
  // mounted with the first opening, then kept: going back to the overview does not reset the exercise
  const opened = useRef(false);
  if (open) opened.current = true;
  const overview = phone === "overview";

  const page = (bar?: ReactNode) => (
    <Box borderRadius={2} sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)" }}>
      <Stack p={1.5} gap={1.5}>
        {children}
      </Stack>
      {bar && (
        <Stack direction="row" alignItems="center" gap={1} p={1} sx={{ ...phoneBarSx, borderRadius: "0 0 8px 8px" }}>
          {bar}
        </Stack>
      )}
    </Box>
  );
  if (phone === "page") return page(footer);

  // empty slot: the fallback next to it shows
  const slotSx = { "&:empty": { display: "none" }, "&:not(:empty) + .fallback": { display: "none" } };
  return (
    <PhoneSlotsContext.Provider value={slots}>
      {overview && page(<BigBtn onClick={() => setOpen(true)}>{opened.current ? "Continue" : "Start"}</BigBtn>)}
      {(!overview || opened.current) && (
        <PhoneScreen
          hidden={overview && !open}
          onBack={onBack ?? (overview ? () => setOpen(false) : undefined)}
          title={
            <>
              <Box ref={refs.title} sx={slotSx} />
              <Box className="fallback">
                <PhoneTitle>{label}</PhoneTitle>
              </Box>
            </>
          }
          actions={
            !overview &&
            !noDetails && (
              <IconButton aria-label="Details" onClick={() => setDetails(true)}>
                <Icon icon="mdi:information-outline" height={26} />
              </IconButton>
            )
          }
          coach={<Stack ref={refs.coach} mt="auto" py={0.5} gap={1} />}
          board={board}
          strip={<Box ref={refs.strip} px={1.5} sx={slotSx} />}
          footer={
            footer ?? (
              <>
                <Stack ref={refs.footer} direction="row" gap={1} flex={1} sx={slotSx} />
                <Stack className="fallback" direction="row" flex={1}>
                  {!overview && !noDetails && (
                    <Button fullWidth variant="outlined" onClick={() => setDetails(true)}>
                      Details
                    </Button>
                  )}
                </Stack>
              </>
            )
          }
        />
      )}
      {/* mounted while closed: part of the exercise logic lives in the panel */}
      {!overview && (
        <PhoneDrawer open={details} onClose={() => setDetails(false)} keepMounted>
          {children}
        </PhoneDrawer>
      )}
    </PhoneSlotsContext.Provider>
  );
}

export function TrainingLayout(props: LayoutProps) {
  return isPhone() ? <PhoneTraining {...props} /> : <PanelLayout {...props} />;
}

function PanelLayout({ board, children, footer }: LayoutProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useAtom(trainingTopAtom);
  // layout effect: a changed offset re-renders the board size before anything is painted
  useLayoutEffect(() => {
    const y = Math.round(rowRef.current?.getBoundingClientRect().top ?? top);
    if (y !== top) setTop(y);
  });
  return (
    // centred like Game Analysis; stretch: the panel spans the whole board column (both name rows included)
    <Box ref={rowRef} display="flex" flexWrap="wrap" gap={{ xs: 4, md: 3 }} justifyContent="center" alignItems="stretch">
      <Box pl={{ xs: 0, md: "48px" }}>{board}</Box>
      <Box
        flex="1 1 320px"
        minWidth={0}
        maxWidth={520}
        // like the Game Analysis panel: down to the window edge
        minHeight={{ xs: 0, md: `calc(var(--ca-app-h) - 30px - ${top - ANALYSIS_TOP}px)` }}
        position="relative"
        borderRadius={2}
        sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)" }}
      >
        {/* md+: absolut, damit der Inhalt die Zeilenhöhe (= Brett) nicht vergrößert, sondern scrollt */}
        <Stack position={{ xs: "relative", md: "absolute" }} sx={{ inset: { md: 0 } }}>
          <Stack flex={1} minHeight={0} p={3} gap={2.5} sx={{ overflowY: "auto" }}>
            {children}
          </Stack>
          {footer && (
            <Stack
              direction="row"
              alignItems="center"
              gap={1}
              p={2}
              sx={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
            >
              {footer}
            </Stack>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

/** "White/Black to move" header at the top of a training panel */
export function ToMoveBanner({ color, aside }: { color?: "White" | "Black"; aside?: ReactNode }) {
  const phone = isPhone();
  return (
    <PhoneSlot name="title">
    <Stack
      direction="row"
      alignItems="center"
      justifyContent={phone ? undefined : "center"}
      gap={phone ? 1 : 1.5}
      px={phone ? 0 : 2}
      py={phone ? 0 : 1.8}
      sx={phone ? undefined : { bgcolor: "rgba(0,0,0,0.3)", borderRadius: 2, mx: -1, mt: -1 }}
    >
      {color ? (
        <>
          <Box
            width={phone ? 20 : 28}
            height={phone ? 20 : 28}
            borderRadius="4px"
            bgcolor={color === "White" ? "#fff" : "#000"}
            border="2px solid rgba(255,255,255,0.7)"
          />
          <Typography fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize={phone ? "1.1rem" : "1.5rem"}>
            {color} to move
          </Typography>
        </>
      ) : (
        <Skeleton width={140} height={26} />
      )}
      {phone && aside && <Box ml="auto" pr={1}>{aside}</Box>}
    </Stack>
    </PhoneSlot>
  );
}

/** Icon-Button der Aktionsleiste */
export function BarBtn({
  label,
  icon,
  onClick,
  disabled = false,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          aria-label={label}
          onClick={onClick}
          disabled={disabled}
          sx={{ bgcolor: "rgba(255,255,255,0.08)", borderRadius: 1.5, width: 48, height: 48 }}
        >
          <Icon icon={icon} height={26} />
        </IconButton>
      </span>
    </Tooltip>
  );
}

/** Große grüne Hauptaktion der Aktionsleiste */
export function BigBtn({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="contained"
      disabled={disabled}
      onClick={onClick}
      sx={{
        flexGrow: 1,
        height: 48,
        fontFamily: "var(--ca-heading-font)",
        fontWeight: 800,
        fontSize: "1.1rem",
        bgcolor: GREEN,
        color: "#fff",
        "&:hover": { bgcolor: "#6fa13e" },
      }}
    >
      {children}
    </Button>
  );
}
