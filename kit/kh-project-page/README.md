# @kh/project-page — the page template (do not edit)

Renders the whole project page from one data file, `project-data/project.json` (schema `kh-project-page/1`,
`schema/kh-project-page-1.schema.json`): overview (management summary, waiting on whom, goals, achievements), status,
questions, decisions (ADR register), team and communication matrix, development plan with cost and an SVG Gantt chart,
releases and task pool, test register, practices and glossary, files. Chrome (header, ⌘K search, `?` help, keys,
build stamp) comes from `../kh-project-shell`.

- Build: `node kit/kh-project-page/bin/build-project-page.mjs --data project-data/project.json --out project`
  (`--check` validates only). The root `package.json` wraps these as `npm run page` and `npm run page:check`.
- Validation (`src/validate.mjs`): unique permanent ids, `why_only` on waiting items, ADR never rewritten, sprint estimate
  required and actual only with a measurement source, overview numbers backed by their lists, no e-mails or secrets.
- Version: `package.json` / `src/version.mjs`, history and "what consumers must do" in `CHANGELOG.md`.

Do not edit files in `kit/`: take a new version as a whole (see the root README, "Versioning"). The shell's
`bin/khs-check.mjs` detects local edits against `kit/kh-project-shell/dist/manifest.json`.

Česky: šablona stránky — neupravuj, nové verze bereš celé. Návod je v kořenovém `README.cs.md`.
