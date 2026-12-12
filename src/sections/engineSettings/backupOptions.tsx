import { Icon } from "@/components/icon";
import {
  applyAssetPack,
  applyBackup,
  BackupData,
  backupFileName,
  collectBackup,
  decodeBackup,
  encodeBackup,
  ImportMode,
} from "@/lib/backup";
import { getDesktopBridge } from "@/lib/desktop";
import { isAndroidApp } from "@/lib/phone";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  LinearProgress,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";

type Busy = { label: string; fraction?: number } | null;

const errText = (e: unknown) =>
  e instanceof Error ? e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "") : String(e);

function ProgressLine({ busy }: { busy: Busy }) {
  if (!busy) return null;
  return (
    <Box sx={{ mt: 1.5 }}>
      <Typography variant="body2">{busy.label}…</Typography>
      <LinearProgress
        variant={busy.fraction === undefined ? "indeterminate" : "determinate"}
        value={(busy.fraction ?? 0) * 100}
        sx={{ mt: 0.5, height: 6, borderRadius: 3 }}
      />
    </Box>
  );
}

function Card({ icon, color, title, text, children }: { icon: string; color: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <Box sx={{ p: 2, borderRadius: 1, border: 1, borderColor: "divider", bgcolor: "action.hover" }}>
      <Stack direction="row" gap={1.5} alignItems="flex-start">
        <Box sx={{ color, lineHeight: 0, mt: 0.25 }}>
          <Icon icon={icon} height={30} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography fontWeight={700}>{title}</Typography>
          <Typography variant="body2" sx={{ mb: 1.5 }}>{text}</Typography>
          {children}
        </Box>
      </Stack>
    </Box>
  );
}

