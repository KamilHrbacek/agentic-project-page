#!/usr/bin/env node
// khs-check — the consumer-side guard of @kh/project-shell. Run it in the consumer's CI.
//
//   node <kit>/bin/khs-check.mjs --kit <kit dir: package.json, src/, bin/, dist/manifest.json> --scan <dir|file> [--scan ...]
//                                [--expect <version>] [--online] [--allow <file>]
//
// Fails (exit 1) when:
//   1. a vendored kit file differs from the sha256 in its manifest.json (local edit of the kit = "lokální přepis");
//   2. a scanned consumer file redefines kit-owned selectors (.khs-*, #khs-*) in CSS, or defines its own "?" help /
//      ⌘K handler, or builds the chrome markup by hand (class="khs-top", id="khs-help") instead of the kit;
//   3. --expect is given and the vendored version differs;
//   4. --online and the published manifest (package.json khs.manifest_url) has a different version = stale consumer.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, relative, extname } from "node:path";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const kitDir = resolve(opt("--kit") || ".");
const scans = all("--scan").map((p) => resolve(p));
const allow = new Set(all("--allow").map((p) => resolve(p)));
const expect = opt("--expect");
const online = args.includes("--online");
const problems = [];

const manPath = join(kitDir, "dist", "manifest.json");
const man = JSON.parse(readFileSync(manPath, "utf8"));
const distDir = kitDir;
for (const [file, want] of Object.entries(man.files)) {
  const p = join(kitDir, file);
  if (!existsSync(p)) { problems.push("kit file missing: " + relative(process.cwd(), p)); continue; }
  const got = "sha256-" + createHash("sha256").update(readFileSync(p, "utf8")).digest("hex");
  if (got !== want) problems.push("kit file locally modified: " + relative(process.cwd(), p) + " (manifest " + man.version + ")");
}
if (expect && expect !== man.version) problems.push("kit version " + man.version + " differs from expected " + expect);

const RULES = [
  [/(^|[}\s,;>"'+])[.#]khs-[\w-]+[^{};"'`]*\{/m, "redefines a kit-owned selector (.khs-* / #khs-*)"],
  [/e(?:vent)?\.key\s*===?\s*['"]\?['"]/, "own '?' help handler (keys belong to the kit registry)"],
  [/(?:metaKey|ctrlKey)[^\n]{0,80}['"]k['"]/, "own ⌘K handler (keys belong to the kit registry)"],
  [/class=\\?["']khs-top\b|id=\\?["']khs-(?:help|search|config)\b/, "hand-built kit markup (use the kit render functions)"],
];
function walk(p, out) {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const n of readdirSync(p)) {
      if (n === "node_modules" || n.startsWith(".")) continue;
      const q = join(p, n);
      if (resolve(q) === kitDir || resolve(q).startsWith(kitDir + "/")) continue;
      walk(q, out);
    }
  } else if ([".js", ".mjs", ".css", ".html", ".ts"].includes(extname(p))) out.push(p);
  return out;
}
for (const s of scans) {
  for (const f of walk(s, [])) {
    if (allow.has(resolve(f))) continue;
    const src = readFileSync(f, "utf8");
    for (const [re, why] of RULES) if (re.test(src)) problems.push(relative(process.cwd(), f) + ": " + why);
  }
}

if (online) {
  let url = null;
  try { url = JSON.parse(readFileSync(join(kitDir, "package.json"), "utf8")).khs.manifest_url; } catch {}
  url = url || opt("--manifest-url") || "https://forms.flowsmith.online/kit/project-shell/manifest.json";
  try {
    const r = await fetch(url, { headers: { accept: "application/json" } });
    const pub = await r.json();
    if (pub.version !== man.version) problems.push("stale kit: vendored " + man.version + ", published " + pub.version + " (" + url + ")");
  } catch (e) { problems.push("cannot read published manifest " + url + ": " + (e.message || e)); }
}

if (problems.length) {
  console.error("khs-check FAILED (" + man.id + " " + man.version + "):\n  - " + problems.join("\n  - "));
  process.exit(1);
}
console.log("khs-check ok: " + man.id + " " + man.version + (scans.length ? ", scanned " + scans.length + " path(s)" : "") + (online ? ", matches published manifest" : ""));
