import { EngineName, MoveClassification } from "@/types/enums";
import {
  EvaluateGameParams,
  EvaluatePositionWithUpdateParams,
  GameEval,
  LineEval,
  PositionEval,
} from "@/types/eval";
import {
  getResultProperty,
  parseEvaluationResults,
} from "./helpers/parseResults";
import { computeAccuracy } from "./helpers/accuracy";
import { getIsStalemate, getWhoIsCheckmated } from "../chess";
import { getLichessEval } from "../lichess";
import {
  CLASSIFICATION_VERSION,
  getMovesClassification,
} from "./helpers/moveClassification";
import { computeEstimatedElo } from "./helpers/estimateElo";
import { EngineWorker, WorkerJob } from "@/types/engine";
import { getEngineWorker, sendCommandsToWorker } from "./worker";
import { logMessageIfLocalhost } from "../helpers";

/** Fehlertext-Ende, wenn evaluateGame per stopAllCurrentJobs abgebrochen wurde */
export const STOPPED_MESSAGE = "evaluation was stopped";

/** Züge, bei denen der adaptive Modus die Stellungen davor/danach tiefer rechnet */
const CRITICAL_CLASSES = new Set<MoveClassification>([
  MoveClassification.Blunder,
  MoveClassification.Miss,
  MoveClassification.Mistake,
  MoveClassification.Inaccuracy,
  MoveClassification.Great,
  MoveClassification.Brilliant,
]);

export class UciEngine {
  public readonly name: EngineName;
  private workers: EngineWorker[] = [];
  private workerQueue: WorkerJob[] = [];
  private isReady = false;
  private isShutDown = false;
  private abortListeners: Array<(reason: string) => void> = [];
  private enginePath: string;
  private customEngineInit?:
    | ((worker: EngineWorker) => Promise<void>)
    | undefined = undefined;
  private multiPv = 3;
  private elo: number | undefined = undefined;
  // Strength limit (UCI_LimitStrength / low Skill Level) set by a play-style call
  private limited = false;
  // Bumped on every stop so a superseded evaluatePositionWithUpdate does not run late
  private evalGen = 0;

  private constructor(
    engineName: EngineName,
    enginePath: string,
    customEngineInit: UciEngine["customEngineInit"]
  ) {
    this.name = engineName;
    this.enginePath = enginePath;
    this.customEngineInit = customEngineInit;
  }

  public static async create(
    engineName: EngineName,
    enginePath: string,
    customEngineInit?: UciEngine["customEngineInit"]
  ): Promise<UciEngine> {
    const engine = new UciEngine(engineName, enginePath, customEngineInit);

    await engine.addNewWorker();
    engine.isReady = true;

    return engine;
  }

  private acquireWorker(): EngineWorker | undefined {
    for (const worker of this.workers) {
      if (!worker.isReady) continue;

      worker.isReady = false;
      return worker;
    }

    return undefined;
  }

  private async releaseWorker(worker: EngineWorker) {
    const nextJob = this.workerQueue.shift();
    if (!nextJob) {
      worker.isReady = true;
      return;
    }

    const res = await sendCommandsToWorker(
      worker,
      nextJob.commands,
      nextJob.finalMessage,
      nextJob.onNewMessage
    );

    this.releaseWorker(worker);
    nextJob.resolve(res);
  }

  private async setMultiPv(multiPv: number) {
    if (multiPv === this.multiPv) return;

    if (multiPv < 1 || multiPv > 6) {
      throw new Error(`Invalid MultiPV value : ${multiPv}`);
    }

    await this.sendCommandsToEachWorker(
      [`setoption name MultiPV value ${multiPv}`, "isready"],
      "readyok"
    );

    this.multiPv = multiPv;
  }

