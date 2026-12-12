import { ComponentType } from "react";
import { useRouter } from "next/router";
import { useAtomValue, useSetAtom } from "jotai";
import { phoneBoardOpenAtom } from "@/sections/training/puzzleBoard";
import { Box, Button, Chip, Skeleton, Stack, Typography } from "@mui/material";
import Image from "next/image";
import { ReactNode, useEffect } from "react";
import MiniBoard from "@/components/board/miniBoard";
import { CLASSIFICATION_COLORS } from "@/constants";
import { MoveClassification } from "@/types/enums";
import { PageTitle } from "@/components/pageTitle";
import NavLink from "@/components/NavLink";
import TrainingNav from "@/sections/training/trainingNav";
import TrainingProfile from "@/sections/training/trainingProfile";
import { Icon } from "@/components/icon";
import PuzzleMode from "@/sections/training/puzzleMode";
import PuzzleSprint from "@/sections/training/puzzleSprint";
import MistakesMode from "@/sections/training/mistakesMode";
import FixMode from "@/sections/training/fixMode";
import OpeningsTrainer from "@/sections/training/openingsTrainer";
import CoursesHub, { CoursesOverviewCard } from "@/sections/training/courses/coursesHub";
import CoachMode from "@/sections/training/coach/coachMode";
import MateMode from "@/sections/training/mateMode";
import MateOverviewCard from "@/sections/training/mateOverviewCard";
import { RushMode, puzzleRatingAtom, rushBestAtom, solvedMistakesAtom } from "@/sections/training/states";
import { getPuzzlePreview, useNextPuzzleState } from "@/sections/training/puzzles";
import { useMistakes } from "@/sections/training/mistakes";
import OpeningsOverviewCard, { useOpeningsOverview } from "@/sections/training/openingsOverviewCard";

const H = "var(--ca-heading-font)";

const MODES: Record<string, ComponentType> = {
  puzzles: PuzzleMode,
  rush: PuzzleSprint,
  mistakes: MistakesMode,
  fix: FixMode,
  openings: OpeningsTrainer,
  mates: MateMode,
  courses: CoursesHub,
  coach: CoachMode,
};

export default function Training() {
  const router = useRouter();
  const mode = typeof router.query.mode === "string" ? router.query.mode : undefined;
  const Mode = mode ? MODES[mode] : undefined;
  // Phone: every exercise starts with its overview again
  const setBoardOpen = useSetAtom(phoneBoardOpenAtom);
  const { lesson, pattern, rush } = router.query;
  useEffect(() => () => setBoardOpen(false), [mode, lesson, pattern, rush, setBoardOpen]);
  return (
    <Box>
      <PageTitle title="Chess Analyzer - Training" />
      {router.isReady && (
        <>
          <TrainingNav />
          {Mode ? (
            <Mode />
          ) : (
            <>
              <TrainingProfile />
              <Overview />
            </>
          )}
        </>
      )}
    </Box>
  );
}

const cardSx = {
  background: "var(--ca-panel)",
  boxShadow: "0 4px 0 0 var(--ca-shadow)",
  borderRadius: 2,
  p: 2.5,
  transition: "transform 0.15s, background 0.15s",
  "&:hover": { background: "var(--ca-hover)", transform: "translateY(-2px)" },
} as const;

const btnSx = { fontFamily: H, fontWeight: 800 } as const;
const greenSx = { ...btnSx, backgroundColor: "#81b64c", "&:hover": { backgroundColor: "#6f9d40" } };

function Card({ href, children }: { href: string; children: ReactNode }) {
  // Ganze Karte klickbar; innere Buttons sind nur Optik
  return (
    <NavLink href={href}>
      <Box sx={{ ...cardSx, cursor: "pointer", height: "100%" }}>{children}</Box>
    </NavLink>
  );
}

function Overview() {
  return (
    <Box display="grid" gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "1fr 1fr" }} gap={2}>
      <PuzzlesCard />
      <Stack gap={2}>
        <RushCard />
        <OpeningsCard />
      </Stack>
      <MistakesCard />
      <Card href="/training?mode=mates">
        <MateOverviewCard />
      </Card>
      <Card href="/training?mode=courses">
        <CoursesOverviewCard />
      </Card>
    </Box>
  );
}

