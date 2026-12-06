import { Box, Stack, Typography } from "@mui/material";
import { useAtomValue } from "jotai";
import Image from "next/image";
import { useMemo } from "react";
import { keyframes } from "@emotion/react";
import { currentPositionAtom, gameAtom } from "../states";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { moveLineUciToSan } from "@/lib/chess";
import {
  CLASSIFICATION_PHRASES,
  formatEval,
  getCoachComment,
} from "@/lib/coach";
import PrettyMoveSan from "@/components/prettyMoveSan";
import CoachFace, { getCoachMood } from "./coachFace";
import AnimeCoachFace from "./animeCoachFace";
import FolderCoachFace, { BUILTIN_COACH, FOLDER_COACH_PREFIX, MaidCoachFace } from "./folderCoachFace";
import { pickCustomCoachImage, useCustomCoachImages } from "./customCoach";
import { coachStyleAtom } from "./states";
import { useGrowOnlyHeight } from "@/hooks/useBoardRect";

// --- Animationen ---------------------------------------------------------
// Dezentes, einmaliges Einblenden bei Zugwechsel (nur Opacity, kein Layout-Shift)
const softIn = keyframes`
  from { opacity: 0.35; }
  to   { opacity: 1; }
`;

const noMotion = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };

/** Coach-Sprechblase */
export default function CoachBubble({
  emptyText = "Let's analyze this game! Use the arrows to go through the moves.",
}: {
  emptyText?: string;
}) {
  const position = useAtomValue(currentPositionAtom);
  const coachStyle = useAtomValue(coachStyleAtom);
  const game = useAtomValue(gameAtom);
  const mainAccount = useAtomValue(mainAccountAtom);
  const { urls: customCoachUrls } = useCustomCoachImages();

  const lastMove = position?.lastMove;
  const classification = position?.eval?.moveClassification;
  const lineAfter = position?.eval?.lines?.[0];
  const lineBefore = position?.lastEval?.lines?.[0];
  const opening = position?.eval?.opening || position?.opening;

  const bestMove = position?.lastEval?.bestMove;
  // FEN from the shown position, not from the board: the board switches moves before the
  // position does, which would briefly convert the old best move against the new FEN
  const fenBefore = lastMove?.before;
  const bestMoveSan = useMemo(() => {
    if (!bestMove || !fenBefore) return undefined;
    return moveLineUciToSan(fenBefore)(bestMove);
  }, [bestMove, fenBefore]);

  // Zug des Gegners? Nur bekannt, wenn der Hauptaccount in den PGN-Headern steht
  const byOpponent = useMemo(() => {
    const me = mainAccount.trim().toLowerCase();
    if (!me || !lastMove) return false;
    const h = game.getHeaders();
    const mine = h.White?.trim().toLowerCase() === me ? "w" : h.Black?.trim().toLowerCase() === me ? "b" : undefined;
    return !!mine && lastMove.color !== mine;
  }, [mainAccount, game, lastMove]);

  const comment = useMemo(() => {
    if (!lastMove) return "";
    return getCoachComment({
      classification,
      lastMove,
      bestMoveSan,
      lineBefore,
      lineAfter,
      opening,
      isCheckmate: lastMove.san.endsWith("#"),
      byOpponent,
    });
  }, [classification, lastMove, bestMoveSan, lineBefore, lineAfter, opening, byOpponent]);

  const evalLabel = formatEval(lineAfter);
  // grows with the longest comment seen, never shrinks: the move list below does not jump
  const [rowRef, reserve] = useGrowOnlyHeight();

  // Neuer Schlüssel pro Zug (+Bewertung) -> Animation startet bei jedem Zugwechsel neu
  const animationKey = lastMove
    ? `${lastMove.before}|${lastMove.san}|${classification ?? ""}`
    : "start";

  return (
    // Reserved height on the row; the bubble fits its text, centred next to the coach (no layout jumps)
    <Stack ref={rowRef} direction="row" alignItems="center" gap={1.5} minHeight={84} style={{ minHeight: Math.max(84, reserve) }}>
      <Box
        key={`coach-${animationKey}`}
        sx={{
          flexShrink: 0,
          alignSelf: "center",
          animation: `${softIn} 0.18s ease-out`,
          ...noMotion,
        }}
      >
        <CoachAvatar
          style={coachStyle}
          mood={getCoachMood(classification, !!lastMove, byOpponent)}
          customUrls={customCoachUrls}
        />
      </Box>

      <Box
        key={`bubble-${lastMove ? `${lastMove.before}|${lastMove.san}` : "start"}`}
        sx={{
          animation: `${softIn} 0.2s ease-out`,
          ...noMotion,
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
            top: "calc(50% - 9px)",
            borderStyle: "solid",
            borderWidth: "9px 9px 9px 0",
            borderColor: "transparent #ffffff transparent transparent",
          },
        }}
      >
        {!lastMove ? (
          <Typography fontWeight={700} fontSize="0.95rem">
            {emptyText}
          </Typography>
        ) : (
          <>
            <Stack direction="row" alignItems="center" gap={1}>
              {classification && (
                <Image
                  src={`/icons/classification/${classification}.svg`}
                  alt={classification}
                  width={22}
                  height={22}
                />
              )}

              <Box
                flexGrow={1}
                sx={{
                  "& *": {
                    color: "#312e2b !important",
                    fontWeight: "700 !important",
                  },
                }}
              >
                <PrettyMoveSan
                  san={lastMove.san}
                  color={lastMove.color}
                  additionalText={
                    classification ? ` ${CLASSIFICATION_PHRASES[classification]}` : ""
                  }
                  typographyProps={{ fontSize: "1rem" }}
                />
              </Box>

              {evalLabel && (
                <Box
                  sx={{
                    px: 0.8,
                    py: 0.2,
                    borderRadius: 1,
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    backgroundColor: evalLabel.startsWith("-") ? "#403d39" : "#ebecd0",
                    color: evalLabel.startsWith("-") ? "#ffffff" : "#312e2b",
                  }}
                >
                  {evalLabel}
                </Box>
              )}
            </Stack>

            {comment && (
              <Typography fontSize="0.9rem" mt={0.6} sx={{ color: "#4b4847" }}>
                {comment}
              </Typography>
            )}
          </>
        )}
      </Box>
    </Stack>
  );
}

