import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useAtomValue } from "jotai";
import { Icon, type IconifyIcon } from "@/components/icon";
import { BULLET_ICON } from "@/lib/icons/bullet";
import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import {
  HistoryGame,
  TimeClass,
  getArchiveGames,
  getArchiveUrls,
  refreshChessCom,
} from "@/lib/chessComHistory";
import { usePlayerProfile } from "@/lib/chessComProfile";
import {
  historyGameKey,
  reviewedGamesAtom,
} from "@/lib/reviewedGames";
import CountryFlag from "@/components/countryFlag";
import PlayerAvatar from "@/components/playerAvatar";
import ResultIcon from "@/components/resultIcon";
import { isPhone } from "@/lib/phone";

const PAGE_SIZE = 20;
// Spalten des Spielverlaufs
const COLUMNS = "5.5rem minmax(12rem, 1fr) 4.5rem 11rem 3.5rem 7.5rem";
// Phone: three columns, date/accuracy/action in a second line
const PHONE_COLUMNS = "3.5rem minmax(0, 1fr) 3.5rem";

export const TIME_CLASS_ICONS: Record<TimeClass, { icon: string | IconifyIcon; color: string }> = {
  bullet: { icon: BULLET_ICON, color: "#e3aa24" },
  blitz: { icon: "mdi:lightning-bolt", color: "#f7c631" },
  rapid: { icon: "mdi:timer-outline", color: "#81b64c" },
  daily: { icon: "mdi:white-balance-sunny", color: "#f7c631" },
};

const H = "var(--ca-heading-font)";

