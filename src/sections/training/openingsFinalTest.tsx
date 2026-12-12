import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PrimitiveAtom, atom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { Box, Button, Stack, Typography } from "@mui/material";
import Board from "@/components/board";
import type { Arrow } from "react-chessboard/dist/chessboard/types";
import { useChessActions } from "@/hooks/useChessActions";
import { useScreenSize } from "@/hooks/useScreenSize";
import { Color } from "@/types/enums";
import { CoachMood } from "../analysis/review/coachFace";
import CoachPanel from "./coachPanel";
import { AnalyzeButton } from "./openingsInfo";
import { PhoneSlot } from "@/components/phone/phoneScreen";
import { isPhone } from "@/lib/phone";
import { TrainingLayout, puzzleBoardSize, trainingTopAtom } from "./puzzleBoard";
import { Question, Trap, buildQuestions } from "./openingExtras";
import { FINAL_PASS } from "./openingCourse";
import { finalTestAtom } from "./openingsMastery";
import { REFUTE_COLOR, REFUTE_SHOW_MS, findRefutation } from "./courses/refutation";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const RED = "#e05a4f";
const strip = (s: string) => s.replace(/[+#]/g, "");
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const positionAfter = (moves: string[]) => {
  const g = new Chess();
  moves.forEach((m) => g.move(m));
  return g;
};

const task = (q: Question, played: string[] = q.pre) => {
  const last = played[played.length - 1];
  const num = Math.floor((played.length - 1) / 2) + 1;
  const dots = played.length % 2 === 0 ? "..." : ".";
  const opp = q.color === "white" ? "Black" : "White";
  const mine = q.seq.slice(played.length - q.pre.length).filter((_, i) => (played.length + i) % 2 === (q.color === "white" ? 0 : 1)).length;
  const ask = mine > 1 ? `Find the next ${mine} moves.` : `Find ${q.color === "white" ? "White" : "Black"}'s best reply.`;
  return `# ${q.title}\n\n${last ? `${opp} just played ${num}${dots}${last}. ` : ""}${ask}`;
};

/** Shuffled questions, taking turns between the lines so one long line doesn't fill the test */
const spread = (qs: Question[]) => {
  const by = new Map<string, Question[]>();
  for (const q of shuffle(qs)) {
    const k = q.title.split(":")[0];
    by.set(k, [...(by.get(k) ?? []), q]);
  }
  const groups = shuffle([...by.values()]);
  const out: Question[] = [];
  for (let i = 0; out.length < qs.length; i++) groups.forEach((g) => g[i] && out.push(g[i]));
  return out;
};

/** Final test over the given (learned) lines and traps; the result is stored under `id` */
export default function FinalTest({
  id,
  title,
  lines,
  traps,
  count = 8,
  onBack,
}: {
  id: string;
  title: string;
  lines: Parameters<typeof buildQuestions>[0];
  traps: Trap[];
  count?: number;
  onBack: () => void;
}) {
  const screenSize = useScreenSize();
  const gameAtom = useMemo(() => atom(new Chess()), []);
  const setGame = useSetAtom(gameAtom);
  const setFinal = useSetAtom(finalTestAtom);
  const [run, setRun] = useState(0);
  const [qi, setQi] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [ready, setReady] = useState("");
  const [canPlay, setCanPlay] = useState(true);
  const [arrow, setArrow] = useState<Arrow>();

  const questions = useMemo(
    () =>
      spread(buildQuestions(lines, traps)).slice(0, count),
    [run] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const q: Question | undefined = questions[qi];
  const key = `${run}-${qi}`;

  // Set the position before the question mounts (layout effect: no paint in between)
  useLayoutEffect(() => {
    if (q) setGame(positionAfter(q.pre));
    setCanPlay(true);
    setArrow(undefined);
    setReady(key);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = (ok: boolean) => {
    const all = [...results, ok];
    setResults(all);
    setQi(qi + 1);
    if (all.length === questions.length) {
      const correct = all.filter(Boolean).length;
      setFinal((f) => ({
        ...f,
        [id]: {
          correct,
          total: all.length,
          best: Math.max(f[id]?.best ?? 0, Math.round((100 * correct) / all.length)),
          at: Date.now(),
        },
      }));
    }
  };
  const again = () => {
    setResults([]);
    setQi(0);
    setRun(run + 1);
  };

  const boardSize = puzzleBoardSize(screenSize, useAtomValue(trainingTopAtom));
  const color = ((q?.color ?? "white") === "white" ? Color.White : Color.Black) as Color;

  const correct = results.filter(Boolean).length;
  const pct = results.length ? Math.round((100 * correct) / results.length) : 0;
  const summary = (
    <Stack gap={1.5}>
      <CoachPanel
        mood={pct >= FINAL_PASS ? "amazed" : "hello"}
        minHeight={80}
        text={
          pct >= FINAL_PASS
            ? `# ${correct} of ${results.length} correct\n\nYou know this opening well!`
            : `# ${correct} of ${results.length} correct\n\nGood start, repeat the lessons for the ones you missed.`
        }
      />
      <Stack gap={0.4}>
        {questions.map((x, i) => (
          <Typography key={i} fontSize="0.85rem" sx={{ color: results[i] ? GREEN : RED }}>
            {results[i] ? "✓" : "✗"} {x.title}
          </Typography>
        ))}
      </Stack>
      <Stack direction="row" gap={1}>
        <Button variant="contained" sx={{ backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }} onClick={again}>
          Test again
        </Button>
        <Button onClick={onBack}>Back</Button>
      </Stack>
    </Stack>
  );

  return (
    <TrainingLayout
      phone={q ? "board" : "page"}
      onBack={onBack}
      board={
        <Board
          id="OpeningsBoard"
          canPlay={canPlay && q ? color : false}
          gameAtom={gameAtom}
          boardSize={boardSize}
          whitePlayer={{ name: color === Color.White ? "You" : "Opponent" }}
          blackPlayer={{ name: color === Color.White ? "Opponent" : "You" }}
          boardOrientation={color}
          extraArrows={arrow ? [arrow] : undefined}
        />
      }
    >
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
        Final test: {title}
      </Typography>
      {!questions.length ? (
        <>
          <CoachPanel minHeight={60} text="Learn at least one variation first, then I can quiz you on the replies." />
          <Button onClick={onBack}>Back</Button>
        </>
      ) : q ? (
        <>
          <PhoneSlot name="strip">
          <Stack direction="row" gap={0.5}>
            {questions.map((_, i) => (
              <Box
                key={i}
                flex={1}
                height={6}
                borderRadius={3}
                sx={{ background: i < results.length ? (results[i] ? GREEN : RED) : "rgba(255,255,255,0.15)", outline: i === qi ? `2px solid ${GREEN}` : "none", outlineOffset: 1 }}
              />
            ))}
          </Stack>
          </PhoneSlot>
          {ready === key && (
            <Q
              key={key}
              q={q}
              n={qi + 1}
              total={questions.length}
              gameAtom={gameAtom}
              onLock={(v) => setCanPlay(!v)}
              onArrow={setArrow}
              onNext={next}
            />
          )}
        </>
      ) : (
        summary
      )}
    </TrainingLayout>
  );
}

function Q({
  q,
  n,
  total,
  gameAtom,
  onLock,
  onArrow,
  onNext,
}: {
  q: Question;
  n: number;
  total: number;
  gameAtom: PrimitiveAtom<Chess>;
  onLock: (locked: boolean) => void;
  onArrow: (a?: Arrow) => void;
  onNext: (ok: boolean) => void;
}) {
  const game = useAtomValue(gameAtom);
  const setGame = useSetAtom(gameAtom);
  const { playMove } = useChessActions(gameAtom);
  const base = q.pre.length;
  const parity = q.color === "white" ? 0 : 1;
  const isUser = (i: number) => (base + i) % 2 === parity;
  const [coach, setCoach] = useState<{ mood: CoachMood; text: string }>({
    mood: "hello",
    text: task(q),
  });
  const [done, setDone] = useState(false);
  const failed = useRef(false);
  const reveal = useRef(false);
  const doneRef = useRef(false);
  // Wrong move: the opponent's refutation is shown, then both moves go back. First miss at a spot: retry; second: the move is revealed.
  const missAt = useRef(-1);
  const busy = useRef(false);
  const keepCoach = useRef(false);
  const outer = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => outer.current.forEach(clearTimeout), []);

  const h = game.history().length;
  const k = h - base;

  const playSan = (san: string) => {
    try {
      const m = new Chess(game.fen()).move(san);
      playMove({ from: m.from, to: m.to, promotion: m.promotion });
    } catch {
      // illegal data line: skip instead of crashing
    }
  };

  useEffect(() => {
    if (doneRef.current || busy.current) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    const cleanup = () => timers.forEach(clearTimeout);

    if (k > 0 && isUser(k - 1) && strip(game.history()[h - 1]) !== strip(q.seq[k - 1])) {
      failed.current = true;
      busy.current = true;
      onLock(true);
      const retry = missAt.current !== k;
      missAt.current = k;
      const head = retry ? "# Not quite\n\nThat is not the move." : `# Not quite\n\nThe move was ${q.seq[k - 1]}.`;
      const tail = retry ? " Try again." : "";
      setCoach({ mood: "skeptical", text: head + tail });
      const played = game.history();
      const back = () => {
        busy.current = false;
        onArrow(undefined);
        if (retry) keepCoach.current = true;
        else reveal.current = true;
        setGame(positionAfter([...q.pre, ...q.seq].slice(0, h - 1)));
      };
      // own timers: playing the refutation changes h, which must not cancel the take-back
      const at = (fn: () => void, ms: number) => outer.current.push(setTimeout(fn, ms));
      const start = Date.now();
      findRefutation(game.fen(), played[h - 1]).then((r) => {
        if (!r) {
          at(back, Math.max(0, 900 - (Date.now() - start)));
          return;
        }
        at(() => {
          setCoach({ mood: "skeptical", text: `${head}\n\n${r.text}${tail}` });
          onArrow([r.uci.slice(0, 2), r.uci.slice(2, 4), REFUTE_COLOR] as Arrow);
          setGame(positionAfter([...played, r.san]));
          at(back, REFUTE_SHOW_MS);
        }, Math.max(0, 600 - (Date.now() - start)));
      });
      return cleanup;
    }
    if (k >= q.seq.length) {
      doneRef.current = true;
      setDone(true);
      onLock(true);
      setCoach({
        mood: failed.current ? "hello" : "amazed",
        text: failed.current ? "Now you know the move, remember it for next time." : "Spot on, you found it!",
      });
      return cleanup;
    }
    if (isUser(k)) {
      onLock(false);
      const userMoved = q.seq.slice(0, k).some((_, i) => isUser(i));
      if (keepCoach.current) keepCoach.current = false;
      else if (reveal.current) {
        reveal.current = false;
        later(() => playSan(q.seq[k]), 1000);
      } else if (!userMoved && k > 0) setCoach({ mood: "hello", text: task(q, [...q.pre, ...q.seq.slice(0, k)]) });
      else if (k > 0)
        setCoach(
          failed.current
            ? { mood: "hello", text: "Now continue: find the next move." }
            : { mood: "happy", text: "Good, keep going." }
        );
    } else later(() => playSan(q.seq[k]), 700);
    return cleanup;
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Typography fontSize="0.75rem" fontWeight={700} sx={{ opacity: 0.7 }}>
        Question {n} of {total}
      </Typography>
      <CoachPanel text={coach.text} mood={coach.mood} minHeight={80} />
      {done && (
        <>
          <AnalyzeButton fen={game.fen()} />
          <PhoneSlot name="coach">
          <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
            {q.note}
          </Typography>
          </PhoneSlot>
          <PhoneSlot name="footer">
          <Button
            variant="contained"
            sx={{ alignSelf: "flex-start", flexGrow: isPhone() ? 1 : undefined, backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }}
            onClick={() => onNext(!failed.current)}
          >
            {n < total ? "Next question" : "See result"}
          </Button>
          </PhoneSlot>
        </>
      )}
    </>
  );
}
