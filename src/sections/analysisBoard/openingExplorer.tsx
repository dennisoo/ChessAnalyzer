import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { boardAtom } from "@/sections/analysis/states";
import { useChessActions } from "@/hooks/useChessActions";
import PrettyMoveSan from "@/components/prettyMoveSan";
import { useDebounce } from "@/hooks/useDebounce";

const H = "var(--ca-heading-font)";

interface ExplorerMove {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
  averageRating: number;
}

interface ExplorerResult {
  white: number;
  draws: number;
  black: number;
  moves: ExplorerMove[];
  opening?: { eco: string; name: string } | null;
}

// Lichess Masters-Datenbank (öffentlich, ohne Login)
const fetchMasters = async (fen: string): Promise<ExplorerResult> => {
  const res = await fetch(
    `https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}&moves=15&topGames=0`
  );
  if (!res.ok) throw new Error(`Explorer: ${res.status}`);
  return res.json();
};

const formatCount = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : `${n}`;

/** Eröffnungsdatenbank: Meisterpartien zur aktuellen Stellung */
export default function OpeningExplorer() {
  const board = useAtomValue(boardAtom);
  const { addMoves } = useChessActions(boardAtom);
  const fen = useDebounce(board.fen(), 250);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["MastersExplorer", fen],
    queryFn: () => fetchMasters(fen),
    staleTime: Infinity,
    retry: 1,
  });

  const turn = board.turn();

  return (
    <Stack width="100%" flexGrow={1} minHeight={0} gap={1}>
      <Stack direction="row" alignItems="baseline" justifyContent="space-between">
        <Typography fontFamily={H} fontWeight={800}>
          Masters database
        </Typography>
        {data && (
          <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
            {formatCount(data.white + data.draws + data.black)} games
          </Typography>
        )}
      </Stack>

      {data?.opening && (
        <Typography fontSize="0.9rem" sx={{ color: "var(--ca-accent)" }} fontWeight={700}>
          {data.opening.eco} · {data.opening.name}
        </Typography>
      )}

      <Box
        display="grid"
        gridTemplateColumns="4.5rem 4rem 1fr"
        alignItems="center"
        px={1}
        py={0.6}
        sx={{ fontSize: "0.8rem", opacity: 0.7, fontWeight: 700 }}
      >
        <span>Move</span>
        <span>Games</span>
        <span>White / Draw / Black</span>
      </Box>

      <Box flexGrow={1} minHeight={0} sx={{ overflowY: "auto" }}>
        {isLoading && (
          <Stack alignItems="center" py={3}>
            <CircularProgress size={28} />
          </Stack>
        )}
        {isError && (
          <Typography p={1} color="error" fontSize="0.9rem">
            Could not reach the opening database.
          </Typography>
        )}
        {data && !data.moves.length && (
          <Typography p={1} fontSize="0.9rem" sx={{ opacity: 0.7 }}>
            No master games from this position.
          </Typography>
        )}
        {data?.moves.map((move) => {
          const total = move.white + move.draws + move.black;
          const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
          return (
            <Box
              key={move.uci}
              display="grid"
              gridTemplateColumns="4.5rem 4rem 1fr"
              alignItems="center"
              px={1}
              py={0.8}
              onClick={() => addMoves([move.san])}
              title={`Average rating ${move.averageRating}`}
              sx={{
                cursor: "pointer",
                borderRadius: 1,
                "&:hover": { backgroundColor: "var(--ca-hover)" },
              }}
            >
              <PrettyMoveSan
                san={move.san}
                color={turn}
                typographyProps={{ fontSize: "0.95rem", fontWeight: 700 }}
              />
              <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
                {formatCount(total)}
              </Typography>
              <ResultBar white={pct(move.white)} draw={pct(move.draws)} black={pct(move.black)} />
            </Box>
          );
        })}
      </Box>

      <Typography fontSize="0.7rem" sx={{ opacity: 0.5 }}>
        Data: Lichess masters database (OTB games, 2200+)
      </Typography>
    </Stack>
  );
}

function ResultBar({ white, draw, black }: { white: number; draw: number; black: number }) {
  const seg = (value: number, bg: string, color: string) =>
    value > 0 ? (
      <Box
        width={`${value}%`}
        sx={{
          backgroundColor: bg,
          color,
          fontSize: "0.72rem",
          fontWeight: 700,
          textAlign: "center",
          overflow: "hidden",
          whiteSpace: "nowrap",
          lineHeight: "18px",
        }}
      >
        {value >= 12 ? `${value}%` : ""}
      </Box>
    ) : null;

  return (
    <Box display="flex" height={18} borderRadius="3px" overflow="hidden">
      {seg(white, "#ffffff", "#312e2b")}
      {seg(draw, "#8b8987", "#ffffff")}
      {seg(black, "#403d39", "#ffffff")}
    </Box>
  );
}
