import Slider from "@/components/slider";
import { EngineName } from "@/types/enums";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Grid2 as Grid,
  Box,
  Stack,
  ButtonBase,
  Divider,
} from "@mui/material";
import {
  engineNameAtom,
  engineDepthAtom,
  engineMultiPvAtom,
  engineWorkersNbAtom,
} from "../analysis/states";
import ArrowOptions from "./arrowOptions";
import CoachOptions from "./coachOptions";
import { useAtomLocalStorage } from "@/hooks/useAtomLocalStorage";
import { useEffect, useState } from "react";
import { getDesktopBridge } from "@/lib/desktop";
import { useAtom } from "jotai";
import { BOARD_COLORS, BoardColorName, boardColorAtom, pieceSetAtom } from "@/components/board/states";
import Image from "next/image";
import { APP_THEMES, AppThemeName, appThemeAtom } from "../layout/themes";
import {
  DEFAULT_ENGINE,
  PIECE_SETS,
  getPieceImageUrl,
} from "@/constants";
import { getRecommendedWorkersNb } from "@/lib/engine/worker";
import DebugTestOnboarding from "../onboarding/debugTestButton"; // DEBUG: test onboarding
import ExportFeaturesButton from "../home/weaknesses/exportFeaturesButton";
import ReviewModePicker from "./reviewModePicker";
import AssetPackOptions from "./assetPackOptions";
import BackupOptions from "./backupOptions";
import UpdateOptions from "./updateOptions";
import { NATIVE_ENGINE_MISSING, isNativeEngineAvailable } from "@/hooks/useEngine";

interface Props {
  open: boolean;
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mt: 1 }}>{title}</Typography>
      <Divider sx={{ mb: 1.5 }} />
      <Stack gap={1.5}>{children}</Stack>
    </Box>
  );
}

function Tile({ selected, label, onClick, children }: { selected: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={selected}
      sx={{
        flexDirection: "column",
        gap: 0.6,
        p: 0.8,
        borderRadius: 1.5,
        border: 2,
        borderColor: selected ? "primary.main" : "divider",
        "&:hover": { backgroundColor: "var(--ca-hover)" },
      }}
    >
      {children}
      <Typography variant="caption" fontWeight={selected ? 700 : 500}>{label}</Typography>
    </ButtonBase>
  );
}

