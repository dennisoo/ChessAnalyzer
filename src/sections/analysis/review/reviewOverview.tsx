import { Box, Button, Divider, Stack, Tooltip, Typography } from "@mui/material";
import { computePhaseAccuracy } from "@/lib/engine/helpers/phaseAccuracy";
import { useAtomValue, useSetAtom } from "jotai";
import Image from "next/image";
import { useMemo } from "react";
import { boardAtom, evaluationProgressAtom, gameAtom, gameEvalAtom } from "../states";
import { coachStyleAtom, reviewStartedAtom } from "./states";
import { usePlayersData } from "@/hooks/usePlayersData";
import { useChessActions } from "@/hooks/useChessActions";
import { MoveClassification } from "@/types/enums";
import { CLASSIFICATION_COLORS, CLASSIFICATION_LABELS } from "@/constants";
import GraphTab from "../panelBody/graphTab";
import TimeChart, { SectionTitle } from "../panelBody/timeChart";
import { ELO_SCALE, computeEstimatedElo } from "@/lib/engine/helpers/estimateElo";
import { Player } from "@/types/game";
import PlayerAvatar from "@/components/playerAvatar";
import { CoachAvatar } from "./coachBubble";
import { useCustomCoachImages } from "./customCoach";
import { getEvaluateGameParams, startsWithBlack } from "@/lib/chess";
import { isPhone, phoneBarSx } from "@/lib/phone";
import { GAME_PHASES, computePhaseRatings } from "@/lib/engine/helpers/gamePhases";

const PHASE_LABELS = { opening: "Opening", middlegame: "Middlegame", endgame: "Endgame" } as const;

const OVERVIEW_CLASSIFICATIONS = [
  MoveClassification.Brilliant,
  MoveClassification.Great,
  MoveClassification.Book,
  MoveClassification.Best,
  MoveClassification.Excellent,
  MoveClassification.Good,
  MoveClassification.Inaccuracy,
  MoveClassification.Mistake,
  MoveClassification.Miss,
  MoveClassification.Blunder,
];

const COLUMNS = "1fr 6rem 2.2rem 6rem";

