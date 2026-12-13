import Board from "@/sections/analysis/board";
import PanelHeader from "@/sections/analysis/panelHeader";
import PanelToolBar from "@/sections/analysis/panelToolbar";
import AnalysisTab from "@/sections/analysis/panelBody/analysisTab";
import ClassificationTab from "@/sections/analysis/panelBody/classificationTab";
import { boardAtom, evaluationProgressAtom, gameAtom, gameEvalAtom } from "@/sections/analysis/states";
import {
  Box,
  Button,
  Divider,
  Grid2 as Grid,
  Tab,
  Tabs,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { atom, useAtom, useAtomValue, useSetAtom, useStore } from "jotai";
import {
  getChessComGameIdFromPgn,
  summarizeGameEval,
  reviewedGamesAtom,
  upsertReviewed,
} from "@/lib/reviewedGames";
import { startsWithBlack } from "@/lib/chess";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ReviewOverview from "@/sections/analysis/review/reviewOverview";
import ReviewMoves from "@/sections/analysis/review/reviewMoves";
import ReviewHeader from "@/sections/analysis/review/reviewHeader";
import { reviewStartedAtom } from "@/sections/analysis/review/states";
import { useChessActions } from "@/hooks/useChessActions";
import { Icon } from "@/components/icon";
import GraphTab from "@/sections/analysis/panelBody/graphTab";
import { PageTitle } from "@/components/pageTitle";
import RecentGames from "@/sections/analysis/recentGames";
import PhoneBoard from "@/sections/analysis/phoneBoard";
import { isPhone } from "@/lib/phone";

const boardHasMovesAtom = atom((get) => get(boardAtom).history().length > 0);

export default function GameAnalysis() {
  const theme = useTheme();
  const [tab, setTab] = useState(0);
  const isLg = useMediaQuery(theme.breakpoints.up("lg"));
  // The phone shows the overview as a page and the board as a screen of its own (PhoneBoard)
  const phone = isPhone();
  const isLgOrGreater = isLg || phone;

  const gameEval = useAtomValue(gameEvalAtom);
  const game = useAtomValue(gameAtom);
  // nur "hat Züge" abonnieren, nicht jedes Brett -> Seite rendert beim Durchklicken nicht neu
  const boardHasMoves = useAtomValue(boardHasMovesAtom);
  const store = useStore();

  const showMovesTab = game.history().length > 0 || boardHasMoves;

  useEffect(() => {
    if (tab === 1 && !showMovesTab) setTab(0);
    if (tab === 2 && !gameEval) setTab(0);
  }, [showMovesTab, gameEval, tab]);

  // Neue Analyse -> wieder mit der Übersicht starten
  const [reviewStarted, setReviewStarted] = useAtom(reviewStartedAtom);
  const analyzing = useAtomValue(evaluationProgressAtom) > 0;
  useEffect(() => {
    setReviewStarted(false);
  }, [gameEval, analyzing, setReviewStarted]);

  // ?gameId=..&move=N (z. B. aus der Statistik): Analyse direkt bei diesem Zug öffnen.
  // Steht nach dem Zurücksetzen oben, damit es im selben Durchlauf gewinnt.
  const router = useRouter();
  const { goToMove } = useChessActions(boardAtom);
  const showRecent =
    isLgOrGreater && !gameEval && !showMovesTab && router.isReady && !router.query.pgn && !router.query.gameId;
  const openedMoveRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const move = Number(router.query.move);
    if (!gameEval || !move || game.history().length < move) return;
    const key = `${router.query.gameId}:${move}:${game.history().length}`;
    if (openedMoveRef.current === key) return;
    openedMoveRef.current = key;
    goToMove(move, game);
    setReviewStarted(true);
  }, [router.query.move, router.query.gameId, gameEval, game, goToMove, setReviewStarted]);

  // Genauigkeit fertiger Analysen merken -> erscheint im Spielverlauf auf Home
  const setReviewedGames = useSetAtom(reviewedGamesAtom);
  useEffect(() => {
    if (!gameEval) return;
    const gameId = getChessComGameIdFromPgn(game.pgn());
    if (!gameId) return;
    const headers = game.getHeaders();
    // Eine bessere gespeicherte Analyse (neuere Version, sonst tiefer) nicht ersetzen
    const summary = summarizeGameEval(
      gameEval,
      { whiteName: headers.White, blackName: headers.Black },
      startsWithBlack(game)
    );
    // Datum der Analyse statt "jetzt", sonst gewinnt beim Öffnen eine ältere gleich tiefe
    if (gameEval.settings?.date) summary.reviewedAt = Date.parse(gameEval.settings.date) || summary.reviewedAt;
    setReviewedGames((prev) => upsertReviewed(prev, gameId, summary));
  }, [gameEval, game, setReviewedGames]);

  useEffect(() => {
    if (!gameEval || reviewStarted || !isLgOrGreater || analyzing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (store.get(boardAtom).history().length === 0) goToMove(1, game);
      setReviewStarted(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameEval, reviewStarted, isLgOrGreater, analyzing, store, game, goToMove, setReviewStarted]);

  return (
    <Grid
      container
      gap={phone ? 1 : 3}
      sx={{ height: { lg: "calc(var(--ca-app-h) - 24px)" } }}
      justifyContent="center"
      alignItems="start"
      wrap={isLg ? "nowrap" : "wrap"}
    >
      <PageTitle title="Chess Analyzer - Game Analysis" />

      {!phone && <Board />}
      {phone && reviewStarted && <PhoneBoard title="Game Analysis" onBack={() => setReviewStarted(false)} />}

      <Grid
        container
        justifyContent="start"
        alignItems="center"
        borderRadius={2}
        sx={{
          background: "var(--ca-panel)",
          boxShadow: "0 4px 0 0 var(--ca-shadow)",
          backdropFilter: "blur(2px)",
        }}
        padding={phone ? 1.25 : { xs: "10px 5px 20px", sm: 2 }}
        style={{
          maxWidth: isLg ? "520px" : "1200px",
          width: isLg ? "520px" : undefined,
          flexShrink: 0,
        }}
        rowGap={2}
        height={{ xs: tab === 1 && !phone ? "40rem" : "auto", lg: "calc(var(--ca-app-h) - 30px)" }}
        display="flex"
        flexDirection="column"
        flexWrap="nowrap"
        size={{
          xs: 12,
          lg: "grow",
        }}
      >
        {isLgOrGreater ? (
          <Box width="100%">
            {gameEval && (
              <ReviewHeader
                showBack={reviewStarted && !phone}
                onBack={() => setReviewStarted(false)}
              />
            )}
            {/* bleibt immer gemountet: nimmt Partien aus URL/Extension an */}
            <Box
              sx={{
                display: gameEval && reviewStarted && !phone ? "none" : undefined,
              }}
            >
              <PanelHeader
                key="analysis-panel-header"
                hideTitle={!!gameEval}
              />
            </Box>
            {!gameEval && <Divider sx={{ marginX: "5%", marginTop: 2.5 }} />}
          </Box>
        ) : (
          <PanelToolBar key="review-panel-toolbar" />
        )}

        {isLgOrGreater && gameEval && (!reviewStarted || phone) && <ReviewOverview />}
        {isLgOrGreater && gameEval && reviewStarted && !phone && <ReviewMoves />}
        {phone && !gameEval && showMovesTab && (
          <Button variant="outlined" fullWidth startIcon={<Icon icon="mdi:chess-pawn" height={22} />} onClick={() => setReviewStarted(true)}>
            Open the board
          </Button>
        )}

        {!isLgOrGreater && !gameEval && <Divider sx={{ marginX: "5%" }} />}
        {!isLgOrGreater && !gameEval && (
          <PanelHeader key="analysis-panel-header" />
        )}

        {!isLgOrGreater && (
          <Box
            width="95%"
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              marginX: { sm: "5%", xs: undefined },
            }}
          >
            <Tabs
              value={tab}
              onChange={(_, newValue) => setTab(newValue)}
              aria-label="basic tabs example"
              variant="fullWidth"
              sx={{ minHeight: 0 }}
            >
              <Tab
                label="Analysis"
                id="tab0"
                icon={<Icon icon="mdi:magnify" height={15} />}
                iconPosition="start"
                sx={{
                  textTransform: "none",
                  minHeight: 15,
                  padding: "5px 0em 12px",
                }}
                disableFocusRipple
              />

              <Tab
                label="Moves"
                id="tab1"
                icon={<Icon icon="mdi:format-list-bulleted" height={15} />}
                iconPosition="start"
                sx={{
                  textTransform: "none",
                  minHeight: 15,
                  display: showMovesTab ? undefined : "none",
                  padding: "5px 0em 12px",
                }}
                disableFocusRipple
              />

              <Tab
                label="Graph"
                id="tab2"
                icon={<Icon icon="mdi:chart-line" height={15} />}
                iconPosition="start"
                sx={{
                  textTransform: "none",
                  minHeight: 15,
                  display: gameEval ? undefined : "none",
                  padding: "5px 0em 12px",
                }}
                disableFocusRipple
              />
            </Tabs>
          </Box>
        )}

        {/* Mobil: Tabs wie bisher. Desktop ohne Analyse: Live-Analyse + Züge */}
        {!phone && (!isLgOrGreater || !gameEval) && (
          <>
            <GraphTab
              role="tabpanel"
              hidden={tab !== 2 && !isLgOrGreater}
              id="tabContent2"
            />

            <AnalysisTab
              role="tabpanel"
              hidden={tab !== 0 && !isLgOrGreater}
              id="tabContent0"
            />

            <ClassificationTab
              role="tabpanel"
              // Leere Zugliste würde sonst den Platz der "Recent games" belegen
              hidden={showRecent || (tab !== 1 && !isLgOrGreater)}
              id="tabContent1"
            />
          </>
        )}

        {showRecent && <RecentGames />}

        {isLg && !phone && !gameEval && (
          <Box width="100%">
            <Divider sx={{ marginX: "5%", marginBottom: 1.5 }} />
            <PanelToolBar key="review-panel-toolbar" />
          </Box>
        )}

        {!isLgOrGreater && gameEval && (
          <Box width="100%">
            <Divider sx={{ marginX: "5%", marginBottom: 2.5 }} />
            <PanelHeader key="analysis-panel-header" />
          </Box>
        )}
      </Grid>
    </Grid>
  );
}
