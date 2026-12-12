// Holt das offizielle Stockfish 19 für Android (arm64) und legt es als native Bibliothek ab:
// Android führt nur Dateien aus dem Bibliotheksordner der App aus, daher der Name libstockfish.so.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const NAME = "stockfish-android-arm64-universal";
const URL = `https://github.com/official-stockfish/Stockfish/releases/download/sf_19/${NAME}.tar.gz`;
const ARCHIVE_SHA256 = "ebb24051aa4a222b4daaf049b882ecf1163d370c128fe02316602643f4d5e426"; // Digest des GitHub-Releases
const BINARY_SHA256 = "ffd8fc2004d3d19f9fdab95d84c92709aea92e8d3af405eda0b281b23cf1daf8";
const target = path.resolve(import.meta.dirname, "../android/app/src/main/jniLibs/arm64-v8a/libstockfish.so");

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

if (existsSync(target) && sha256(readFileSync(target)) === BINARY_SHA256) {
  console.log("Stockfish 19 (arm64) ist schon da.");
} else {
  console.log("Lade", URL);
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Download fehlgeschlagen: HTTP ${res.status}`);
  const archive = Buffer.from(await res.arrayBuffer());
  if (sha256(archive) !== ARCHIVE_SHA256) throw new Error("Prüfsumme des Archivs stimmt nicht");
  const dir = mkdtempSync(path.join(tmpdir(), "stockfish-"));
  writeFileSync(path.join(dir, "sf.tar.gz"), archive);
  execFileSync("tar", ["-xzf", "sf.tar.gz", `stockfish/${NAME}`], { cwd: dir });
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(path.join(dir, "stockfish", NAME), target);
  rmSync(dir, { recursive: true, force: true });
  if (sha256(readFileSync(target)) !== BINARY_SHA256) throw new Error("Prüfsumme der Engine stimmt nicht");
  console.log("Abgelegt:", target);
}
