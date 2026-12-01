## Projektová stránka (vlož do CLAUDE.md) / Project page (paste into CLAUDE.md)

- Projektová stránka je rozhraní mezi člověkem a agenty. Zdroj dat: `project-data/project.json` (schéma `kh-project-page/1`, kit v `kit/`).
- Kdykoli změníš stav projektu (rozhodnutí → nové ADR, otázka, odpověď, vydání, sprint, chyba → test, nový úkol ve WISHLIST), uprav `project-data/project.json` **ve stejném commitu**, spusť `npm run page:check` a `npm run page` (stránka v `project/`).
- ADR se nepřepisuje: změna = nové ADR se stavem `accepted` a staré dostane `superseded` + `superseded_by`.
- „Čeká na koho“ jen pro krok, který opravdu umí jen ta osoba; vždy vyplň `why_only`. Co zvládneš ty, udělej.
- Náklady sprintu: `estimate` před sprintem; `actual` jen se zdrojem měření, jinak `null` (stránka ukáže „neměřeno“).
- Žádné e-maily, hesla ani klíče do `project-data/project.json`. Časy v UTC.
- Složku `kit/` neupravuj; novou verzi kitu převezmi celou a přepiš `kit_version`.

- The project page is the human ↔ agent interface. Data: `project-data/project.json`. Update it in the same commit as any change of project state and run `npm run page:check` + `npm run page`. Never rewrite an ADR (a change is a new ADR). Waiting items need `why_only`. Unmeasured cost stays `null`. No e-mails or secrets. UTC times. Do not edit `kit/`.
