import { useEffect, useRef } from "react";
import { Box, ButtonBase, IconButton, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import PrettyMoveSan from "@/components/prettyMoveSan";
import { MoveClassification } from "@/types/enums";

/** Like the review move list: these ratings get no icon */
const QUIET = [MoveClassification.Good, MoveClassification.Excellent, MoveClassification.Forced];

export interface StripMove {
  san: string;
  color: "w" | "b";
  moveNb: number;
  rating?: MoveClassification;
}

/** The moves in one line, scrolled to the current one (`current` = number of moves played on the board) */
export default function MoveStrip({
  moves,
  current,
  onPick,
  onPrev,
  onNext,
}: {
  moves: StripMove[];
  current: number;
  onPick?: (ply: number) => void;
  /** undefined: disabled */
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = ref.current;
    const item = list?.children[Math.max(0, current - 1)] as HTMLElement | undefined;
    if (list && item) list.scrollTo({ left: item.offsetLeft - list.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [current, moves.length]);

  const arrow = (label: string, icon: string, onClick?: () => void) =>
    onPick && (
      <IconButton aria-label={label} disabled={!onClick} onClick={onClick}>
        <Icon icon={icon} height={28} />
      </IconButton>
    );
  return (
    <Stack direction="row" alignItems="center" height={44}>
      {arrow("Previous move", "mdi:chevron-left", onPrev)}
      <Box ref={ref} display="flex" alignItems="center" flex={1} minWidth={0} gap={0.25} px={onPick ? 0 : 1} sx={{ overflowX: "auto", scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
        {moves.map((m, i) => (
          <ButtonBase
            key={i}
            disabled={!onPick}
            onClick={() => onPick?.(i + 1)}
            aria-current={i + 1 === current}
            sx={{ flexShrink: 0, height: 36, px: 0.75, gap: 0.5, borderRadius: 1, background: i + 1 === current ? "var(--ca-hover)" : undefined, boxShadow: i + 1 === current ? "inset 0 0 0 1px var(--ca-border)" : undefined }}
          >
            {(m.color === "w" || i === 0) && (
              <Typography component="span" fontSize="0.85rem" sx={{ opacity: 0.7 }}>
                {m.moveNb}
                {m.color === "w" ? "." : "..."}
              </Typography>
            )}
            {m.rating && !QUIET.includes(m.rating) && <img src={`/icons/classification/${m.rating}.svg`} alt={m.rating} width={14} height={14} />}
            <PrettyMoveSan san={m.san} color={m.color} typographyProps={{ fontSize: "0.95rem", fontWeight: i + 1 === current ? 800 : 500 }} />
          </ButtonBase>
        ))}
      </Box>
      {arrow("Next move", "mdi:chevron-right", onNext)}
    </Stack>
  );
}
