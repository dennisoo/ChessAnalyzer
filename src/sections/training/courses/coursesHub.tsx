// Training -> Courses: /training?mode=courses (hub), &level=<level> (lesson path), &lesson=<id> (player).

import { useRouter } from "next/router";
import Image from "next/image";
import { useAtom, useAtomValue } from "jotai";
import { Box, Button, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import { isPhone } from "@/lib/phone";
import CoachPanel from "../coachPanel";
import { nestedSx } from "../openingsInfo";
import { puzzleRatingAtom } from "../states";
import { lessonById, lessonsOf, LESSONS } from "./content";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import LessonPlayer from "./lessonPlayer";
import { LevelAdvice, levelAdvice } from "./recommend";
import { courseProgressAtom, courseResumeAtom, courseUnlocksAtom, isUnlocked, LessonProgress, recommendedLevel } from "./states";
import { isScored, type Lesson, type Level } from "./types";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
/** Lessons per level once the course is complete */
const PER_LEVEL = 15;

export const LEVELS: { id: Level; title: string; tagline: string; icon: string; color: string }[] = [
  { id: "beginner", title: "Beginner", tagline: "See the tactic", icon: "mdi:school-outline", color: GREEN },
  { id: "intermediate", title: "Intermediate", tagline: "Turn one advantage into another", icon: "mdi:chess-knight", color: "#4a90d9" },
  { id: "advanced", title: "Advanced", tagline: "Think for both sides", icon: "mdi:brain", color: "#9b6bd6" },
];

const panelSx = { background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", borderRadius: 2, p: 2.5 } as const;
const lessonHref = (id: string) => `/training?mode=courses&lesson=${id}`;
const passedIn = (level: Level, progress: Record<string, LessonProgress>) => lessonsOf(level).filter((l) => progress[l.id]?.passedAt).length;

/** Lesson the Continue button opens: the resumed one, else the first unlocked, unpassed one */
function useCurrent(level: Level) {
  const progress = useAtomValue(courseProgressAtom);
  const unlocks = useAtomValue(courseUnlocksAtom);
  const resume = useAtomValue(courseResumeAtom);
  const lessons = lessonsOf(level);
  const resumed = lessons.find((l) => l.id === resume?.lessonId);
  return resumed ?? lessons.find((l) => !progress[l.id]?.passedAt && isUnlocked(l, LESSONS, progress, unlocks));
}

export default function CoursesHub() {
  const router = useRouter();
  const level = LEVELS.find((l) => l.id === router.query.level)?.id;
  const lesson = typeof router.query.lesson === "string" ? lessonById(router.query.lesson) : undefined;
  const progress = useAtomValue(courseProgressAtom);
  const unlocks = useAtomValue(courseUnlocksAtom);
  if (lesson && isUnlocked(lesson, LESSONS, progress, unlocks)) return <LessonPlayer key={lesson.id} lesson={lesson} />;
  if (lesson) return <LevelPage level={lesson.level} />;
  return level ? <LevelPage level={level} /> : <Hub />;
}

const ADVICE_CHIP: Record<LevelAdvice["status"], { label: string; color?: string }> = {
  recommended: { label: "Recommended" },
  optional: { label: "Optional", color: "var(--ca-hover)" },
  later: { label: "Later", color: "var(--ca-hover)" },
  done: { label: "Done", color: GREEN },
};

function Hub() {
  const rating = Math.round(useAtomValue(puzzleRatingAtom).rating);
  const progress = useAtomValue(courseProgressAtom);
  const { report } = useWeaknessData(useAtomValue(mainAccountAtom).trim());
  const rec = LEVELS.find((l) => l.id === recommendedLevel(rating))!;
  const ws = report?.weaknesses ?? [];
  const advice = levelAdvice(rating, ws.slice(0, 6), LESSONS, rec.id, (lv) => passedIn(lv, progress) === lessonsOf(lv).length);
  const picks = LEVELS.filter((l) => advice[l.id].status === "recommended").map((l) => l.title);
  const text = `# Where to start\n\nYour puzzle rating is ${rating}${report ? ` and your games show ${ws.length} weakness${ws.length === 1 ? "" : "es"}` : ""}. Recommended for you: ${picks.join(" and ") || "any level"}. Each card says why.${report ? "" : " Analyze your games in Home → Weaknesses so your weaknesses count too."}`;
  return (
    <Stack gap={2}>
      <Stack gap={2} sx={panelSx}>
        {!isPhone() && (
          <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
            Courses
          </Typography>
        )}
        <CoachPanel text={text} mood="hello" minHeight={90} />
      </Stack>
      <Box display="grid" gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "repeat(3, 1fr)" }} gap={2}>
        {LEVELS.map((l) => (
          <LevelCard key={l.id} level={l} advice={advice[l.id]} />
        ))}
      </Box>
    </Stack>
  );
}

