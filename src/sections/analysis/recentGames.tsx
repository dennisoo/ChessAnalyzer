import { useQueries, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useAtomValue } from "jotai";
import { Icon } from "@/components/icon";
import { Box, Skeleton, Stack, Typography } from "@mui/material";
import { getArchiveGames, getArchiveUrls, HistoryGame } from "@/lib/chessComHistory";
import { historyGameKey, reviewedGamesAtom } from "@/lib/reviewedGames";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { TIME_CLASS_ICONS } from "@/sections/home/gameHistory";
import ResultIcon from "@/components/resultIcon";

const COUNT = 8;
const ROW_H = 36;

/** Letzte Partien des Hauptaccounts: füllt das leere Analyse-Panel (gleiche Query-Keys wie Home). */
export default function RecentGames() {
  const username = useAtomValue(mainAccountAtom).trim();
  const router = useRouter();
  const reviewed = useAtomValue(reviewedGamesAtom);

  const archives = useQuery({
    queryKey: ["CCArchives", username],
    queryFn: () => getArchiveUrls(username),
    staleTime: 1000 * 60,
    enabled: !!username,
  });

  // Letzter Monat, bei zu wenigen Partien zusätzlich der Vormonat
  const { games, loading } = useQueries({
    queries: (archives.data ?? []).slice(-2).map((url) => ({
      queryKey: ["CCArchiveGames", url],
      queryFn: () => getArchiveGames(url),
      staleTime: 1000 * 60,
    })),
    combine: (rs) => ({
      games: rs
        .flatMap((r) => r.data ?? [])
        .sort((a, b) => b.endTime - a.endTime)
        .slice(0, COUNT),
      loading: rs.some((r) => r.isLoading),
    }),
  });

  if (!username || archives.isError) return null;

  const open = (game: HistoryGame) => {
    const dbId = reviewed[historyGameKey(game, (k) => !!reviewed[k]?.dbId)]?.dbId;
    router.push({ pathname: "/", query: dbId ? { gameId: dbId } : { pgn: game.pgn } });
  };

  const me = username.toLowerCase();

  return (
    <Box width="100%" flex={1} minHeight={0} display="flex" flexDirection="column">
      <Typography fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize="1rem" mb={0.5}>
        Recent games
      </Typography>
      <Box flex={1} minHeight={0} sx={{ overflowY: "auto" }}>
        {archives.isLoading || loading
          ? Array.from({ length: COUNT }, (_, i) => (
              <Skeleton key={i} variant="rounded" height={ROW_H - 4} sx={{ my: "2px" }} />
            ))
          : games.map((game) => {
              const isWhite = game.white.name.toLowerCase() === me;
              const opp = isWhite ? game.black : game.white;
              const outcome =
                game.result === "1/2-1/2"
                  ? "draw"
                  : (game.result === "1-0") === isWhite
                    ? "win"
                    : "loss";
              const tc = TIME_CLASS_ICONS[game.timeClass] ?? TIME_CLASS_ICONS.rapid;
              return (
                <Stack
                  key={game.id}
                  direction="row"
                  alignItems="center"
                  gap={1}
                  height={ROW_H}
                  px={0.5}
                  onClick={() => open(game)}
                  sx={{ cursor: "pointer", borderRadius: 1, "&:hover": { backgroundColor: "var(--ca-hover)" } }}
                >
                  <ResultIcon result={outcome} size={16} />
                  <Icon icon={tc.icon} color={tc.color} height={18} />
                  <Typography flex={1} minWidth={0} fontWeight={600} fontSize="0.88rem" noWrap>
                    {opp.name}{" "}
                    <Box component="span" sx={{ opacity: 0.7, fontWeight: 400 }}>
                      ({opp.rating})
                    </Box>
                  </Typography>
                  <Typography fontSize="0.78rem" sx={{ opacity: 0.7 }}>
                    {new Date(game.endTime * 1000).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </Typography>
                </Stack>
              );
            })}
      </Box>
    </Box>
  );
}
