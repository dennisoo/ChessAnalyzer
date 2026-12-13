// Self-check with the real Stockfish: stopping a running game analysis returns, the engine works again afterwards,
// and a strength limit from a play call does not leak into analysis. Skipped without engines-native/stockfish.exe.
//   node scripts/check-engine-stop.mjs
import "./ts-loader.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const exe = fileURLToPath(new URL("../engines-native/stockfish.exe", import.meta.url));
if (!existsSync(exe)) {
  console.log("engine stop: skipped (no stockfish.exe)");
  process.exit(0);
}

// Same contract as the Electron bridge (electron/preload.cjs)
const procs = new Map();
const outputs = new Set();
const sent = [];
let nextId = 1;
globalThis.window = {
  location: { hostname: "test" },
  chessAnalyzerDesktop: {
    nativeEngine: {
      available: true,
      start: async () => {
        const id = nextId++;
        const p = spawn(exe, [], { stdio: ["pipe", "pipe", "ignore"] });
        p.stdin.on("error", () => {});
        let buf = "";
        p.stdout.on("data", (d) => {
          const lines = (buf + d).split(/\r?\n/);
          buf = lines.pop();
          for (const l of lines) if (l) for (const cb of outputs) cb(id, l);
        });
        procs.set(id, p);
        return id;
      },
      send: (id, c) => {
        sent.push(c);
        procs.get(id)?.stdin.write(c + "\n");
      },
      stop: (id) => {
        procs.get(id)?.kill();
        procs.delete(id);
      },
      onOutput: (cb) => (outputs.add(cb), () => outputs.delete(cb)),
    },
  },
};
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) }); // no cloud evals
console.log = () => {};

const { Chess } = await import("chess.js");
const { getEvaluateGameParams } = await import("../src/lib/chess.ts");
const { StockfishNative } = await import("../src/lib/engine/stockfishNative.ts");
const within = (p, ms, what) =>
  Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error(`${what} hangs`)), ms))]);

const g = new Chess();
for (const m of "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O".split(" ")) g.move(m);
const params = getEvaluateGameParams(g);
try {
  const engine = await within(StockfishNative.create(), 10_000, "start");

  const run = engine.evaluateGame({ ...params, depth: 40, workersNb: 4 }).then(() => "done", () => "aborted");
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(procs.size, 4);
  await within(engine.stopAllCurrentJobs(), 5000, "stopAllCurrentJobs");
  assert.equal(await within(run, 5000, "aborted analysis"), "aborted");
  assert.equal(procs.size, 1, "extra engine processes are ended after a stop");

  const ev = await within(engine.evaluateGame({ ...params, depth: 8, workersNb: 2 }), 30_000, "analysis after a stop");
  assert.equal(ev.positions.length, params.fens.length);
  assert.ok(ev.positions.every((p) => p.lines.length));

  // the last of several quick position changes wins, the older ones end empty or resolve, none hangs
  const fens = params.fens.slice(0, 3);
  const last = fens.map((fen) => engine.evaluatePositionWithUpdate({ fen, depth: 10, multiPv: 1 })).at(-1);
  assert.ok((await within(last, 10_000, "last position")).lines.length);

  await within(engine.getEngineNextMove(params.fens[4], 1500, 6), 10_000, "limited move");
  sent.length = 0;
  await within(engine.evaluatePositionWithUpdate({ fen: params.fens[5], depth: 8, multiPv: 1 }), 10_000, "analysis after play");
  assert.ok(sent.includes("setoption name UCI_LimitStrength value false"));
  engine.shutdown();
} finally {
  for (const p of procs.values()) p.kill();
}
process.stdout.write("engine stop ok\n");
process.exit(0);