function LevelCard({ level, advice }: { level: (typeof LEVELS)[number]; advice: LevelAdvice }) {
  const chip = ADVICE_CHIP[advice.status];
  const progress = useAtomValue(courseProgressAtom);
  const resume = useAtomValue(courseResumeAtom);
  const current = useCurrent(level.id);
  const passed = passedIn(level.id, progress);
  const soon = !lessonsOf(level.id).length;
  return (
    <Stack gap={1.5} sx={{ ...panelSx, opacity: soon ? 0.7 : 1 }}>
      <Stack direction="row" alignItems="center" gap={1.2}>
        <Icon icon={level.icon} width={36} color={level.color} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem" flex={1}>
          {level.title}
        </Typography>
        <Chip size="small" label={chip.label} sx={{ fontWeight: 700, bgcolor: chip.color ?? level.color, color: "#fff" }} />
      </Stack>
      <Typography sx={{ opacity: 0.85 }}>{level.tagline}</Typography>
      <Typography fontSize="0.85rem" p={1} borderRadius={1.5} sx={nestedSx}>
        {advice.reason}
      </Typography>
      {!soon && <Overview level={level} current={current?.id} />}
      <Stack gap={0.6} mt="auto">
        <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
          {passed} / {lessonsOf(level.id).length || PER_LEVEL} lessons passed
        </Typography>
        <LinearProgress variant="determinate" value={(passed / (lessonsOf(level.id).length || PER_LEVEL)) * 100} sx={{ height: 6, borderRadius: 3, bgcolor: "var(--ca-hover)", "& .MuiLinearProgress-bar": { bgcolor: level.color } }} />
      </Stack>
      {soon ? (
        <Chip label="Coming soon" sx={{ alignSelf: "flex-start", fontWeight: 700 }} />
      ) : (
        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ "& > *": { display: "inline-flex" } }}>
          <NavLink href={current ? lessonHref(current.id) : `/training?mode=courses&level=${level.id}`}>
            <Button variant="contained" component="span" sx={{ fontFamily: H, fontWeight: 800, bgcolor: GREEN, "&:hover": { bgcolor: "#6fa13e" } }}>
              {passed || resume?.lessonId.startsWith(level.id[0]) ? "Continue" : "Start"}
            </Button>
          </NavLink>
          <NavLink href={`/training?mode=courses&level=${level.id}`}>
            <Button variant="outlined" component="span">All lessons</Button>
          </NavLink>
        </Stack>
      )}
    </Stack>
  );
}

const SHOWN = 5;

/** Small "what's inside" box: counts and the first lessons (passed ones ticked, the current one marked) */
function Overview({ level, current }: { level: (typeof LEVELS)[number]; current?: string }) {
  const progress = useAtomValue(courseProgressAtom);
  const lessons = lessonsOf(level.id);
  const steps = lessons.flatMap((l) => l.steps);
  const stats: [string, number, string][] = [
    ["mdi:book-open-variant", lessons.length, "lessons"],
    ["mdi:puzzle-outline", steps.filter(isScored).length, "exercises"],
    ["mdi:human-male-board", steps.filter((s) => s.kind === "guided").length, "guided moves"],
  ];
  return (
    <Stack gap={1} p={1.2} borderRadius={1.5} sx={nestedSx}>
      <Stack direction="row" gap={1.5} flexWrap="wrap">
        {stats.map(([icon, n, label]) => (
          <Stack key={label} direction="row" alignItems="center" gap={0.5}>
            <Icon icon={icon} width={18} color={level.color} />
            <Typography fontSize="0.85rem" fontWeight={800}>
              {n}
            </Typography>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
              {label}
            </Typography>
          </Stack>
        ))}
      </Stack>
      <Stack gap={0.4}>
        {lessons.slice(0, SHOWN).map((l) => {
          const done = !!progress[l.id]?.passedAt;
          return (
            <Stack key={l.id} direction="row" alignItems="center" gap={0.8}>
              <Icon icon={done ? "mdi:check-circle" : l.id === current ? "mdi:play-circle" : "mdi:circle-outline"} width={16} color={done ? GREEN : l.id === current ? level.color : undefined} />
              <Typography fontSize="0.85rem" fontWeight={l.id === current ? 800 : 500} noWrap>
                {l.title}
              </Typography>
            </Stack>
          );
        })}
        {lessons.length > SHOWN && (
          <Typography fontSize="0.8rem" sx={{ opacity: 0.75, pl: 3 }}>
            and {lessons.length - SHOWN} more lessons
          </Typography>
        )}
      </Stack>
    </Stack>
  );
}

