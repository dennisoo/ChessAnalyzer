import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { useAtomValue, useStore } from "jotai";
import { Chess } from "chess.js";
import { isLegalPosition } from "@/lib/chess";
import { Box, Grid2 as Grid, Skeleton, Stack, Tab, Tabs, useMediaQuery, useTheme } from "@mui/material";
import { Icon } from "@/components/icon";
import { PageTitle } from "@/components/pageTitle";
import Board from "@/sections/analysis/board";
import {
  boardAtom,
  boardOrientationAtom,
  engineNameAtom,
  gameAtom,
  gameEvalAtom,
} from "@/sections/analysis/states";
import { useEngine } from "@/hooks/useEngine";
import { useCurrentPosition } from "@/sections/analysis/hooks/useCurrentPosition";
import EngineLines from "@/sections/analysis/panelBody/analysisTab/engineLines";
import MovesPanel from "@/sections/analysis/panelBody/classificationTab/movesPanel";
import PanelToolBar from "@/sections/analysis/panelToolbar";
import CoachBubble from "@/sections/analysis/review/coachBubble";
import BoardEditor from "@/sections/analysisBoard/boardEditor";
import OpeningExplorer from "@/sections/analysisBoard/openingExplorer";
import { toolbarTilesSx } from "@/sections/analysis/review/reviewMoves";
import PhoneBoard from "@/sections/analysis/phoneBoard";
import { isPhone } from "@/lib/phone";

const EMPTY_TEXT = "Make a move on the board or pick one from the Explorer. Stockfish will tell you what it thinks.";

type PanelTab = "analysis" | "explorer" | "setup";

// Analyse-Stand, solange das Sandbox offen ist
let reviewSnapshot: { game: Chess; board: Chess; gameEval: unknown; orientation: boolean } | null = null;

export default function AnalysisBoardPage() {
  const theme = useTheme();
  const isLg = useMediaQuery(theme.breakpoints.up("lg"));
  const store = useStore();
  const [tab, setTab] = useState<PanelTab>("analysis");
  const [ready, setReady] = useState(false);

  // Beim Öffnen: Analyse-Partie sichern und mit leerem Brett starten; beim Verlassen zurück
  useEffect(() => {
    reviewSnapshot = {
      game: store.get(gameAtom),
      board: store.get(boardAtom),
      gameEval: store.get(gameEvalAtom),
      orientation: store.get(boardOrientationAtom),
    };
    store.set(gameAtom, new Chess());
    store.set(boardAtom, new Chess());
    store.set(gameEvalAtom, undefined);
    store.set(boardOrientationAtom, true);
    setReady(true);

    return () => {
      if (!reviewSnapshot) return;
      store.set(gameAtom, reviewSnapshot.game);
      store.set(boardAtom, reviewSnapshot.board);
      store.set(gameEvalAtom, reviewSnapshot.gameEval as never);
      store.set(boardOrientationAtom, reviewSnapshot.orientation);
      reviewSnapshot = null;
    };
  }, [store]);

  const engineName = useAtomValue(engineNameAtom);
  const engine = useEngine(engineName);
  useCurrentPosition(engine);

  const board = useAtomValue(boardAtom);

  const applyPosition = (fen: string) => {
    store.set(boardAtom, new Chess(fen));
    store.set(boardOrientationAtom, fen.split(" ")[1] !== "b");
    setTab("analysis");
  };

  // ?fen=... (z.B. aus dem Puzzle-Modus) einmalig laden
  const router = useRouter();
  const fenApplied = useRef<string | null>(null);
  useEffect(() => {
    const fen = router.query.fen;
    if (!ready || !router.isReady || typeof fen !== "string" || fenApplied.current === fen) return;
    fenApplied.current = fen;
    if (!isLegalPosition(fen)) return;
    applyPosition(fen);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready)
    return (
      <Grid container gap={3} justifyContent="center" alignItems="start" wrap={isLg ? "nowrap" : "wrap"}>
        <Skeleton variant="rounded" sx={{ width: "min(640px, 100%)", aspectRatio: "1", height: "auto" }} />
        <Skeleton
          variant="rounded"
          sx={{ width: isLg ? 520 : "100%", flexShrink: 0, height: { xs: 400, lg: "calc(var(--ca-app-h) - 30px)" } }}
        />
      </Grid>
    );

  if (isPhone())
    return (
      <>
        <PageTitle title="Chess Analyzer - Sandbox" />
        {tab === "setup" ? (
          <BoardEditor key={board.fen()} initialFen={board.fen()} onApply={applyPosition} onBack={() => setTab("analysis")} />
        ) : (
          <PhoneBoard title="Sandbox" emptyText={EMPTY_TEXT} onSetup={() => setTab("setup")} />
        )}
      </>
    );

  return (
    <Grid
      container
      gap={3}
      justifyContent="center"
      alignItems="start"
      wrap={isLg ? "nowrap" : "wrap"}
      sx={{ height: { lg: "calc(var(--ca-app-h) - 24px)" } }}
    >
      <PageTitle title="Chess Analyzer - Sandbox" />

      <Board />

      <Stack
        sx={{
          width: isLg ? 520 : "100%",
          flexShrink: 0,
          height: { lg: "calc(var(--ca-app-h) - 30px)" },
          background: "var(--ca-panel)",
          boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)",
          borderRadius: 2,
          p: 2,
          gap: 1.5,
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="fullWidth"
          sx={{ minHeight: 0, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab value="analysis" label="Analysis" icon={<Icon icon="mdi:chart-line" height={18} />} iconPosition="start" sx={{ minHeight: 44 }} />
          <Tab value="explorer" label="Explorer" icon={<Icon icon="mdi:book-open-page-variant" height={18} />} iconPosition="start" sx={{ minHeight: 44 }} />
          <Tab value="setup" label="Setup" icon={<Icon icon="mdi:chess-queen" height={18} />} iconPosition="start" sx={{ minHeight: 44 }} />
        </Tabs>

        {tab === "analysis" && (
          <>
            <CoachBubble emptyText={EMPTY_TEXT} />
            <EngineLines size={12} />
            <Box flexGrow={1} minHeight={0} display="flex" overflow="hidden">
              <MovesPanel size={12} />
            </Box>
          </>
        )}

        {tab === "explorer" && (
          <>
            <EngineLines size={12} />
            <OpeningExplorer />
          </>
        )}

        {tab === "setup" && (
          <BoardEditor key={board.fen()} initialFen={board.fen()} onApply={applyPosition} />
        )}

        {tab !== "setup" && (
          <Box sx={toolbarTilesSx}>
            <PanelToolBar />
          </Box>
        )}
      </Stack>
    </Grid>
  );
}
