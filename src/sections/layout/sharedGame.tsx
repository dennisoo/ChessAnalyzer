import { Alert, Snackbar } from "@mui/material";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { chessComId } from "@/lib/gameKeys";
import { fetchLichessGame } from "@/lib/lichess";
import { getArchiveGames, getArchiveUrls } from "@/lib/chessComHistory";
import { parseSharedText } from "@/lib/sharedGame";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useAtomValue } from "jotai";

const MONTHS = 12;
const SHARE_PGN = "In Chess.com, share the PGN of the game instead of the link.";

const loadSharedPgn = async (text: string, account: string): Promise<string> => {
  const shared = parseSharedText(text);
  if (!shared) throw new Error("No chess game found in the shared text. Share a PGN, or a link to a game.");
  if ("pgn" in shared) return shared.pgn;
  if ("lichess" in shared) {
    const pgn = await fetchLichessGame(shared.lichess);
    if (typeof pgn === "string") return pgn;
    throw new Error("Could not load this game from Lichess. Check your connection and that the link points to a game.");
  }
  // Chess.com has no public API for a single game, so look it up in the player's own games
  if (!account) throw new Error(`Chess.com links only work for your own games. Link your account first. ${SHARE_PGN}`);
  const months = (await getArchiveUrls(account, true)).slice(-MONTHS).reverse();
  for (const [i, month] of months.entries()) {
    const found = (await getArchiveGames(month, i === 0)).find(
      (g) => [g.url, g.pgn].some((s) => chessComId(s) === shared.chessCom)
    );
    if (found) return found.pgn;
  }
  throw new Error(`This game is not among the games of ${account} from the last ${MONTHS} months. ${SHARE_PGN}`);
};

/** Android: /?shared=<text> from the share sheet (MainActivity.java) becomes /?pgn=<game> */
export default function SharedGame() {
  const router = useRouter();
  const account = useAtomValue(mainAccountAtom);
  const { shared } = router.query;
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    if (typeof shared !== "string" || !shared) return;
    let stale = false;
    setMessage({ text: "Opening the shared game…" });
    loadSharedPgn(shared, account.trim())
      .then((pgn) => {
        if (stale) return;
        setMessage(null);
        router.replace({ pathname: "/", query: { pgn } });
      })
      .catch((e) => !stale && setMessage({ text: e instanceof Error ? e.message : String(e), error: true }));
    return () => {
      stale = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- router changes identity on every navigation
  }, [shared, account]);

  return (
    <Snackbar
      open={!!message}
      onClose={(_, reason) => reason !== "clickaway" && setMessage(null)}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Alert
        variant="filled"
        severity={message?.error ? "error" : "info"}
        onClose={message?.error ? () => setMessage(null) : undefined}
      >
        {message?.text}
      </Alert>
    </Snackbar>
  );
}
