import { useState } from "react";
import { useAtom } from "jotai";
import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Icon } from "@/components/icon";
import { mainAccountAtom } from "./states";
import { usePlayerProfile } from "@/lib/chessComProfile";
import { isPhone } from "@/lib/phone";

// 404 = nicht gefunden, 5xx/Timeout/Netz = Fehler -> "Could not reach"
const checkChessComUser = async (username: string): Promise<boolean> => {
  const res = await fetch(
    `https://api.chess.com/pub/player/${encodeURIComponent(
      username.trim().toLowerCase()
    )}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (res.status >= 500) throw new Error("Chess.com unavailable");
  return res.ok;
};

// Wie die Nav-Zeilen der Seitenleiste: gleiche Einrückung, Icon-Spalte 32px
const rowSx = {
  width: "100%",
  minHeight: 40,
  justifyContent: { xs: "center", md: "flex-start" },
  gap: 1.5,
  px: { xs: 0, md: 1.5 },
  borderLeft: "3px solid transparent",
  fontFamily: "var(--ca-heading-font)",
  fontWeight: 800,
  fontSize: "0.95rem",
  whiteSpace: "nowrap",
  color: "text.primary",
  overflow: "hidden",
  transition: "background-color 120ms",
  "&:hover": { backgroundColor: "var(--ca-hover)" },
};
const iconColSx = { width: 32, display: "flex", justifyContent: "center", flexShrink: 0 };

// Phone: full row in the "More" sheet, with the label
const phoneRowSx = { minHeight: 56, px: 2, gap: 2, justifyContent: "flex-start", fontSize: "1.05rem" };

export default function MainAccountButton() {
  const phone = isPhone();
  const [mainAccount, setMainAccount] = useAtom(mainAccountAtom);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  // Gleiche Query wie der Profil-Header auf Home (kein zweiter Request)
  const avatarUrl = usePlayerProfile(mainAccount || undefined).data?.avatar;

  const openDialog = () => {
    setInput(mainAccount ?? "");
    setError("");
    setOffline(false);
    setOpen(true);
  };

  const save = async () => {
    const username = input.trim();
    if (!username) return;
    setChecking(true);
    setError("");
    setOffline(false);
    try {
      if (!(await checkChessComUser(username))) {
        setError("Chess.com account not found.");
        return;
      }
      setMainAccount(username);
      setOpen(false);
    } catch {
      setError("Could not reach Chess.com. Check your connection.");
      setOffline(true);
    } finally {
      setChecking(false);
    }
  };

  const unlink = () => {
    setMainAccount("");
    setInput("");
    setOpen(false);
  };

  return (
    <>
      {mainAccount ? (
        <ButtonBase
          onClick={openDialog}
          sx={{ ...rowSx, ...(phone ? phoneRowSx : {}) }}
          title="Main account"
          aria-label={mainAccount}
        >
          <Box sx={iconColSx}>
            <Avatar
              src={avatarUrl ?? undefined}
              alt={mainAccount}
              variant="rounded"
              sx={{ width: 24, height: 24, borderRadius: "3px", fontSize: "0.8rem" }}
            >
              {mainAccount[0]?.toUpperCase()}
            </Avatar>
          </Box>
          <Typography
            noWrap
            fontWeight={700}
            fontSize="0.95rem"
            sx={{ display: phone ? "block" : { xs: "none", md: "block" }, minWidth: 0 }}
          >
            {mainAccount}
          </Typography>
        </ButtonBase>
      ) : (
        <Tooltip title="Link account" placement="right">
          <ButtonBase
            onClick={openDialog}
            aria-label="Link account"
            sx={{ ...rowSx, gap: 1, px: { xs: 0, md: 1 }, ...(phone ? phoneRowSx : {}) }}
          >
            <Box sx={iconColSx}>
              <Icon icon="mdi:account-plus" height={24} color="var(--ca-accent)" />
            </Box>
            <Box
              component="span"
              sx={{
                display: phone ? "block" : { xs: "none", md: "block" },
                fontSize: phone ? "1.05rem" : "0.9rem",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
              }}
            >
              Link account
            </Box>
          </ButtonBase>
        </Tooltip>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Main Chess.com account</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Your games will always load from this account, and the board is
            automatically flipped to your side.
          </Typography>
          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <TextField
              autoFocus
              fullWidth
              label="Chess.com username"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              error={!!error}
              helperText={error || " "}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          {mainAccount && (
            <Button color="error" onClick={unlink} sx={{ mr: "auto" }}>
              Unlink
            </Button>
          )}
          <Button variant="outlined" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          {offline && (
            <Button
              variant="text"
              onClick={() => {
                setMainAccount(input.trim());
                setOpen(false);
              }}
            >
              Link anyway
            </Button>
          )}
          <Button
            variant="contained"
            onClick={save}
            disabled={!input.trim() || checking}
          >
            {checking ? <CircularProgress size={20} color="inherit" /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
