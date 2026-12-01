#!/usr/bin/env node
// Build the canonical project page from project.json.
//   node kit/kh-project-page/bin/build-project-page.mjs --data project-data/project.json --out project [--base https://example.com/project/] [--commit <sha>]
//   ... --check      validate only (exit 1 on errors) — put it into your PR checks
// Writes <out>/index.html (first language), <out>/<lang>/index.html (other languages), <out>/project.json (agents read it),
// and copies the logo/favicon/images when they are relative paths next to project.json.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { renderProjectPage } from "../src/render.mjs";
import { validateProject } from "../src/validate.mjs";
import { KPP_VERSION } from "../src/version.mjs";

const args = process.argv.slice(2);
const opt = (n, def) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : def; };
const dataPath = resolve(opt("--data", "project-data/project.json"));
const out = resolve(opt("--out", "project"));
const base = opt("--base", null);
const data = JSON.parse(readFileSync(dataPath, "utf8"));
const { errors, warnings } = validateProject(data);
for (const w of warnings) console.warn("warning: " + w);
if (errors.length) { console.error("project.json has " + errors.length + " error(s):\n  - " + errors.join("\n  - ")); process.exit(1); }
if (args.includes("--check")) { console.log("project.json ok (kh-project-page kit " + KPP_VERSION + ", data kit_version " + data.kit_version + ")"); process.exit(0); }

const langs = Array.isArray(data.languages) && data.languages.length ? data.languages : ["cs"];
const rel = (l, i) => (i === 0 ? "" : l + "/");
const langHref = base ? Object.fromEntries(langs.map((l, i) => [l, base.replace(/\/?$/, "/") + rel(l, i)])) : null;
const now = new Date().toISOString();
langs.forEach((lang, i) => {
  const dir = join(out, rel(lang, i));
  mkdirSync(dir, { recursive: true });
  // relative links between language versions when no --base is given
  const hrefs = base ? langHref : Object.fromEntries(langs.map((l, j) => [l, (i === 0 ? "" : "../") + rel(l, j) || "./"]));
  const html = renderProjectPage(data, { lang, now, commit: opt("--commit", null), langHref: hrefs, href: base ? langHref[lang] : null, assetBase: i === 0 ? "" : "../" });
  writeFileSync(join(dir, "index.html"), html);
  console.log("wrote " + join(dir, "index.html"));
});
writeFileSync(join(out, "project.json"), JSON.stringify(data, null, 2) + "\n");
const assets = new Set([data.theme && data.theme.logo && data.theme.logo.src, data.theme && data.theme.favicon, ...((data.images || []).flatMap((im) => [im.src, im.thumb]))].filter((p) => p && !/^(https?:|\/)/.test(p)));
for (const a of assets) { const from = join(dirname(dataPath), a); if (existsSync(from)) { mkdirSync(dirname(join(out, a)), { recursive: true }); copyFileSync(from, join(out, a)); } else console.warn("warning: asset not found " + from); }
console.log("project page built (kit " + KPP_VERSION + ") → " + out);