const Stars = ({ n }: { n: number }) => (
  <Typography component="span" sx={{ color: "#f5b301", letterSpacing: 2 }} aria-label={`${n} of 3 stars`}>
    {"★".repeat(n)}
    {"☆".repeat(3 - n)}
  </Typography>
);

function LevelPage({ level }: { level: Level }) {
  const meta = LEVELS.find((l) => l.id === level)!;
  const progress = useAtomValue(courseProgressAtom);
  const unlocks = useAtomValue(courseUnlocksAtom);
  const current = useCurrent(level);
  const lessons = lessonsOf(level);
  return (
    <Stack gap={1.5} sx={panelSx}>
      <Stack direction="row" alignItems="center" gap={1.2} flexWrap="wrap">
        <NavLink href="/training?mode=courses">
          <Button component="span" startIcon={<Icon icon="mdi:chevron-left" />}>
            Courses
          </Button>
        </NavLink>
        <Icon icon={meta.icon} width={32} color={meta.color} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.5rem">
          {meta.title}
        </Typography>
        <Typography sx={{ opacity: 0.85 }}>{meta.tagline}</Typography>
      </Stack>
      {lessons.length === 0 && <Typography>Coming soon.</Typography>}
      {lessons.map((l, n) => (
        <LessonRow key={l.id} lesson={l} n={n + 1} p={progress[l.id]} open={isUnlocked(l, LESSONS, progress, unlocks)} current={current?.id === l.id} prev={n} />
      ))}
    </Stack>
  );
}

function LessonRow({ lesson, n, p, open, current, prev }: { lesson: Lesson; n: number; p?: LessonProgress; open: boolean; current: boolean; prev: number }) {
  const router = useRouter();
  const [resume, setResume] = useAtom(courseResumeAtom);
  const midway = open && resume?.lessonId === lesson.id && (resume.step > 0 || resume.points.length > 0);
  const row = (
    <Stack direction="row" alignItems="center" gap={1.5} p={1.5} borderRadius={2} sx={{ ...nestedSx, opacity: open ? 1 : 0.7, "&:hover": open ? { background: "rgba(255,255,255,0.16)" } : undefined }}>
      <Typography fontFamily={H} fontWeight={800} width={28} textAlign="center">
        {n}
      </Typography>
      <Stack flex={1} minWidth={0}>
        <Typography fontWeight={800}>{lesson.title}</Typography>
        <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
          {open ? lesson.tagline : `Finish lesson ${prev} first`}
        </Typography>
      </Stack>
      {p?.passedAt && <Icon icon="mdi:check-circle" width={22} color={GREEN} />}
      {p && <Stars n={p.stars} />}
      {current && <Chip size="small" label="Continue" sx={{ fontWeight: 700, bgcolor: GREEN, color: "#fff" }} />}
      {midway && (
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon icon="mdi:restart" />}
          onClick={(e) => {
            // inside the row link: restart from step 1 instead of resuming
            e.preventDefault();
            e.stopPropagation();
            setResume(null);
            router.push(lessonHref(lesson.id));
          }}
        >
          Restart
        </Button>
      )}
      {!open && <Icon icon="mdi:lock-outline" width={22} />}
    </Stack>
  );
  return open ? <NavLink href={lessonHref(lesson.id)}>{row}</NavLink> : row;
}

/** Card for the training overview */
export function CoursesOverviewCard() {
  const progress = useAtomValue(courseProgressAtom);
  const rating = useAtomValue(puzzleRatingAtom).rating;
  const rec = LEVELS.find((l) => l.id === recommendedLevel(rating))!;
  const passed = LESSONS.filter((l) => progress[l.id]?.passedAt).length;
  return (
    <Stack gap={1}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Image src="/icons/sidebar/lessons.svg" alt="" width={32} height={32} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
          Courses
        </Typography>
      </Stack>
      <Typography fontWeight={700}>
        {passed} of {LESSONS.length} lessons passed
      </Typography>
      <Typography fontSize="0.9rem" sx={{ opacity: 0.8 }}>
        Recommended level: {rec.title}
      </Typography>
      <Box>
        <Button variant="contained" sx={{ fontFamily: H, fontWeight: 800, backgroundColor: GREEN, "&:hover": { backgroundColor: "#6f9d40" } }} startIcon={<Icon icon="mdi:school-outline" />}>
          Continue learning
        </Button>
      </Box>
    </Stack>
  );
}
