import { useState } from "react";
import {
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import { Icon } from "@/components/icon";
import Image from "next/image";
import { useAtomValue, useSetAtom } from "jotai";
import {
  evaluationProgressAtom,
  gameEvalAtom,
  reanalyzeRequestAtom,
} from "../states";
import { REVIEW_MODES, describeDepth } from "@/lib/analysisModes";

interface Props {
  showBack: boolean;
  onBack: () => void;
}

/** Kopfzeile "Game Analysis" mit Zurück zur Übersicht */
export default function ReviewHeader({ showBack, onBack }: Props) {
  const gameEval = useAtomValue(gameEvalAtom);
  const progress = useAtomValue(evaluationProgressAtom);
  const requestReanalyze = useSetAtom(reanalyzeRequestAtom);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const running = progress > 0;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="center"
      position="relative"
      mb={1.5}
      minHeight={40}
    >
      {showBack && (
        <IconButton
          onClick={onBack}
          title="Back to overview"
          sx={{ position: "absolute", left: 0 }}
        >
          <Icon icon="mdi:arrow-left" />
        </IconButton>
      )}
      <Image src="/icons/classification/best.svg" alt="" width={26} height={26} />
      <Typography variant="h6" ml={1} fontWeight={800}>
        Game Analysis
      </Typography>

      {gameEval && (
        <Stack direction="row" alignItems="center" sx={{ position: "absolute", right: 0 }}>
          {running && (
            <Typography fontSize="0.8rem" sx={{ opacity: 0.8, mr: 0.5 }}>
              Re-analyzing… {Math.round(progress)}%
            </Typography>
          )}
          <IconButton
            onClick={(e) => setAnchor(e.currentTarget)}
            disabled={running}
            title="Analysis depth"
            aria-label="Analysis depth"
          >
            <Icon icon="mdi:tune-variant" />
          </IconButton>
        </Stack>
      )}

      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem disabled sx={{ opacity: "1 !important" }}>
          <ListItemText
            primary="Analyzed at"
            secondary={describeDepth(
              gameEval?.settings?.depth,
              gameEval?.settings?.criticalDepth
            )}
          />
        </MenuItem>
        {Object.values(REVIEW_MODES).map((mode) => (
          <MenuItem
            key={mode.id}
            onClick={() => {
              setAnchor(null);
              requestReanalyze(mode);
            }}
          >
            <ListItemText
              primary={`Re-analyze: ${mode.label} (depth ${mode.depth})`}
              secondary={mode.description}
            />
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  );
}
