import { AssetPackMode, AssetPackStatus, getDesktopBridge } from "@/lib/desktop";
import { Box, Button, MenuItem, Select, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import RemoveButton from "./removeButton";

const MODES: { value: AssetPackMode; label: string; hint: string }[] = [
  { value: "off", label: "Off", hint: "Built-in icons, pieces, sounds and fonts." },
  { value: "partial", label: "Board only", hint: "Pieces, sounds, move and game-over icons and the theme background from the pack; menus, icons and fonts stay built-in." },
  { value: "full", label: "Full look", hint: "Every asset the pack contains." },
];

/** Asset-Packs (nur Desktop): automatisch aus dem Ordner asset-packs/ erkannt, Modus Off / Board only / Full */
export default function AssetPackOptions() {
  const pack = getDesktopBridge()?.assetPack;
  const [status, setStatus] = useState<AssetPackStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    pack?.status().then(setStatus).catch(() => setStatus(null));
  }, [pack]);

  if (!pack || !status) return null;

  const activeId = status.active?.id ?? status.packs[0]?.id ?? null;
  const mode: AssetPackMode = status.active?.mode ?? "off";
  const current = status.packs.find((p) => p.id === activeId);

  // Bei Erfolg lädt der Hauptprozess die Seite neu
  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "") : String(e));
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
        <Typography variant="subtitle2">Asset pack</Typography>
        {pack.openFolder && (
          <Button size="small" variant="text" color="inherit" onClick={() => run(pack.openFolder!)}>
            Open asset-packs folder
          </Button>
        )}
      </Stack>

      {status.packs.length === 0 ? (
        <Typography variant="body2" sx={{ mt: 1 }}>
          {pack.importZip
            ? "Optional: your own pieces, sounds and icons. Pick a ZIP of a pack folder with a manifest.json."
            : `No pack found. Put a folder with a manifest.json into ${status.folder} and reopen settings.`}
        </Typography>
      ) : (
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" sx={{ mt: 1 }}>
          {status.packs.length > 1 && (
            <Select
              size="small"
              value={activeId ?? ""}
              onChange={(e) => run(() => pack.set(e.target.value, mode === "off" ? "partial" : mode))}
            >
              {status.packs.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </Select>
          )}
          <ToggleButtonGroup
            size="small"
            exclusive
            value={mode}
            onChange={(_, v: AssetPackMode | null) => v && v !== mode && run(() => pack.set(activeId, v))}
            aria-label={`Asset pack mode${current ? ` for ${current.name}` : ""}`}
          >
            {MODES.filter((m) => m.value !== "partial" || current?.hasPartial).map((m) => (
              <ToggleButton key={m.value} value={m.value} sx={{ px: 2, textTransform: "none", fontWeight: 700 }}>
                {m.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      )}

      {pack.importZip && (
        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 1.5 }}>
          <Button variant="outlined" color="inherit" onClick={() => run(pack.importZip!)}>
            Import asset pack
          </Button>
          {current && <RemoveButton name={current.name} onRemove={() => run(() => pack.remove!(current.id))} />}
        </Stack>
      )}

      <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>
        {current && mode !== "off" ? `${current.name}: ` : ""}
        {MODES.find((m) => m.value === mode)?.hint}
      </Typography>
      {error && (
        <Typography variant="body2" color="error">
          {error}
        </Typography>
      )}
    </Box>
  );
}