function PuzzlesCard() {
  const stats = useAtomValue(puzzleRatingAtom);
  const { puzzle, error: failed } = useNextPuzzleState();
  const prev = puzzle && getPuzzlePreview(puzzle);
  const href = puzzle ? `/training?mode=puzzles&id=${puzzle.id}` : "/training?mode=puzzles";
  return (
    <Card href={href}>
      <Stack direction="row" gap={2.5} alignItems="center" flexWrap="wrap">
        {prev ? (
          <MiniBoard fen={prev.fen} size={220} orientation={prev.orientation} lastMove={prev.lastMove} />
        ) : failed ? (
          <Box width={220} height={220} display="flex" alignItems="center" justifyContent="center">
            <Typography sx={{ opacity: 0.7 }}>Couldn&apos;t load puzzles.</Typography>
          </Box>
        ) : (
          <Skeleton variant="rounded" width={220} height={220} />
        )}
        <Stack gap={1} flexGrow={1} minWidth={140}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Image src="/icons/sidebar/puzzle-piece.svg" alt="" width={32} height={32} />
            <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
              Puzzles
            </Typography>
          </Stack>
          <Typography fontFamily={H} fontWeight={800} fontSize="2rem" lineHeight={1}>
            {Math.round(stats.rating)}
          </Typography>
          <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
            Solved {stats.solved} / {stats.played}
            {prev && ` · ${prev.orientation === "white" ? "White" : "Black"} to move`}
          </Typography>
          <Button variant="contained" sx={greenSx} startIcon={<Icon icon="mdi:puzzle" />}>
            Solve puzzle
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}

const RUSH: { id: RushMode; label: string }[] = [
  { id: "3min", label: "3 min" },
  { id: "5min", label: "5 min" },
  { id: "survival", label: "Survival" },
];

function RushCard() {
  const best = useAtomValue(rushBestAtom);
  const router = useRouter();
  return (
    <Card href="/training?mode=rush">
      <Stack gap={1.2}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Image src="/icons/sidebar/puzzle-sprint.svg" alt="" width={32} height={32} />
          <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
            Puzzle Sprint
          </Typography>
        </Stack>
        <Stack direction="row" gap={1} flexWrap="wrap">
          {RUSH.map((r) => (
            <Chip
              key={r.id}
              clickable
              label={`${r.label} · Best ${best[r.id]}`}
              onClick={(e) => {
                e.preventDefault(); // nicht die Karte (Link) öffnen
                e.stopPropagation();
                router.push(`/training?mode=rush&rush=${r.id}`);
              }}
              sx={{ fontWeight: 700 }}
            />
          ))}
          <Chip
            clickable
            label="Opening Rush"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              router.push("/training?mode=rush&rush=openings");
            }}
            sx={{ fontWeight: 700 }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

function OpeningsCard() {
  const { href } = useOpeningsOverview();
  return (
    <Card href={href}>
      <OpeningsOverviewCard />
    </Card>
  );
}

function MistakesCard() {
  const router = useRouter();
  const { account, data: items, isLoading } = useMistakes();
  const solved = useAtomValue(solvedMistakesAtom);
  const unsolved = items?.filter((m) => !solved[m.key]) ?? [];
  const m = unsolved[0];
  const symbol = m?.classification === MoveClassification.Blunder ? "??" : "?";

  return (
    <Card href="/training?mode=mistakes">
      <Stack direction="row" gap={2.5} alignItems="center" flexWrap="wrap">
        {m ? (
          <MiniBoard fen={m.fenBefore} size={160} orientation={m.userColor} />
        ) : account && isLoading ? (
          <Skeleton variant="rounded" width={160} height={160} />
        ) : null}
        <Stack gap={1} flexGrow={1} minWidth={180}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Image src="/icons/sidebar/binoculars.svg" alt="" width={32} height={32} />
            <Typography fontFamily={H} fontWeight={800} fontSize="1.4rem">
              Learn from your mistakes
            </Typography>
          </Stack>
          {m ? (
            <>
              <Typography fontWeight={700}>{unsolved.length} to fix</Typography>
              <Typography fontSize="0.9rem" sx={{ opacity: 0.8 }}>
                You played{" "}
                <b style={{ color: CLASSIFICATION_COLORS[m.classification] }}>
                  {m.playedSan}
                  {symbol}
                </b>{" "}
                vs {m.opponent}
              </Typography>
              <Box>
                <Button variant="contained" sx={greenSx} startIcon={<Icon icon="mdi:wrench" />}>
                  Fix it
                </Button>
              </Box>
            </>
          ) : (
            <>
              <Typography sx={{ opacity: 0.75 }}>
                {account
                  ? "No mistakes to fix yet. Analyze more of your games in the database."
                  : "Set your chess.com main account and analyze games to train on your own mistakes."}
              </Typography>
              <Box>
                {/* Kein Link im Link (Karte ist schon ein <a>) -> per Router navigieren */}
                <Button
                  variant="outlined"
                  sx={btnSx}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push("/database");
                  }}
                >
                  Go to database
                </Button>
              </Box>
            </>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}
