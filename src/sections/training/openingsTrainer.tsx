import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAtom, useAtomValue } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { useQuery } from "@tanstack/react-query";
import { getGameDb } from "@/hooks/useGameDatabase";
import { Box, Button, Chip, MenuItem, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { getOpeningFromPgn } from "@/lib/openingName";
import { mainAccountAtom, ownAccounts, ownColor } from "../mainAccount/states";
import { OpeningLine } from "./openingLines";
import OpeningLesson from "./openingsLesson";
import FamilyPage from "./openingsFamilyPage";
import OpeningTour from "./openingsTour";
import RecommendCard from "./repertoire/recommendCard";
import type { Slot } from "./repertoire/coachRepertoire";
import { AnalyzeButton, SideBadge } from "./openingsInfo";
import { ALL_LINES, FAMILIES, FamilyInfo, familyOfLine, familySlug, familyStart } from "./openingsFamily";
import RepertoireBuilder from "./repertoire/repertoireBuilder";
import { courseKey, courseState, familyCourse, lineStage, type Stop, stopLabel, tourDoneAtom } from "./openingCourse";
import { useCourseState } from "./openingCourseCard";
import { repStopsFor } from "./repertoire/repertoireBuilder";
import { myRepertoireAtom } from "./repertoire/states";
import { useOpenLesson } from "./courses/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import {
  LineMastery,
  STAGES,
  Stage,
  badgeOf,
  finalPosition,
  isDue,
  masteryAtom,
  recommendedStage,
  stepsDone,
} from "./openingsMastery";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const panel4 = { background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)" };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
type Level = OpeningLine["level"];
const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];
const SORTS = {
  played: "Most played by you",
  popularity: "Popularity",
  name: "Name (A–Z)",
  progress: "Progress",
  level: "Level",
};
type Sort = keyof typeof SORTS;
type ColorF = "all" | "white" | "black";
type StatusF = "all" | "new" | "progress" | "mastered";
const opts = { getOnInit: true };
const colorAtom = atomWithStorage<ColorF>("openingsColor", "all", undefined, opts);
const sortAtom = atomWithStorage<Sort>("openingsSort", "played", undefined, opts);
const levelsAtom = atomWithStorage<Level[]>("openingsLevels", [], undefined, opts);
const statusAtom = atomWithStorage<StatusF>("openingsStatus", "all", undefined, opts);

// Rough club popularity; unknown families sort last
const POPULARITY = [
  "Sicilian Defense", "Italian Game", "French Defense", "Caro-Kann Defense", "Queen's Gambit", "Ruy Lopez",
  "London System", "Scandinavian Defense", "King's Indian Defense", "English Opening", "Slav Defense",
  "Pirc Defense", "Scotch Game", "Vienna Game", "King's Gambit", "Nimzo-Indian Defense", "Petrov's Defense",
  "Queen's Pawn Opening", "Catalan Opening", "Dutch Defense", "Four Knights Game", "Philidor Defense",
  "Bishop's Opening", "Alekhine's Defense", "Modern Defense", "Grunfeld Defense", "Queen's Indian Defense", "Benoni Defense",
];
const popRank = (f: string) => {
  const i = POPULARITY.indexOf(f);
  return i < 0 ? 999 : i;
};

const key = (family: string, color: string) => `${norm(family)}|${color}`;

/** Anzahl eigener Partien pro (Familie, Farbe) */
const loadCounts = async (username: string) => {
  const me = username.toLowerCase();
  const counts: Record<string, number> = {};
  const db = await getGameDb();
  {
    let cursor = await db.transaction("games").store.openCursor();
    while (cursor) {
      const g = cursor.value;
      const color = ownColor(g, ownAccounts(me)) ?? "";
      const family = color && g.pgn && getOpeningFromPgn(g.pgn)?.family;
      if (family) counts[key(family, color)] = (counts[key(family, color)] ?? 0) + 1;
      cursor = await cursor.continue();
    }
  }
  return counts;
};

