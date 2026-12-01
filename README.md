# Agentic Project Page

**A one-file project page for agentic projects.** One JSON file (`project-data/project.json`) becomes a complete, fast,
static project page that works as the interface between people and AI agents: a management summary, who is waiting on
whom, status, open questions, decisions (ADR register), team, sprints with cost and a Gantt chart, releases, tests,
practices and glossary — with keyboard shortcuts, ⌘K search, light and dark mode. Your colours, your logo.

*Česky: [README.cs.md](README.cs.md)*

- Live example: https://forms.flowsmith.online/kit/project-page/example/en/
- Lesson (how to run a project with agents): https://flowsmith.online/academy/how-to-run-a-project/
- Kit version: **0.1.2-alpha** (pre-release, see [CHANGELOG.md](CHANGELOG.md))

People read the page. Agents read and maintain the files in git. Because the page is generated from one validated data
file, the numbers on the overview always match the lists behind them, decisions are never silently rewritten, and nothing
is shown as a fact that nobody measured.

## Quick start

1. Click **Use this template → Create a new repository** (top right of this page).
2. Edit `project-data/project.json`: project name, description, goal, links, people, questions, decisions, sprints.
   The example is a fictional café project, "Café Nova" — replace it with yours.
3. Colours and logo: in `project.json` → `theme` set `accent` (your brand colour) and replace `project-data/logo.svg`.
4. Build it: `npm run page` (needs only **Node.js 20+**, nothing to install). Open `project/index.html` in a browser.
   `npm run page:check` validates the data without building.
5. Deploy (pick one):
   - **Cloudflare Pages**: connect the repository, build command `npm run page`, build output directory `project`.
   - **GitHub Pages**: Settings → Pages → Source "GitHub Actions", then add the repository variable `PAGES_DEPLOY` = `true`
     (Settings → Secrets and variables → Actions → Variables). The included workflow builds and deploys on every push to `main`.

The workflow in `.github/workflows/project-page.yml` runs `npm run page:check` on every push and pull request, so bad
data stops at the pull request, not on the live page.

## What is inside

| Path | Purpose |
|---|---|
| `project-data/project.json` | **The single data source of the page.** You or your agent edit this. |
| `project-data/logo.svg` | Project logo (replace it). |
| `kit/kh-project-page/` | Page template: sections, Gantt, ADR register, data validation, JSON schema (`schema/kh-project-page-1.schema.json`). Do not edit — take new versions. |
| `kit/kh-project-shell/` | Shared chrome: header, ⌘K search, `?` help, key registry, build stamp in the left panel. Do not edit. |
| `templates/` | Starters for your repo: `CLAUDE-snippet.md` (paragraph for your agent), `WISHLIST.md`, `CHANGELOG.md`. |
| `package.json` | `npm run page` (build into `project/`) and `npm run page:check` (validate only). |

## Colours, logo, languages

```json
"theme": { "accent": "#2E7D5B", "logo": { "src": "logo.svg", "alt": "Café Nova", "width": 160, "height": 56 }, "favicon": "logo.svg", "fonts": false }
```

`accent` becomes the CSS variable `--khs-accent`; the soft background tone is derived for light and dark mode.
Keep labels as real text, never baked into images, so translation works.

`"languages": ["en", "cs"]` — the first language is the main page, the others are built into a subfolder (`/cs/`).
Any text may be a plain string or `{ "en": "…", "cs": "…" }`.

## Keyboard shortcuts

The same in every project. The letter is the first letter of the English label and is identical in every language;
every menu entry shows its key badge, and `?` lists them all.

| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` or `/` | Search |
| `?` | Help (all shortcuts) |
| `Esc` | Close |
| `+` `−` `0` | Text size larger / smaller / reset |
| `g h` | Home (overview) |
| `g s` | Status |
| `g q` | Questions |
| `g j` | Journal of decisions (ADR) |
| `g t` | Team |
| `g d` | Development plan (sprints, Gantt) |
| `g r` | Roadmap (releases and task pool) |
| `g l` | Lab tests (bugs and test register) |
| `g p` | Practices (and glossary) |
| `g f` | Files |

## How agents keep it up to date

Paste `templates/CLAUDE-snippet.md` into your `CLAUDE.md` (or `AGENTS.md`). The agent then updates
`project-data/project.json` **in the same commit** as any change of project state (decision, question, answer, release,
sprint, bug) and runs `npm run page:check` and `npm run page`. The check enforces:

- every "waiting on" item has `why_only` — why only that person can do it;
- overview numbers are backed by their lists (progress = milestones);
- decisions (ADR) have permanent numbers and are never rewritten — a change is a new ADR that supersedes the old one;
- sprint cost: an estimate is required; the actual cost only with a measurement source, otherwise "not measured";
- no e-mail addresses or anything that looks like a key or password on the page.

## Versioning

The kit has its own version (SemVer with stages alpha → beta → stable). Your project records the kit version it runs in
`project.json` → `kit_version`, and the built page carries it in `<html data-kpp="…">`.

To update: download the new release from this repository's **Releases** (or https://forms.flowsmith.online/kit/project-page/latest.zip),
replace the `kit/` folder, read `kit/kh-project-page/CHANGELOG.md` (it says what consumers must do) and bump `kit_version`.
Current published version: https://forms.flowsmith.online/kit/project-page/manifest.json

## Background

This is the canonical project page used across the KH group's agentic projects (KH OS standard S-WEB-04,
https://kh-os.com), published as a template for students of FlowSmith Academy (https://flowsmith.online/academy/) and
anyone running projects with AI agents. It contains no internal or customer data; the example project is fictional.

## License

MIT — see [LICENSE](LICENSE). © 2026 Kamil Hrbáček / FlowSmith.
