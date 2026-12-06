export interface Trap {
  id: string;
  name: string;
  family?: string;
  /** SAN moves from the start position */
  moves: string[];
  /** Side that falls for the trap */
  victim: "w" | "b";
  explanation?: string;
}

export interface TrapGame {
  id: number;
  color: "white" | "black";
  sans: string[];
}

export interface FallenTrap {
  trap: Trap;
  gameIds: number[];
}

/** Traps the user fell for: game starts with the trap line and the user played the victim side. Most frequent first. */
export const detectFallenTraps = (games: TrapGame[], traps: Trap[]): FallenTrap[] =>
  traps
    .map((trap) => ({
      trap,
      gameIds: games
        .filter(
          (g) =>
            g.color === (trap.victim === "w" ? "white" : "black") &&
            trap.moves.length > 0 &&
            trap.moves.every((m, i) => g.sans[i] === m)
        )
        .map((g) => g.id),
    }))
    .filter((f) => f.gameIds.length > 0)
    .sort((a, b) => b.gameIds.length - a.gameIds.length);