export default function GameHistory({ username }: { username: string }) {
  const router = useRouter();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [monthsLoaded, setMonthsLoaded] = useState(2);

  const queryClient = useQueryClient();
  const [isFetching, setIsFetching] = useState(false);

  const fetchNewGames = useCallback(async () => {
    setIsFetching(true);
    try {
      await refreshChessCom(queryClient, username);
    } catch {
      // Fehler werden über die Queries selbst angezeigt
    } finally {
      setIsFetching(false);
    }
  }, [queryClient, username]);

  const archives = useQuery({
    queryKey: ["CCArchives", username],
    queryFn: () => getArchiveUrls(username),
    staleTime: 1000 * 60,
  });

  const archiveUrls = useMemo(
    () => (archives.data ?? []).slice(-monthsLoaded).reverse(),
    [archives.data, monthsLoaded]
  );

  const { monthGames, anyLoading } = useQueries({
    queries: archiveUrls.map((url) => ({
      queryKey: ["CCArchiveGames", url],
      queryFn: () => getArchiveGames(url),
      staleTime: 1000 * 60,
    })),
    combine: (results) => ({
      monthGames: results.map((r) => r.data),
      anyLoading: results.some((r) => r.isLoading),
    }),
  });

  const games = useMemo(
    () => monthGames.flatMap((m) => m ?? []).sort((a, b) => b.endTime - a.endTime),
    [monthGames]
  );

  const isLoading = archives.isLoading || anyLoading;
  const hasMoreMonths = (archives.data?.length ?? 0) > monthsLoaded;

  const showMore = () => {
    setVisible((v) => v + PAGE_SIZE);
    if (games.length < visible + PAGE_SIZE && hasMoreMonths) {
      setMonthsLoaded((m) => m + 1);
    }
  };

  const reviewedGames = useAtomValue(reviewedGamesAtom);

  // Stabile Callbacks, damit die memoisierten Zeilen nicht bei jedem Render neu rendern
  const reviewedRef = useRef(reviewedGames);
  reviewedRef.current = reviewedGames;
  const routerRef = useRef(router);
  routerRef.current = router;

  const openReview = useCallback((game: HistoryGame) => {
    // Schon analysiert -> aus der lokalen Datenbank laden (keine neue Analyse nötig)
    const dbId = reviewedRef.current[historyGameKey(game, (k) => !!reviewedRef.current[k]?.dbId)]?.dbId;
    if (dbId) {
      routerRef.current.push({ pathname: "/", query: { gameId: dbId } });
      return;
    }
    routerRef.current.push({ pathname: "/", query: { pgn: game.pgn } });
  }, []);

  return (
    <Box
      sx={{
        background: "var(--ca-panel)",
        boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" px={2} pt={1.6} pb={1.2}>
        <Typography fontFamily={H} fontWeight={800} fontSize="1.1rem">
          Game History
        </Typography>
        <Button
          size="small"
          color="inherit"
          onClick={fetchNewGames}
          disabled={isFetching}
          startIcon={
            isFetching ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <Icon ssr icon="mdi:refresh" height={18} />
            )
          }
          sx={{ opacity: 0.85, textTransform: "none", fontWeight: 600 }}
        >
          Fetch games
        </Button>
      </Stack>

      {!isPhone() && <Box
        display="grid"
        gridTemplateColumns={COLUMNS}
        alignItems="center"
        px={1.5}
        py={0.9}
        sx={{ backgroundColor: "rgba(0,0,0,0.15)" }}
      >
        <span />
        <HeaderCell>Players</HeaderCell>
        <HeaderCell center>Result</HeaderCell>
        <HeaderCell center>Accuracy</HeaderCell>
        <HeaderCell center>Moves</HeaderCell>
        <HeaderCell center>Date</HeaderCell>
      </Box>}

      {archives.isError && (
        <Typography color="error" p={2}>
          Could not load games from Chess.com.
        </Typography>
      )}

      {games.slice(0, visible).map((game) => {
        const gameId = historyGameKey(game, (k) => k in reviewedGames);
        // Eigene Analyse zuerst: dieselbe Zahl wie beim Öffnen der Partie
        const acc = reviewedGames[gameId] ?? game.accuracies;
        return (
          <GameRow
            key={game.id}
            game={game}
            username={username}
            accWhite={acc?.white}
            accBlack={acc?.black}
            onOpen={openReview}
          />
        );
      })}

      {isLoading && (
        <Stack alignItems="center" py={3}>
          <CircularProgress />
          {/* erscheint erst nach 1,5 s: nur beim allerersten Laden (kein Cache), nicht bei jedem Seitenwechsel */}
          <Typography
            fontSize="0.85rem"
            mt={1.5}
            sx={{ opacity: 0, animation: "ccFadeIn 0.3s 1.5s forwards", "@keyframes ccFadeIn": { to: { opacity: 0.75 } } }}
          >
            We&apos;re setting things up… loading your game history from Chess.com
          </Typography>
        </Stack>
      )}

      {!isLoading && !games.length && !archives.isError && (
        <Typography p={2} sx={{ opacity: 0.7 }}>
          No games found yet.
        </Typography>
      )}

      {!isLoading && (games.length > visible || hasMoreMonths) && (
        <Stack alignItems="center" py={1.2} sx={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <Button
            onClick={showMore}
            color="inherit"
            endIcon={<Icon ssr icon="mdi:chevron-right" />}
            sx={{ opacity: 0.85 }}
          >
            View more games
          </Button>
        </Stack>
      )}
    </Box>
  );
}

const HeaderCell = ({ children, center }: { children: React.ReactNode; center?: boolean }) => (
  <Typography
    fontWeight={600}
    fontSize="0.8rem"
    textAlign={center ? "center" : "left"}
    sx={{ opacity: 0.75 }}
  >
    {children}
  </Typography>
);

const GameRow = memo(function GameRow({
  game,
  username,
  accWhite,
  accBlack,
  onOpen: openGame,
}: {
  game: HistoryGame;
  username: string;
  accWhite?: number;
  accBlack?: number;
  onOpen: (game: HistoryGame) => void;
}) {
  const onOpen = () => openGame(game);
  const accuracies =
    accWhite !== undefined && accBlack !== undefined
      ? { white: accWhite, black: accBlack }
      : undefined;

  const me = username.toLowerCase();
  const myColor = game.white.name.toLowerCase() === me ? "white" : "black";
  const [whiteScore, blackScore] =
    game.result === "1-0" ? ["1", "0"] : game.result === "0-1" ? ["0", "1"] : ["½", "½"];
  const myScore = myColor === "white" ? whiteScore : blackScore;
  const outcome = myScore === "1" ? "win" : myScore === "0" ? "loss" : "draw";
  const tc = TIME_CLASS_ICONS[game.timeClass] ?? TIME_CLASS_ICONS.rapid;
  const phone = isPhone();
  const dateText = new Date(game.endTime * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Box
      display="grid"
      gridTemplateColumns={phone ? PHONE_COLUMNS : COLUMNS}
      alignItems="center"
      px={1.5}
      py={1.1}
      onClick={onOpen}
      sx={{
        cursor: "pointer",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        "&:hover": { backgroundColor: "var(--ca-hover)" },
      }}
    >
      <Stack alignItems="center" gap={0.2}>
        {/* ssr: draw at once when the icon is already loaded (v5 waits for mount otherwise); fixed box: no shift */}
        <Icon ssr icon={tc.icon} color={tc.color} height={28} width={28} />
        <Typography fontSize="0.75rem" sx={{ opacity: 0.8 }} noWrap>
          {game.timeControlLabel}
        </Typography>
      </Stack>

      <Stack gap={0.7} minWidth={0}>
        <PlayerLine name={game.white.name} rating={game.white.rating} color="white" />
        <PlayerLine name={game.black.name} rating={game.black.rating} color="black" />
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="center" gap={1.2}>
        <Stack alignItems="center" gap={0.7}>
          <Score value={whiteScore} fixedWidth />
          <Score value={blackScore} fixedWidth />
        </Stack>
        <ResultIcon result={outcome} size={16} />
      </Stack>

      {phone ? (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          sx={{ gridColumn: "1 / -1", mt: 0.8, minHeight: 44 }}
        >
          <Typography fontSize="0.8rem" sx={{ opacity: 0.8 }} noWrap>
            {dateText}
            {game.movesNb ? ` · ${game.movesNb} moves` : ""}
          </Typography>
          {accuracies ? (
            <Typography fontSize="0.85rem" fontWeight={600} noWrap>
              Accuracy {accuracies.white.toFixed(1)} / {accuracies.black.toFixed(1)}
            </Typography>
          ) : (
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
              sx={{
                whiteSpace: "nowrap",
                minHeight: 44,
                px: 2,
                color: "text.primary",
                backgroundColor: "rgba(255,255,255,0.1)",
              }}
            >
              Analyze Game
            </Button>
          )}
        </Stack>
      ) : (<>
      <Stack alignItems="center" justifyContent="center">
        {accuracies ? (
          <Stack alignItems="center" gap={0.7}>
            <Score value={accuracies.white.toFixed(1)} />
            <Score value={accuracies.black.toFixed(1)} />
          </Stack>
        ) : (
          <Button
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            sx={{
              whiteSpace: "nowrap",
              px: 2,
              py: 0.7,
              fontSize: "0.85rem",
              color: "text.primary",
              backgroundColor: "rgba(255,255,255,0.1)",
              "&:hover": { backgroundColor: "rgba(255,255,255,0.18)" },
            }}
          >
            Analyze Game
          </Button>
        )}
      </Stack>

      <Typography textAlign="center" fontSize="0.9rem">
        {game.movesNb || "–"}
      </Typography>

      <Typography textAlign="center" fontSize="0.85rem" sx={{ opacity: 0.9 }}>
        {dateText}
      </Typography>
      </>)}

    </Box>
  );
});

const Score =({ value, fixedWidth }: { value: string; fixedWidth?: boolean }) => (
  <Typography
    fontWeight={600}
    fontSize="0.9rem"
    lineHeight="20px"
    sx={
      fixedWidth
        ? { width: "1.3rem", textAlign: "center", fontVariantNumeric: "tabular-nums" }
        : undefined
    }
  >
    {value}
  </Typography>
);

function PlayerLine({
  name,
  rating,
  color,
}: {
  name: string;
  rating: number;
  color: "white" | "black";
}) {
  const { data: profile } = usePlayerProfile(name);

  return (
    <Stack direction="row" alignItems="center" gap={0.8} minWidth={0} height={20}>
      <PlayerAvatar src={profile?.avatar} name={name} size={22} />
      <Box
        sx={{
          width: 11,
          height: 11,
          flexShrink: 0,
          borderRadius: "2px",
          boxSizing: "border-box",
          ...(color === "white"
            ? { border: "2px solid #8b8987", backgroundColor: "#ffffff" }
            : { backgroundColor: "#6f6d6a" }),
        }}
      />
      <Typography fontWeight={600} fontSize="0.88rem" noWrap>
        {name}
      </Typography>
      <Typography fontSize="0.85rem" sx={{ opacity: 0.7 }}>
        ({rating})
      </Typography>
      <CountryFlag code={profile?.countryCode} />
    </Stack>
  );
}