export default function ReviewOverview() {
  const gameEval = useAtomValue(gameEvalAtom);
  // Während einer (Re-)Analyse ist gameEval noch das alte Ergebnis -> Übersicht ist veraltet
  const running = useAtomValue(evaluationProgressAtom) > 0;
  const game = useAtomValue(gameAtom);
  const { white, black } = usePlayersData(gameAtom);
  const setReviewStarted = useSetAtom(reviewStartedAtom);
  const { goToMove } = useChessActions(boardAtom);

  // Games set up with Black to move: position 1 follows a Black move
  const blackFirst = useMemo(() => startsWithBlack(game), [game]);
  const counts = useMemo(() => {
    const result = new Map<MoveClassification, { w: number; b: number }>();
    gameEval?.positions.forEach((position, idx) => {
      if (!position.moveClassification || idx === 0) return;
      const entry = result.get(position.moveClassification) ?? { w: 0, b: 0 };
      if ((idx % 2 === 1) !== blackFirst) entry.w++;
      else entry.b++;
      result.set(position.moveClassification, entry);
    });
    return result;
  }, [gameEval, blackFirst]);

  // Alte Analysen: Game Rating noch auf Lichess-Skala -> aus den Stellungen neu berechnen
  const estimatedElo = useMemo(() => {
    const elo = gameEval?.estimatedElo;
    if (!gameEval || !elo || elo.scale === ELO_SCALE) return elo;
    return computeEstimatedElo(
      gameEval.positions,
      white.rating,
      black.rating,
      /lichess/i.test(game.getHeaders().Site ?? "") ? "lichess" : "chesscom",
      blackFirst
    );
  }, [gameEval, white.rating, black.rating, game, blackFirst]);

  const phaseRatings = useMemo(() => {
    if (!gameEval || !game.history().length) return undefined;
    try {
      const { fens, uciMoves } = getEvaluateGameParams(game);
      return computePhaseRatings(gameEval, fens, uciMoves);
    } catch {
      return undefined;
    }
  }, [gameEval, game]);

  const phaseAccuracy = useMemo(() => {
    if (!gameEval || !game.history().length) return undefined;
    try {
      const { fens, uciMoves } = getEvaluateGameParams(game);
      return computePhaseAccuracy(gameEval, fens, uciMoves);
    } catch {
      return undefined;
    }
  }, [gameEval, game]);

  if (!gameEval) return null;

  const startReview = () => {
    if (running) return;
    goToMove(1, game);
    setReviewStarted(true);
  };

  const jumpTo = (classification: MoveClassification, color: "w" | "b") => {
    if (running) return;
    const idx = gameEval.positions.findIndex(
      (p, i) =>
        i > 0 &&
        p.moveClassification === classification &&
        ((i % 2 === 1) !== blackFirst) === (color === "w")
    );
    if (idx > 0) {
      goToMove(idx, game);
      setReviewStarted(true);
    }
  };

  return (
    <Stack width="100%" flexGrow={1} minHeight={0} gap={1.5}>
      <Stack
        gap={2}
        flexGrow={1}
        minHeight={0}
        sx={{ overflowY: "auto", pr: 0.5, opacity: running ? 0.4 : 1, pointerEvents: running ? "none" : undefined }}
      >
      <CoachGreeting />

      <Box display="grid" gridTemplateColumns={COLUMNS} alignItems="center" rowGap={1.5}>
        <span />
        <PlayerCell player={white} />
        <span />
        <PlayerCell player={black} />

        <RowLabel>Accuracy</RowLabel>
        <ValueBox value={gameEval.accuracy.white.toFixed(1)} light />
        <span />
        <ValueBox value={gameEval.accuracy.black.toFixed(1)} />

        {estimatedElo && (
          <>
            <Tooltip title="Estimated from engine analysis of this game — not an official rating" placement="top" arrow>
              <span>
                <RowLabel>Est. game rating</RowLabel>
              </span>
            </Tooltip>
            <ValueBox value={Math.round(estimatedElo.white)} light />
            <span />
            <ValueBox value={Math.round(estimatedElo.black)} />
          </>
        )}
      </Box>

      <Divider />

      <Box display="grid" gridTemplateColumns={COLUMNS} alignItems="center" rowGap={1.2}>
        {OVERVIEW_CLASSIFICATIONS.map((classification) => {
          const c = counts.get(classification) ?? { w: 0, b: 0 };
          const color = CLASSIFICATION_COLORS[classification];
          return (
            <Box key={classification} display="contents">
              <RowLabel>{CLASSIFICATION_LABELS[classification]}</RowLabel>
              <CountCell value={c.w} color={color} onClick={() => jumpTo(classification, "w")} />
              <Image
                src={`/icons/classification/${classification}.svg`}
                alt={classification}
                width={26}
                height={26}
                style={{ justifySelf: "center" }}
              />
              <CountCell value={c.b} color={color} onClick={() => jumpTo(classification, "b")} />
            </Box>
          );
        })}
      </Box>

      {phaseRatings && (
        <>
          <Divider />
          <Box display="grid" gridTemplateColumns={COLUMNS} alignItems="center" rowGap={1.2}>
            {GAME_PHASES.map((phase) => {
              const rating = phaseRatings[phase];
              if (!rating.w && !rating.b) return null;
              return (
                <Box key={phase} display="contents">
                  <RowLabel>{PHASE_LABELS[phase]}</RowLabel>
                  <PhaseTooltip label={PHASE_LABELS[phase]} acc={phaseAccuracy?.[phase]?.w}>
                    <PhaseIcon classification={rating.w} />
                  </PhaseTooltip>
                  <span />
                  <PhaseTooltip label={PHASE_LABELS[phase]} acc={phaseAccuracy?.[phase]?.b}>
                    <PhaseIcon classification={rating.b} />
                  </PhaseTooltip>
                </Box>
              );
            })}
          </Box>
        </>
      )}

      <Divider />

      {/* Charts below the numbers: evaluation, then time per move */}
      <Stack gap={0.75}>
        <SectionTitle>Evaluation</SectionTitle>
        <GraphTab />
      </Stack>

      <TimeChart />

      </Stack>

      <Box pt={0.5} pb={0.5} sx={isPhone() ? { ...phoneBarSx, pt: 1, pb: 1.25 } : undefined}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={startReview}
          disabled={running}
          sx={{ py: 1.6, fontSize: "1.35rem", fontWeight: 800 }}
        >
          {running ? "Analyzing…" : "Start Analysis"}
        </Button>
      </Box>
    </Stack>
  );
}

const fmtAcc = (v?: number) => (v === undefined ? "–" : `${v.toFixed(1)}%`);

