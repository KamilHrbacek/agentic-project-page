# Agentic Project Page — projektová stránka pro agentní projekty

**Projektová stránka z jednoho souboru.** Jeden JSON (`project-data/project.json`) se promění v hotovou, rychlou,
statickou projektovou stránku, která je rozhraním mezi lidmi a AI agenty: manažerské shrnutí, kdo na koho čeká, stav,
otevřené otázky, rozhodnutí (registr ADR), tým, sprinty s náklady a Ganttem, vydání, testy, postupy a slovníček —
s klávesovými zkratkami, hledáním ⌘K, světlým i tmavým režimem. Tvoje barvy, tvoje logo.

*English: [README.md](README.md)*

- Ukázka naživo: https://forms.flowsmith.online/kit/project-page/example/
- Lekce (jak řídit projekt s agenty): https://flowsmith.online/cs/academy/how-to-run-a-project/
- Verze kitu: **0.1.2-alpha** (předběžné vydání, viz [CHANGELOG.md](CHANGELOG.md))

Člověk čte stránku, agenti čtou a udržují soubory v gitu. Stránka vzniká z jednoho zkontrolovaného datového souboru,
takže čísla na přehledu vždy sedí se seznamy za nimi, rozhodnutí se tiše nepřepisují a nic neměřeného se netváří jako fakt.

## Rychlý start

1. Klikni na **Use this template → Create a new repository** (vpravo nahoře na této stránce).
2. Uprav `project-data/project.json`: název, popis, cíl, odkazy, lidi, otázky, rozhodnutí, sprinty.
   Ukázka je smyšlený projekt kavárny „Café Nova“ — nahraď ho svým.
3. Barvy a logo: v `project.json` → `theme` nastav `accent` (barva tvé značky) a nahraď `project-data/logo.svg`.
4. Postav stránku: `npm run page` (stačí **Node.js 20+**, nic se neinstaluje). Otevři `project/index.html` v prohlížeči.
   `npm run page:check` jen zkontroluje data.
5. Nasazení (vyber jedno):
   - **Cloudflare Pages**: připoj repozitář, build command `npm run page`, výstupní složka `project`.
   - **GitHub Pages**: Settings → Pages → Source „GitHub Actions“ a přidej proměnnou repozitáře `PAGES_DEPLOY` = `true`
     (Settings → Secrets and variables → Actions → Variables). Přiložený workflow pak stránku postaví a nasadí při každém pushi do `main`.

Workflow `.github/workflows/project-page.yml` spouští `npm run page:check` při každém pushi a pull requestu — špatná
data zastaví už PR, ne živý web.

## Co je uvnitř

| Cesta | K čemu |
|---|---|
| `project-data/project.json` | **Jediný zdroj dat stránky.** Upravuješ ty nebo agent. |
| `project-data/logo.svg` | Logo projektu (nahraď svým). |
| `kit/kh-project-page/` | Šablona stránky: sekce, Gantt, registr ADR, kontrola dat, JSON schéma. Neupravuj — bereš nové verze. |
| `kit/kh-project-shell/` | Společná kostra: hlavička, hledání ⌘K, nápověda `?`, registr kláves, build razítko v levém panelu. Neupravuj. |
| `templates/` | Vzory pro tvoje repo: `CLAUDE-snippet.md` (odstavec pro agenta), `WISHLIST.md`, `CHANGELOG.md`. |
| `package.json` | `npm run page` (postaví do `project/`) a `npm run page:check` (jen kontrola). |

## Barvy, logo, jazyky

`theme.accent` se propíše do CSS proměnné `--khs-accent`, jemný podklad se dopočítá pro světlý i tmavý režim. Popisky
nepiš do obrázků — zůstávají skutečný text, aby fungoval překlad. `"languages": ["cs", "en"]` — první jazyk je hlavní
stránka, další jsou v podsložce (`/en/`). Každý text může být řetězec, nebo `{ "cs": "…", "en": "…" }`.

## Klávesové zkratky

Stejné ve všech projektech. Písmeno je vždy první písmeno **anglického** názvu a v každém jazyce stejné; u každé
položky menu je vidět štítek s klávesou a `?` ukáže všechny.

| Klávesa | Akce |
|---|---|
| `⌘K` / `Ctrl+K` nebo `/` | Hledání |
| `?` | Nápověda (všechny zkratky) |
| `Esc` | Zavřít |
| `+` `−` `0` | Větší / menší / výchozí písmo |
| `g h` | Přehled |
| `g s` | Stav |
| `g q` | Otázky |
| `g j` | Rozhodnutí (ADR) |
| `g t` | Tým |
| `g d` | Plán vývoje (sprinty, Gantt) |
| `g r` | Vydání a pool úkolů |
| `g l` | Chyby a testy |
| `g p` | Jak vyvíjíme (a slovníček) |
| `g f` | Soubory |

## Jak stránku udržují agenti

Do svého `CLAUDE.md` (nebo `AGENTS.md`) vlož odstavec z `templates/CLAUDE-snippet.md`. Agent pak po každé změně stavu
projektu (rozhodnutí, otázka, odpověď, vydání, sprint, chyba) upraví `project-data/project.json` **ve stejném commitu**
a spustí `npm run page:check` a `npm run page`. Kontrola hlídá: `why_only` u každé položky „čeká na“, čísla na přehledu
podložená seznamy, trvalá čísla ADR (změna = nové ADR), povinný odhad nákladů sprintu a skutečnost jen se zdrojem měření
(jinak „neměřeno“), žádné e-maily ani klíče či hesla na stránce.

## Verze

Kit má vlastní verzi (SemVer se stupni alfa → beta → stable). Projekt si ji pamatuje v `project.json` → `kit_version`,
stránka ji nese v `<html data-kpp="…">`. Aktualizace: stáhni nové vydání z **Releases** tohoto repozitáře (nebo
https://forms.flowsmith.online/kit/project-page/latest.zip), nahraď složku `kit/`, přečti `kit/kh-project-page/CHANGELOG.md`
(co musíš udělat) a přepiš `kit_version`.

## Původ a licence

Kanonická projektová stránka agentních projektů skupiny KH (standard KH OS S-WEB-04, https://kh-os.com), zveřejněná jako
šablona pro studenty FlowSmith Academy (https://flowsmith.online/cs/academy/) a každého, kdo řídí projekty s AI agenty.
Neobsahuje interní ani zákaznická data; ukázkový projekt je smyšlený. Licence MIT — viz [LICENSE](LICENSE).
© 2026 Kamil Hrbáček / FlowSmith.
