// "My repertoire": one coach choice per slot. On top a guided course through it ("Start learning"); lines, move tree,
// holes from the user's games, plans, traps and the score since the start are folded away under "Explore on your own".
import { useMemo, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import { Box, Button, Chip, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { Chess } from "chess.js";
import { Icon } from "@/components/icon";
import { useRouter } from "next/router";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { ALL_LINES, buildTree, FAMILIES, seqText } from "../openingsFamily";
import type { GameFeatures } from "@/sections/home/weaknesses/types";
import { repertoireCourse, repFinalId, type Stop } from "../openingCourse";
import CourseCard from "../openingCourseCard";
import FinalTest from "../openingsFinalTest";
import { familyTrapList } from "../openingExtras";
import type { MyRepertoire } from "./advice";
import { Tree } from "../openingsFamilyPage";
import { nestedSx } from "../openingsInfo";
import { badgeOf, learnedLines, masteryAtom } from "../openingsMastery";
import { adviseRepertoire, gameSlot } from "./advice";
import { choiceById, COACH_REPERTOIRE, planLessonsOf, type RepertoireChoice, type Slot, SLOT_LABEL } from "./coachRepertoire";
import { findHoles } from "./holes";
import { TRAP_LESSONS } from "./trapLessons";
import { TRANSPOSITION_LESSONS } from "./transpositionLessons";
import type { Lesson } from "../courses/types";
import { MODEL_GAMES, OPENING_PLAN_LESSONS } from "../courses/content";
import { courseProgressAtom, useOpenLesson } from "../courses/states";
import { myRepertoireAtom, repertoireLevelAtom, useClubStats } from "./states";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const card = { background: "var(--ca-panel)", boxShadow: "0 3px 0 0 var(--ca-shadow)" };
const LEVEL_ORDER = { beginner: 0, intermediate: 1, advanced: 2 };
const fenAfter = (sans: string[]) => {
  const g = new Chess();
  sans.forEach((m) => g.move(m));
  return g.fen();
};
const pct = (x: number) => `${Math.round(x * 100)} %`;
const LEVEL_NAME = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
/** Position after the first moves of a choice's main line (up to 4 moves each), for the preview board */
const previewOf = (c: RepertoireChoice) => {
  const l = ALL_LINES.find((x) => x.id === c.lineIds[0]);
  const g = new Chess();
  l?.moves.slice(0, 8).forEach((m) => g.move(m));
  const last = g.history({ verbose: true }).pop();
  return { fen: g.fen(), lastMove: last ? ([last.from, last.to] as [string, string]) : undefined, moves: l ? seqText(l.moves, 0, 8) : "" };
};

/** The course stops of a repertoire slot (empty when nothing is picked) */
export function repStopsFor(slot: Slot, mine: MyRepertoire, games: Pick<GameFeatures, "color" | "sans">[]): Stop[] {
  const choice = choiceById(mine[slot]?.choiceId);
  return choice ? repertoireCourse(choice, mine[slot]!.lineIds, planLessonsOf(choice, OPENING_PLAN_LESSONS), games) : [];
}

export default function RepertoireBuilder({
  slot,
  onSlot,
  onLine,
  onStop,
  initialTesting = false,
  onBack,
}: {
  slot: Slot;
  onSlot: (s: Slot) => void;
  onLine: (id: string) => void;
  onStop: (s: Stop) => void;
  initialTesting?: boolean;
  onBack: () => void;
}) {
  const [testing, setTesting] = useState(initialTesting);
  const [explore, setExplore] = useState(false);
  const router = useRouter();
  const account = useAtomValue(mainAccountAtom);
  const { all, fallen, features, report } = useWeaknessData(account);
  const levelSel = useAtomValue(repertoireLevelAtom);
  const club = useClubStats();
  const [mine, setMine] = useAtom(myRepertoireAtom);
  const mastery = useAtomValue(masteryAtom);
  const openLesson = useOpenLesson();
  const lessonProgress = useAtomValue(courseProgressAtom);
  const entry = mine[slot];
  const choice = choiceById(entry?.choiceId);
  const color = slot === "white" ? "white" : "black";
  const [picking, setPicking] = useState<Slot | null>(null);
  const showPicker = !choice || picking === slot;
  const coachPick = useMemo(() => {
    const v = adviseRepertoire({ features: features ?? [], report, mine, club, level: levelSel === "auto" ? undefined : levelSel }).verdicts.find((x) => x.slot === slot);
    return v && { id: v.suggest, reason: v.reasons.at(-1) };
  }, [features, report, mine, club, levelSel, slot]);

  const lines = useMemo(() => {
    const ids = entry?.lineIds ?? [];
    return ids.map((id) => ALL_LINES.find((l) => l.id === id)).filter((l): l is NonNullable<typeof l> => !!l && l.color === color);
  }, [entry, color]);
  const games = useMemo(() => (all ?? []).filter((g) => g.color === color && gameSlot(g) === slot), [all, color, slot]);
  const holes = useMemo(() => (lines.length ? findHoles(games, lines, ALL_LINES, color) : []), [games, lines, color]);

  const choose = (id: string) => {
    const c = choiceById(id)!;
    const ids = [...new Set([...c.lineIds, ...c.covers.map((x) => x.lineId)])].filter((x) => ALL_LINES.some((l) => l.id === x));
    setMine({ ...mine, [slot]: { choiceId: id, lineIds: ids, since: Date.now() } });
    setPicking(null);
  };

  const fams = choice?.families ?? [];
  const inRep = games.filter((g) => g.family && fams.includes(g.family));
  const before = inRep.filter((g) => entry && g.time < entry.since);
  const after = inRep.filter((g) => entry && g.time >= entry.since);
  const score = (gs: typeof games) => (gs.length ? gs.reduce((s, g) => s + g.score, 0) / gs.length : undefined);
  // traps of this choice's families; the ones the user fell for first
  const traps = TRAP_LESSONS.filter((l) => l.family && fams.includes(l.family))
    .map((l) => ({ l, fell: fallen?.find((f) => f.trap.family === l.family && f.trap.name === l.title)?.gameIds.length ?? 0 }))
    .sort((a, b) => b.fell - a.fell);
  // coach pick first, then by level
  if (testing && choice)
    return (
      <FinalTest
        id={repFinalId(slot)}
        title={choice.title}
        lines={learnedLines(lines, mastery)}
        // only traps the repertoire's own side wins (the test plays the winning side)
        traps={fams.flatMap((f) => familyTrapList(f, FAMILIES.find((x) => x.family === f)?.data?.traps)).filter((t) => t.falls === (color === "white" ? "black" : "white"))}
        count={12}
        onBack={() => setTesting(false)}
      />
    );
  const stops = repStopsFor(slot, mine, features ?? []);
  const preview = choice && previewOf(choice);
  const options = COACH_REPERTOIRE.filter((c) => c.slot === slot).sort(
    (a, b) => Number(b.id === coachPick?.id) - Number(a.id === coachPick?.id) || LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]
  );

  return (
    <Stack gap={2}>
      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" p={1.5} borderRadius={2} sx={card}>
        <Button onClick={onBack}>All openings</Button>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem">
          My repertoire
        </Typography>
        <Button variant="outlined" size="small" startIcon={<Icon icon="mdi:lightning-bolt" color="#f7c631" />} onClick={() => router.push("/training?mode=rush&rush=openings")} sx={{ ml: "auto" }}>
          Opening Rush
        </Button>
        <ToggleButtonGroup size="small" exclusive value={slot} onChange={(_, v) => v && onSlot(v)}>
          {(Object.keys(SLOT_LABEL) as Slot[]).map((s) => (
            <ToggleButton key={s} value={s}>
              {s === "white" ? "White" : s === "vsE4" ? "Black vs 1.e4" : "Black vs 1.d4"}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <Stack gap={1.2} p={2} borderRadius={2} sx={card}>
        <Typography fontWeight={700} sx={{ opacity: 0.8 }}>
          {SLOT_LABEL[slot]}
        </Typography>
        {choice && !showPicker && (
          <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
            <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
              {choice.title}
            </Typography>
            <Button size="small" variant="outlined" onClick={() => setPicking(slot)}>
              Change opening
            </Button>
          </Stack>
        )}
        {showPicker && (
          <>
            <Typography fontSize="0.9rem" sx={{ opacity: 0.85 }}>
              {choice ? "Pick a different opening for this slot. Your progress on its lines is kept." : "Pick an opening for this slot. The coach's pick is marked and comes first."}
            </Typography>
            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 330px), 1fr))" gap={1.5}>
              {options.map((c) => (
                <OptionCard key={c.id} c={c} coach={c.id === coachPick?.id ? coachPick.reason : undefined} selected={c.id === choice?.id} onPick={() => choose(c.id)} />
              ))}
            </Box>
            {choice && (
              <Button size="small" onClick={() => setPicking(null)} sx={{ alignSelf: "flex-start" }}>
                Keep the {choice.title}
              </Button>
            )}
          </>
        )}
        {choice && !showPicker && <Typography fontSize="0.9rem">{choice.tagline}</Typography>}
      </Stack>

      {choice && !showPicker && preview && (
        <CourseCard
          title={`Start learning: ${choice.title}`}
          summary={`One step after the other: the idea of the opening, your main lines, how the game goes on, the answers to everything else your opponents play (the most common first), and at the end a final test across all of it.`}
          preview={{ fen: preview.fen, orientation: color, lastMove: preview.lastMove }}
          stops={stops}
          onStop={(st) => (st.kind === "final" ? setTesting(true) : onStop(st))}
        />
      )}

      {choice && !showPicker && (
        <Button
          onClick={() => setExplore((e) => !e)}
          startIcon={<Icon icon={explore ? "mdi:chevron-up" : "mdi:chevron-down"} width={22} />}
          sx={{ alignSelf: "flex-start", ...card, px: 2, borderRadius: 2, color: "inherit", fontWeight: 700 }}
        >
          {explore ? "Hide the details" : `Explore on your own: ${lines.length} lines, move tree, ${holes.length} holes from your games, plans and traps`}
        </Button>
      )}

      {choice && !showPicker && explore && (
        <Box display="grid" gridTemplateColumns={{ xs: "minmax(0, 1fr)", lg: "1fr 1fr" }} gap={2}>
          <Stack gap={1.2} p={2} borderRadius={2} sx={card}>
            <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
              Lines
            </Typography>
            {lines.map((l) => (
              <Stack key={l.id} direction="row" alignItems="center" gap={1} p={1} borderRadius={1.5} sx={nestedSx}>
                <Typography flex={1} fontSize="0.9rem" fontWeight={700}>
                  {l.name.replace(/^.*?:\s*/, "")}
                </Typography>
                <Chip size="small" label={badgeOf(mastery[l.id])} color={mastery[l.id]?.mastered ? "success" : "default"} />
                <Button size="small" variant="outlined" onClick={() => onLine(l.id)}>
                  {mastery[l.id]?.learned ? "Practice" : "Learn"}
                </Button>
              </Stack>
            ))}
            <Typography fontFamily={H} fontWeight={800} fontSize="1rem" mt={1}>
              Move tree
            </Typography>
            <Box sx={{ ...nestedSx, borderRadius: 1.5, p: 1, overflowX: "auto" }}>
              <Tree nodes={buildTree(lines)} />
            </Box>
          </Stack>

          <Stack gap={2}>
            <Stack gap={1.2} p={2} borderRadius={2} sx={card}>
              <Stack direction="row" alignItems="center" gap={1}>
                <Icon icon="mdi:target" width={22} color="#e6b422" />
                <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
                  Holes from your games ({holes.length})
                </Typography>
              </Stack>
              {!holes.length && (
                <Typography fontSize="0.9rem" sx={{ opacity: 0.85 }}>
                  {games.length ? "Your lines answer every opponent move from your games so far." : "No games in this slot yet."}
                </Typography>
              )}
              {holes.slice(0, 3).map((h) => (
                <Stack key={h.sans.join(" ")} direction="row" alignItems="center" gap={1} p={1} borderRadius={1.5} sx={nestedSx}>
                  <Stack sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontSize="0.9rem" fontWeight={700} sx={{ fontFamily: "monospace" }}>
                      {seqText(h.sans)}
                    </Typography>
                    <Typography fontSize="0.8rem" sx={{ opacity: 0.8 }}>
                      Seen {h.count}× · your lines have no answer yet
                    </Typography>
                  </Stack>
                  {h.answer ? (
                    <Button size="small" variant="contained" onClick={() => onLine(h.answer!)} sx={{ backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }}>
                      Learn the answer
                    </Button>
                  ) : (
                    <Button size="small" variant="outlined" onClick={() => router.push(`/analysis?fen=${encodeURIComponent(fenAfter(h.sans))}`)}>
                      Open in analysis
                    </Button>
                  )}
                </Stack>
              ))}
            </Stack>

            <LessonList title="Middlegame plans" lessons={planLessonsOf(choice, OPENING_PLAN_LESSONS)} passed={lessonProgress} open={openLesson} />
            <LessonList title="Model game" lessons={MODEL_GAMES.filter((l) => l.id === `model-${choice.id}`)} passed={lessonProgress} open={openLesson} />
            <LessonList
              title="Traps"
              lessons={traps.map((t) => ({ ...t.l, tagline: t.fell ? `You fell for this in ${t.fell} game${t.fell > 1 ? "s" : ""}` : t.l.tagline }))}
              passed={lessonProgress}
              open={openLesson}
            />

            <LessonList
              title="Move orders"
              lessons={TRANSPOSITION_LESSONS.filter((l) => l.id !== "trans-d4-setup" || choice.slot === "vsD4")}
              passed={lessonProgress}
              open={openLesson}
            />

            <Stack gap={1} p={2} borderRadius={2} sx={card}>
              <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
                Since you started
              </Typography>
              <Typography fontSize="0.9rem">
                {after.length
                  ? `${pct(score(after)!)} in ${after.length} game${after.length > 1 ? "s" : ""} with the ${choice.title}`
                  : `No games with the ${choice.title} since you picked it.`}
                {before.length ? ` (before: ${pct(score(before)!)} in ${before.length})` : ""}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

function LessonList({ title, lessons, passed, open }: { title: string; lessons: Lesson[]; passed: Record<string, { passedAt?: number }>; open: (id: string) => void }) {
  if (!lessons.length) return null;
  return (
    <Stack gap={1.2} p={2} borderRadius={2} sx={card}>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
        {title}
      </Typography>
      {lessons.map((l) => (
        <Stack key={l.id} direction="row" alignItems="center" gap={1} p={1} borderRadius={1.5} sx={nestedSx}>
          <Stack sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontSize="0.9rem" fontWeight={700}>
              {l.title}
            </Typography>
            <Typography fontSize="0.8rem" sx={{ opacity: 0.8 }}>
              {l.tagline}
            </Typography>
          </Stack>
          {passed[l.id]?.passedAt && <Chip size="small" color="success" label="Passed" />}
          <Button size="small" variant="outlined" onClick={() => open(l.id)}>
            Start
          </Button>
        </Stack>
      ))}
    </Stack>
  );
}

const dots = (n: number) => "●".repeat(n) + "○".repeat(3 - n);

function OptionCard({ c, coach, selected, onPick }: { c: RepertoireChoice; coach?: string; selected: boolean; onPick: () => void }) {
  const p = useMemo(() => previewOf(c), [c]);
  const isCoach = coach !== undefined;
  return (
    <Stack
      gap={1}
      p={1.5}
      borderRadius={2}
      sx={{ ...nestedSx, ...(isCoach && { border: `2px solid ${GREEN}` }), ...(selected && { border: "2px solid #4aa3df" }) }}
    >
      <Stack direction="row" gap={1.5}>
        <Box flexShrink={0}>
          <MiniBoard fen={p.fen} size={120} orientation={c.slot === "white" ? "white" : "black"} lastMove={p.lastMove} />
        </Box>
        <Stack gap={0.6} minWidth={0}>
          <Stack direction="row" gap={0.6} flexWrap="wrap">
            {isCoach && <Chip size="small" icon={<Icon icon="mdi:star" width={16} color="#fff" />} label="Coach pick" sx={{ background: GREEN, color: "#fff", fontWeight: 800 }} />}
            {selected && <Chip size="small" label="Your pick" sx={{ background: "#4aa3df", color: "#fff", fontWeight: 800 }} />}
            <Chip size="small" label={LEVEL_NAME[c.level]} />
          </Stack>
          <Typography fontWeight={800} lineHeight={1.2}>
            {c.title}
          </Typography>
          <Typography fontSize="0.82rem" sx={{ opacity: 0.85 }}>
            {c.tagline}
          </Typography>
          <Typography fontSize="0.78rem" sx={{ fontFamily: "monospace", opacity: 0.85 }}>
            {p.moves}
          </Typography>
        </Stack>
      </Stack>
      {(coach || c.why[0]) && (
        <Typography fontSize="0.82rem" lineHeight={1.35}>
          {coach || c.why[0]}
        </Typography>
      )}
      <Stack direction="row" alignItems="center" gap={1} mt="auto">
        <Typography fontSize="0.78rem" sx={{ opacity: 0.8 }} flex={1}>
          Theory {dots(c.theory)} · Sharpness {dots(c.sharpness)} · {c.lineIds.length + c.covers.length} lines
        </Typography>
        {!selected && (
          <Button
            size="small"
            variant={isCoach ? "contained" : "outlined"}
            onClick={onPick}
            sx={isCoach ? { fontWeight: 800, backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } } : undefined}
          >
            Pick this
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