const PhaseTooltip = ({
  label,
  acc,
  align = "center",
  children,
}: {
  label: string;
  acc?: number;
  align?: "start" | "center";
  children: React.ReactElement;
}) => (
  <Tooltip arrow placement="top" title={`${label}: ${fmtAcc(acc)}`}>
    <Box sx={{ justifySelf: align, display: "flex", alignItems: "center", cursor: "default" }}>
      {children}
    </Box>
  </Tooltip>
);

const PhaseIcon = ({ classification }: { classification?: MoveClassification }) =>
  classification ? (
    <Image
      src={`/icons/classification/${classification}.svg`}
      alt={CLASSIFICATION_LABELS[classification]}
      width={26}
      height={26}
    />
  ) : (
    <Typography textAlign="center" sx={{ opacity: 0.4 }}>
      –
    </Typography>
  );

const RowLabel = ({ children }: { children: React.ReactNode }) => (
  <Typography fontWeight={600} fontSize="0.95rem" pl={1}>
    {children}
  </Typography>
);

const PlayerCell = ({ player }: { player: Player }) => (
  <Stack alignItems="center" gap={0.8}>
    <Typography fontWeight={600} fontSize="0.9rem" noWrap maxWidth="6rem">
      {player.name}
    </Typography>
    <PlayerAvatar src={player.avatarUrl} name={player.name} size={56} radius={6} />
  </Stack>
);

const ValueBox = ({ value, light }: { value: string | number; light?: boolean }) => (
  <Box
    justifySelf="center"
    sx={{
      minWidth: "4.2rem",
      textAlign: "center",
      py: 0.6,
      px: 1,
      borderRadius: 1.5,
      fontWeight: 800,
      fontFamily: "var(--ca-heading-font)",
      fontSize: "1.15rem",
      backgroundColor: light ? "#ffffff" : "rgba(255,255,255,0.12)",
      color: light ? "#312e2b" : "#ffffff",
    }}
  >
    {value}
  </Box>
);

const CountCell = ({
  value,
  color,
  onClick,
}: {
  value: number;
  color: string;
  onClick: () => void;
}) => (
  <Typography
    onClick={value ? onClick : undefined}
    textAlign="center"
    fontFamily="var(--ca-heading-font)"
    fontWeight={800}
    fontSize="1.05rem"
    sx={{ color, cursor: value ? "pointer" : "default" }}
  >
    {value}
  </Typography>
);

/** Coach begrüßt in der Übersicht, bevor die Analyse startet */
const GREETINGS: [string, string][] = [
  ["Let's analyze your game!", "Here's the overview. Hit Start Analysis and I'll walk you through every move."],
  ["Ready for your analysis?", "I've looked at every move. Let's see what went well and what didn't."],
  ["Game analyzed!", "Some good moments, some lessons. Press Start Analysis and let's go through it."],
  ["Let's take a look!", "Every game teaches something. Start the analysis and I'll show you the key moments."],
  ["Nice, a new game!", "Let's find your best moves and your turning points together."],
];

function CoachGreeting() {
  const coachStyle = useAtomValue(coachStyleAtom);
  const { urls } = useCustomCoachImages();
  const game = useAtomValue(gameAtom);
  // Pro Partie fester Spruch (wechselt nicht bei jedem Rendern)
  const [title, text] = useMemo(() => {
    const key = game.history().join("");
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return GREETINGS[h % GREETINGS.length];
  }, [game]);

  return (
    <Stack direction="row" alignItems="flex-start" gap={1.5} flexShrink={0}>
      <Box flexShrink={0} width={72} height={72} display="flex" alignItems="center" justifyContent="center">
        <CoachAvatar style={coachStyle} mood="hello" customUrls={urls} />
      </Box>
      <Box
        sx={{
          position: "relative",
          flexGrow: 1,
          px: 2,
          py: 1.3,
          borderRadius: 2,
          backgroundColor: "#ffffff",
          color: "#312e2b",
          "&::before": {
            content: '""',
            position: "absolute",
            left: -9,
            top: 27,
            borderStyle: "solid",
            borderWidth: "9px 9px 9px 0",
            borderColor: "transparent #ffffff transparent transparent",
          },
        }}
      >
        <Typography fontWeight={800} fontSize="1rem">
          {title}
        </Typography>
        <Typography fontSize="0.88rem" mt={0.3} sx={{ color: "#4b4847" }}>
          {text}
        </Typography>
      </Box>
    </Stack>
  );
}
