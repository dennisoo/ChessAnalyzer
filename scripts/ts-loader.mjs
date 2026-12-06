// Lets node import the app's .ts sources (extensionless relative imports, "@/" alias, real TS transpile).
// Same loader as check-weaknesses.mjs: import this file first, then `await import("../src/...ts")`.
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const ts = createRequire(${JSON.stringify(import.meta.url)})("typescript");
import { fileURLToPath, pathToFileURL } from "node:url";
const root = new URL("../src/", ${JSON.stringify(import.meta.url)});
export async function resolve(spec, ctx, next) {
  let base;
  if (spec.startsWith("@/")) base = new URL(spec.slice(2), root);
  else if (spec.startsWith(".") && ctx.parentURL) base = new URL(spec, ctx.parentURL);
  if (base) for (const ext of ["", ".ts", "/index.ts"]) {
    const p = fileURLToPath(base) + ext;
    if (existsSync(p) && !p.endsWith("/") && /\\.ts$/.test(p)) return next(pathToFileURL(p).href, ctx);
  }
  return next(spec, ctx);
}
// Real TypeScript transpile (not Node's strip-only mode) so imports of types are elided
export async function load(url, ctx, next) {
  if (!url.endsWith(".ts")) return next(url, ctx);
  const out = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), { compilerOptions: { module: "ESNext", target: "ES2021" } });
  return { format: "module", source: out.outputText, shortCircuit: true };
}`)
);
