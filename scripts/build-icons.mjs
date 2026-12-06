// Bundles every Iconify icon the app uses so icons render in the first frame and work offline.
// Scans src/ for "prefix:name" literals, fetches their data once from api.iconify.design and writes
//   src/lib/icons/iconBundle.json   (UI icons, imported at startup)
//   public/icons/flags.json         (all 4x3 country flags, loaded on first flag render)
// Run after adding a new icon: node scripts/build-icons.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PREFIXES = ["mdi", "ri", "streamline", "material-symbols", "eva", "heroicons", "fa6-solid"];
const API = "https://api.iconify.design";

const files = [];
const walk = (d) =>
  readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|mjs)$/.test(f)) files.push(p);
  });
walk("src");

const re = new RegExp(`["'\`](${PREFIXES.join("|")}):([a-z0-9-]+)["'\`]`, "g");
const wanted = new Map(PREFIXES.map((p) => [p, new Set()]));
for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(re)) wanted.get(m[1]).add(m[2]);

const collections = [];
for (const [prefix, names] of wanted) {
  if (!names.size) continue;
  const res = await fetch(`${API}/${prefix}.json?icons=${[...names].sort().join(",")}`);
  const data = await res.json();
  if (data.not_found?.length) throw new Error(`${prefix}: not found ${data.not_found.join(", ")}`);
  collections.push(data);
}
writeFileSync("src/lib/icons/iconBundle.json", JSON.stringify(collections));

const flagNames = (await (await fetch(`${API}/collection?prefix=flag`)).json()).uncategorized.filter((n) =>
  n.endsWith("-4x3")
);
const flags = await (await fetch(`${API}/flag.json?icons=${flagNames.join(",")}`)).json();
writeFileSync("public/icons/flags.json", JSON.stringify(flags));

console.log(
  collections.map((c) => `${c.prefix}: ${Object.keys(c.icons).length}`).join(", "),
  `| flags: ${Object.keys(flags.icons).length}`
);