export default function OpeningsTrainer() {
  const router = useRouter();
  const account = useAtomValue(mainAccountAtom);
  const mastery = useAtomValue(masteryAtom);
  const [tourDone, setTourDone] = useAtom(tourDoneAtom);
  const { features } = useWeaknessData(account);
  const courseSt = useCourseState();
  const mine = useAtomValue(myRepertoireAtom);
  const openLesson = useOpenLesson();
  const [search, setSearch] = useState("");
  const [color, setColor] = useAtom(colorAtom);
  const [sort, setSort] = useAtom(sortAtom);
  const [levels, setLevels] = useAtom(levelsAtom);
  const [status, setStatus] = useAtom(statusAtom);

  const { data: counts = {} } = useQuery({
    queryKey: ["openingCounts", account],
    queryFn: () => loadCounts(account),
    enabled: !!account,
  });
  const played = (l: OpeningLine) => counts[key(l.family, l.color)] ?? 0;

  const lineId = typeof router.query.line === "string" ? router.query.line : undefined;
  const stageQ = typeof router.query.stage === "string" ? router.query.stage : undefined;
  const line = ALL_LINES.find((l) => l.id === lineId);
  // Default stage is fixed per line, so finishing a stage doesn't switch tabs by itself
  const defaultStage = useMemo(
    () => recommendedStage(line && mastery[line.id]),
    [line?.id] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const famSlug = typeof router.query.family === "string" ? router.query.family : undefined;
  const fam = FAMILIES.find((f) => f.slug === famSlug);

  const go = (query: Record<string, string>) =>
    router.push({ pathname: "/training", query: { mode: "openings", ...query } }, undefined, { shallow: true });

  // repertoire course context (set when a stop is opened from "My repertoire")
  const repQ = (["white", "vsE4", "vsD4"] as const).find((x) => x === router.query.rep);
  const openStop = (s: Stop, rep?: Slot) => {
    const r: Record<string, string> = rep ? { rep } : {};
    if (s.kind === "tour") return go({ family: s.family.slug, tour: s.counter ? "counter" : "play", ...(s.first && { first: s.first.id }), ...r });
    if (s.kind === "line") return go({ family: familySlug(s.line.family), line: s.line.id, stage: lineStage(s.line, mastery), ...r });
    if (s.kind === "lesson") return openLesson(s.lesson.id);
    if (rep) return go({ rep, final: "1" });
    const counter = s.id.endsWith("-counter");
    return go({ family: s.id.replace(/-counter$/, ""), final: "1", ...(counter && { view: "counter" }) });
  };

  if (line) {
    const stage = (STAGES.find((s) => s.id === stageQ)?.id ?? defaultStage) as Stage;
    // next stop of the course the user is in (a repertoire course, or the opening's course once its tour is done)
    const lf = familyOfLine(line);
    const stops = repQ ? repStopsFor(repQ, mine, features ?? []) : lf && courseSt.tourDone[courseKey(lf, !!line.counter)] ? familyCourse(lf, !!line.counter, features ?? []) : [];
    const next = courseState(stops, courseSt).next;
    const courseNext = next && !(next.kind === "line" && next.line.id === line.id) ? { label: `Next in the course: ${stopLabel(next)}`, run: () => openStop(next, repQ) } : undefined;
    return (
      <OpeningLesson
        line={line}
        stage={stage}
        onStage={(s) => go({ family: familySlug(line.family), line: line.id, stage: s, ...(repQ && { rep: repQ }) })}
        onBack={() => go(repQ ? { rep: repQ } : fam ? { family: fam.slug, ...(line.counter && { view: "counter" }) } : {})}
        onLine={(id) => go({ ...(fam && { family: fam.slug }), line: id })}
        onAll={() => go({})}
        courseNext={courseNext}
      />
    );
  }

  if (fam && router.query.tour) {
    const counter = router.query.tour === "counter" && fam.counters.length > 0;
    const view: Record<string, string> = counter ? { view: "counter" } : {};
    const firstLine = ALL_LINES.find((l) => l.id === router.query.first);
    return (
      <OpeningTour
        key={`${fam.slug}-${counter}`}
        family={fam}
        lines={counter ? fam.counters : fam.lines}
        counter={counter}
        first={firstLine && { line: firstLine, reason: repQ ? "It is the main line of your repertoire, so it comes first." : "It is the line your opponents choose most often, so it comes first." }}
        onLearn={(id) => {
          setTourDone({ ...tourDone, [courseKey(fam, counter)]: Date.now() });
          go({ family: fam.slug, line: id, stage: "learn", ...(repQ && { rep: repQ }) });
        }}
        onExit={() => go(repQ ? { rep: repQ } : { family: fam.slug, ...view })}
      />
    );
  }
  const repSlot = router.query.rep;
  if (repSlot === "white" || repSlot === "vsE4" || repSlot === "vsD4") {
    return (
      <RepertoireBuilder
        slot={repSlot as Slot}
        onSlot={(s) => go({ rep: s })}
        onStop={(st) => openStop(st, repSlot as Slot)}
        initialTesting={router.query.final === "1"}
        onLine={(id) => {
          const l = ALL_LINES.find((x) => x.id === id);
          if (l) go({ family: familySlug(l.family), line: id });
        }}
        onBack={() => go({})}
      />
    );
  }

  const famPlayed = (f: FamilyInfo) =>
    [...new Set(f.lines.map((l) => l.color))].reduce((n, c) => n + (counts[key(f.family, c)] ?? 0), 0);
  if (fam) {
    return (
      <FamilyPage
        family={fam}
        played={famPlayed(fam)}
        initialView={router.query.view === "counter" ? "counter" : "play"}
        onLine={(id, st) => go({ family: fam.slug, line: id, stage: st })}
        onStop={(st) => openStop(st)}
        initialTesting={router.query.final === "1"}
        onBack={() => go({})}
      />
    );
  }

  const q = norm(search.trim());
  const searched = FAMILIES.filter((f) => norm(f.family).includes(q) || f.lines.some((l) => norm(l.name).includes(q)));
  const visLines = searched.flatMap((f) => [...f.lines, ...f.counters]);
  const nMastered = (f: FamilyInfo) => f.lines.filter((l) => mastery[l.id]?.mastered).length;
  const statusOf = (f: FamilyInfo): StatusF =>
    nMastered(f) === f.lines.length ? "mastered" : f.lines.some((l) => stepsDone(mastery[l.id])) ? "progress" : "new";
  // Filters narrow each family to its matching variations, so counts and stats follow the filters
  const fams = searched
    .map((f) => ({
      ...f,
      lines: f.lines.filter((l) => (color === "all" || l.color === color) && (!levels.length || levels.includes(l.level))),
    }))
    .filter((f) => f.lines.length && (status === "all" || statusOf(f) === status));
  const lvl = (f: FamilyInfo) => Math.min(...f.lines.map((l) => LEVELS.indexOf(l.level)));
  const cmp: Record<Sort, (a: FamilyInfo, b: FamilyInfo) => number> = {
    played: (a, b) => famPlayed(b) - famPlayed(a),
    popularity: (a, b) => popRank(a.family) - popRank(b.family),
    name: (a, b) => a.family.localeCompare(b.family),
    progress: (a, b) => nMastered(b) / b.lines.length - nMastered(a) / a.lines.length,
    level: (a, b) => lvl(a) - lvl(b),
  };
  fams.sort((a, b) => cmp[sort](a, b) || popRank(a.family) - popRank(b.family));
  const filtered = color !== "all" || sort !== "played" || levels.length > 0 || status !== "all";
  const reset = () => {
    setColor("all");
    setSort("played");
    setLevels([]);
    setStatus("all");
    setSearch("");
  };
  const due = visLines
    .filter((l) => isDue(mastery[l.id]))
    .sort((a, b) => (mastery[a.id].nextReview ?? 0) - (mastery[b.id].nextReview ?? 0));
  const rep = visLines.filter((l) => !l.counter && !due.includes(l) && played(l) > 0);
  const rows: [string, OpeningLine[]][] = [
    ["Review due", due],
    ["Your repertoire", rep],
  ];

  return (
    <Stack gap={2.5}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
        p={1.5}
        borderRadius={2}
        sx={{ background: "var(--ca-panel)", boxShadow: "0 3px 0 0 var(--ca-shadow)" }}
      >
        <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
          Openings
        </Typography>
        <TextField
          size="small"
          placeholder="Search openings"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Stack>
      <Stack
        direction="row"
        gap={2}
        alignItems="center"
        flexWrap="wrap"
        p={1.5}
        borderRadius={2}
        sx={{ background: "var(--ca-panel)", boxShadow: "0 3px 0 0 var(--ca-shadow)" }}
      >
        <ToggleButtonGroup size="small" exclusive value={color} onChange={(_, v) => v && setColor(v)}>
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="white">White</ToggleButton>
          <ToggleButton value="black">Black</ToggleButton>
        </ToggleButtonGroup>
        <TextField select size="small" label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} sx={{ minWidth: 190 }}>
          {Object.entries(SORTS).map(([k, label]) => (
            <MenuItem key={k} value={k}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="Status" value={status} onChange={(e) => setStatus(e.target.value as StatusF)} sx={{ minWidth: 140 }}>
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="new">Not started</MenuItem>
          <MenuItem value="progress">In progress</MenuItem>
          <MenuItem value="mastered">Mastered</MenuItem>
        </TextField>
        <Stack direction="row" gap={0.8}>
          {LEVELS.map((l) => (
            <Chip
              key={l}
              label={l}
              clickable
              variant={levels.includes(l) ? "filled" : "outlined"}
              color={levels.includes(l) ? "success" : "default"}
              onClick={() => setLevels(levels.includes(l) ? levels.filter((x) => x !== l) : [...levels, l])}
              sx={{ textTransform: "capitalize" }}
            />
          ))}
        </Stack>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.75, ml: "auto" }}>
          {fams.length} opening{fams.length === 1 ? "" : "s"}
        </Typography>
      </Stack>
      {!q && (
        <RecommendCard
          nav={{
            line: (id) => {
              const l = ALL_LINES.find((x) => x.id === id);
              if (l) go({ family: familySlug(l.family), line: id });
            },
            family: (slug, counter) => go({ family: slug, ...(counter && { view: "counter" }) }),
            repertoire: (slot) => go({ rep: slot }),
          }}
        />
      )}
      <Stack gap={1.2} p={2} borderRadius={2} sx={panel4}>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
          Opening families
        </Typography>
        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 220px), 1fr))" gap={1.5}>
          {fams.map((f) => (
            <FamilyCard
              key={f.slug}
              family={f}
              played={famPlayed(f)}
              mastered={nMastered(f)}
              onClick={() => go({ family: f.slug })}
            />
          ))}
        </Box>
      </Stack>
      {rows.map(
        ([title, lines]) =>
          lines.length > 0 && (
            <Stack key={title} gap={1.2} p={2} borderRadius={2} sx={panel4}>
              <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
                {title}
              </Typography>
              <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 300px), 1fr))" gap={1.5}>
                {lines.map((l) => (
                  <LineCard
                    key={l.id}
                    line={l}
                    played={played(l)}
                    m={mastery[l.id]}
                    onClick={() => go({ line: l.id })}
                  />
                ))}
              </Box>
            </Stack>
          )
      )}
      {fams.length === 0 && (
        <Stack alignItems="center" gap={1.5} py={3}>
          <Typography sx={{ opacity: 0.7 }}>No openings match these filters</Typography>
          {(filtered || search) && (
            <Button variant="outlined" onClick={reset}>
              Reset filters
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  );
}

function FamilyCard({
  family,
  played,
  mastered,
  onClick,
}: {
  family: FamilyInfo;
  played: number;
  mastered: number;
  onClick: () => void;
}) {
  const start = familyStart(family);
  const n = family.lines.length;
  return (
    <Stack
      gap={1.2}
      p={1.5}
      borderRadius={2}
      onClick={onClick}
      sx={{
        cursor: "pointer",
        background: "var(--ca-panel-alt)",
        border: "1px solid var(--ca-border)",
        boxShadow: "0 3px 0 0 var(--ca-shadow)",
        transition: "transform 0.15s",
        "&:hover": { filter: "brightness(1.1)", transform: "translateY(-2px)" },
      }}
    >
      <Box alignSelf="center">
        <MiniBoard fen={start.fen} size={150} orientation={family.lines[0].color} lastMove={start.lastMove} />
      </Box>
      <Typography fontWeight={800} lineHeight={1.2}>
        {family.family}
      </Typography>
      <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }}>
        {n} variation{n === 1 ? "" : "s"} · {mastered}/{n} mastered
      </Typography>
      <Stack direction="row" gap={0.6} flexWrap="wrap" minHeight={24}>
        {played > 0 && <Chip size="small" color="success" label="You play this" />}
        {n > 0 && family.counters.length > 0 && <Chip size="small" variant="outlined" label="+ How to counter" />}
      </Stack>
    </Stack>
  );
}

