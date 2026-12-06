import { useRef, useState } from "react";
import { Button, ButtonGroup, ListItemText, Menu, MenuItem } from "@mui/material";
import { Icon } from "@/components/icon";
import { SYNC_RANGES, SyncRange } from "./useSyncGames";

/** Synchronisieren + Pfeil-Menü für größere Zeiträume */
export default function SyncButton({
  syncing,
  onSync,
}: {
  syncing: boolean;
  onSync: (range: SyncRange) => void;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <ButtonGroup ref={anchor} variant="outlined" size="small" disabled={syncing}>
        <Button
          onClick={() => onSync("recent")}
          startIcon={<Icon icon="mdi:sync" className={syncing ? "ca-spin" : undefined} />}
          sx={{
            "& .ca-spin": { animation: "ca-spin 1s linear infinite" },
            "@keyframes ca-spin": { to: { transform: "rotate(360deg)" } },
          }}
          title="Fetch your latest Chess.com games into the database"
        >
          {syncing ? "Syncing…" : "Sync Chess.com"}
        </Button>
        <Button onClick={() => setOpen(true)} title="Sync more games" sx={{ px: 0.5, minWidth: 0 }}>
          <Icon icon="mdi:chevron-down" height={18} />
        </Button>
      </ButtonGroup>

      <Menu
        anchorEl={anchor.current}
        open={open}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {SYNC_RANGES.map((r) => (
          <MenuItem
            key={r.value}
            onClick={() => {
              setOpen(false);
              onSync(r.value);
            }}
          >
            <ListItemText primary={r.label} secondary={r.sub} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
