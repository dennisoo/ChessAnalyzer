import { useGrowOnlyHeight } from "@/hooks/useBoardRect";
import { useAtomValue } from "jotai";
import { Box, Stack, Typography } from "@mui/material";
import { CoachAvatar } from "../analysis/review/coachBubble";
import { coachStyleAtom } from "../analysis/review/states";
import { useCustomCoachImages } from "../analysis/review/customCoach";
import { CoachMood } from "../analysis/review/coachFace";
import { isPhone } from "@/lib/phone";
import { ComponentProps, useContext, useEffect, useRef } from "react";
import { PhoneSlot, PhoneSlotsContext } from "@/components/phone/phoneScreen";

const H = "var(--ca-heading-font)";

/**
 * Coach with a big speech bubble. `text` markup: "# Title" first line, blank line = new paragraph,
 * lines starting with "- " = bullet list.
 */
export default function CoachPanel(props: ComponentProps<typeof Panel>) {
  return (
    <PhoneSlot name="coach">
      <Panel {...props} />
    </PhoneSlot>
  );
}

function Panel({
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
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // board screen: a new text starts at its top
    rootRef.current?.closest("[data-phone-coach]")?.scrollTo({ top: 0 });
  }, [text]);
  const [rowRef, grown] = useGrowOnlyHeight();
  // Board screen: fixed place above the board; a long text scrolls in it while the coach stays in view
  const onBoard = !!useContext(PhoneSlotsContext);
  const reserve = onBoard ? 0 : grown;
  return (
    <Box ref={rootRef} sx={{ containerType: "inline-size" }}>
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
        [Q]: { flexDirection: "row", alignItems: onBoard ? "flex-end" : "center", minHeight },
      }}
    >
      <Box flexShrink={0} width={box} height={box} display="flex" alignItems="center" justifyContent="center" sx={onBoard ? { position: "sticky", bottom: 0 } : undefined}>
        <CoachAvatar style={coachStyle} mood={mood} customUrls={urls} size={avatarSize} />
      </Box>
      <Box
        sx={{
          position: "relative",
          flex: "0 0 auto",
          [Q]: { flex: "1 1 200px", minHeight: 0, alignSelf: onBoard ? "flex-end" : "center" },
          minWidth: 0,
          alignSelf: "stretch",
          boxSizing: "border-box",
          minHeight,
          px: onBoard ? 1.75 : 2.2,
          py: onBoard ? 1.1 : 1.6,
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
              top: onBoard ? "calc(100% - 36px)" : "calc(50% - 9px)",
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
