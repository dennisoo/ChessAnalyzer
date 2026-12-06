// Pre-commit guard: private assets (asset-packs/, coaches/) must never be committed.
// Rejects staged paths inside those folders (except their README.md) and staged images/audio whose
// bytes equal any file currently inside them (catches copies, e.g. a pack icon saved as a screenshot).
// Self-test: node .githooks/check-private.cjs --self-test
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const PRIVATE = ["asset-packs", "coaches"];
const MEDIA = /\.(png|jpe?g|gif|webp|svg|ico|bmp|mp3|wav|ogg|m4a|flac)$/i;
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

const isPrivatePath = (p) => {
  const [top, ...rest] = p.split("/");
  return PRIVATE.includes(top) && rest.join("/") !== "README.md";
};

const walk = (d) =>
  fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : [];
const privateHashes = (root) =>
  new Set(PRIVATE.flatMap((d) => walk(path.join(root, d))).filter((f) => path.basename(f) !== "README.md").map((f) => sha(fs.readFileSync(f))));

/** Problems for staged entries [{ path, read() }] */
const check = (staged, hashes) =>
  staged.flatMap(({ path: p, read }) =>
    isPrivatePath(p) ? [`${p}: private folder`] : MEDIA.test(p) && hashes.has(sha(read())) ? [`${p}: same bytes as a file in ${PRIVATE.join("/ or ")}/`] : []
  );

if (process.argv.includes("--self-test")) {
  const assert = require("assert");
  const h = new Set([sha(Buffer.from("pack-icon"))]);
  const e = (p, s) => ({ path: p, read: () => Buffer.from(s) });
  assert.deepStrictEqual(check([e("asset-packs/README.md", "x"), e("coaches/README.md", "x"), e("docs/a.png", "other")], h), []);
  assert.strictEqual(check([e("asset-packs/x/manifest.json", "x"), e("coaches/rem/hello.png", "x")], h).length, 2);
  assert.strictEqual(check([e("docs/screenshots/copy.png", "pack-icon")], h).length, 1);
  console.log("check-private self-test ok");
  process.exit(0);
}

const root = execFileSync("git", ["rev-parse", "--show-toplevel"]).toString().trim();
const names = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"], { cwd: root }).toString().split("\0").filter(Boolean);
const staged = names.map((p) => ({ path: p, read: () => execFileSync("git", ["show", `:${p}`], { cwd: root, maxBuffer: 1 << 30 }) }));
const problems = check(staged, privateHashes(root));
if (problems.length) {
  console.error("Commit blocked: private assets must not be committed.\n  " + problems.join("\n  "));
  process.exit(1);
}
