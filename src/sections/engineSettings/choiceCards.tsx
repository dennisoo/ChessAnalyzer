import { ButtonBase, Stack, Typography } from "@mui/material";

export interface Choice<T> {
  value: T;
  label: string;
  /** Short hint top right, e.g. "~25 s / game" */
  hint?: string;
  description: string;
}

/** Row of selectable cards (radio group), as used for the analysis depth presets */
export default function ChoiceCards<T extends string | number>({
  choices,
  value,
  onChange,
  ariaLabel,
}: {
  choices: Choice<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      gap={1.2}
      role="radiogroup"
      aria-label={ariaLabel}
      width="100%"
    >
      {choices.map((c) => {
        const selected = c.value === value;
        return (
          <ButtonBase
            key={String(c.value)}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(c.value)}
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
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: 2,
              },
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              gap={1}
            >
              <Typography fontWeight={800}>{c.label}</Typography>
              {c.hint && (
                <Typography fontSize="0.8rem" sx={{ opacity: 0.7 }} noWrap>
                  {c.hint}
                </Typography>
              )}
            </Stack>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }} mt={0.4}>
              {c.description}
            </Typography>
          </ButtonBase>
        );
      })}
    </Stack>
  );
}
