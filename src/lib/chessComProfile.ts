import { useQuery } from "@tanstack/react-query";
import { ccFetch, isMainAccount, loadWithFallback } from "@/lib/chessComHistory";

// Profil + Statistik aus der öffentlichen API

export interface PlayerProfile {
  username: string;
  avatar?: string;
  /** ISO-Ländercode, z. B. "DE" */
  countryCode?: string;
  title?: string;
  league?: string;
  followers?: number;
  joined?: number;
  lastOnline?: number;
  status?: string;
}

// Gegner-Profile (Avatar, Flagge) ändern sich selten: 7 Tage in localStorage statt ein Request pro Gegner und Start
const OTHERS_KEY = "ccProfiles";
const OTHERS_TTL = 7 * 86400000;
const readOthers = (): Record<string, [PlayerProfile, number]> => {
  try {
    return JSON.parse(localStorage.getItem(OTHERS_KEY) ?? "{}");
  } catch {
    return {};
  }
};

export const getPlayerProfile = async (
  username: string
): Promise<PlayerProfile | null> => {
  const name = username.trim().toLowerCase();
  if (isMainAccount(name)) return fetchProfile(username);
  const others = readOthers();
  const hit = others[name];
  if (hit && Date.now() - hit[1] < OTHERS_TTL) return hit[0];
  const profile = await fetchProfile(username);
  const latest = readOthers(); // parallele Requests: nicht den Stand von vor dem await überschreiben
  // shortcut: ab 500 Einträgen nicht mehr speichern, bei Bedarf Eviction ergänzen
  if (profile && Object.keys(latest).length < 500) {
    try {
      localStorage.setItem(OTHERS_KEY, JSON.stringify({ ...latest, [name]: [profile, Date.now()] }));
    } catch {
      // Speicher voll
    }
  }
  return profile;
};

const fetchProfile = (username: string): Promise<PlayerProfile | null> =>
  loadWithFallback("profile", username, async () => {
    const res = await ccFetch(
      `https://api.chess.com/pub/player/${encodeURIComponent(username.trim().toLowerCase())}`
    );
    if (res.status >= 500) throw new Error("Chess.com unavailable");
    if (!res.ok) return null;
    const d = await res.json();
    return {
      username: d.username,
      avatar: typeof d.avatar === "string" ? d.avatar : undefined,
      countryCode:
        typeof d.country === "string" ? d.country.split("/").pop() : undefined,
      title: d.title,
      league: d.league,
      followers: d.followers,
      joined: d.joined,
      lastOnline: d.last_online,
      status: d.status,
    };
  });

/** Profil eines Spielers (gecacht, für Avatare + Flaggen in Listen) */
export const usePlayerProfile = (username?: string) =>
  useQuery({
    queryKey: ["CCProfile", username?.toLowerCase()],
    queryFn: () => getPlayerProfile(username!),
    enabled: !!username,
    staleTime: 1000 * 60 * 60,
  });

export interface TimeClassStats {
  rating?: number;
  best?: number;
  win: number;
  loss: number;
  draw: number;
}

export interface PlayerStats {
  rapid?: TimeClassStats;
  blitz?: TimeClassStats;
  bullet?: TimeClassStats;
  daily?: TimeClassStats;
  puzzlesHighest?: number;
  puzzleRushBest?: number;
}

const toStats = (d?: {
  last?: { rating: number };
  best?: { rating: number };
  record?: { win: number; loss: number; draw: number };
}): TimeClassStats | undefined =>
  d
    ? {
        rating: d.last?.rating,
        best: d.best?.rating,
        win: d.record?.win ?? 0,
        loss: d.record?.loss ?? 0,
        draw: d.record?.draw ?? 0,
      }
    : undefined;

export const getPlayerStats = async (username: string): Promise<PlayerStats> =>
  loadWithFallback(
    "stats",
    username,
    async () => {
      const res = await ccFetch(
        `https://api.chess.com/pub/player/${encodeURIComponent(username.trim().toLowerCase())}/stats`
      );
      if (res.status >= 500) throw new Error("Chess.com unavailable");
      if (!res.ok) return {};
      const d = await res.json();
      return {
        rapid: toStats(d.chess_rapid),
        blitz: toStats(d.chess_blitz),
        bullet: toStats(d.chess_bullet),
        daily: toStats(d.chess_daily),
        puzzlesHighest: d.tactics?.highest?.rating,
        puzzleRushBest: d.puzzle_rush?.best?.score,
      };
    },
    {}
  );
