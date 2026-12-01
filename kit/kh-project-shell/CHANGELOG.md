# Changelog — @kh/project-shell

SemVer adapted to agentic development (KH: alfa → beta → stable). Every version lists what consumers must do.
Consumers and the version each uses: `consumers.json`.

## 0.1.0-alpha — 2026-11-27

First extraction from the CONTROL UNIT portal (KamilHrbacek/PhotoRobot-CU `apps/portal/build.mjs` a3796fe4,
`portal.css` b7e630ed, `portal.js` ea51a6d5), on KH's instruction relayed by the auditor (#15183, 2026-11-26).

- Header in the CU order: menu · brand | product · top nav · ⌘K search · user portrait · A− A+ · `?`.
- ⌘K / `/` search panel over the page's `[data-khs-s]` blocks plus optional cross-page entries.
- `?` help generated from ONE key registry (`defineKeys`), grouped by context (global, go to, page, in search);
  the same registry drives bindings and the visible key badges. Letter must come from the English label.
- A−/A+ and `+ − 0` text size (content zoom 0.8–1.8; header stays usable).
- User portrait: round grayscale portrait or monogram (CU avatar), from a server-provided person or identity
  endpoints; nothing guessed.
- ONE build-metadata place: bottom of the left panel (project version, build, commit, data time, kit version).
- Typography and tokens: Titillium Web, CU colours (light + dark), cards and KPI tiles with CU proportions.
- EN + CS strings.
- Single source: `src/khs.css.mjs`, `src/khs.js.mjs`; `dist/manifest.json` = version + sha256 of shipped files.
- `bin/khs-check.mjs` consumer guard; `consumers.json` manifest; CI: unit, consumer gate, browser test.
- Public manifest + current CSS/JS at https://forms.flowsmith.online/kit/project-shell/ (CORS *, immutable).
- First consumer: FlowSmith `/admin/projects` (all routes).