export default function EngineSettingsDialog({ open, onClose }: Props) {
  const [depth, setDepth] = useAtomLocalStorage(
    "engine-depth",
    engineDepthAtom
  );
  const [multiPv, setMultiPv] = useAtomLocalStorage(
    "engine-multi-pv",
    engineMultiPvAtom
  );
  const [, setEngineName] = useAtomLocalStorage(
    "engine-name",
    engineNameAtom
  );
  const [boardColor, setBoardColor] = useAtom(boardColorAtom);
  const [themeName, setThemeName] = useAtom(appThemeAtom);
  const boardPreview = BOARD_COLORS[boardColor] ?? BOARD_COLORS.green;
  const [pieceSet, setPieceSet] = useAtom(pieceSetAtom);
  const [engineWorkersNb, setEngineWorkersNb] = useAtom(engineWorkersNbAtom);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const deleteAll = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      const bridge = getDesktopBridge();
      if (bridge?.clearAllData) {
        await bridge.clearAllData(); // lädt die Seite selbst neu
        return;
      }
      window.localStorage.clear();
      window.sessionStorage.clear();
      const dbs = (await indexedDB.databases?.()) ?? [];
      await Promise.all(
        dbs.map(
          (db) =>
            new Promise<void>((resolve) => {
              if (!db.name) return resolve();
              const req = indexedDB.deleteDatabase(db.name);
              req.onsuccess = req.onerror = req.onblocked = () => resolve();
            })
        )
      );
      window.location.href = "/";
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : String(e));
      setDeleting(false);
    }
  };


  // Desktop-App: einmalig auf die native Engine umstellen (auch wenn vorher
  // eine WASM-Engine gespeichert war); danach bleibt die eigene Wahl
  useEffect(() => {
    const MIGRATION_KEY = "engine-native-default-v2";
    if (DEFAULT_ENGINE !== EngineName.Stockfish19Native) return;
    try {
      if (window.localStorage.getItem(MIGRATION_KEY)) return;
      window.localStorage.setItem(MIGRATION_KEY, "1");
      // Direkt speichern: sonst liest ein zweiter Effekt-Durchlauf (StrictMode)
      // den alten Wert wieder ein und überschreibt die Umstellung
      window.localStorage.setItem(
        "engine-name",
        JSON.stringify(EngineName.Stockfish19Native)
      );
    } catch {
      return;
    }
    setEngineName(EngineName.Stockfish19Native);
  }, [setEngineName]);


  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle variant="h5" sx={{ paddingBottom: 1 }}>
        Settings
      </DialogTitle>
      <DialogContent sx={{ paddingBottom: 0 }}>
        <Section title="Appearance">
          <Typography fontWeight={700}>Theme</Typography>
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            {(Object.keys(APP_THEMES) as AppThemeName[]).map((name) => {
              const t = APP_THEMES[name];
              return (
                <Tile key={name} selected={name === themeName} label={t.label} onClick={() => setThemeName(name)}>
                  <Box sx={{ width: 96, height: 56, borderRadius: 1, display: "flex", overflow: "hidden", background: t.background }}>
                    <Box sx={{ width: "30%", background: t.panel }} />
                    <Stack flexGrow={1} p={0.8} gap={0.6} justifyContent="center">
                      <Box sx={{ height: 6, borderRadius: 1, background: t.panelAlt }} />
                      <Box sx={{ height: 6, width: "60%", borderRadius: 1, background: t.accent }} />
                    </Stack>
                  </Box>
                </Tile>
              );
            })}
          </Stack>

          <Typography fontWeight={700} mt={1}>Board colors</Typography>
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            {(Object.keys(BOARD_COLORS) as BoardColorName[]).map((name) => {
              const c = BOARD_COLORS[name];
              return (
                <Tile key={name} selected={name === boardColor} label={c.label} onClick={() => setBoardColor(name)}>
                  <Box sx={{ width: 56, height: 56, borderRadius: 0.5, overflow: "hidden", display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
                    {Array.from({ length: 16 }, (_, i) => (
                      <Box key={i} sx={{ background: (Math.floor(i / 4) + i) % 2 ? c.dark : c.light }} />
                    ))}
                  </Box>
                </Tile>
              );
            })}
          </Stack>

          <Typography fontWeight={700} mt={1}>Pieces</Typography>
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            {PIECE_SETS.map((name) => (
              <Tile key={name} selected={name === pieceSet} label={name} onClick={() => setPieceSet(name)}>
                <Box sx={{ display: "flex", background: boardPreview.light, borderRadius: 0.5, overflow: "hidden" }}>
                  {["wN", "bQ"].map((code, i) => (
                    <Box key={code} sx={{ background: i ? boardPreview.dark : boardPreview.light, lineHeight: 0 }}>
                      <Image src={getPieceImageUrl(name, code)} alt={name} width={36} height={36} />
                    </Box>
                  ))}
                </Box>
              </Tile>
            ))}
          </Stack>

          <ArrowOptions />
          <CoachOptions />
        </Section>

        <Section title="Engine and analysis">
          <Typography variant="body2">
            All analysis runs on the desktop app&apos;s native Stockfish 19.
            {!isNativeEngineAvailable() && (
              <Typography component="span" color="error" display="block" mt={0.5}>
                {NATIVE_ENGINE_MISSING}
              </Typography>
            )}
          </Typography>
          <Typography fontWeight={700}>Game analysis depth</Typography>
          <ReviewModePicker />
          <Grid container justifyContent="center" alignItems="center" spacing={3}>
            <Slider label="Live analysis depth" value={depth} setValue={setDepth} min={10} max={30} marksFilter={2} />
            <Slider label="Number of lines" value={multiPv} setValue={setMultiPv} min={2} max={6} marksFilter={1} size={6} />
            <Grid container justifyContent="center" alignItems="center" size={{ xs: 12, md: 11 }}>
              <Slider
                label="Number of threads"
                value={engineWorkersNb}
                setValue={setEngineWorkersNb}
                min={1}
                max={12}
                marksFilter={1}
                infoContent={
                  <>
                    More threads means faster analysis, but only if your device
                    can handle them, otherwise it may have the opposite effect.
                    The estimated optimal value for your device is{" "}
                    {getRecommendedWorkersNb()}. Due to privacy restrictions in
                    some browsers, this value might be underestimated. Don't
                    hesitate to try different values to find the best one for your
                    device.
                  </>
                }
              />
            </Grid>
          </Grid>
        </Section>

        <AssetPackOptions />
        <Box sx={{ mt: 4 }}>
          <Section title="Backup">
            <BackupOptions />
          </Section>
        </Box>
        <Box sx={{ mt: 4 }}>
          <Section title="Updates and about">
            <UpdateOptions />
          </Section>
        </Box>
        {process.env.NODE_ENV !== "production" && <DebugTestOnboarding onStart={onClose} />}{/* DEBUG: test onboarding, dev builds only */}
        <ExportFeaturesButton />
        <Box
          sx={{
            mt: 4,
            p: 2,
            border: 1,
            borderColor: "error.main",
            borderRadius: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography variant="subtitle2" color="error">
              Danger zone
            </Typography>
            <Typography variant="body2">
              Permanently delete all saved data and start like a fresh install.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setConfirmOpen(true)}
          >
            Delete all saved data
          </Button>
        </Box>
      </DialogContent>
      <Dialog
        open={confirmOpen}
        onClose={() => !deleting && setConfirmOpen(false)}
      >
        <DialogTitle>Delete all saved data?</DialogTitle>
        <DialogContent>
          <Typography>
            This permanently deletes all saved games and analyses, puzzle and
            training progress, cached chess.com data, the linked account, and
            all settings, themes, custom coach and background images. This
            cannot be undone.
          </Typography>
          {deleteError && (
            <Typography color="error" sx={{ mt: 2 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            disabled={deleting}
            onClick={() => setConfirmOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={deleteAll}
          >
            {deleting ? "Deleting…" : "Delete everything"}
          </Button>
        </DialogActions>
      </Dialog>
      <DialogActions sx={{ m: 1 }}>
        {/* Lizenzhinweis (AGPL-3.0) */}
        <Typography
          component="a"
          href="https://github.com/dennisoo/ChessAnalyzer"
          target="_blank"
          rel="noopener noreferrer"
          fontSize="0.75rem"
          sx={{ mr: "auto", ml: 1, opacity: 0.55, color: "inherit" }}
        >
          Chess Analyzer (AGPL-3.0, based on Chesskit). Not affiliated with Chess.com or Lichess.
        </Typography>
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
