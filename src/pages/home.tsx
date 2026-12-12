import { isPhone } from "@/lib/phone";
import { Box, Button, Skeleton, Stack, Tab, Tabs, Typography } from "@mui/material";
import { useRouter } from "next/router";
import StatsSection from "@/sections/home/stats/statsSection";
import WeaknessesSection from "@/sections/home/weaknesses/weaknessesSection";
import { useAtomValue } from "jotai";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icon";
import Image from "next/image";
import { PageTitle } from "@/components/pageTitle";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import MainAccountButton from "@/sections/mainAccount/mainAccountButton";
import GameHistory, { TIME_CLASS_ICONS } from "@/sections/home/gameHistory";
import { TimeClass, refreshChessCom, useOfflineSavedAt } from "@/lib/chessComHistory";
import {
  TimeClassStats,
  getPlayerStats,
  usePlayerProfile,
} from "@/lib/chessComProfile";
import NavLink from "@/components/NavLink";
import { puzzleRatingAtom, rushBestAtom } from "@/sections/training/states";
import CountryFlag from "@/components/countryFlag";
import PlayerAvatar from "@/components/playerAvatar";
import MiniBoard from "@/components/board/miniBoard";
import OpeningAdviceHomeCard from "@/sections/training/repertoire/homeCard";
import { getPuzzlePreview, useNextPuzzleState } from "@/sections/training/puzzles";

const H = "var(--ca-heading-font)";

const cardSx = {
  background: "var(--ca-panel)",
  boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)",
  borderRadius: 2,
};

const tabSx = {
  textTransform: "none",
  fontFamily: H,
  fontWeight: 800,
  fontSize: "0.95rem",
  minHeight: 0,
  py: 1.4,
  color: "inherit",
  opacity: 0.7,
  "&.Mui-selected": { color: "inherit", opacity: 1 },
} as const;

const formatDate = (unix?: number) =>
  unix
    ? new Date(unix * 1000).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : undefined;

