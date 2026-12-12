import { Box, Button, IconButton, MenuItem, Select, Stack, Tooltip, Typography } from "@mui/material";
import { isPhone } from "@/lib/phone";
import { useAtomValue } from "jotai";
import { Game } from "@/types/game";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { reviewedGamesAtom } from "@/lib/reviewedGames";
import AnalysisOverview, { evalDepthLabel, isEvalOutdated } from "@/sections/database/analysisOverview";
import { useSyncGames } from "@/sections/database/useSyncGames";
import SyncButton from "@/sections/database/syncButton";
import {
  useEloScaleMigration,
  useRestoreReviewedGames,
} from "@/sections/database/useEloScaleMigration";
import BulkAnalysis from "@/sections/database/bulkAnalysis";
import MyStats from "@/sections/database/myStats";
import { Icon } from "@/components/icon";
import ResultIcon, { type ResultOutcome } from "@/components/resultIcon";
import {
  DataGrid,
  GridColDef,
  GridLocaleText,
  GRID_DEFAULT_LOCALE_TEXT,
} from "@mui/x-data-grid";
import { useCallback, useMemo, useState } from "react";
import LoadGameButton from "@/sections/loadGame/loadGameButton";
import { useGameDatabase } from "@/hooks/useGameDatabase";
import { useRouter } from "next/router";
import { PageTitle } from "@/components/pageTitle";

const gridLocaleText: GridLocaleText = {
  ...GRID_DEFAULT_LOCALE_TEXT,
  noRowsLabel: "No games found",
};

