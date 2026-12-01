# @kh/project-shell — shared chrome (do not edit)

One versioned source of the header, ⌘K / `/` search, user portrait or monogram, A−/A+ text size, `?` help, typography,
**one key registry** (bindings, visible key badges and the help are all generated from it) and **one build-metadata
place** (bottom of the left panel) for project pages.

- The letter of a shortcut comes from the English label and is the same in every language (the registry enforces it).
- Consumers may set the content, their navigation entries, brand/product name and the brand accent `--khs-accent`;
  they must not redefine `.khs-*` / `#khs-*` selectors.
- `dist/manifest.json` = version + sha256 of the shipped files; `bin/khs-check.mjs` reports local edits of the kit.
- Public manifest: https://forms.flowsmith.online/kit/project-shell/manifest.json
- History: `CHANGELOG.md`. EN + CS strings in `src/i18n.mjs`.

Česky: společná kostra projektových stránek — neupravuj, nové verze bereš celé.
