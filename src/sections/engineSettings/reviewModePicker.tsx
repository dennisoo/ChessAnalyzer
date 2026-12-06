import { useAtom } from "jotai";
import { ButtonBase, Stack, Typography } from "@mui/material";
import { REVIEW_MODES, ReviewModeId, reviewModeAtom } from "@/lib/analysisModes";

const formatTime = (s: number) => (s < 60 ? `~${s} s` : `~${Math.round(s / 60)} min`);

/** Standard-Tiefe für "Start Analysis": drei Karten Fast / Balanced / Deep */
export default function ReviewModePicker() {
  const [modeId, setModeId] = useAtom(reviewModeAtom);

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      gap={1.2}
      role="radiogroup"
      aria-label="Default analysis depth"
      width="100%"
    >
      {Object.values(REVIEW_MODES).map((mode) => {
        const selected = mode.id === modeId;
        return (
          <ButtonBase
            key={mode.id}
            role="radio"
            aria-checked={selected}
            onClick={() => setModeId(mode.id as ReviewModeId)}
            sx={{
              flex: 1,
              display: "block",
              textAlign: "left",
              p: 1.5,
              borderRadius: 2,
              border: "2px solid",
              borderColor: selected ? "primary.main" : "divider",
              bgcolor: selected ? "action.selected" : "transparent",
              transition: "border-color 150ms, background-color 150ms",
              "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
              <Typography fontWeight={800}>{mode.label}</Typography>
              <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }}>
                {formatTime(mode.secondsPerGame)} / game
              </Typography>
            </Stack>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }} mt={0.4}>
              {mode.description}
            </Typography>
          </ButtonBase>
        );
      })}
    </Stack>
  );
}
