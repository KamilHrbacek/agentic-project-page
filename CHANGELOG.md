# Changelog

All notable changes to this template. Versions follow the kit version (SemVer with stages alpha → beta → stable).
Dates in UTC. The detailed kit history — including what an existing project must do on update — is in
[`kit/kh-project-page/CHANGELOG.md`](kit/kh-project-page/CHANGELOG.md) and
[`kit/kh-project-shell/CHANGELOG.md`](kit/kh-project-shell/CHANGELOG.md).

## 0.1.2-alpha — 2026-12-01

First public release as a GitHub template repository (pre-release).

- Kit @kh/project-page 0.1.2-alpha with @kh/project-shell, identical to the published download
  (https://forms.flowsmith.online/kit/project-page/latest.zip).
- Example project "Café Nova" (fictional) in `project-data/project.json`, logo in `project-data/logo.svg`.
- `npm run page` / `npm run page:check`; GitHub Actions workflow validating every push and pull request, optional
  GitHub Pages deploy (`PAGES_DEPLOY` repository variable).
- README in English and Czech (quick start, shortcuts, how agents keep the page updated, versioning), MIT licence.
- Agent starters in `templates/` (CLAUDE.md snippet, WISHLIST, CHANGELOG).
