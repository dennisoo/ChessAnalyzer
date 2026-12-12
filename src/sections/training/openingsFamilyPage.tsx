import { ReactNode, useState } from "react";
import { useAtomValue } from "jotai";
import { Box, Button, Chip, Stack, Tab, Tabs, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { FamilyInfo, TreeNode, buildTree, familyStart } from "./openingsFamily";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { familyCourse, finalId, type Stop } from "./openingCourse";
import CourseCard from "./openingCourseCard";
import {
  FamilyTraps,
  AnalyzeButton,
  SideBadge,
  nestedSx,
  StructureCards,
} from "./openingsInfo";
import { LESSONS } from "./courses/content";
import { useOpenLesson } from "./courses/states";
import FinalTest from "./openingsFinalTest";
import { familyTrapList } from "./openingExtras";
import {
  Stage,
  badgeOf,
  finalPosition,
  finalTestAtom,
  learnedLines,
  masteryAtom,
  recommendedStage,
  stepsDone,
} from "./openingsMastery";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
const card = {
  background: "var(--ca-panel)",
  boxShadow: "0 3px 0 0 var(--ca-shadow)",
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <Stack gap={1.2} p={2} borderRadius={2} sx={card}>
    <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
      {title}
    </Typography>
    {children}
  </Stack>
);

export function Tree({ nodes, depth = 0 }: { nodes: TreeNode[]; depth?: number }) {
  return (
    <>
      {nodes.map((n, i) => (
        <Box key={i} pl={depth * 2.5} py={0.3}>
          <Typography fontSize="0.88rem" sx={{ fontFamily: "monospace" }}>
            {n.text}
            {n.line && (
              <Box
                component="span"
                sx={{ fontFamily: "inherit", fontWeight: 800, color: GREEN }}
              >
                {n.text ? "  " : ""}
                {n.line.name.replace(/^.*?:\s*/, "")}
              </Box>
            )}
          </Typography>
          <Tree nodes={n.children} depth={depth + 1} />
        </Box>
      ))}
    </>
  );
}

const clamp = (lines: number) => ({
  display: "-webkit-box",
  WebkitLineClamp: lines,
  WebkitBoxOrient: "vertical" as const,
  overflow: "hidden",
});

export default function FamilyPage({
  family,
  played,
  initialView = "play",
  onLine,
  onStop,
  initialTesting = false,
  onBack,
}: {
  family: FamilyInfo;
  played: number;
  initialView?: "play" | "counter";
  onLine: (id: string, stage: Stage) => void;
  /** Opens a course stop */
  onStop: (s: Stop) => void;
  initialTesting?: boolean;
  onBack: () => void;
}) {
  const mastery = useAtomValue(masteryAtom);
  const finals = useAtomValue(finalTestAtom);
  const [testing, setTesting] = useState(initialTesting);
  const { features } = useWeaknessData(useAtomValue(mainAccountAtom));
  const [viewState, setView] = useState(initialView);
  const hasCounter = family.counters.length > 0;
  const counter = hasCounter && viewState === "counter";
  const lines = counter ? family.counters : family.lines;
  const ownerSide = lines[0].color === "white" ? "black" : "white"; // the opening's owner, opposite the counter side
  const d = family.data;
  const openLesson = useOpenLesson();
  const lessons = LESSONS.filter((l) => l.family === family.family);
  const nLearned = learnedLines(family.lines, mastery).length;
  const lastFinal = finals[family.slug];
  if (testing)
    return (
      <FinalTest
        id={finalId(family, counter)}
        title={counter ? `Against the ${family.family}` : family.family}
        lines={learnedLines(lines, mastery)}
        traps={counter ? [] : familyTrapList(family.family, family.data?.traps)}
        count={10}
        onBack={() => setTesting(false)}
      />
    );
  const start = familyStart(family);
  const shortOf = (id: string) =>
    d?.variations.find((v) => v.lineId === id)?.short;
  return (
    <Stack gap={2.5}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        flexWrap="wrap"
        p={1.5}
        borderRadius={2}
        sx={card}
      >
        <Button onClick={onBack}>All openings</Button>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
          {family.family}
        </Typography>
        {played > 0 && (
          <Chip size="small" color="success" label="You play this" />
        )}
        {[...new Set(lines.map((l) => l.color))].map((c) => (
          <SideBadge key={c} color={c} />
        ))}
      </Stack>

      {hasCounter && (
        <Tabs
          value={viewState}
          onChange={(_, v) => setView(v)}
          variant="fullWidth"
          sx={{ ...card, borderRadius: 2 }}
        >
          <Tab
            value="play"
            label="Play it"
            sx={{ textTransform: "none", fontWeight: 700 }}
          />
          <Tab
            value="counter"
            label="How to counter"
            sx={{ textTransform: "none", fontWeight: 700 }}
          />
        </Tabs>
      )}

      <CourseCard
        title={counter ? `Start here: the course against the ${family.family}` : `Start here: the ${family.family} course`}
        summary={family.data?.summary ?? lines[0].idea}
        preview={{ fen: start.fen, orientation: lines[0].color, lastMove: start.lastMove }}
        stops={familyCourse(family, counter, features ?? [])}
        onStop={(s) => (s.kind === "final" ? setTesting(true) : onStop(s))}
      />

      <Section
        title={
          counter
            ? `How to counter (${lines.length})`
            : `Variations (${lines.length})`
        }
      >
        <Box
          display="grid"
          gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 300px), 1fr))"
          gap={1.5}
        >
          {lines.map((l) => {
            const m = mastery[l.id];
            const pos = finalPosition(l);
            const steps = stepsDone(m);
            const rec = recommendedStage(m);
            return (
              <Stack
                key={l.id}
                gap={1.2}
                p={1.5}
                borderRadius={2}
                sx={nestedSx}
              >
                <Stack direction="row" gap={1.5}>
                  <Box flexShrink={0} position="relative">
                    <MiniBoard
                      fen={pos.fen}
                      size={110}
                      orientation={l.color}
                      lastMove={pos.lastMove}
                    />
                    {/* Status always in the same spot, independent of text length */}
                    <Chip
                      size="small"
                      label={badgeOf(m)}
                      sx={{
                        position: "absolute",
                        left: 4,
                        bottom: 4,
                        height: 20,
                        fontSize: "0.7rem",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.5)",
                        ...(steps
                          ? { background: GREEN, color: "#fff", fontWeight: 700 }
                          : { background: "rgba(30,30,30,0.85)", color: "#fff" }),
                      }}
                    />
                  </Box>
                  <Stack gap={0.6} minWidth={0}>
                    <Typography
                      fontWeight={800}
                      lineHeight={1.2}
                      title={l.name.replace(/^.*?:s*/, "")}
                      sx={clamp(2)}
                    >
                      {l.name.replace(/^.*?:s*/, "")}
                    </Typography>
                    <Typography
                      fontSize="0.8rem"
                      lineHeight={1.4}
                      sx={{ opacity: 0.8, ...clamp(3) }}
                    >
                      {shortOf(l.id) ?? l.tagline}
                    </Typography>
                  </Stack>
                </Stack>
                <Stack direction="row" gap={0.6} flexWrap="nowrap" overflow="hidden">
                  <SideBadge color={l.color} />
                  <Chip
                    size="small"
                    variant="outlined"
                    label={l.level}
                    sx={{ textTransform: "capitalize" }}
                  />
                </Stack>
                <Stack direction="row" gap={0.5} mt="auto">
                  {[0, 1, 2].map((i) => (
                    <Box
                      key={i}
                      flex={1}
                      height={5}
                      borderRadius={3}
                      sx={{
                        background:
                          i < steps ? GREEN : "rgba(255,255,255,0.15)",
                      }}
                    />
                  ))}
                </Stack>
                <Stack direction="row" gap={1}>
                  {(["learn", "practice", "test"] as Stage[]).map((s) => (
                    <Button
                      key={s}
                      size="small"
                      fullWidth
                      variant={s === rec ? "contained" : "outlined"}
                      sx={{
                        textTransform: "capitalize",
                        ...(s === rec && {
                          backgroundColor: GREEN,
                          "&:hover": { backgroundColor: "#6f9d40" },
                        }),
                      }}
                      onClick={() => onLine(l.id, s)}
                    >
                      {s}
                    </Button>
                  ))}
                </Stack>
                <AnalyzeButton fen={pos.fen} />
              </Stack>
            );
          })}
        </Box>
      </Section>

      {!counter && (
        <Section title="Final test">
          <Typography fontSize="0.88rem" sx={{ opacity: 0.8 }}>
            I play typical opponent replies and traps from the variations you
            have learned, and you find the best move or short combination.
            {lastFinal
              ? ` Last result: ${lastFinal.correct}/${lastFinal.total} (best ${lastFinal.best}%).`
              : ""}
          </Typography>
          <Box>
            <Button
              variant="contained"
              disabled={!nLearned}
              onClick={() => setTesting(true)}
              sx={{
                backgroundColor: GREEN,
                "&:hover": { backgroundColor: "#6f9d40" },
              }}
            >
              {nLearned
                ? `Start final test (${nLearned}/${family.lines.length} learned)`
                : "Learn a variation first"}
            </Button>
          </Box>
        </Section>
      )}

      {!counter && family.lines.length > 1 && (
        <Section title="Compare variations">
          <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }}>
            Where the lines split from each other:
          </Typography>
          <Tree nodes={buildTree(family.lines)} />
        </Section>
      )}

      {lessons.length > 0 && (
        <Section title="Related lesson">
          {lessons.map((l) => (
            <Stack key={l.id} direction="row" alignItems="center" gap={1.5} p={1.5} borderRadius={2} sx={nestedSx}>
              <Typography fontWeight={700} flex={1}>{l.title}</Typography>
              <Button variant="outlined" color="inherit" onClick={() => openLesson(l.id)}>Open lesson</Button>
            </Stack>
          ))}
        </Section>
      )}

      {d && (
        <>
          <Section title="Structures">
            <Typography fontSize="0.92rem" lineHeight={1.5}>
              {d.structures}
            </Typography>
            <StructureCards family={family} />
          </Section>
          {familyTrapList(family.family, d.traps).filter(
            (t) => !counter || t.falls === ownerSide
          ).length > 0 && (
            <Section title={counter ? "Traps you can set" : "Traps"}>
              <FamilyTraps
                family={family}
                falls={counter ? ownerSide : undefined}
              />
            </Section>
          )}
          {d.famousPlayers.length > 0 && (
            <Section title="Famous players">
              <Stack direction="row" gap={0.8} flexWrap="wrap">
                {d.famousPlayers.map((p) => (
                  <Chip key={p} label={p} />
                ))}
              </Stack>
            </Section>
          )}
        </>
      )}
    </Stack>
  );
}
