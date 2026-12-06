import { atomWithStorage } from "jotai/utils";

/** Verknüpfter Hauptaccount (leer = keiner) */
// getOnInit: gespeicherten Account sofort beim Start lesen (bleibt über Neustarts
// erhalten, ohne kurz den "Link your account"-Screen zu zeigen)
export const mainAccountAtom = atomWithStorage<string>(
  "mainChessComAccount",
  "",
  undefined,
  { getOnInit: true }
);

/**
 * Brett-Ausrichtung aus Sicht des Hauptaccounts.
 * true = Weiß unten, false = Schwarz unten, undefined = Hauptaccount spielt nicht mit.
 */
export const getMainAccountOrientation = (
  pgn: string,
  mainAccount: string | null | undefined
): boolean | undefined => {
  const account = mainAccount?.trim().toLowerCase();
  if (!account) return undefined;

  const header = (name: string) =>
    pgn.match(new RegExp(`\\[${name} "(.*?)"\\]`))?.[1]?.trim().toLowerCase();

  if (header("Black") === account) return false;
  if (header("White") === account) return true;
  return undefined;
};

/** Own accounts from Settings (today only the linked Chess.com name; add more names here if Settings ever stores several) */
export const ownAccounts = (...names: (string | null | undefined)[]): string[] =>
  names.flatMap((n) => (n?.trim() ? [n.trim().toLowerCase()] : []));

/**
 * Which side of a game belongs to one of the own accounts (case-insensitive), undefined = not an own game.
 * Games without a linked account are never "own": callers pass at least one name.
 */
export const ownColor = (
  game: { white: { name?: string }; black: { name?: string } },
  accounts: string[]
): "white" | "black" | undefined => {
  const w = game.white.name?.trim().toLowerCase();
  const b = game.black.name?.trim().toLowerCase();
  return w && accounts.includes(w) ? "white" : b && accounts.includes(b) ? "black" : undefined;
};

export const isOwnGame = (game: Parameters<typeof ownColor>[0], accounts: string[]) => !!ownColor(game, accounts);