/** Coach-Bild je nach gewähltem Stil */
export function CoachAvatar({
  style,
  mood,
  customUrls,
  size,
}: {
  style: string;
  mood: ReturnType<typeof getCoachMood>;
  customUrls: Partial<Record<ReturnType<typeof getCoachMood>, string>>;
  /** Cartoon size in px; other styles scale proportionally. Default: built-in sizes. */
  size?: number;
}) {
  const sz = (base: number) => (size ? Math.round((size * base) / 64) : base);
  if (style === BUILTIN_COACH) return <MaidCoachFace mood={mood} size={sz(72)} />;
  if (style.startsWith(FOLDER_COACH_PREFIX))
    return <FolderCoachFace id={style.slice(FOLDER_COACH_PREFIX.length)} mood={mood} size={sz(72)} />;
  if (style === "anime") return <AnimeCoachFace mood={mood} size={sz(66)} />;
  if (style === "custom") {
    const src = pickCustomCoachImage(customUrls, mood);
    if (src) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt="Coach"
          width={sz(66)}
          height={sz(66)}
          style={{ objectFit: "cover", borderRadius: 8, display: "block" }}
        />
      );
    }
    // Noch keine Bilder hochgeladen -> Anime-Coach als Platzhalter
    return <AnimeCoachFace mood={mood} size={sz(66)} />;
  }
  return <CoachFace mood={mood} size={sz(64)} />;
}