  private async setElo(elo: number) {
    if (elo === this.elo) return;

    if (elo < 1320 || elo > 3190) {
      throw new Error(`Invalid Elo value : ${elo}`);
    }

    await this.sendCommandsToEachWorker(
      ["setoption name UCI_LimitStrength value true", "setoption name Skill Level value 20", "isready"],
      "readyok"
    );
    this.limited = true;

    await this.sendCommandsToEachWorker(
      [`setoption name UCI_Elo value ${elo}`, "isready"],
      "readyok"
    );

    this.elo = elo;
  }

  // Analysis must not inherit the strength limit of an earlier play call on this engine
  private async setFullStrength() {
    if (!this.limited) return;
    await this.sendCommandsToEachWorker(
      ["setoption name UCI_LimitStrength value false", "setoption name Skill Level value 20", "isready"],
      "readyok"
    );
    this.limited = false;
    this.elo = undefined;
  }

  public getIsReady(): boolean {
    return this.isReady;
  }

  private throwErrorIfNotReady() {
    if (!this.isReady) {
      throw new Error(`${this.name} is not ready`);
    }
  }

  public shutdown(): void {
    this.isReady = false;
    this.isShutDown = true;
    const abandonedJobs = this.workerQueue;
    this.workerQueue = [];

    // Wartende Jobs freigeben, damit aufrufende Promises nicht ewig hängen
    for (const job of abandonedJobs) {
      job.resolve([]);
    }
    // Laufende Auswertungen (evaluateGame) abbrechen
    const abortListeners = this.abortListeners;
    this.abortListeners = [];
    for (const abort of abortListeners) abort("was shut down during evaluation");

    for (const worker of this.workers) {
      this.terminateWorker(worker);
    }
    this.workers = [];
  }

  private terminateWorker(worker: EngineWorker) {
    console.log(`Terminating worker from ${this.enginePath}`);
    worker.isReady = false;
    worker.uci("quit");
    worker.terminate();
  }

  public async stopAllCurrentJobs(): Promise<void> {
    // Laufende evaluateGame-Aufrufe sofort beenden: ihre "go"-Jobs verlieren unten
    // den Listener und sehen nie ein bestmove (deshalb hing "Stopping…" ewig)
    this.evalGen++;
    const aborts = this.abortListeners;
    this.abortListeners = [];
    for (const abort of aborts) abort(STOPPED_MESSAGE);

    const abandonedJobs = [...this.workerQueue];
    this.workerQueue = [];

    for (const worker of this.workers) {
      worker.listen = () => null;
    }

    for (const job of abandonedJobs) {
      job.resolve([]);
    }

    // sendCommandsToEachWorker already releases each worker; a second release double-dispatches queued jobs
    await this.sendCommandsToEachWorker(["stop", "isready"], "readyok");
    // Extra workers of an aborted evaluateGame: only now, terminating one before its "readyok" would hang the line above
    if (aborts.length && !this.abortListeners.length && !this.isShutDown) await this.setWorkersNb(1);
  }

  private async sendCommands(
    commands: string[],
    finalMessage: string,
    onNewMessage?: (messages: string[]) => void
  ): Promise<string[]> {
    const worker = this.acquireWorker();

    if (!worker) {
      return new Promise((resolve) => {
        this.workerQueue.push({
          commands,
          finalMessage,
          onNewMessage,
          resolve,
        });
      });
    }

    const res = await sendCommandsToWorker(
      worker,
      commands,
      finalMessage,
      onNewMessage
    );

    this.releaseWorker(worker);
    return res;
  }

  private async sendCommandsToEachWorker(
    commands: string[],
    finalMessage: string,
    onNewMessage?: (messages: string[]) => void
  ): Promise<void> {
    await Promise.all(
      this.workers.map(async (worker) => {
        await sendCommandsToWorker(
          worker,
          commands,
          finalMessage,
          onNewMessage
        );
        this.releaseWorker(worker);
      })
    );
  }

