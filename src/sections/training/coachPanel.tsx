import { useGrowOnlyHeight } from "@/hooks/useBoardRect";
import { useAtomValue } from "jotai";
import { Box, Stack, Typography } from "@mui/material";
import { CoachAvatar } from "../analysis/review/coachBubble";
import { coachStyleAtom } from "../analysis/review/states";
import { useCustomCoachImages } from "../analysis/review/customCoach";
import { CoachMood } from "../analysis/review/coachFace";
import { isPhone } from "@/lib/phone";

const H = "var(--ca-heading-font)";

/**
 * Coach with a big speech bubble. `text` markup: "# Title" first line, blank line = new paragraph,
 * lines starting with "- " = bullet list.
 */
export default function CoachPanel({
  text,
  mood = "hello",
  hint,
  minHeight: minHeightProp = 170,
  avatarSize: avatarProp = 96,
}: {
  text: string;
  mood?: CoachMood;
  hint?: string;
  minHeight?: number;
  avatarSize?: number;
}) {
  // Phone: small coach with the bubble next to it, never stacked above it
  const phone = isPhone();
  const avatarSize = phone ? Math.min(avatarProp, 56) : avatarProp;
  const minHeight = phone ? Math.min(minHeightProp, 56) : minHeightProp;
  const Q = phone ? "@container (min-width: 0px)" : "@container (min-width: 340px)";
  const coachStyle = useAtomValue(coachStyleAtom);
  const { urls } = useCustomCoachImages();
  // Faces are drawn up to 9/8 of avatarSize; a fixed box keeps the row stable and gives the tail something to point at.
  const box = Math.round(avatarSize * 1.125);
  const tail = Math.round(box / 2) - 9;
  const [rowRef, reserve] = useGrowOnlyHeight();
  return (
    <Box sx={{ containerType: "inline-size" }}>
    <Stack
      ref={rowRef}
      // never shrinks: a shorter text must not pull up what comes after the coach
      style={{ minHeight: reserve || undefined }}
      alignItems="flex-start"
      gap={1.5}
      sx={{
        flexDirection: "column",
        // Row: the reserved height sits on the row, the bubble only grows with its text and stays
        // centred next to the coach -> surrounding layout does not move when the text changes
        [Q]: { flexDirection: "row", alignItems: "center", minHeight },
      }}
    >
      <Box flexShrink={0} width={box} height={box} display="flex" alignItems="center" justifyContent="center">
        <CoachAvatar style={coachStyle} mood={mood} customUrls={urls} size={avatarSize} />
      </Box>
      <Box
        sx={{
          position: "relative",
          flex: "0 0 auto",
          [Q]: { flex: "1 1 200px", minHeight: 0, alignSelf: "center" },
          minWidth: 0,
          alignSelf: "stretch",
          boxSizing: "border-box",
          minHeight,
          px: 2.2,
          py: 1.6,
          borderRadius: 2,
          backgroundColor: "#ffffff",
          color: "#312e2b",
          "&::before": {
            content: '""',
            position: "absolute",
            left: tail,
            top: -9,
            borderStyle: "solid",
            borderWidth: "0 9px 9px 9px",
            borderColor: "transparent transparent #ffffff transparent",
            [Q]: {
              left: -9,
              top: "calc(50% - 9px)",
              borderWidth: "9px 9px 9px 0",
              borderColor: "transparent #ffffff transparent transparent",
            },
          },
          "@keyframes coachFade": { from: { opacity: 0, transform: "translateY(3px)" }, to: { opacity: 1, transform: "none" } },
        }}
      >
        <Box key={text} sx={{ animation: "coachFade 0.25s ease-out" }}>
          <Rich text={text} />
          {hint && (
            <Typography fontSize="0.9rem" mt={1} sx={{ color: "#4b4847" }}>
              {hint}
            </Typography>
          )}
        </Box>
      </Box>
    </Stack>
    </Box>
  );
}

function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/).filter(Boolean);
  return (
    <Stack gap={1}>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const bullets = lines.filter((l) => l.startsWith("- "));
        if (lines[0].startsWith("# ")) {
          return (
            <Typography key={i} fontFamily={H} fontWeight={800} fontSize="1.05rem" lineHeight={1.3}>
              {lines[0].slice(2)}
            </Typography>
          );
        }
        if (bullets.length === lines.length) {
          return (
            <Box key={i} component="ul" m={0} pl={2.5} sx={{ fontSize: "0.97rem", lineHeight: 1.5 }}>
              {bullets.map((l, j) => (
                <li key={`${j}-${l}`}>{l.slice(2)}</li>
              ))}
            </Box>
          );
        }
        return (
          <Typography key={i} fontSize="0.97rem" fontWeight={500} lineHeight={1.5}>
            {b}
          </Typography>
        );
      })}
    </Stack>
  );
}
