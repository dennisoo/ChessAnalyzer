// Ruft den Gradle-Wrapper in android/ auf (unter Windows gradlew.bat) und findet das SDK am Standardort.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const win = process.platform === "win32";
const env = { ...process.env };
const sdk = path.join(homedir(), win ? "AppData/Local/Android/Sdk" : process.platform === "darwin" ? "Library/Android/sdk" : "Android/Sdk");
if (!env.ANDROID_HOME && existsSync(sdk)) env.ANDROID_HOME = sdk;
const cwd = path.resolve(import.meta.dirname, "../android");
const { status } = spawnSync(`"${path.join(cwd, win ? "gradlew.bat" : "gradlew")}"`, process.argv.slice(2), {
  cwd,
  env,
  stdio: "inherit",
  shell: true,
});
if (status === 0 && process.argv.includes("assembleRelease")) {
  const root = path.resolve(cwd, "..");
  const { version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  const apk = path.join(root, "dist-desktop", `Chess-Analyzer-${version}.apk`);
  mkdirSync(path.dirname(apk), { recursive: true });
  copyFileSync(path.join(cwd, "app/build/outputs/apk/release/app-release.apk"), apk);
  console.log(apk);
}
process.exit(status ?? 1);