/** Settings -> Backup: one file with all games, analyses, training progress and settings (desktop only) */
export default function BackupOptions() {
  const bridge = getDesktopBridge()?.backup;
  const android = isAndroidApp();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState("");
  const [savedTo, setSavedTo] = useState("");
  const [preview, setPreview] = useState<{ name: string; data: BackupData; current: BackupData["counts"] } | null>(null);
  const [mode, setMode] = useState<ImportMode>("merge");

  if (!bridge) return <Typography variant="body2">Backups are available in the app.</Typography>;

  const progress = (label: string, fraction?: number) => setBusy({ label, fraction });

  const exportNow = async () => {
    setError("");
    setSavedTo("");
    try {
      const data = await collectBackup(progress);
      progress("Packing file", 0.6);
      const { bytes, gzip } = await encodeBackup(data);
      progress("Saving", 0.9);
      const path = await bridge.save(bytes, backupFileName(gzip));
      if (path) setSavedTo(path);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
    }
  };

  const chooseFile = async () => {
    setError("");
    setSavedTo("");
    try {
      progress("Opening file");
      const file = await bridge.open();
      if (!file) return;
      progress("Checking backup");
      const data = await decodeBackup(file.bytes);
      progress("Counting current data");
      const current = (await collectBackup()).counts;
      setMode("merge");
      setPreview({ name: file.name, data, current });
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
    }
  };

  const importNow = async () => {
    if (!preview) return;
    setError("");
    try {
      // Safety copy of the current data first; without it nothing is written
      progress("Saving a safety copy of the current data", 0.05);
      const { bytes, gzip } = await encodeBackup(await collectBackup());
      const safety = await bridge.auto(bytes, backupFileName(gzip));
      try {
        await applyBackup(preview.data, mode, progress);
      } catch (e) {
        throw new Error(`${errText(e)} A copy of your data before the import is in ${safety}`);
      }
      progress("Restarting");
      if (!(await applyAssetPack(preview.data).catch(() => false))) window.location.reload();
    } catch (e) {
      setError(errText(e));
      setBusy(null);
    }
  };

  const rows: [string, keyof BackupData["counts"]][] = [
    ["Games", "games"],
    ["Analyzed games", "analyzedGames"],
    ["Progress and settings entries", "settings"],
    ["Images (background, coach)", "images"],
  ];
  const d = preview?.data;

  return (
    <>
      <Card
        icon="ri:save-3-line"
        color="success.main"
        title="Export backup"
        text={`Saves all games with their analyses, training progress, repertoire, weaknesses and settings in one file. Use it to move to another ${android ? "device" : "PC"} or keep a copy.${android ? " The Windows app reads the same file." : ""}`}
      >
        <Button variant="contained" onClick={exportNow} disabled={!!busy}>
          Export backup
        </Button>
        {savedTo && (
          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
            <Typography variant="body2" sx={{ wordBreak: "break-all" }}>Saved to {savedTo}</Typography>
            <Button size="small" color="inherit" onClick={() => bridge.show(savedTo)}>
              {android ? "Share" : "Show in folder"}
            </Button>
          </Stack>
        )}
      </Card>

      <Card
        icon="material-symbols:upload"
        color="info.main"
        title="Restore from backup"
        text="Open a backup file. You see what it contains and choose Merge or Replace before anything changes."
      >
        <Button variant="outlined" onClick={chooseFile} disabled={!!busy}>
          Choose backup file
        </Button>
      </Card>

      {!preview && <ProgressLine busy={busy} />}
      {error && !preview && <Alert severity="error">{error}</Alert>}

      <Dialog open={!!preview} onClose={() => !busy && setPreview(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Restore {preview?.name}</DialogTitle>
        {preview && d && (
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Made {d.createdAt ? new Date(d.createdAt).toLocaleString() : "at an unknown time"} with app version {d.appVersion}.
            </Typography>
            <Table size="small" sx={{ mb: 2 }}>
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell align="right">In backup</TableCell>
                  <TableCell align="right">{android ? "On this phone" : "On this PC"}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(([label, k]) => (
                  <TableRow key={k}>
                    <TableCell>{label}</TableCell>
                    <TableCell align="right">{d.counts[k]}</TableCell>
                    <TableCell align="right">{preview.current[k]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <RadioGroup value={mode} onChange={(e) => setMode(e.target.value as ImportMode)}>
              <FormControlLabel
                value="merge"
                control={<Radio />}
                disabled={!!busy}
                label={
                  <Box>
                    <Typography fontWeight={700}>Merge (recommended)</Typography>
                    <Typography variant="body2">
                      Keeps everything here and adds what is new. For the same game the deeper or newer analysis wins; for progress the higher value wins. Your settings stay.
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: "flex-start", mb: 1, "& .MuiRadio-root": { pt: 0.5 } }}
              />
              <FormControlLabel
                value="replace"
                control={<Radio color="error" />}
                disabled={!!busy}
                label={
                  <Box>
                    <Typography fontWeight={700}>Replace</Typography>
                    <Typography variant="body2">Deletes all games, progress and settings here and uses the backup instead.</Typography>
                  </Box>
                }
                sx={{ alignItems: "flex-start", "& .MuiRadio-root": { pt: 0.5 } }}
              />
            </RadioGroup>
            {mode === "replace" && (
              <Alert severity="warning" icon={<Icon icon="mdi:alert-circle-outline" />} sx={{ mt: 1.5 }}>
                {`Replace removes ${preview.current.games} games and all progress on this ${android ? "phone" : "PC"}. A safety copy is saved first (in ${android ? "Downloads/Chess Analyzer" : "the app's backups folder"}), so you can go back.`}
              </Alert>
            )}
            <ProgressLine busy={busy} />
            {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>}
          </DialogContent>
        )}
        <DialogActions>
          <Button color="inherit" onClick={() => setPreview(null)} disabled={!!busy}>
            Cancel
          </Button>
          <Button variant="contained" color={mode === "replace" ? "error" : "primary"} onClick={importNow} disabled={!!busy}>
            {mode === "replace" ? "Replace all data" : "Merge into my data"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