export default function GameDatabase() {
  const { games, deleteGame, addGames, deleteGames, setGameEval } = useGameDatabase(true);
  const router = useRouter();
  const mainAccount = useAtomValue(mainAccountAtom);
  const reviewed = useAtomValue(reviewedGamesAtom);
  // Von "Analyze my games" referenzierte Einträge beim Aufräumen nie löschen
  const protectedIds = useMemo(
    () => new Set(Object.values(reviewed).flatMap((r) => (r.dbId !== undefined ? [r.dbId] : []))),
    [reviewed]
  );
  const { sync, syncing, message: syncMessage, canSync } = useSyncGames(games, addGames, deleteGames, protectedIds);
  useEloScaleMigration(games, setGameEval);
  useRestoreReviewedGames(games);

  const myColorOf = useCallback(
    (row: Game): "white" | "black" => {
      const me = mainAccount.toLowerCase();
      return me && row.black.name?.toLowerCase() === me ? "black" : "white";
    },
    [mainAccount]
  );

  const phone = isPhone();
  const columns: GridColDef<Game>[] = useMemo(
    () => [
      {
        field: "myAccuracy",
        headerName: mainAccount ? "You" : "White acc.",
        headerAlign: "center",
        align: "center",
        width: 95,
        valueGetter: (_, row) => row.eval?.accuracy[myColorOf(row)],
        renderCell: ({ value }) => <AccuracyBadge value={value} mine />,
      },
      {
        field: "opponentAccuracy",
        headerName: mainAccount ? "Opponent" : "Black acc.",
        headerAlign: "center",
        align: "center",
        width: 95,
        valueGetter: (_, row) =>
          row.eval?.accuracy[myColorOf(row) === "white" ? "black" : "white"],
        renderCell: ({ value }) => <AccuracyBadge value={value} />,
      },
      {
        field: "depth",
        headerName: "Depth",
        headerAlign: "center",
        align: "center",
        width: 80,
        valueGetter: (_, row) => row.eval?.settings?.criticalDepth ?? row.eval?.settings?.depth,
        renderCell: ({ row }) =>
          row.eval ? (
            <Tooltip title={isEvalOutdated(row.eval) ? "Analyzed with an older rating system - re-analyze to update" : "Analysis depth"}>
              <Typography component="span" fontSize="0.75rem" sx={{ opacity: 0.6 }}>
                {evalDepthLabel(row.eval)}
                {isEvalOutdated(row.eval) && <span style={{ color: "#f7c631" }}> ⚠</span>}
              </Typography>
            </Tooltip>
          ) : (
            <span style={{ opacity: 0.3 }}>–</span>
          ),
      },
      {
        field: "whiteLabel",
        headerName: "White",
        flex: 1,
        minWidth: 170,
        headerAlign: "center",
        align: "center",
        valueGetter: (_, row) =>
          `${row.white.name ?? "Unknown"} (${row.white.rating ?? "?"})`,
      },
      {
        field: "result",
        headerName: "Result",
        headerAlign: "center",
        align: "center",
        width: 110,
        // Sortierbar nach Sieg/Remis/Niederlage aus Sicht des Hauptaccounts
        valueGetter: (_, row) => getOutcome(row, mainAccount) ?? row.result,
        renderCell: ({ row }) => <ResultBadge outcome={getOutcome(row, mainAccount)} score={row.result} />,
      },
      {
        field: "blackLabel",
        headerName: "Black",
        flex: 1,
        minWidth: 170,
        headerAlign: "center",
        align: "center",
        valueGetter: (_, row) =>
          `${row.black.name ?? "Unknown"} (${row.black.rating ?? "?"})`,
      },
      {
        field: "date",
        headerName: "Date",
        headerAlign: "center",
        align: "center",
        width: 110,
      },
      {
        field: "timeControl",
        headerName: "Game",
        headerAlign: "center",
        align: "center",
        width: 120,
        valueGetter: (_, row) => formatTimeControl(row.timeControl, row.event),
      },
      {
        field: "actions",
        headerName: "",
        width: 150,
        sortable: false,
        align: "right",
        renderCell: ({ row }) => (
          <RowActions
            onReview={() => router.push({ pathname: "/", query: { gameId: row.id } })}
            onCopy={() => navigator.clipboard?.writeText?.(row.pgn)}
            onDelete={() => deleteGame(row.id)}
            analyzed={!!row.eval}
          />
        ),
      },
    ],
    [router, deleteGame, mainAccount, myColorOf]
  );

  return (
    <Stack maxWidth={1240} mx="auto" py={1} gap={2.5}>
      <PageTitle title="Chess Analyzer - Game Database" />

      <BulkAnalysis />
      <MyStats />
      <AnalysisOverview games={games} />

      <Box p={phone ? 1.5 : 2.5} sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)", borderRadius: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={1.5}>
          <Typography fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize="1.2rem">
            Saved games ({games.length})
          </Typography>
          <Stack direction="row" alignItems="center" gap={1.5}>
            {syncMessage && (
              <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }}>
                {syncMessage}
              </Typography>
            )}
            {canSync && <SyncButton syncing={syncing} onSync={sync} />}
            <LoadGameButton />
          </Stack>
        </Stack>

        {phone ? (
          <PhoneGameList
            games={games}
            mainAccount={mainAccount}
            myColorOf={myColorOf}
            onOpen={(id) => router.push({ pathname: "/", query: { gameId: id } })}
            onDelete={deleteGame}
          />
        ) : (
        <DataGrid
          aria-label="Games list"
          rows={games}
          columns={columns}
          disableColumnMenu
          disableRowSelectionOnClick
          // Klick auf die Zeile öffnet die Partie (Buttons in der Zeile stoppen das selbst nicht -> Ziel prüfen)
          onRowClick={(p, e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            router.push({ pathname: "/", query: { gameId: p.id } });
          }}
          // Nach "Sync: Past year" können es tausende Partien sein -> seitenweise (Standard 25)
          pagination
          pageSizeOptions={[25, 50, 100]}
          localeText={gridLocaleText}
          sx={{
            border: "none",
            backgroundColor: "transparent",
            "--DataGrid-containerBackground": "var(--ca-panel-alt)",
            // Keine Tabellenkalkulations-Zellfokus-Rahmen; Kopfzeilen bleiben sortierbar
            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus-visible": { outline: "2px solid #81b64c", outlineOffset: -2 },
            "& .MuiDataGrid-row": { cursor: "pointer" },
            "& .MuiDataGrid-cell": { userSelect: "none" },
          }}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: {
              sortModel: [
                {
                  field: "date",
                  sort: "desc",
                },
              ],
            },
          }}
        />
        )}
      </Box>
    </Stack>
  );
}

/** "600" -> "10+0 Rapid", "180+2" -> "3+2 Blitz", "1/86400" -> "1 day Daily" */
const formatTimeControl = (tc?: string, event?: string): string => {
  if (!tc || tc === "-" || tc === "?") return event && event !== "?" ? event : "–";
  if (tc.includes("/")) {
    const days = Math.round(Number(tc.split("/")[1]) / 86400);
    return days ? `${days} day${days === 1 ? "" : "s"} Daily` : "Daily";
  }
  const [base, inc = 0] = tc.split("+").map(Number);
  if (!Number.isFinite(base)) return tc;
  const total = base + 40 * inc;
  const kind = total < 180 ? "Bullet" : total < 600 ? "Blitz" : "Rapid";
  const baseLabel = base >= 60 ? `${+(base / 60).toFixed(1)}` : `${base}s`;
  return `${baseLabel}+${inc} ${kind}`;
};