  private async addNewWorker() {
    const worker = getEngineWorker(this.enginePath);

    await sendCommandsToWorker(worker, ["uci"], "uciok");
    await sendCommandsToWorker(
      worker,
      [`setoption name MultiPV value ${this.multiPv}`, "isready"],
      "readyok"
    );
    await this.customEngineInit?.(worker);
    await sendCommandsToWorker(worker, ["ucinewgame", "isready"], "readyok");

    this.workers.push(worker);
    this.releaseWorker(worker);
  }

  private async setWorkersNb(workersNb: number) {
    if (workersNb === this.workers.length) return;

    if (workersNb < 1) {
      throw new Error(
        `Number of workers must be greater than 0, got ${workersNb} instead`
      );
    }

    if (workersNb < this.workers.length) {
      const workersToRemove = this.workers.slice(workersNb);
      this.workers = this.workers.slice(0, workersNb);

      for (const worker of workersToRemove) {
        this.terminateWorker(worker);
      }
      return;
    }

    const workersNbToCreate = workersNb - this.workers.length;

    await Promise.all(
      new Array(workersNbToCreate).fill(0).map(() => this.addNewWorker())
    );
  }

  public async evaluateGame({
    fens,
    uciMoves,
    depth = 16,
    criticalDepth,
    multiPv = this.multiPv,
    setEvaluationProgress,
    playersRatings,
    workersNb = 1,
  }: EvaluateGameParams): Promise<GameEval> {
    const adaptive = !!criticalDepth && criticalDepth > depth;
    let criticalCount = 0;
    this.throwErrorIfNotReady();
    this.isReady = false;

    let abortListener: ((reason: string) => void) | undefined;
    const aborted = new Promise<never>((_, reject) => {
      abortListener = (reason) => reject(new Error(`${this.name} ${reason}`));
      this.abortListeners.push(abortListener);
    });
    aborted.catch(() => undefined); // kein Unhandled-Rejection-Rauschen

    const positions: PositionEval[] = new Array(fens.length);
    // Accuracy aus dem einheitlichen ersten Durchlauf: die nachvertieften kritischen
    // Stellungen verschieben sie messbar weg von der Kalibrierung (Holdout 3.58 statt 3.35)
    let accuracyPositions = positions;
    let completed = 0;

    try {
    setEvaluationProgress?.(1);

    await this.setFullStrength();
    await this.setMultiPv(multiPv);
    await this.sendCommandsToEachWorker(["ucinewgame", "isready"], "readyok");
    await this.setWorkersNb(workersNb);

    const updateEval = (index: number, positionEval: PositionEval) => {
      completed++;
      positions[index] = positionEval;
      const progress = completed / fens.length;
      // Adaptiv: erster Durchlauf bis ~75 %, der Rest für die kritischen Stellungen
      setEvaluationProgress?.((99 - Math.exp(-4 * progress) * 99) * (adaptive ? 0.75 : 1));
    };

    await Promise.race([aborted, Promise.all(
      fens.map(async (fen, i) => {
        const whoIsCheckmated = getWhoIsCheckmated(fen);
        if (whoIsCheckmated) {
          updateEval(i, {
            lines: [
              {
                pv: [],
                depth: 0,
                multiPv: 1,
                mate: whoIsCheckmated === "w" ? -1 : 1,
              },
            ],
          });
          return;
        }

        const isStalemate = getIsStalemate(fen);
        if (isStalemate) {
          updateEval(i, {
            lines: [
              {
                pv: [],
                depth: 0,
                multiPv: 1,
                cp: 0,
              },
            ],
          });
          return;
        }

        const result = await this.evaluatePosition(fen, depth);
        updateEval(i, result);
      })
    )]);

    if (adaptive) {
      accuracyPositions = [...positions];
      // Zweiter Durchlauf: Stellungen vor und nach jedem auffälligen Zug (laut schnellem
      // Durchlauf) tiefer rechnen. Dort entscheidet die Tiefe über die Bewertung.
      const quick = getMovesClassification(positions, uciMoves, fens);
      const critical = new Set<number>();
      quick.forEach((p, i) => {
        if (i > 0 && p.moveClassification && CRITICAL_CLASSES.has(p.moveClassification)) {
          critical.add(i - 1);
          critical.add(i);
        }
      });
      // Matt-/Pattstellungen haben nichts zu rechnen
      const todo = [...critical].filter((i) => positions[i]?.lines?.[0]?.depth);
      criticalCount = todo.length;
      let doneCritical = 0;
      await Promise.race([aborted, Promise.all(
        todo.map(async (i) => {
          positions[i] = await this.evaluatePosition(fens[i], criticalDepth);
          doneCritical++;
          setEvaluationProgress?.(75 + (24 * doneCritical) / todo.length);
        })
      )]);
    }

    await this.setWorkersNb(1);
    } finally {
      this.abortListeners = this.abortListeners.filter((l) => l !== abortListener);
      // Nur wiederherstellen, wenn die Engine nicht inzwischen beendet wurde
      if (!this.isShutDown && this.workers.length > 0) this.isReady = true;
    }

    const positionsWithClassification = getMovesClassification(
      positions,
      uciMoves,
      fens
    );
    const accuracy = computeAccuracy(accuracyPositions, uciMoves, fens);
    const estimatedElo = computeEstimatedElo(
      positions,
      playersRatings?.white,
      playersRatings?.black,
      playersRatings?.source,
      fens[0]?.split(" ")[1] === "b"
    );

    return {
      positions: positionsWithClassification,
      classificationVersion: CLASSIFICATION_VERSION,
      estimatedElo,
      accuracy,
      settings: {
        engine: this.name,
        date: new Date().toISOString(),
        depth,
        ...(adaptive ? { criticalDepth, criticalCount } : {}),
        multiPv,
      },
    };
  }

