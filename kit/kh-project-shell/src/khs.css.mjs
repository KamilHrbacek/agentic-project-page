// Source of truth for the kit's styles (String.raw keeps it verbatim; no backticks or ${ inside).
export const KHS_CSS = String.raw`/* @kh/project-shell — shared project chrome (header, ⌘K search, user portrait, A−/A+, "?" help, typography,
   key badges, build metadata). Extracted from the CONTROL UNIT portal (KamilHrbacek/PhotoRobot-CU apps/portal/portal.css
   blob b7e630ed, KH 2026-11-26: "společné projektové rozhraní se přebírá z CONTROL UNIT").
   Everything here is kit-owned: consumers must not redefine .khs-* / #khs-* selectors (bin/khs-check.mjs). Change it
   here, bump the version, consumers take the new version. Brand accent may be set by the consumer via --khs-accent. */
:root {
  --khs-accent: #FF6000;
  --khs-accent-soft: #fff1e8;
  --khs-bg: #ffffff;
  --khs-bg-side: #f7f7f6;
  --khs-fg: #141414;
  --khs-muted: #6b6b6b;
  --khs-line: #e6e4e1;
  --khs-code-bg: #f4f3f1;
  --khs-row-alt: #fbfaf9;
  --khs-shadow: 0 12px 40px rgba(0,0,0,.18);
  --khs-top-h: 56px;
  --khs-side-w: 260px;
  --khs-font: 'Titillium Web', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --khs-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
}
@media (prefers-color-scheme: dark) {
  :root {
    --khs-accent-soft: #2a1a10;
    --khs-bg: #111111;
    --khs-bg-side: #171717;
    --khs-fg: #ececec;
    --khs-muted: #9a9a9a;
    --khs-line: #2a2a2a;
    --khs-code-bg: #1d1d1d;
    --khs-row-alt: #151515;
    --khs-shadow: 0 12px 40px rgba(0,0,0,.6);
  }
}
.khs, .khs * { box-sizing: border-box; }
html.khs-root { -webkit-text-size-adjust: 100%; }
body.khs {
  margin: 0; background: var(--khs-bg); color: var(--khs-fg);
  font-family: var(--khs-font); font-size: 16px; line-height: 1.6;
}
body.khs a { color: var(--khs-accent); text-decoration: none; }
body.khs a:hover { text-decoration: underline; }

/* ---- Header (CU .top): brand | top nav | search | portrait | A− A+ | ? */
.khs-top {
  position: sticky; top: 0; z-index: 10; height: var(--khs-top-h);
  display: flex; align-items: center; gap: 12px; padding: 0 16px;
  background: var(--khs-bg); border-bottom: 1px solid var(--khs-line);
}
body.khs .khs-brand { display: flex; align-items: center; gap: 10px; min-width: 0; color: var(--khs-fg); font-size: 18px; white-space: nowrap; }
body.khs .khs-brand:hover { text-decoration: none; }
.khs-brand img, .khs-brand svg { display: block; height: 40px; width: auto; flex: none; }
.khs-brand-name { font-weight: 700; }
.khs-brand-product { padding-left: 12px; border-left: 1px solid var(--khs-line); font-size: 16px; font-weight: 600; color: var(--khs-muted); overflow: hidden; text-overflow: ellipsis; }
.khs-top-nav { display: flex; gap: 4px; margin-left: 12px; min-width: 0; }
body.khs .khs-top-nav a { padding: 6px 12px; border-radius: 8px; color: var(--khs-fg); font-weight: 600; font-size: 15px; white-space: nowrap; }
body.khs .khs-top-nav a:hover { background: var(--khs-accent-soft); text-decoration: none; color: var(--khs-accent); }
.khs-search-btn {
  margin-left: auto; display: flex; align-items: center; gap: 24px; flex: 0 1 auto;
  min-width: 0; height: 34px; padding: 0 10px; border: 1px solid var(--khs-line); border-radius: 8px;
  background: var(--khs-bg-side); color: var(--khs-muted); font: inherit; font-size: 14px; cursor: pointer; white-space: nowrap;
}
.khs-search-btn span { overflow: hidden; text-overflow: ellipsis; }
.khs-help-btn, .khs-menu-btn {
  flex: none; width: 34px; height: 34px; border: 1px solid var(--khs-line); border-radius: 8px;
  background: var(--khs-bg-side); color: var(--khs-fg); font: inherit; font-weight: 700; cursor: pointer;
}
.khs-menu-btn { display: none; }
.khs-zoom { display: flex; gap: 4px; flex: none; }
.khs-zoom button { height: 32px; min-width: 36px; padding: 0 8px; border: 1px solid var(--khs-line); border-radius: 8px; background: var(--khs-bg-side); color: var(--khs-fg); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.khs-zoom button:hover, .khs-help-btn:hover, .khs-search-btn:hover { border-color: var(--khs-accent); color: var(--khs-accent); }
body.khs .khs-me { display: inline-flex; flex: none; align-items: center; gap: 8px; height: 36px; padding: 0 12px 0 4px; border: 1px solid var(--khs-line); border-radius: 999px; background: var(--khs-bg-side); color: var(--khs-fg); font-size: 14px; white-space: nowrap; }
.khs-me[hidden] { display: none !important; }
body.khs .khs-me:hover { border-color: var(--khs-accent); text-decoration: none; }

/* ---- Key badges (KH: every element with a key shows a visible badge, consistently everywhere) */
.khs kbd, .khs-kbd {
  display: inline-block; min-width: 18px; text-align: center;
  font-family: var(--khs-mono); font-size: 12px; line-height: 16px;
  padding: 1px 6px; border: 1px solid var(--khs-line); border-bottom-width: 2px; border-radius: 4px;
  background: var(--khs-bg); color: var(--khs-fg);
}
.khs-badge-key { margin-left: auto; flex: none; color: var(--khs-muted); }

/* ---- Avatar (CU .av): round grayscale portrait 28–40 px, or a monogram of the same size */
.khs-av { --av: 32px; display: inline-flex; flex: none; align-items: center; justify-content: center; width: var(--av); height: var(--av); border-radius: 50%; overflow: hidden; vertical-align: middle; background: var(--khs-fg); color: var(--khs-bg); font-size: calc(var(--av) * .36); font-weight: 700; letter-spacing: .02em; line-height: 1; }
.khs-av img { display: block; width: 100%; height: 100%; max-width: none; margin: 0; border-radius: 50%; object-fit: cover; object-position: 50% 20%; filter: grayscale(1) contrast(1.04); background: var(--khs-code-bg); }

/* ---- Layout: left panel (menu stays put, build metadata at its bottom) + content */
.khs-layout { display: grid; grid-template-columns: var(--khs-side-w) minmax(0, 1fr); zoom: var(--khs-zoom, 1); }
.khs-side {
  position: sticky; top: var(--khs-top-h); height: calc(100vh - var(--khs-top-h)); overflow-y: auto;
  padding: 20px 12px 0; background: var(--khs-bg-side); border-right: 1px solid var(--khs-line);
  display: flex; flex-direction: column; overflow-anchor: none; scrollbar-gutter: stable; overscroll-behavior: contain;
}
.khs-side-nav { flex: 1 0 auto; padding-bottom: 20px; }
.khs-nav-label { padding: 0 10px 4px; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--khs-muted); }
.khs-nav-group { margin-bottom: 18px; }
body.khs .khs-nav-item {
  display: flex; align-items: center; gap: 8px; padding: 4px 10px; border-radius: 6px; color: var(--khs-fg); font-size: 15px;
  border-left: 3px solid transparent; line-height: 1.5; white-space: nowrap;
}
.khs-nav-item span { overflow: hidden; text-overflow: ellipsis; }
body.khs .khs-nav-item:hover { background: var(--khs-accent-soft); text-decoration: none; }
body.khs .khs-nav-item.khs-active { background: var(--khs-accent-soft); border-left-color: var(--khs-accent); font-weight: 600; }
.khs-ver {
  position: sticky; bottom: 0; margin: 0 -12px; padding: 10px 22px 12px;
  background: var(--khs-bg-side); border-top: 1px solid var(--khs-line);
  font-size: 12px; line-height: 1.5; color: var(--khs-muted);
}
body.khs .khs-ver a { color: var(--khs-muted); font-weight: 600; }
body.khs .khs-ver a:hover { color: var(--khs-accent); }
.khs-ver code { font-family: var(--khs-mono); font-size: 11px; background: none; padding: 0; }
.khs-ver-kit { display: block; opacity: .85; }
.khs-content { padding: 28px 40px 60px; max-width: 1060px; min-width: 0; }

/* ---- Typography of the content area (CU article) */
.khs-content h1 { font-size: 34px; line-height: 1.2; margin: 0 0 12px; font-weight: 700; }
.khs-content h2 { font-size: 24px; margin: 36px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--khs-line); font-weight: 700; }
.khs-content h3 { font-size: 19px; margin: 26px 0 8px; font-weight: 600; }
.khs-content p, .khs-content li { max-width: 78ch; }
.khs-content code { font-family: var(--khs-mono); font-size: .86em; padding: 1px 5px; border-radius: 4px; background: var(--khs-code-bg); }
.khs-content { overflow-wrap: break-word; }
.khs-content table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; margin: 14px 0; font-size: 14.5px; }
.khs-content pre { overflow-x: auto; padding: 14px 16px; border-radius: 8px; background: var(--khs-code-bg); border: 1px solid var(--khs-line); line-height: 1.35; }
.khs-content th, .khs-content td { padding: 7px 12px; border: 1px solid var(--khs-line); text-align: left; vertical-align: top; }
.khs-content th { background: var(--khs-bg-side); font-weight: 700; }
.khs-content tr:nth-child(even) td { background: var(--khs-row-alt); }
.khs-muted { color: var(--khs-muted); }
.khs-crumbs { font-size: 13px; color: var(--khs-muted); margin: 0 0 8px; }

/* ---- Cards and KPI tiles (CU .ov-card / .ov-kpi proportions) */
.khs-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin: 22px 0; }
.khs-kpi { display: flex; flex-direction: column; gap: 2px; padding: 14px 16px; border: 1px solid var(--khs-line); border-radius: 12px; color: var(--khs-fg); background: var(--khs-bg); }
.khs-kpi b { font-size: 32px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.khs-kpi span { font-size: 14px; color: var(--khs-muted); line-height: 1.3; }
.khs-kpi-kh { border-color: var(--khs-accent); background: var(--khs-accent-soft); }
.khs-kpi-kh b { color: var(--khs-accent); }
.khs-card { border: 1px solid var(--khs-line); border-radius: 12px; padding: 4px 20px 16px; margin: 0 0 18px; background: var(--khs-bg); min-width: 0; }
.khs-content .khs-card h2, .khs-content .khs-card h3 { margin-top: 14px; border-bottom: 0; }
.khs-grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 18px; }
.khs-grid2 > .khs-card { margin: 0; }
.khs-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
.khs-cards > .khs-card { margin: 0; }
.khs-note { padding: 10px 14px; border: 1px solid var(--khs-accent); border-radius: 10px; background: var(--khs-accent-soft); font-size: 15px; }
.khs-pill { display: inline-block; padding: 0 8px; border-radius: 999px; font-size: 12px; font-weight: 600; border: 1px solid var(--khs-line); background: var(--khs-bg-side); color: var(--khs-fg); }
.khs-pill-alpha { border-color: #c98a00; color: #8a5f00; }
.khs-pill-beta { border-color: #2b6cb0; color: #2b6cb0; }
.khs-pill-stable { border-color: #2f7a45; color: #2f7a45; }
@media (prefers-color-scheme: dark) { .khs-pill-alpha { color: #e0b040; } .khs-pill-beta { color: #7fb0e8; } .khs-pill-stable { color: #6cc28a; } }

/* ---- Overlays: ⌘K search and "?" help (CU .overlay/.panel/.help) */
.khs-overlay {
  position: fixed; inset: 0; z-index: 50; display: flex; justify-content: center; align-items: flex-start;
  padding: 12vh 16px 16px; background: rgba(0,0,0,.35);
}
.khs-overlay[hidden] { display: none; }
.khs-panel { width: 100%; max-width: 640px; border-radius: 12px; background: var(--khs-bg); border: 1px solid var(--khs-line); box-shadow: var(--khs-shadow); overflow: hidden; color: var(--khs-fg); }
#khs-q { width: 100%; padding: 16px 18px; border: 0; border-bottom: 1px solid var(--khs-line); outline: none; background: var(--khs-bg); color: var(--khs-fg); font: inherit; font-size: 18px; }
#khs-results { list-style: none; margin: 0; padding: 6px; max-height: 55vh; overflow-y: auto; }
body.khs #khs-results li a { display: block; padding: 8px 12px; border-radius: 8px; color: var(--khs-fg); }
body.khs #khs-results li a:hover, body.khs #khs-results li.khs-sel a { background: var(--khs-accent-soft); text-decoration: none; }
#khs-results .khs-r-s { font-size: 12px; color: var(--khs-muted); text-transform: uppercase; letter-spacing: .05em; }
#khs-results .khs-r-t { font-weight: 600; }
#khs-results .khs-r-x { font-size: 13px; color: var(--khs-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#khs-results .khs-r-none { padding: 10px 12px; color: var(--khs-muted); }
#khs-results mark { background: none; color: var(--khs-accent); font-weight: 700; }
.khs-s-foot { padding: 8px 14px; border-top: 1px solid var(--khs-line); font-size: 12px; color: var(--khs-muted); }
.khs-help { padding: 20px 24px; max-height: 80vh; overflow-y: auto; }
.khs-help h2 { margin: 0 0 12px; font-size: 20px; }
.khs-help h3 { margin: 16px 0 6px; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--khs-muted); }
.khs-help dl { display: grid; grid-template-columns: max-content 1fr; gap: 8px 18px; margin: 0; }
.khs-help dd { margin: 0; color: var(--khs-muted); }
.khs-help .khs-gloss { margin-top: 16px; font-size: 14px; color: var(--khs-muted); }

/* ---- Responsive (CU breakpoints) */
@media (min-width: 1400px) { .khs-content { max-width: 1320px; } .khs-content p, .khs-content li { max-width: 92ch; } body.khs { font-size: 17px; } }
@media (max-width: 1100px) { .khs-top-nav { display: none; } }
@media (max-width: 860px) {
  .khs-layout { grid-template-columns: minmax(0, 1fr); }
  .khs-side { position: fixed; top: var(--khs-top-h); left: 0; width: 280px; z-index: 20; transform: translateX(-100%); visibility: hidden; transition: transform .2s, visibility .2s; }
  body.khs-nav-open .khs-side { transform: none; visibility: visible; box-shadow: var(--khs-shadow); }
  .khs-menu-btn { display: block; }
  .khs-content { padding: 20px 16px 48px; }
  .khs-search-btn { gap: 8px; }
  .khs-search-btn kbd { display: none; }
  .khs-brand-product { display: none; }
  .khs-zoom { display: none; }
  .khs-me b { display: none; }
  body.khs .khs-me { padding: 0 4px; }
  .khs-content h1 { font-size: 27px; }
  .khs-s-foot { display: none; }
}
@media (max-width: 420px) { .khs-top { gap: 8px; padding: 0 10px; } .khs-brand img, .khs-brand svg { height: 32px; } .khs-brand-name { font-size: 16px; } }
@media (max-width: 640px) { .khs-kpi b { font-size: 26px; } .khs-grid2 { grid-template-columns: minmax(0, 1fr); } .khs-card { padding: 4px 14px 14px; } }
@media (prefers-reduced-motion: reduce) { .khs-side { transition: none; } }
@media print { .khs-top, .khs-side, .khs-overlay { display: none !important; } .khs-layout { display: block; } }
`;
