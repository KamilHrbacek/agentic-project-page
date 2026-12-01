# Changelog — @kh/project-page

SemVer adapted to agentic development (KH: alfa → beta → stable). Every version lists what consumers must do.
Projects record the version they run in `project.json` → `kit_version`; adoption and migration backlog: `consumers.json`.

## 0.1.2-alpha — 2026-12-01

The fictional example project is renamed to one brand that reads the same in Czech and English (KH 2026-12-01 15:44 UTC).

- Example data, logo and alt texts: the earlier Czech-only café name → **Café Nova** (`project.id` `cafe-nova`); the KIT-README in the
  ZIP and the live example (`/kit/project-page/example/` + `/en/`) follow.
- No change to the renderer, schema or validation.
- Consumers must: nothing beyond setting `kit_version` to 0.1.2-alpha on their next rebuild.

## 0.1.1-alpha — 2026-12-01

Accessibility and PSI fixes found by Lighthouse on the live example (performance 0.99, accessibility 0.95).

- Overview headings are `h2` (no jump from `h1` to `h3`); every table column has a header (status note, team who,
  test run, practice name); derived soft accent 8 % instead of 13 % (muted text on the highlighted tile reaches 4.5:1).
- Example project sets `theme.fonts: false` (no render-blocking Google Fonts request; the customer's own font or system).
- Consumers must: rebuild the page with the new kit and set `kit_version` to 0.1.1-alpha. No data change needed.

## 0.1.0-alpha — 2026-12-01

First canonical project page (KH 2026-12-01: "every project has a different version of the project page — canonize it").

- Data model `kh-project-page/1` (`schema/kh-project-page-1.schema.json`) + executable gate `src/validate.mjs`
  (unique permanent ids, `why_only` on waiting items, ADR never rewritten, sprint estimate required / actual only with
  a measurement source, overview numbers backed by their lists, no e-mails or secrets on the page).
- Renderer `src/render.mjs` on top of `@kh/project-shell` 0.1.0-alpha: overview (logo in header, description, product
  links, KPI tiles linking to their lists, goal/deadline/stage/release, waiting on whom by person, goals, achievements,
  image gallery with lightbox), status by area with honest "not known yet", questions, ADR register newest first,
  team + communication matrix, development plan with token/USD estimate vs actual and an SVG Gantt, releases + task
  pool, test register, practices + glossary, git files (README, CLAUDE.md, CHANGELOG, WISHLIST, agent-core.md, llms.txt).
- Section keys `g h/s/q/j/t/d/r/l/p/f` from the S-WEB-04 §4.6 dictionary (checked by `checkDictionary`).
- Theming: `theme.accent` → `--khs-accent` with a derived soft tone for light and dark mode; logo + favicon.
- i18n: every text may be `{ "cs", "en" }`; one page per language (`/` and `/<lang>/`) with hreflang.
- Builder `bin/build-project-page.mjs` (`--check` for PR checks), writes `index.html`, `<lang>/index.html`, `project.json`.
- Downloadable Academy kit (`dist/kit-bundle.mjs` → forms Worker `/kit/project-page/latest.zip`), live example
  `/kit/project-page/example/`, public manifest `/kit/project-page/manifest.json`.
- Consumers must: nothing yet (first version). Migration backlog of existing project pages is in `consumers.json`.
