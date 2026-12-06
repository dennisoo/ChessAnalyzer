import { useAtom } from "jotai";
import {
  Box,
  MenuItem,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { engineWorkersNbAtom } from "../analysis/states";
import { getRecommendedWorkersNb } from "@/lib/engine/worker";
import ChoiceCards from "./choiceCards";

// Times measured with the native Stockfish 19 (1 thread, 3 lines) on middlegame positions
const LIVE_DEPTHS = [
  {
    value: 14,
    label: "Fast",
    hint: "~1 s",
    description: "Depth 14. Lines appear almost instantly.",
  },
  {
    value: 18,
    label: "Balanced",
    hint: "~3 s",
    description: "Depth 18. Reliable for most positions.",
  },
  {
    value: 22,
    label: "Deep",
    hint: "~10 s",
    description: "Depth 22. For tricky tactics, takes a while.",
  },
  {
    value: 26,
    label: "Max",
    hint: "~30 s+",
    description: "Depth 26. Slowest, keeps one core busy.",
  },
];
const LINES = [2, 3, 4, 5, 6];

const Label = ({ title, text }: { title: string; text: string }) => (
  <Box>
    <Typography fontWeight={700}>{title}</Typography>
    <Typography variant="body2" sx={{ opacity: 0.8 }}>
      {text}
    </Typography>
  </Box>
);

/** Live engine depth, number of lines and parallel engine processes (Settings → Engine and analysis) */
export default function EngineOptions({
  depth,
  setDepth,
  multiPv,
  setMultiPv,
}: {
  depth: number;
  setDepth: (v: number) => void;
  multiPv: number;
  setMultiPv: (v: number) => void;
}) {
  const [workers, setWorkers] = useAtom(engineWorkersNbAtom);
  const auto = getRecommendedWorkersNb();
  const cores =
    typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const isPreset = LIVE_DEPTHS.some((d) => d.value === depth);

  return (
    <Stack gap={2.5} mt={1}>
      <Stack gap={1}>
        <Label
          title="Live engine depth"
          text="How deep the engine thinks about the position on the board (Analysis and Sandbox). Lines update while it thinks. Does not change the saved game analysis."
        />
        <ChoiceCards
          ariaLabel="Live engine depth"
          value={depth}
          onChange={setDepth}
          choices={LIVE_DEPTHS}
        />
        {!isPreset && (
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Currently a custom depth of {depth} from an older version. Pick a
            card to change it.
          </Typography>
        )}
      </Stack>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        gap={2}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
      >
        <Label
          title="Engine lines"
          text="How many alternative moves the engine shows. Game analysis stores the same number per move, so more lines analyze a little slower."
        />
        <ToggleButtonGroup
          exclusive
          size="small"
          value={multiPv}
          onChange={(_, v: number | null) => v && setMultiPv(v)}
          aria-label="Engine lines"
        >
          {LINES.map((n) => (
            <ToggleButton key={n} value={n} sx={{ px: 2, fontWeight: 700 }}>
              {n}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <Stack gap={1}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          gap={2}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
        >
          <Label
            title="Speed of game analysis"
            text={`Game analysis runs several engines side by side, one per CPU core. Your PC has ${cores} cores; Auto uses ${auto}. More engines finish sooner but make the PC busier and the fan louder.`}
          />
          <ToggleButtonGroup
            exclusive
            size="small"
            value={workers > 0 ? "manual" : "auto"}
            onChange={(_, v: string | null) => {
              if (v === "auto") setWorkers(0);
              if (v === "manual" && workers === 0) setWorkers(auto);
            }}
            aria-label="Engines for game analysis"
          >
            <ToggleButton
              value="auto"
              sx={{ px: 2, fontWeight: 700, whiteSpace: "nowrap" }}
            >
              Auto ({auto}, recommended)
            </ToggleButton>
            <ToggleButton value="manual" sx={{ px: 2, fontWeight: 700 }}>
              Manual
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        {workers > 0 && (
          <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
            <Typography variant="body2">Engines at once:</Typography>
            <Select
              size="small"
              value={workers}
              onChange={(e) => setWorkers(Number(e.target.value))}
              aria-label="Engines at once"
            >
              {Array.from(
                { length: Math.max(cores, workers) },
                (_, i) => i + 1
              ).map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                  {n === auto ? " (Auto)" : n === cores ? " (all cores)" : ""}
                </MenuItem>
              ))}
            </Select>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              Using all cores can make other apps slow while a game is analyzed.
            </Typography>
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}