function AccuracyBadge({ value, mine }: { value?: number; mine?: boolean }) {
  if (value === undefined) return <span style={{ opacity: 0.4 }}>–</span>;
  return (
    <Box
      component="span"
      sx={{
        display: "inline-block",
        minWidth: "3.4rem",
        textAlign: "center",
        lineHeight: 1.6,
        px: 1,
        borderRadius: 1.5,
        fontWeight: 800,
        fontFamily: "var(--ca-heading-font)",
        backgroundColor: mine ? "#ffffff" : "rgba(255,255,255,0.12)",
        color: mine ? "#312e2b" : "inherit",
      }}
    >
      {value.toFixed(1)}
    </Box>
  );
}

type Outcome = "Win" | "Loss" | "Draw";

/** Ergebnis aus Sicht des Hauptaccounts (undefined = spielt nicht mit / offen) */
const getOutcome = (row: Game, mainAccount: string): Outcome | undefined => {
  const me = mainAccount.toLowerCase();
  const isWhite = row.white.name?.toLowerCase() === me;
  const isBlack = row.black.name?.toLowerCase() === me;
  if (!me || (!isWhite && !isBlack)) return undefined;
  if (row.result === "1/2-1/2") return "Draw";
  if (row.result === "1-0") return isWhite ? "Win" : "Loss";
  if (row.result === "0-1") return isBlack ? "Win" : "Loss";
  return undefined;
};

function ResultBadge({ outcome, score }: { outcome?: Outcome; score?: string }) {
  if (!outcome) return <span>{score ?? "–"}</span>;
  // Feste Breite, damit Icons in einer vertikalen Linie stehen (wie in der Home-Partieliste)
  return (
    <Stack direction="row" alignItems="center" justifyContent="center" height="100%">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        gap={1}
        sx={{ width: 64 }}
      >
        <Typography
          fontWeight={600}
          fontSize="0.9rem"
          lineHeight="20px"
          sx={{ width: "2.6rem", textAlign: "right", fontVariantNumeric: "tabular-nums" }}
        >
          {score?.replace("1/2-1/2", "½-½")}
        </Typography>
        <ResultIcon result={outcome.toLowerCase() as ResultOutcome} size={16} />
      </Stack>
    </Stack>
  );
}

