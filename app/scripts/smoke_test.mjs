// Server-side render every page once to catch crashes (no browser needed).
import { build } from "esbuild";
import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";

const out = path.join(os.tmpdir(), "smoke_bundle.mjs");
await build({ entryPoints: ["scripts/smoke_entry.jsx"], bundle: true, platform: "node", format: "esm", outfile: out, loader: { ".jsx": "jsx", ".json": "json", ".svg": "dataurl" }, jsx: "automatic", logLevel: "error", banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" } });
const mod = await import(pathToFileURL(out).href + "?t=" + Date.now());
const results = mod.renderAll();
const par = mod.parity();
console.log(`${par.maxDiff < 1e-6 ? "PASS" : "FAIL"}  tree-scoring parity with scikit-learn on ${par.cases} synthetic cases (max diff ${par.maxDiff.toExponential(2)})`);
let bad = par.maxDiff < 1e-6 ? 0 : 1;
for (const [name, html] of Object.entries(results)) {
  if (process.env.DUMP) fs.writeFileSync(`/tmp/page_${name}.html`, html);
  const ok = typeof html === "string" && html.length > 500 && !/NaN|undefined|\[object Object\]/.test(html.replace(/<style[\s\S]*?<\/style>/g, ""));
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (${typeof html === "string" ? html.length : 0} chars)`);
  if (!ok) { bad++; const m = (html || "").match(/.{40}(NaN|undefined|\[object Object\]).{40}/); if (m) console.log("   ", m[0]); }
}
fs.rmSync(out, { force: true });
process.exit(bad ? 1 : 0);