export default function Home() {
  const mainAccount = useAtomValue(mainAccountAtom);
  const router = useRouter();
  // Tab in der URL, damit "Zurück" aus der Analyse wieder bei der Statistik landet
  const tab = router.query.tab === "stats" ? "stats" : router.query.tab === "weaknesses" ? "weaknesses" : "games";
  const setTab = (value: "games" | "stats" | "weaknesses") =>
    router.replace({ query: value === "games" ? {} : { tab: value } }, undefined, {
      shallow: true,
      scroll: false,
    });

  if (!mainAccount) {
    return (
      <Box maxWidth={700} mx="auto" mt={6}>
        <PageTitle title="Chess Analyzer - Home" />
        <Stack alignItems="center" gap={2} p={5} sx={{ ...cardSx, textAlign: "center" }}>
          <Typography fontFamily={H} fontWeight={800} fontSize="1.6rem">
            Welcome to Chess Analyzer
          </Typography>
          <Typography sx={{ opacity: 0.8 }}>
            Link your Chess.com account to see your games here and analyze them
            with one click.
          </Typography>
          <Box>
            <MainAccountButton />
          </Box>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      maxWidth={1240}
      mx="auto"
      py={1}
      display="grid"
      gridTemplateColumns={{ xs: "minmax(0, 1fr)", lg: "1fr 300px" }}
      gap={2.5}
      alignItems="start"
    >
      <PageTitle title="Chess Analyzer - Home" />

      <Stack gap={2.5} minWidth={0}>
        <OfflineHint username={mainAccount} />
        <ProfileHeader username={mainAccount} />
        <Box sx={{ ...cardSx, px: 1 }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant={isPhone() ? "fullWidth" : "standard"}
            sx={{
              minHeight: 0,
              "& .MuiTabs-indicator": { backgroundColor: "#81b64c" },
              // phone: tabs as wide as their label, otherwise the longest one loses its icon
              ...(isPhone() && { "& .MuiTab-root": { flex: "1 1 auto", minWidth: 0, px: 0.5 }, "& .MuiTab-root svg": { flexShrink: 0, mr: 0.5 } }),
            }}
          >
            <Tab value="games" label="Games" icon={<Icon icon="mdi:history" height={18} />} iconPosition="start" sx={tabSx} disableRipple />
            <Tab value="stats" label="Stats" icon={<Icon icon="mdi:chart-box-outline" height={18} />} iconPosition="start" sx={tabSx} disableRipple />
            <Tab value="weaknesses" label="Weaknesses" icon={<Icon icon="mdi:target" height={18} />} iconPosition="start" sx={tabSx} disableRipple />
          </Tabs>
        </Box>
        {tab === "games" ? <GameHistory username={mainAccount} /> : tab === "stats" ? <StatsSection username={mainAccount} /> : <WeaknessesSection username={mainAccount} />}
      </Stack>

      <StatsColumn username={mainAccount} />
    </Box>
  );
}

function OfflineHint({ username }: { username: string }) {
  const savedAt = useOfflineSavedAt();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  if (!savedAt) return null;
  const retry = async () => {
    setBusy(true);
    await refreshChessCom(queryClient, username).catch(() => undefined);
    setBusy(false);
  };
  return (
    <Stack direction="row" alignItems="center" gap={0.8} flexWrap="wrap" px={2} py={1} sx={cardSx}>
      <Icon icon="mdi:cloud-off-outline" height={18} style={{ opacity: 0.7 }} />
      <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
        It seems like chess.com is down right now – showing your saved data from{" "}
        {new Date(savedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}.
        Try again later.
      </Typography>
      <Button size="small" color="inherit" disabled={busy} onClick={retry} sx={{ textTransform: "none", py: 0 }}>
        Retry
      </Button>
    </Stack>
  );
}

function ProfileHeader({ username }: { username: string }) {
  const { data: profile } = usePlayerProfile(username);

  return (
    <Stack direction="row" alignItems="center" gap={2.5} p={2.5} sx={cardSx}>
      <PlayerAvatar src={profile?.avatar} size={96} radius={6} />

      <Stack gap={0.8} minWidth={0}>
        <Stack direction="row" alignItems="center" gap={1}>
          {profile?.title && (
            <Box
              sx={{
                px: 0.6,
                borderRadius: "3px",
                backgroundColor: "#7c2929",
                fontFamily: H,
                fontWeight: 800,
                fontSize: "0.85rem",
              }}
            >
              {profile.title}
            </Box>
          )}
          <Typography fontFamily={H} fontWeight={800} fontSize="1.7rem" lineHeight={1.1} noWrap>
            {username}
          </Typography>
          <CountryFlag code={profile?.countryCode} height={20} />
        </Stack>

        <Stack direction="row" alignItems="center" gap={2.5} flexWrap="wrap" sx={{ opacity: 0.85 }}>
          {profile?.league && (
            <Stack direction="row" alignItems="center" gap={0.6}>
              <Image src="/icons/sidebar/leagues.svg" alt="" width={22} height={22} />
              <Typography fontWeight={700} fontSize="0.9rem">
                {profile.league} League
              </Typography>
            </Stack>
          )}
          {profile?.followers !== undefined && (
            <Stack direction="row" alignItems="center" gap={0.6}>
              <Image src="/icons/sidebar/friends.svg" alt="" width={22} height={22} />
              <Typography fontSize="0.9rem">{profile.followers} Followers</Typography>
            </Stack>
          )}
          {profile?.joined && (
            <Stack direction="row" alignItems="center" gap={0.6}>
              <Icon icon="mdi:calendar-blank" height={18} />
              <Typography fontSize="0.9rem">Joined {formatDate(profile.joined)}</Typography>
            </Stack>
          )}
          {profile?.lastOnline && (
            <Stack direction="row" alignItems="center" gap={0.6}>
              <Icon icon="mdi:clock-outline" height={18} />
              <Typography fontSize="0.9rem">Last online {formatDate(profile.lastOnline)}</Typography>
            </Stack>
          )}
        </Stack>
      </Stack>
    </Stack>
  );
}

function StatsColumn({ username }: { username: string }) {
  const { data: stats } = useQuery({
    queryKey: ["CCStats", username.toLowerCase()],
    queryFn: () => getPlayerStats(username),
    staleTime: 1000 * 60 * 5,
  });

  const puzzleRating = useAtomValue(puzzleRatingAtom);
  const rushBest = Math.max(...Object.values(useAtomValue(rushBestAtom)));
  const timeClasses: TimeClass[] = ["rapid", "blitz", "bullet", "daily"];

  return (
    <Stack gap={2}>
      <Box sx={cardSx} overflow="hidden">
        <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem" px={2} pt={1.6} pb={0.8}>
          Stats
        </Typography>
        {timeClasses.map((tc) =>
          stats?.[tc] ? <RatingRow key={tc} timeClass={tc} stats={stats[tc]!} /> : null
        )}
      </Box>

      <PuzzleCard />

      <OpeningAdviceHomeCard sx={cardSx} />

      <Box sx={cardSx} overflow="hidden">
        <NavLink href="/training?mode=puzzles">
          <SimpleStat icon="/icons/sidebar/puzzle-piece.svg" label="Puzzles" sub="Rating" value={Math.round(puzzleRating.rating)} />
        </NavLink>
        {rushBest > 0 && (
          <NavLink href="/training?mode=rush">
            <SimpleStat icon="/icons/sidebar/puzzle-sprint.svg" label="Puzzle Sprint" sub="Best score" value={rushBest} />
          </NavLink>
        )}
      </Box>
    </Stack>
  );
}

function PuzzleCard() {
  const { puzzle, error: failed } = useNextPuzzleState();
  const rating = Math.round(useAtomValue(puzzleRatingAtom).rating);
  const prev = puzzle && getPuzzlePreview(puzzle);
  const href = puzzle ? `/training?mode=puzzles&id=${puzzle.id}` : "/training?mode=puzzles";

  return (
    <Stack sx={cardSx} p={2} gap={1.2} alignItems="center">
      <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem" alignSelf="flex-start">
        Solve a puzzle
      </Typography>
      {prev ? (
        <NavLink href={href}>
          <Box sx={{ cursor: "pointer" }}>
            <MiniBoard fen={prev.fen} size={220} orientation={prev.orientation} lastMove={prev.lastMove} />
          </Box>
        </NavLink>
      ) : failed ? (
        <Box width={220} height={220} display="flex" alignItems="center" justifyContent="center">
          <Typography sx={{ opacity: 0.7 }}>Couldn&apos;t load puzzles.</Typography>
        </Box>
      ) : (
        <Skeleton variant="rounded" width={220} height={220} />
      )}
      <Typography fontWeight={700}>
        {prev ? (prev.orientation === "white" ? "White to move" : "Black to move") : failed ? "" : "Loading..."}
      </Typography>
      <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
        {puzzle ? `Puzzle rating ${puzzle.rating} · Your rating ${rating}` : `Your rating ${rating}`}
      </Typography>
      <NavLink href={href}>
        <Button
          fullWidth
          variant="contained"
          sx={{ fontFamily: H, fontWeight: 800, backgroundColor: "#81b64c", "&:hover": { backgroundColor: "#6f9d40" } }}
        >
          Solve puzzle
        </Button>
      </NavLink>
    </Stack>
  );
}

function RatingRow({ timeClass, stats }: { timeClass: TimeClass; stats: TimeClassStats }) {
  const tc = TIME_CLASS_ICONS[timeClass];
  const total = stats.win + stats.loss + stats.draw;
  const pct = (n: number) => (total ? (n / total) * 100 : 0);

  return (
    <Box px={2} py={1.3} sx={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <Stack direction="row" alignItems="center" gap={1.2}>
        <Icon icon={tc.icon} color={tc.color} height={26} />
        <Typography fontWeight={700} flexGrow={1} sx={{ textTransform: "capitalize" }}>
          {timeClass}
        </Typography>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
          {stats.rating ?? "–"}
        </Typography>
      </Stack>

      {total > 0 && (
        <>
          <Box display="flex" height={6} borderRadius={3} overflow="hidden" mt={1}>
            <Box width={`${pct(stats.win)}%`} sx={{ backgroundColor: "#81b64c" }} />
            <Box width={`${pct(stats.draw)}%`} sx={{ backgroundColor: "#8b8987" }} />
            <Box width={`${pct(stats.loss)}%`} sx={{ backgroundColor: "#fa412d" }} />
          </Box>
          <Stack direction="row" justifyContent="space-between" mt={0.6} fontSize="0.78rem">
            <span style={{ color: "#81b64c" }}>{stats.win} W</span>
            <span style={{ opacity: 0.75 }}>{stats.draw} D</span>
            <span style={{ color: "#fa412d" }}>{stats.loss} L</span>
            {stats.best && <span style={{ opacity: 0.75 }}>Best {stats.best}</span>}
          </Stack>
        </>
      )}
    </Box>
  );
}

function SimpleStat({
  icon,
  label,
  sub,
  value,
}: {
  icon: string;
  label: string;
  sub: string;
  value: number;
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.2}
      px={2}
      py={1.4}
      sx={{ "& + &": { borderTop: "1px solid rgba(255,255,255,0.06)" } }}
    >
      <Image src={icon} alt="" width={30} height={30} />
      <Stack flexGrow={1}>
        <Typography fontWeight={700}>{label}</Typography>
        <Typography fontSize="0.78rem" sx={{ opacity: 0.7 }}>{sub}</Typography>
      </Stack>
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">{value}</Typography>
    </Stack>
  );
}
