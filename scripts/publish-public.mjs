// Builds one squashed release commit for the public repo from the committed HEAD of this (private) repo.
// The public history is a chain of release commits only ("v1.0", "v1.1", ...); private history never leaves.
//
//   node scripts/publish-public.mjs 1.0            dry run: writes the file list + size, creates nothing
//   node scripts/publish-public.mjs 1.0 --commit   creates the commit object (prints its hash), no push
//   node scripts/publish-public.mjs 1.0 --push     also pushes it as main + tag v1.0 to the "public" remote
//
// Remote: git remote add public https://github.com/dennisoo/ChessAnalyzer.git
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const REMOTE = "public";
// Paths that stay private (work notes, audits). Everything else in HEAD goes public.
const EXCLUDE = ["docs/plans", "docs/audit-2026-12.md", "docs/release-checklist-v1.md"];
// Hard stop: these must never be in the public tree, whatever HEAD contains.
const FORBIDDEN = [/^asset-packs\/(?!README\.md$)/, /^coaches\/(?!README\.md$)/, /(^|\/)\.env/, /\.pem$/, /\.(keystore|jks|p12|apk)$/, /(^|\/)keystore\.properties$/, /^\.claude\//, /^graphify-out\//];

const [version, ...flags] = process.argv.slice(2);
if (!/^\d+\.\d+(\.\d+)?$/.test(version ?? "")) throw new Error("Usage: node scripts/publish-public.mjs <version> [--commit|--push]");
const doPush = flags.includes("--push");
const doCommit = doPush || flags.includes("--commit");
const tag = `v${version}`;

const tmp = mkdtempSync(path.join(tmpdir(), "publish-public-"));
const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, "index") };
const git = (args, opts = {}) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts }).trim();

const run = () => {
  if (git(["status", "--porcelain", "--untracked-files=no"])) throw new Error("Commit or discard local changes first: the release is built from HEAD.");

  // Release tree = HEAD minus EXCLUDE, built in a throwaway index (the real index is untouched)
  git(["read-tree", "HEAD"], { env });
  for (const p of EXCLUDE) git(["rm", "-r", "--cached", "--quiet", "--ignore-unmatch", "--", p], { env });
  const tree = git(["write-tree"], { env });

  const files = git(["ls-tree", "-r", "-l", tree])
    .split("\n")
    .map((line) => {
      const [meta, file] = line.split("\t");
      return { file, size: Number(meta.trim().split(/\s+/)[3]) || 0 };
    });
  const bad = files.filter(({ file }) => FORBIDDEN.some((re) => re.test(file)));
  assert.equal(bad.length, 0, `Private files in release tree: ${bad.map((b) => b.file).join(", ")}`);
  assert.ok(files.some((f) => f.file === "LICENCE") && files.some((f) => f.file === "COPYING.md"), "LICENCE/COPYING.md missing");

  const total = files.reduce((s, f) => s + f.size, 0);
  const listFile = path.resolve(`dist-desktop/public-tree-${tag}.txt`);
  mkdirSync("dist-desktop", { recursive: true });
  writeFileSync(listFile, files.map((f) => `${String(f.size).padStart(10)}  ${f.file}`).join("\n") + `\n\n${files.length} files, ${(total / 1048576).toFixed(1)} MiB\n`);
  console.log(`Release tree ${tree}: ${files.length} files, ${(total / 1048576).toFixed(1)} MiB. List: ${listFile}`);
  if (!doCommit) return;

  // Parent = current public main (if any), so the public repo is a chain of release commits
  let parent = "";
  try {
    git(["fetch", REMOTE, "main"]);
    parent = git(["rev-parse", "FETCH_HEAD"]);
  } catch {
    console.log(`No ${REMOTE}/main yet: creating the first (orphan) release commit.`);
  }
  const commit = git(["commit-tree", tree, ...(parent ? ["-p", parent] : []), "-m", tag]);
  console.log(`Release commit ${commit} (${tag})${parent ? `, parent ${parent}` : ", no parent"}`);

  if (doPush) {
    git(["push", REMOTE, `${commit}:refs/heads/main`]);
    git(["push", REMOTE, `${commit}:refs/tags/${tag}`]);
    console.log(`Pushed main and ${tag} to ${REMOTE}.`);
  }
};

try {
  run();
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
