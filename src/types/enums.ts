export enum GameOrigin {
  Pgn = "pgn",
  ChessCom = "chesscom",
  Lichess = "lichess",
}

export enum EngineName {
  /** Natives Stockfish 19 über Electron (nur Desktop-App) */
  Stockfish19Native = "stockfish_19_native",
}

export enum MoveClassification {
  Blunder = "blunder",
  Miss = "miss",
  Mistake = "mistake",
  Inaccuracy = "inaccuracy",
  Good = "good",
  Excellent = "excellent",
  Best = "best",
  Forced = "forced",
  Book = "book",
  Great = "great",
  Brilliant = "brilliant",
}

export enum Color {
  White = "w",
  Black = "b",
}