  private async evaluatePosition(
    fen: string,
    depth = 16
  ): Promise<PositionEval> {
    const results = await this.sendCommands(
      [`position fen ${fen}`, `go depth ${depth}`],
      "bestmove"
    );

    return parseEvaluationResults(results, fen);
  }

  public async evaluatePositionWithUpdate({
    fen,
    depth = 16,
    multiPv = this.multiPv,
    setPartialEval,
  }: EvaluatePositionWithUpdateParams): Promise<PositionEval> {
    this.throwErrorIfNotReady();

    const lichessEvalPromise = getLichessEval(fen, multiPv);

    const stopping = this.stopAllCurrentJobs();
    const gen = this.evalGen; // before the await: a later stop during it must already count
    await stopping;
    await this.setFullStrength();
    await this.setMultiPv(multiPv);

    let lastUpdate = 0;
    const THROTTLE_MS = 60; // Limit UI updates to ~16 updates per second to avoid performance issues

    const onNewMessage = (messages: string[]) => {
      if (!setPartialEval) return;

      const now = performance.now();
      if (now < lastUpdate + THROTTLE_MS) return;
      lastUpdate = now;

      const parsedResults = parseEvaluationResults(messages, fen);
      setPartialEval(parsedResults);
    };

    logMessageIfLocalhost(`Evaluating position: ${fen}`);

    const lichessEval = await lichessEvalPromise;
    // Superseded or stopped meanwhile: report nothing for a stale position
    if (gen !== this.evalGen) return { lines: [] };
    if (
      lichessEval.lines.length >= multiPv &&
      lichessEval.lines[0].depth >= depth
    ) {
      setPartialEval?.(lichessEval);
      return lichessEval;
    }

    const results = await this.sendCommands(
      [`position fen ${fen}`, `go depth ${depth}`],
      "bestmove",
      onNewMessage
    );

    return parseEvaluationResults(results, fen);
  }

