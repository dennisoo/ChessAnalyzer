import { useEffect, useRef, useState } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useRouter } from "next/router";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { Icon } from "@/components/icon";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { isPhone } from "@/lib/phone";
import { TimeClass } from "@/lib/chessComHistory";
import { BULK_MODES, describeDepth } from "@/lib/analysisModes";
import { NATIVE_ENGINE_MISSING, isNativeEngineAvailable } from "@/hooks/useEngine";
import { atomWithStorage } from "jotai/utils";
import { Range, RANGES, bulkRequestAtom, bulkStateAtom, bulkStopAtom } from "./bulkRunner";

export type { Range };
export { RANGES };

const bulkModeAtom = atomWithStorage("bulkAnalysisMode", "standard", undefined, {
  getOnInit: true,
});

const H = "var(--ca-heading-font)";

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}min`;
};

/**
 * "Analyze all games": analysiert viele Partien des Hauptaccounts nacheinander.
 * Der Lauf selbst steckt in BulkRunner (App-Shell) und läuft beim Seitenwechsel weiter;
 * diese Karte schickt nur die Anfrage und zeigt den gemeinsamen Zustand.
 * timeClass: nur diese Zeitkontrolle (z. B. aus dem Stats-Tab); title/hint für andere Orte.
 */
export default function BulkAnalysis({
  timeClass,
  title = "Analyze my games",
  hint,
  defaultRange,
  autoStart,
  onAutoStart,
}: {
  timeClass?: TimeClass;
  title?: string;
  hint?: React.ReactNode;
  defaultRange?: Range;
  /** Startet einmal, sobald die Engine verfügbar und ein Account vorhanden ist (nie während ein Lauf aktiv ist) */
  autoStart?: boolean;
  /** Called once when autoStart actually starts the run */
  onAutoStart?: () => void;
} = {}) {
  const router = useRouter();
  const mainAccount = useAtomValue(mainAccountAtom);
  const { running, status, done, total, gameProgress, eta, planned: plannedCount } = useAtomValue(bulkStateAtom);
  const setRequest = useSetAtom(bulkRequestAtom);
  const setStop = useSetAtom(bulkStopAtom);

  const [range, setRange] = useState<Range>(defaultRange ?? "25");
  const [modeId, setModeId] = useAtom(bulkModeAtom);
  const mode = BULK_MODES.find((m) => m.id === modeId) ?? BULK_MODES[1];
  const { depth, criticalDepth } = mode;
  const [skipDone, setSkipDone] = useState(true);
  const engineReady = isNativeEngineAvailable();

  const start = () => {
    if (!mainAccount || running) return;
    setRequest({
      range,
      timeClass,
      depth,
      criticalDepth,
      skipDone,
      modeLabel: mode.label,
      secondsPerGame: mode.secondsPerGame,
      href: router.asPath,
    });
  };

  const autoStarted = useRef(false);
  useEffect(() => {
    if (!autoStart || autoStarted.current || running || !engineReady || !mainAccount) return;
    autoStarted.current = true;
    onAutoStart?.();
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, engineReady, mainAccount, running]);

  const stop = () => setStop((n) => n + 1);

  const overall = total ? ((done + gameProgress / 100) / total) * 100 : 0;

  return (
    <Box
      p={2.5}
      sx={{
        background: "var(--ca-panel)",
        boxShadow: "0 4px 0 0 var(--ca-shadow)", border: "1px solid var(--ca-border)",
        borderRadius: 2,
      }}
    >
      <Stack direction="row" alignItems="center" gap={1.2} mb={1.5}>
        <Icon icon="mdi:lightning-bolt" color="#81b64c" height={26} />
        <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem">
          {title}
        </Typography>
      </Stack>
      {hint && (
        <Typography fontSize="0.88rem" sx={{ opacity: 0.8 }} mt={-0.5} mb={1.5}>
          {hint}
        </Typography>
      )}

      {!mainAccount ? (
        <Typography sx={{ opacity: 0.8 }}>
          Link your Chess.com account first ({isPhone() ? "under More" : "bottom left"}).
        </Typography>
      ) : (
        <Stack gap={1.5}>
          <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center">
            <Select
              size="small"
              value={range}
              onChange={(e) => setRange(e.target.value as Range)}
              disabled={running}
            >
              {RANGES.map((r) => (
                <MenuItem key={r.value} value={r.value}>
                  {r.label}
                </MenuItem>
              ))}
            </Select>
            <Select
              size="small"
              value={mode.id}
              onChange={(e) => setModeId(e.target.value)}
              disabled={running}
              renderValue={() => `${mode.label} (${describeDepth(depth, criticalDepth)})`}
            >
              {BULK_MODES.map((m) => (
                <MenuItem key={m.id} value={m.id} sx={{ display: "block" }}>
                  <Typography fontWeight={700} fontSize="0.92rem">
                    {m.label}
                  </Typography>
                  <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }}>
                    {m.description} ~{formatDuration(m.secondsPerGame)} per game
                  </Typography>
                </MenuItem>
              ))}
            </Select>
            <FormControlLabel
              control={
                <Checkbox
                  checked={skipDone}
                  onChange={(e) => setSkipDone(e.target.checked)}
                  disabled={running}
                />
              }
              label="Skip games already analyzed this well or better"
            />
            <Box flexGrow={1} />
            {running ? (
              <Button
                variant="outlined"
                onClick={stop}
                startIcon={<Icon icon="mdi:stop" />}
              >
                Stop
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={start}
                disabled={!engineReady}
                startIcon={<Icon icon="mdi:play" />}
              >
                {engineReady ? "Start analysis" : "Engine unavailable"}
              </Button>
            )}
          </Stack>

          {!engineReady && (
            <Typography role="alert" color="error" fontSize="0.88rem">
              {NATIVE_ENGINE_MISSING}
            </Typography>
          )}

          {mode.secondsPerGame >= 12 && !running && (
            <Stack
              direction="row"
              gap={1}
              alignItems="center"
              sx={{ color: "warning.main" }}
            >
              <Icon icon="mdi:clock-alert-outline" height={20} />
              <Typography fontSize="0.88rem">
                {mode.label} takes a while: roughly{" "}
                {formatDuration(mode.secondsPerGame)} per game
                {range === "year" || range === "100" || range === "3months"
                  ? ", so this range can take many hours"
                  : ""}
                .
              </Typography>
            </Stack>
          )}

          {running && plannedCount && plannedCount.upgrades > 0 && (
            <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>
              {plannedCount.todo - plannedCount.upgrades} new ·{" "}
              {plannedCount.upgrades} re-analyzed more deeply
            </Typography>
          )}

          {(running || status) && (
            <Box>
              <Stack direction="row" justifyContent="space-between" mb={0.6}>
                <Typography fontSize="0.9rem">{status}</Typography>
                {running && total > 0 && (
                  <Typography fontSize="0.85rem" sx={{ opacity: 0.75 }}>
                    {done}/{total}
                    {` · ~${formatDuration(eta ?? (total - done) * mode.secondsPerGame)} left`}
                  </Typography>
                )}
              </Stack>
              {running && total > 0 && (
                <LinearProgress
                  variant="determinate"
                  value={overall}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              )}
            </Box>
          )}

          <Typography fontSize="0.8rem" sx={{ opacity: 0.6 }}>
            Runs locally with native Stockfish 19. It keeps running in the
            background if you switch pages ({isPhone() ? "progress shows above the navigation" : "progress shows in the sidebar"}). &quot;Critical&quot; moves are the ones the first pass flags
            (mistakes, blunders, missed wins, great moves); only those positions
            are searched deeper.
          </Typography>
        </Stack>
      )}
    </Box>
  );
}
