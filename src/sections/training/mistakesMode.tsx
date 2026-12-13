import { useEffect, useMemo, useRef, useState } from "react";
import { useAtom } from "jotai";
import { Chess } from "chess.js";
import { Box, LinearProgress, Skeleton, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import { CLASSIFICATION_COLORS } from "@/constants";
import { uciMoveParams } from "@/lib/chess";
import { MoveClassification } from "@/types/enums";
import PuzzleBoard, { BarBtn, BigBtn, PuzzleBoardSkeleton, PuzzleStatus, ToMoveBanner, TrainingLayout, WRONG_MOVE_MS } from "./puzzleBoard";
import { openings } from "@/data/openings";
import { useEngine } from "@/hooks/useEngine";
import { DEFAULT_ENGINE } from "@/constants";
import { isAcceptableAlternative } from "./altMove";
import { MistakeItem, useMistakes } from "./mistakes";
import { solvedMistakesAtom } from "./states";
import { isPhone } from "@/lib/phone";
import CoachPanel from "./coachPanel";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { CoachMood } from "../analysis/review/coachFace";

const H = "var(--ca-heading-font)";
const SYMBOL: Partial<Record<MoveClassification, string>> = {
  [MoveClassification.Blunder]: "??",
  [MoveClassification.Mistake]: "?",
  [MoveClassification.Miss]: "?",
};

const bestSan = (m: MistakeItem): string => {
  try {
    return new Chess(m.fenBefore).move(uciMoveParams(m.bestMove)).san;
  } catch {
    return m.bestMove;
  }
};

const playedUci = (m: MistakeItem): string | undefined => {
  try {
    const mv = new Chess(m.fenBefore).move(m.playedSan);
    return mv.from + mv.to + (mv.promotion ?? "");
  } catch {
    return undefined;
  }
};


let bookFens: Set<string> | undefined;
/** Zielstellungen der Theoriezüge: Zug ist Book, wenn die Stellung danach im Eröffnungsbuch steht (wie in moveClassification) */
const bookMoves = (m: MistakeItem): string[] => {
  bookFens ??= new Set(openings.map((o) => o.fen));
  const g = new Chess(m.fenBefore);
  return g
    .moves({ verbose: true })
    .filter((mv) => bookFens!.has(mv.after.split(" ")[0]))
    .map((mv) => mv.lan);
};

export default function MistakesMode() {
  const [solved, setSolved] = useAtom(solvedMistakesAtom);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [curKey, setCurKey] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<PuzzleStatus>("yourMove");
  const [revealed, setRevealed] = useState(false);
  const [preview, setPreview] = useState(true); // Fehlerzug beim Betreten zeigen
  const [previewing, setPreviewing] = useState(true);

  const { account, data: items, isLoading, isFetching } = useMistakes();

  const unsolved = useMemo(() => items?.filter((m) => !solved[m.key]) ?? [], [items, solved]);
  const queue = useMemo(
    () => unsolved.filter((m) => !skipped.includes(m.key)),
    [unsolved, skipped]
  );
  const current = items?.find((m) => m.key === curKey) ?? queue[0];
  // Keep the shown position when the list refreshes with newer games
  useEffect(() => {
    if (!curKey && current) setCurKey(current.key);
  }, [curKey, current]);

  // Alles übersprungen -> wieder von vorn
  useEffect(() => {
    if (!current && skipped.length && unsolved.length) setSkipped([]);
  }, [current, skipped, unsolved]);

  const live = useRef(current);
  live.current = current;
  // Engine erst nach dem ersten Render starten, damit sie Laden/Brettaufbau nicht blockiert
  const [engineOn, setEngineOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setEngineOn(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const engine = useEngine(engineOn ? DEFAULT_ENGINE : undefined);
  // Engine-verified equally good alternative (strict rules in altMove.ts) counts as solved
  const [altOk, setAltOk] = useState(false);
  const [checking, setChecking] = useState(false);
  const run = useRef(0); // invalidates a pending check on reset/next

  const resetAlt = () => {
    run.current++;
    setAltOk(false);
    setChecking(false);
  };

  const next = () => {
    resetAlt();
    if (current && !solved[current.key]) setSkipped((s) => [...s, current.key]);
    setCurKey(undefined);
    setAttempt(0);
    setRevealed(false);
    setStatus("yourMove");
    setPreview(true);
    setPreviewing(true);
  };

  const replay = () => {
    resetAlt();
    setAttempt((a) => a + 1);
    setRevealed(false);
    setStatus("yourMove");
    setPreview(true);
    setPreviewing(true);
  };

  const onResult = (success: boolean, uci?: string) => {
    const c = live.current;
    if (!c) return;
    setCurKey(c.key);
    if (success && !revealed) setSolved((s) => ({ ...s, [c.key]: Date.now() }));
    if (success || revealed || !uci || !engine?.getIsReady()) return;
    const id = ++run.current;
    setChecking(true);
    isAcceptableAlternative(engine, c.fenBefore, c.bestMove, uci).then((ok) => {
      if (id !== run.current) return;
      setChecking(false);
      if (!ok) return;
      setAltOk(true);
      setSolved((s) => ({ ...s, [c.key]: Date.now() }));
    });
  };

  const solvedCount = items ? items.length - unsolved.length : 0;
  const color = current ? CLASSIFICATION_COLORS[current.classification] : undefined;
  const done = status === "correct" || altOk;
  const wrong = status === "wrong" && !altOk && !checking;
  // Falscher Zug (nach dem Partial-Credit-Check) kurz sichtbar, dann automatisch neuer Versuch
  useEffect(() => {
    if (!wrong || revealed) return;
    const t = setTimeout(() => {
      resetAlt();
      setAttempt((a) => a + 1);
      setPreview(false);
      setStatus("yourMove");
    }, WRONG_MOVE_MS + 100);
    return () => clearTimeout(t);
  }, [wrong, revealed]); // eslint-disable-line react-hooks/exhaustive-deps
  const sym = current ?(SYMBOL[current.classification] ?? "") : "";

  let coach: { text: string; mood: CoachMood } | undefined;
  if (current) {
    coach = altOk
      ? { text: `# Good\n\nThe best move would also have worked: ${bestSan(current)}`, mood: "happy" }
      : done
      ? { text: "# Well done\n\nThat fixes it!", mood: "happy" }
      : checking
        ? { text: "# Checking your move...", mood: "neutral" }
        : previewing
        ? {
            text: `# You played ${current.playedSan}${sym} here\n\nThat was a ${current.classification}. Find a better move.`,
            mood: "worried",
          }
        : revealed
          ? { text: `# Best was ${bestSan(current)}`, mood: "neutral" }
          : wrong
            ? { text: "# Not quite\n\nTry again.", mood: "worried" }
            : { text: "# Find a better move", mood: "hello" };
  }

  const info = (icon: string, text: string) => (
    <Stack direction="row" alignItems="center" gap={0.8}>
      <Icon icon={icon} height={18} style={{ opacity: 0.7 }} />
      <Typography fontSize="0.9rem" sx={{ opacity: 0.85 }}>
        {text}
      </Typography>
    </Stack>
  );

  let body;
  let footer;
  if (!account) {
    body = <Typography>Set your chess.com main account first to train on your own mistakes.</Typography>;
  } else if (isLoading || (isFetching && !current)) {
    body = (
      <>
        <CoachPanel text={"# Collecting your mistakes...\n\nThis only takes long the first time."} mood="neutral" minHeight={90} />
        <Skeleton variant="rounded" height={18} width="60%" />
        <Skeleton variant="rounded" height={18} />
      </>
    );
  } else if (!current) {
    body = (
      <>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.3rem">
          All caught up!
        </Typography>
        <Typography>Play more games or analyze more games in the database to get new positions.</Typography>
      </>
    );
    footer = (
      <Box flexGrow={1}><NavLink href="/database">
        <BigBtn>Go to database</BigBtn></NavLink></Box>
    );
  } else {
    body = (
      <>
        <Stack gap={0.8}>
          {info("mdi:account", `vs ${current.opponent}`)}
          {current.gameDate ? info("mdi:calendar", new Date(current.gameDate).toLocaleDateString()) : null}
          {info("mdi:chess-pawn", `Move ${current.moveNumber}`)}
        </Stack>
        <Stack direction="row" alignItems="center" gap={1}>
          <Box component="img" src={`/icons/classification/${current.classification}.svg`} alt="" width={28} height={28} />
          <Typography>
            You played{" "}
            <b style={{ color }}>
              {current.playedSan}
              {sym}
            </b>{" "}
            — a {current.classification}
          </Typography>
        </Stack>
        {coach && (
          <CoachPanel text={coach.text} mood={coach.mood} minHeight={90} />
        )}
        {isPhone() && (
          <PhoneSlot name="strip">
            <Typography fontWeight={700} fontSize="0.9rem">
              {unsolved.length} to fix · {solvedCount} solved
            </Typography>
          </PhoneSlot>
        )}
        {items && (
          <Stack gap={0.8}>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
              {unsolved.length} to fix · {solvedCount} solved
            </Typography>
            <LinearProgress
              variant="determinate"
              value={items.length ? (solvedCount / items.length) * 100 : 0}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.12)",
                "& .MuiLinearProgress-bar": { bgcolor: "#81b64c" },
              }}
            />
          </Stack>
        )}
      </>
    );
    footer = (
      <>
        <BarBtn label="Show my move" icon="mdi:eye-outline" onClick={replay} disabled={previewing} />
        <Box flexShrink={0} width={48}><NavLink href={`/?gameId=${current.dbId}&move=${current.ply}`}>
          <BarBtn label="Analyze game" icon="mdi:chart-line" onClick={() => {}} />
        </NavLink></Box>
        <BarBtn
          label="Show solution"
          icon="mdi:lightbulb-on-outline"
          onClick={() => setRevealed(true)}
          disabled={revealed || previewing || done}
        />
        <BarBtn label="Skip" icon="mdi:skip-next" onClick={next} disabled={done} />
        <BigBtn disabled={!done && !revealed} onClick={next}>
          Next
        </BigBtn>
      </>
    );
  }

  return (
    <TrainingLayout
      phone={current ? "overview" : "page"}
      footer={footer}
      board={
        current ? (
          <PuzzleBoard
            resetKey={`${current.key}:${attempt}`}
            fen={current.fenBefore}
            moves={[current.bestMove]}
            acceptMoves={[...current.acceptable, ...bookMoves(current)].filter((m) => m !== playedUci(current))}
            setupMove={false}
            revealOnFail={false}
            previewMove={preview ? playedUci(current) : undefined}
            previewClassification={current.classification}
            onPreviewChange={setPreviewing}
            showSolution={revealed}
            onResult={onResult}
            onStatus={setStatus}
          />
        ) : (
          <PuzzleBoardSkeleton />
        )
      }
    >
      {current && <ToMoveBanner color={new Chess(current.fenBefore).turn() === "w" ? "White" : "Black"} />}
      {!isPhone() && (
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon icon="mdi:target" height={28} color="#81b64c" />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
            Fix your mistakes
          </Typography>
        </Stack>
      )}
      {body}
    </TrainingLayout>
  );
}