  public async getEngineNextMove(
    fen: string,
    elo: number,
    depth = 16
  ): Promise<string | undefined> {
    this.throwErrorIfNotReady();

    await this.stopAllCurrentJobs();
    await this.setElo(elo);

    logMessageIfLocalhost(`Evaluating position: ${fen}`);

    const results = await this.sendCommands(
      [`position fen ${fen}`, `go depth ${depth}`],
      "bestmove"
    );

    const moveResult = results.find((result) => result.startsWith("bestmove"));
    const move = getResultProperty(moveResult ?? "", "bestmove");
    if (!move) {
      throw new Error("No move found");
    }

    return move === "(none)" ? undefined : move;
  }

  /**
   * Move for "play against the coach". >= 1320: engine-limited strength. Below that
   * UCI_Elo does not go, so a weak Skill Level search with MultiPV 4 runs and the move is
   * picked from the lines with an Elo-dependent chance of a weaker one (human-ish errors).
   * `lines` are white-perspective evals of the search (best first), for the caller to reuse.
   * Returns no move when the search was stopped.
   * Above UCI_Elo's range (> 3190) Stockfish plays at full strength for `timeMs`;
   * limited-strength searches are capped at `timeMs` (clock management in timed games).
   */
  public async getCoachMove(
    fen: string,
    elo: number,
    timeMs = 1500
  ): Promise<{ move?: string; lines: LineEval[] }> {
    this.throwErrorIfNotReady();
    await this.stopAllCurrentJobs();

    if (elo > 3190) {
      await this.sendCommandsToEachWorker(
        [
          "setoption name UCI_LimitStrength value false",
          "setoption name Skill Level value 20",
          "setoption name MultiPV value 1",
          "isready",
        ],
        "readyok"
      );
      this.elo = undefined;
      this.limited = false;
      this.multiPv = 1;
      const results = await this.sendCommands(
        [`position fen ${fen}`, `go movetime ${Math.max(30, Math.round(timeMs))}`],
        "bestmove"
      );
      const { lines, bestMove } = parseEvaluationResults(results, fen);
      return { move: bestMove === "(none)" ? undefined : bestMove, lines };
    }

    const strong = elo >= 1320;
    const t = Math.min(1, Math.max(0, (elo - 400) / 900));
    const multiPv = strong ? 1 : 4;
    await this.sendCommandsToEachWorker(
      [
        `setoption name UCI_LimitStrength value ${strong}`,
        ...(strong ? [`setoption name UCI_Elo value ${elo}`] : []),
        `setoption name Skill Level value ${strong ? 20 : Math.round(t * 5)}`,
        `setoption name MultiPV value ${multiPv}`,
        "isready",
      ],
      "readyok"
    );
    this.elo = strong ? elo : undefined;
    this.limited = true;
    this.multiPv = multiPv;

    const limit = strong
      ? `movetime ${Math.max(30, Math.round(Math.min(timeMs, 300 + ((Math.min(elo, 2800) - 1320) / 1480) * 500)))}`
      : `depth ${Math.round(4 + t * 4)}`;
    const results = await this.sendCommands(
      [`position fen ${fen}`, `go ${limit}`],
      "bestmove"
    );
    const { lines, bestMove } = parseEvaluationResults(results, fen);
    const best = bestMove === "(none)" ? undefined : bestMove;
    if (strong || lines.length < 2) {
      return { move: strong ? best : (lines[0]?.pv[0] ?? best), lines };
    }

    // Scores from the side to move's view; mate = +-10000
    const sign = fen.split(" ")[1] === "w" ? 1 : -1;
    const score = (l: LineEval) =>
      l.mate !== undefined ? Math.sign(l.mate * sign) * 10000 : (l.cp ?? 0) * sign;
    const pWeaker = 0.45 - t * 0.35;
    // Above ~900 never a gross blunder; below, a real drop is allowed
    const weaker = lines
      .slice(1)
      .filter((l) => elo <= 900 || score(l) >= score(lines[0]) - 600);
    const pick =
      weaker.length && Math.random() < pWeaker
        ? weaker[Math.floor(Math.random() * weaker.length)]
        : lines[0];
    return { move: pick.pv[0], lines };
  }
}
