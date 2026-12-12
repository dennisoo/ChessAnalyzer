import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { isPhone } from "@/lib/phone";
import { PrimitiveAtom, atom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Box, Button, Chip, MenuItem, Select, Stack, Tab, Tabs, Typography } from "@mui/material";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import Board from "@/components/board";
import { useChessActions } from "@/hooks/useChessActions";
import { useScreenSize } from "@/hooks/useScreenSize";
import { Color } from "@/types/enums";
import { CoachMood } from "../analysis/review/coachFace";
import CoachPanel from "./coachPanel";
import { PhoneSlot, PhoneTitle } from "@/components/phone/phoneScreen";
import { BarBtn, BigBtn, TrainingLayout, puzzleBoardSize, trainingTopAtom } from "./puzzleBoard";
import InfoTabs, { AnalyzeButton, Bullets, SideBadge } from "./openingsInfo";
import { familyOfLine } from "./openingsFamily";
import { COACH_DONE, COACH_PRAISE, COACH_WRONG, OpeningLine } from "./openingLines";
import { STAGES, Stage, masteryAtom, recommendedStage, recordStage } from "./openingsMastery";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const stripSan = (s: string) => s.replace(/[+#]/g, "");
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
const ASK = ["What's the move?", "Your move. What do you play?", "Do you remember the move?", "What comes next?"];
const PIECES: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
const label = (i: number, san: string) =>
  i % 2 === 0 ? `${i / 2 + 1}.${san}` : `${(i - 1) / 2 + 1}...${san}`;

type Sideline = OpeningLine["sidelines"][number];

interface LessonProps {
  line: OpeningLine;
  stage: Stage;
  onStage: (s: Stage) => void;
  onBack: () => void;
  onLine: (id: string) => void;
  onAll: () => void;
  /** Next stop of the opening's course (shown after the test) */
  courseNext?: { label: string; run: () => void };
}

export default function OpeningLesson({ line, stage, onStage, onBack, onLine, onAll, courseNext }: LessonProps) {
  const screenSize = useScreenSize();
  // One game atom + Board for the whole lesson: stage/line changes only reset the position, never remount the board
  const gameAtom = useMemo(() => atom(new Chess()), []);
  const setGame = useSetAtom(gameAtom);
  const [ui, setUi] = useState<{ canPlay: boolean; arrows?: Arrow[] }>({ canPlay: true });
  const [readyKey, setReadyKey] = useState("");
  const mastery = useAtomValue(masteryAtom);
  const setMastery = useSetAtom(masteryAtom);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<"main" | "side">("main");
  const [result, setResult] = useState<{ errors: number; note?: string }>();
  const acc = useRef(0);
  const userParity = line.color === "white" ? 0 : 1;
  const lessonKey = `${line.id}-${stage}`;
  const [seenKey, setSeenKey] = useState(lessonKey);
  if (seenKey !== lessonKey) {
    // reset run state when line or stage changes (derived-state pattern, no remount)
    setSeenKey(lessonKey);
    acc.current = 0;
    setPhase("main");
    setResult(undefined);
    setRun(0);
  }
  const recommended = useMemo(() => recommendedStage(mastery[line.id]), [line.id, result]); // eslint-disable-line react-hooks/exhaustive-deps

  // One random sideline per test run (only deviations by the opponent)
  const side: Sideline | undefined = useMemo(() => {
    const ok = line.sidelines.filter((s) => s.atPly % 2 !== userParity && s.atPly < line.moves.length);
    return ok[Math.floor(Math.random() * ok.length)];
  }, [line, run]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setMastery((m) => ({ ...m, [line.id]: { ...m[line.id], testStreak: m[line.id]?.testStreak ?? 0, lastPlayed: Date.now() } }));
  }, [line.id, setMastery]);

  const finalize = (errors: number, note?: string) => {
    setMastery((m) => recordStage(m, line.id, stage, errors));
    setResult({ errors, note });
  };
  const onDone = (errors: number) => {
    acc.current += errors;
    if (stage === "test" && phase === "main" && side) {
      setPhase("side");
      return;
    }
    finalize(acc.current, phase === "side" ? side?.note : undefined);
  };
  const repeat = () => {
    acc.current = 0;
    setPhase("main");
    setResult(undefined);
    setRun((r) => r + 1);
  };

  const fam = familyOfLine(line);
  const sibs = (line.counter ? fam?.counters : fam?.lines) ?? [line];
  const idx = sibs.findIndex((l) => l.id === line.id);
  const header = (
    <>
      <Stack direction="row" alignItems="center" gap={0.5}>
        <Button size="small" sx={{ minWidth: 32, px: 0 }} disabled={idx <= 0} onClick={() => onLine(sibs[idx - 1].id)}>
          ‹
        </Button>
        <Select
          size="small"
          variant="standard"
          disableUnderline
          value={line.id}
          onChange={(e) => (e.target.value === "__all" ? onAll() : onLine(e.target.value))}
          sx={{ flex: 1, minWidth: 0, fontFamily: H, fontWeight: 800, fontSize: "1.1rem" }}
        >
          {sibs.map((l) => (
            <MenuItem key={l.id} value={l.id}>
              {l.name}
            </MenuItem>
          ))}
          <MenuItem value="__all">All openings…</MenuItem>
        </Select>
        <Button
          size="small"
          sx={{ minWidth: 32, px: 0 }}
          disabled={idx < 0 || idx >= sibs.length - 1}
          onClick={() => onLine(sibs[idx + 1].id)}
        >
          ›
        </Button>
      </Stack>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <SideBadge color={line.color} />
        {line.counter && <Chip size="small" color="warning" label="How to counter" />}
        {!isPhone() && (
          <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }}>
            The trainer plays {line.color === "white" ? "Black" : "White"}.
          </Typography>
        )}
      </Stack>
      <Tabs
        value={stage}
        onChange={(_, v) => onStage(v)}
        variant="fullWidth"
        sx={{ minHeight: 36, "& .MuiTab-root": { minHeight: 36, py: 0, fontWeight: 700, textTransform: "none" } }}
        TabIndicatorProps={{ style: { backgroundColor: GREEN } }}
      >
        {STAGES.map((s, i) => (
          <Tab
            key={s.id}
            value={s.id}
            label={
              <Stack direction="row" alignItems="center" gap={0.6}>
                {i + 1} {s.label}
                {s.id === recommended && (
                  <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: GREEN }} />
                )}
              </Stack>
            }
          />
        ))}
      </Tabs>
    </>
  );

  const ownPlans = familyOfLine(line)?.data?.typicalPlans[line.color] ?? [];
  const summary = result && (
    <Stack gap={1.5} p={2} borderRadius={2} sx={{ background: "var(--ca-hover, rgba(255,255,255,0.05))" }}>
      <Typography fontFamily={H} fontWeight={800}>
        {stage === "learn"
          ? "Lesson complete"
          : result.errors === 0
            ? "Perfect, no mistakes!"
            : `${result.errors} mistake${result.errors === 1 ? "" : "s"}`}
      </Typography>
      {result.note && (
        <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
          {result.note}
        </Typography>
      )}
      <Typography fontWeight={700} fontSize="0.85rem">
        Key ideas
      </Typography>
      <Bullets items={line.keyIdeas} />
      {line.plans.length > 0 && (
        <>
          <Typography fontWeight={700} fontSize="0.85rem">
            Plans
          </Typography>
          <Bullets items={line.plans} />
        </>
      )}
      {ownPlans.length > 0 && (
        <>
          <Typography fontWeight={700} fontSize="0.85rem">
            Typical plans in the {line.family}
          </Typography>
          <Bullets items={ownPlans} />
        </>
      )}
      <Stack direction="row" gap={1} flexWrap="wrap">
        {stage !== "test" && !(stage === "practice" && courseNext) && (
          <Button
            variant="contained"
            sx={{ backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }}
            onClick={() => onStage(stage === "learn" ? "practice" : "test")}
          >
            Next stage
          </Button>
        )}
        {stage !== "learn" && courseNext && (
          <Button variant="contained" sx={{ backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }} onClick={courseNext.run}>
            {courseNext.label}
          </Button>
        )}
        <Button variant="outlined" onClick={repeat}>
          Repeat
        </Button>
        <Button onClick={onBack}>Back to openings</Button>
      </Stack>
    </Stack>
  );

  const sideSeq = side && [...line.moves.slice(0, side.atPly), side.move, ...side.reply];
  const inSide = phase === "side" && !!side && !!sideSeq;
  const seq = inSide ? sideSeq : line.moves;
  const start = inSide ? side.atPly : 0;
  const runKey = `${lessonKey}-${run}-${phase}`;

  // Reset the position before the new Run mounts (layout effect: no paint in between)
  useLayoutEffect(() => {
    const g = new Chess();
    seq.slice(0, start).forEach((m) => g.move(m));
    setGame(g);
    setUi({ canPlay: true });
    setReadyKey(runKey);
  }, [runKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const userColor = (line.color === "white" ? Color.White : Color.Black) as Color;
  const boardSize = puzzleBoardSize(screenSize, useAtomValue(trainingTopAtom));

  const nextStage = stage !== "test" && !(stage === "practice" && courseNext);
  return (
    <TrainingLayout
      footer={
        isPhone() && result ? (
          <>
            <BarBtn label="Repeat" icon="mdi:restart" onClick={repeat} />
            {nextStage ? (
              <BigBtn onClick={() => onStage(stage === "learn" ? "practice" : "test")}>Next stage</BigBtn>
            ) : courseNext ? (
              <BigBtn onClick={courseNext.run}>Next</BigBtn>
            ) : (
              <BigBtn onClick={onBack}>Finish</BigBtn>
            )}
          </>
        ) : undefined
      }
      board={
        <Board
          id="OpeningsBoard"
          canPlay={ui.canPlay ? userColor : false}
          gameAtom={gameAtom}
          boardSize={boardSize}
          whitePlayer={{ name: userColor === Color.White ? "You" : "Opponent" }}
          blackPlayer={{ name: userColor === Color.White ? "Opponent" : "You" }}
          boardOrientation={userColor}
          extraArrows={ui.arrows}
        />
      }
    >
      {isPhone() && (
        <PhoneSlot name="title">
          <PhoneTitle>{line.name}</PhoneTitle>
        </PhoneSlot>
      )}
      {header}
      {readyKey === runKey && (
        <Run
          key={runKey}
          line={line}
          stage={stage}
          seq={seq}
          start={start}
          isSide={inSide}
          gameAtom={gameAtom}
          summary={summary}
          onUi={setUi}
          onDone={onDone}
        />
      )}
    </TrainingLayout>
  );
}

interface RunProps {
  line: OpeningLine;
  stage: Stage;
  seq: string[];
  start: number;
  isSide: boolean;
  gameAtom: PrimitiveAtom<Chess>;
  summary: ReactNode;
  onUi: (u: { canPlay: boolean; arrows?: Arrow[] }) => void;
  onDone: (errors: number) => void;
}

function Run({ line, stage, seq, start, isSide, gameAtom, summary, onUi, onDone }: RunProps) {
  const game = useAtomValue(gameAtom);
  const setGame = useSetAtom(gameAtom);
  const { playMove } = useChessActions(gameAtom);

  const userParity = line.color === "white" ? 0 : 1;
  const oppName = line.color === "white" ? "Black" : "White";
  const intro =
    stage === "learn"
      ? line.idea
      : stage === "practice"
        ? `Let's practice the ${line.name}. Try to recall every move!`
        : "Test time. No hints, no explanations until the end.";
  const [coach, setCoach] = useState<{ mood: CoachMood; text: string }>({ mood: "hello", text: intro });
  const [wrongs, setWrongs] = useState(0);
  const [done, setDone] = useState(false);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [peek, setPeek] = useState<number>();
  const errors = useRef(0);
  const doneRef = useRef(false);
  const justWrong = useRef(false);
  const autoPlay = useRef(false);
  const revealed = useRef(false);

  const history = game.history();
  const h = history.length;
  const userMoveCount = Math.ceil((line.moves.length - userParity) / 2);
  const whyAt = (i: number) => (!isSide || i < start ? line.why[i] : undefined);

  const playSan = (san: string) => {
    try {
      const m = new Chess(game.fen()).move(san);
      playMove({ from: m.from, to: m.to, promotion: m.promotion });
    } catch {
      // illegal Datenzeile: Zug überspringen statt abstürzen
    }
  };

  useEffect(() => {
    if (doneRef.current) return;
    setPeek(undefined);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    const cleanup = () => timers.forEach(clearTimeout);
    const undo = () => {
      const g = new Chess();
      seq.slice(0, h - 1).forEach((m) => g.move(m));
      setGame(g);
    };
    const userTurn = h < seq.length && h % 2 === userParity;
    const lastUser = h > start && (h - 1) % 2 === userParity;
    const learnUser = () => {
      const k = (h - userParity) / 2;
      const plan = k > 0 && k % 3 === 0 && line.plans.length ? line.plans[(k / 3 - 1) % line.plans.length] : "";
      return [`# Play ${label(h, seq[h])}`, whyAt(h), plan && `Plan: ${plan}`].filter(Boolean).join("\n\n");
    };
    let text: string | undefined;
    let mood: CoachMood = "happy";
    let oppDelay = 600;

    if (lastUser) {
      if (stripSan(history[h - 1]) !== stripSan(seq[h - 1])) {
        errors.current++;
        setWrongs((w) => w + 1);
        justWrong.current = true;
        if (stage === "test") {
          setMarks((m) => [...m, false]);
          setCoach({ mood: "skeptical", text: `✗ The move was ${seq[h - 1]}.` });
          autoPlay.current = true;
          later(undo, 800);
        } else {
          setCoach({ mood: "skeptical", text: pick(COACH_WRONG) });
          later(undo, 500);
        }
        return cleanup;
      }
      setWrongs(0);
      justWrong.current = false;
      if (autoPlay.current) {
        // user moved correctly before the auto-reveal fired: it was already counted as a miss
        autoPlay.current = false;
        revealed.current = true;
      }
      if (stage === "test") {
        if (!revealed.current) setMarks((m) => [...m, true]);
        revealed.current = false;
        text = "✓";
      } else if (stage === "practice") {
        const k = (h - 1 - userParity) / 2 + 1;
        const P = line.plans.length;
        const pi = line.plans.findIndex((_, i) => Math.round(((i + 1) * userMoveCount) / (P + 1)) === k);
        text = `${whyAt(h - 1) ?? pick(COACH_PRAISE)}${pi >= 0 ? "\n\nPlan: " + line.plans[pi] : ""}`;
        oppDelay = 2600;
      } else {
        text = pick(COACH_PRAISE);
        oppDelay = 900;
      }
    } else if (h > start) {
      const san = label(h - 1, seq[h - 1]);
      if (isSide && h === start + 1) {
        text = `Your opponent deviates with ${san}. How do you respond?`;
        mood = "skeptical";
      } else if (stage === "learn") {
        text = `# ${oppName} replies ${san}${whyAt(h - 1) ? "\n\n" + whyAt(h - 1) : ""}`;
        mood = "hello";
      } else if (stage === "practice") {
        text = `${oppName} plays ${san}. ${pick(ASK)}`;
        mood = "hello";
      } else text = "Your move.";
    }

    if (h > start && h >= seq.length) {
      doneRef.current = true;
      setDone(true);
      setCoach({
        mood: "amazed",
        text: stage === "test" ? pick(COACH_DONE) : `${text ?? ""}\n\n${pick(COACH_DONE)}`.trim(),
      });
      onDone(errors.current);
      return cleanup;
    }

    if (userTurn) {
      if (autoPlay.current) {
        later(() => {
          autoPlay.current = false;
          revealed.current = true;
          playSan(seq[h]);
        }, 500);
      } else if (stage === "learn") {
        if (justWrong.current) setCoach({ mood: "hello", text: `${pick(COACH_WRONG)}\n\n${learnUser()}` });
        else if (h === 0) {
          setCoach({ mood: "hello", text: intro });
          later(() => setCoach({ mood: "hello", text: learnUser() }), 3200);
        } else {
          if (text) setCoach({ mood, text });
          later(() => setCoach({ mood: "hello", text: learnUser() }), 2800);
        }
      } else if (!justWrong.current) {
        if (stage === "practice" && h === start) setCoach({ mood: "hello", text: `${intro} ${pick(ASK)}` });
        else if (text) setCoach({ mood, text });
      }
    } else {
      if (text) setCoach({ mood, text });
      if (isSide && h === start) oppDelay = 900;
      if (stage === "learn" && h === 0) oppDelay = 3200;
      later(() => playSan(seq[h]), oppDelay);
    }
    return cleanup;
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps

  const expected = seq[h];
  const userTurn = !done && h < seq.length && h % 2 === userParity;
  let expMove: ReturnType<Chess["move"]> | undefined;
  try {
    expMove = userTurn && expected ? new Chess(game.fen()).move(expected) : undefined;
  } catch {
    // illegaler erwarteter Zug: kein Pfeil
  }
  const showArrow = !!expMove && (stage === "learn" || (stage === "practice" && wrongs >= 2));
  const arrows = useMemo<Arrow[] | undefined>(
    () => (showArrow && expMove ? [[expMove.from, expMove.to, "rgba(129,182,76,0.95)"] as Arrow] : undefined),
    [showArrow, expMove?.from, expMove?.to] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const hint =
    stage === "practice" && expMove && wrongs >= 1
      ? `Hint: move your ${PIECES[expMove.piece]}.${wrongs >= 2 ? " The arrow shows where." : ""}`
      : "";

  const canPeek = stage !== "test" || !!summary;
  const peekText = peek !== undefined ? whyAt(peek) : undefined;
  const bubble = peekText ? `# ${label(peek!, history[peek!])}\n\n${peekText}` : coach.text;

  useEffect(() => {
    onUi({ canPlay: !done, arrows });
  }, [done, arrows]); // eslint-disable-line react-hooks/exhaustive-deps

  const N = seq.length;
  const P = line.plans.length;
  const nextPlan = stage !== "test" && P > 0 && !done ? line.plans[Math.min(P - 1, Math.floor((h * P) / N))] : "";

  return (
    <>
      <CoachPanel text={bubble} mood={coach.mood} hint={hint} minHeight={130} />

      <PhoneSlot name="strip">
      <Stack gap={0.6}>
        <Stack direction="row" justifyContent="space-between">
          <Typography fontSize="0.75rem" fontWeight={700} sx={{ opacity: 0.7 }}>
            Line progress
          </Typography>
          <Typography fontSize="0.75rem" sx={{ opacity: 0.7 }}>
            Move {Math.min(Math.floor(h / 2) + 1, Math.ceil(N / 2))} of {Math.ceil(N / 2)}
          </Typography>
        </Stack>
        <Stack direction="row" gap="3px">
          {seq.map((_, i) => (
            <Box
              key={i}
              sx={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                background: i < h ? GREEN : "rgba(255,255,255,0.15)",
                outline: i === h && !done ? `2px solid ${GREEN}` : "none",
                outlineOffset: 1,
              }}
            />
          ))}
        </Stack>
        {nextPlan && !isPhone() && (
          <Typography fontSize="0.82rem" sx={{ opacity: 0.8 }}>
            <b>Idea:</b> {nextPlan}
          </Typography>
        )}
      </Stack>
      </PhoneSlot>

      {(stage !== "test" || done) && <AnalyzeButton fen={game.fen()} />}

      {stage === "test" && marks.length > 0 && (
        <Stack direction="row" gap={0.5} flexWrap="wrap">
          {marks.map((ok, i) => (
            <Typography key={i} fontWeight={800} sx={{ color: ok ? GREEN : "#e05a4f" }}>
              {ok ? "✓" : "✗"}
            </Typography>
          ))}
        </Stack>
      )}

      <InfoTabs
        line={line}
        family={familyOfLine(line)}
        moves={history.map((m, i) => ({ label: label(i, m), why: whyAt(i) }))}
        peek={peek}
        onPeek={setPeek}
        movesLocked={!canPeek}
      />

      {summary}
    </>
  );
}