/** Aktionen pro Zeile: Analyse (Hauptaktion), PGN kopieren, Löschen mit Rückfrage */
function RowActions({
  onReview,
  onCopy,
  onDelete,
  analyzed,
  big,
}: {
  big?: boolean;
  onReview: () => void;
  onCopy: () => void;
  onDelete: () => void;
  analyzed: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const iconSx = {
    width: big ? 44 : 32,
    height: big ? 44 : 32,
    borderRadius: "8px",
    color: "text.primary",
    backgroundColor: "rgba(255,255,255,0.07)",
    transition: "background-color 150ms, transform 150ms, color 150ms",
    "&:hover": { backgroundColor: "rgba(255,255,255,0.16)", transform: "translateY(-1px)" },
  };

  return (
    <Stack direction="row" alignItems="center" justifyContent={big ? "flex-start" : "flex-end"} gap={big ? 1.2 : 0.8} height="100%">
      <Tooltip title={analyzed ? "Open analysis" : "Analyze"}>
        <IconButton
          onClick={onReview}
          sx={{
            ...iconSx,
            color: "#fff",
            backgroundColor: "#81b64c",
            boxShadow: "0 2px 0 0 #45753c",
            "&:hover": { backgroundColor: "#a3d160", transform: "translateY(-1px)" },
          }}
        >
          <Icon icon={analyzed ? "mdi:play" : "mdi:magnify"} height={18} />
        </IconButton>
      </Tooltip>
      <Tooltip title={copied ? "Copied!" : "Copy PGN"}>
        <IconButton
          onClick={() => {
            onCopy();
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          sx={{ ...iconSx, ...(copied ? { color: "#81b64c" } : {}) }}
        >
          <Icon icon={copied ? "mdi:check-bold" : "mdi:content-copy"} height={17} />
        </IconButton>
      </Tooltip>
      <Tooltip title={confirmDelete ? "Click again to delete" : "Delete"}>
        <IconButton
          onClick={() => {
            if (confirmDelete) return onDelete();
            setConfirmDelete(true);
            setTimeout(() => setConfirmDelete(false), 2500);
          }}
          sx={{
            ...iconSx,
            color: confirmDelete ? "#fff" : "#fa7a6d",
            backgroundColor: confirmDelete ? "#fa412d" : "rgba(255,255,255,0.07)",
            "&:hover": {
              backgroundColor: confirmDelete ? "#ff5a47" : "rgba(250,65,45,0.2)",
              transform: "translateY(-1px)",
            },
          }}
        >
          <Icon icon={confirmDelete ? "mdi:trash-can" : "mdi:trash-can-outline"} height={18} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

const PHONE_PAGE = 25;
type PhoneSort = "newest" | "oldest" | "accuracy" | "result";
const OUTCOME_RANK = { Win: 0, Draw: 1, Loss: 2 } as const;

/** Phone: cards instead of the grid; sortable, shown in steps of 25 so thousands of rows stay fast */
function PhoneGameList({
  games,
  mainAccount,
  myColorOf,
  onOpen,
  onDelete,
}: {
  games: Game[];
  mainAccount: string;
  myColorOf: (g: Game) => "white" | "black";
  onOpen: (id: Game["id"]) => void;
  onDelete: (id: Game["id"]) => void;
}) {
  const [sort, setSort] = useState<PhoneSort>("newest");
  const [visible, setVisible] = useState(PHONE_PAGE);
  const sorted = useMemo(() => {
    const byDate = (a: Game, b: Game) => (b.date ?? "").localeCompare(a.date ?? "");
    const acc = (g: Game) => g.eval?.accuracy[myColorOf(g)] ?? -1;
    const rank = (g: Game) => OUTCOME_RANK[getOutcome(g, mainAccount) ?? "Draw"];
    const arr = [...games];
    if (sort === "newest") arr.sort(byDate);
    else if (sort === "oldest") arr.sort((a, b) => -byDate(a, b));
    else if (sort === "accuracy") arr.sort((a, b) => acc(b) - acc(a));
    else arr.sort((a, b) => rank(a) - rank(b) || byDate(a, b));
    return arr;
  }, [games, sort, mainAccount, myColorOf]);

  return (
    <Stack gap={1}>
      <Select
        size="small"
        value={sort}
        onChange={(e) => {
          setSort(e.target.value as PhoneSort);
          setVisible(PHONE_PAGE);
        }}
        inputProps={{ "aria-label": "Sort games" }}
        sx={{ "& .MuiSelect-select": { minHeight: "44px !important", display: "flex", alignItems: "center", fontSize: 16 } }}
      >
        <MenuItem value="newest">Sort: Newest first</MenuItem>
        <MenuItem value="oldest">Sort: Oldest first</MenuItem>
        <MenuItem value="accuracy">Sort: My accuracy</MenuItem>
        <MenuItem value="result">Sort: Wins first</MenuItem>
      </Select>
      {!games.length && <Typography sx={{ opacity: 0.7 }}>No games found</Typography>}
      {sorted.slice(0, visible).map((g) => {
        const mine = myColorOf(g);
        const acc = g.eval?.accuracy;
        return (
          <Box
            key={g.id}
            onClick={() => onOpen(g.id)}
            sx={{ p: 1.2, borderRadius: 1.5, background: "var(--ca-panel-alt)", border: "1px solid var(--ca-border)" }}
          >
            <Typography fontWeight={700} fontSize="0.95rem" noWrap>
              {g.white.name ?? "Unknown"} ({g.white.rating ?? "?"})
            </Typography>
            <Typography fontWeight={700} fontSize="0.95rem" noWrap>
              {g.black.name ?? "Unknown"} ({g.black.rating ?? "?"})
            </Typography>
            <Stack direction="row" alignItems="center" flexWrap="wrap" columnGap={1.5} rowGap={0.5} mt={0.8} sx={{ fontSize: "0.8rem" }}>
              <ResultBadge outcome={getOutcome(g, mainAccount)} score={g.result} />
              <span>{g.date}</span>
              <span>{formatTimeControl(g.timeControl, g.event)}</span>
              {acc ? (
                <span>
                  Accuracy {acc[mine].toFixed(1)} / {acc[mine === "white" ? "black" : "white"].toFixed(1)}
                  {g.eval && isEvalOutdated(g.eval) && <span style={{ color: "#f7c631" }}> outdated</span>}
                </span>
              ) : (
                <span style={{ opacity: 0.7 }}>Not analyzed</span>
              )}
            </Stack>
            <Box mt={0.8} onClick={(e) => e.stopPropagation()}>
              <RowActions
                big
                onReview={() => onOpen(g.id)}
                onCopy={() => navigator.clipboard?.writeText?.(g.pgn)}
                onDelete={() => onDelete(g.id)}
                analyzed={!!g.eval}
              />
            </Box>
          </Box>
        );
      })}
      {sorted.length > visible && (
        <Button color="inherit" sx={{ minHeight: 44 }} onClick={() => setVisible((v) => v + PHONE_PAGE)}>
          Show more ({sorted.length - visible} left)
        </Button>
      )}
    </Stack>
  );
}