function LineCard({
  line,
  played,
  m,
  onClick,
}: {
  line: OpeningLine;
  played: number;
  m?: LineMastery;
  onClick: () => void;
}) {
  const pos = finalPosition(line);
  const steps = stepsDone(m);
  return (
    <Stack
      direction="row"
      gap={1.5}
      p={1.5}
      borderRadius={2}
      onClick={onClick}
      sx={{
        cursor: "pointer",
        background: "var(--ca-panel-alt)",
        border: "1px solid var(--ca-border)",
        boxShadow: "0 3px 0 0 var(--ca-shadow)",
        transition: "transform 0.15s",
        "&:hover": { filter: "brightness(1.1)", transform: "translateY(-2px)" },
      }}
    >
      <Box flexShrink={0}>
        <MiniBoard fen={pos.fen} size={120} orientation={line.color} lastMove={pos.lastMove} />
      </Box>
      <Stack gap={0.6} minWidth={0} flexGrow={1}>
        <Typography fontWeight={800} lineHeight={1.2}>
          {line.name}
        </Typography>
        <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }}>
          {line.tagline}
        </Typography>
        <Stack direction="row" gap={0.6} flexWrap="wrap">
          <SideBadge color={line.color} />
          {line.counter && <Chip size="small" color="warning" label="How to counter" />}
          <Chip size="small" variant="outlined" label={line.level} sx={{ textTransform: "capitalize" }} />
          <Chip
            size="small"
            label={badgeOf(m)}
            sx={steps ? { background: GREEN, color: "#fff", fontWeight: 700 } : undefined}
          />
          {played > 0 && <Chip size="small" color="success" label={`You played this ${played}×`} />}
        </Stack>
        <Stack direction="row" gap={0.5} mt="auto">
          {[0, 1, 2].map((i) => (
            <Box key={i} flex={1} height={5} borderRadius={3} sx={{ background: i < steps ? GREEN : "rgba(255,255,255,0.15)" }} />
          ))}
        </Stack>
        <AnalyzeButton fen={pos.fen} />
      </Stack>
    </Stack>
  );
}
