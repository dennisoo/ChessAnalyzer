import type { ReactNode } from "react";
import { GameEval } from "./eval";

export interface Game {
  id: number;
  pgn: string;
  event?: string;
  site?: string;
  date?: string;
  round?: string;
  white: Player;
  black: Player;
  result?: string;
  eval?: GameEval;
  termination?: string;
  timeControl?: string;
}

export interface Player {
  name: string;
  rating?: number;
  avatarUrl?: string;
  /** Custom avatar element (wins over avatarUrl), e.g. the coach face */
  avatar?: ReactNode;
  /** Live clock element (wins over the PGN [%clk] clock), e.g. in Play */
  clock?: ReactNode;
  title?: string;
}

export interface LoadedGame {
  id: string;
  pgn: string;
  date?: string;
  white: Player;
  black: Player;
  result?: string;
  timeControl?: string;
  movesNb?: number;
  url?: string;
}
