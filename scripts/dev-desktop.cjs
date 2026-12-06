// Startet Chess Analyzer im Entwicklungsmodus:
// Next.js-Dev-Server (Hot Reload) + Electron-Fenster, das davon lädt.
// Fenster schließen beendet auch den Dev-Server.
// Usage: npm run desktop:dev
const { spawn } = require("node:child_process");
const path = require("node:path");

const PORT = 3000;
const DEV_URL = `http://localhost:${PORT}`;
const root = path.join(__dirname, "..");
const isWin = process.platform === "win32";

const next = spawn(isWin ? "npx.cmd" : "npx", ["next", "dev", "-p", String(PORT)], {
  cwd: root,
  stdio: "inherit",
  shell: isWin,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});

const waitForServer = async () => {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(DEV_URL);
      if (res.status < 500) return;
    } catch {
      /* noch nicht bereit */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Next.js-Dev-Server startet nicht");
};

const stopAll = (code = 0) => {
  if (isWin && next.pid) {
    spawn("taskkill", ["/pid", String(next.pid), "/t", "/f"], { stdio: "ignore" });
  } else {
    next.kill();
  }
  process.exit(code);
};

waitForServer()
  .then(() => {
    console.log(`\n[desktop:dev] Dev-Server bereit -> starte Electron (${DEV_URL})\n`);
    const electronBin = require("electron");
    const electron = spawn(electronBin, [".", ...process.argv.slice(2)], {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, CHESS_ANALYZER_DEV_URL: DEV_URL },
    });
    electron.on("exit", (code) => stopAll(code ?? 0));
  })
  .catch((e) => {
    console.error(e);
    stopAll(1);
  });

process.on("SIGINT", () => stopAll(0));
