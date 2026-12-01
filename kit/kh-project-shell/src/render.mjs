// Server-side rendering of the shared chrome. Pure functions, no I/O: works in Cloudflare Workers, Pages build scripts
// and Node. CSS and JS come inlined (PSI: no extra request) from src/khs.css.mjs + src/khs.js.mjs.
import { KHS_CSS } from "./khs.css.mjs";
import { KHS_JS } from "./khs.js.mjs";
import { KHS_VERSION, KHS_ID } from "./version.mjs";
import { t } from "./i18n.mjs";
import { GLOBAL_KEYS, badgeOf, helpGroups, runtimeKeys } from "./keys.mjs";

export { KHS_VERSION, KHS_ID };

export function esc(s) {
  return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
  });
}
function kbds(keys) {
  return keys.map(function (k) { return "<kbd>" + esc(k.length === 1 ? k.toUpperCase() : k) + "</kbd>"; }).join(" ");
}

/** <head> content: charset, viewport, robots, title, favicon, Titillium Web, kit CSS (+ optional consumer CSS). */
export function khsHead(o) {
  const fonts = o.fonts === false ? "" :
    "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>"
    + "<link href=\"https://fonts.googleapis.com/css2?family=Titillium+Web:wght@400;600;700&display=swap\" rel=\"stylesheet\">";
  const accent = o.accent ? ":root{--khs-accent:" + esc(o.accent) + "}" : "";
  return "<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
    + (o.noindex === false ? "" : "<meta name=\"robots\" content=\"noindex, nofollow\">")
    + "<title>" + esc(o.title) + "</title>"
    + (o.favicon ? "<link rel=\"icon\" href=\"" + esc(o.favicon) + "\" type=\"image/svg+xml\">" : "")
    + fonts + "<style data-khs-css=\"" + esc(KHS_VERSION) + "\">" + KHS_CSS + accent + "</style>"
    + (o.css ? "<style data-khs-consumer-css>" + o.css + "</style>" : "");
}

/** Header (CU order): menu · brand | product · top nav · search · portrait · A− A+ · ? */
export function khsHeader(o) {
  const s = t(o.lang);
  const b = o.brand || {};
  const brand = "<a class=\"khs-brand\" href=\"" + esc(b.href || "/") + "\" aria-label=\"" + esc((b.name || "") + (b.product ? " " + b.product : "")) + "\">"
    + (b.logoHtml || "") + (b.name && !b.logoHtml ? "<span class=\"khs-brand-name\">" + esc(b.name) + "</span>" : "")
    + (b.product ? "<span class=\"khs-brand-product\">" + esc(b.product) + "</span>" : "") + "</a>";
  const nav = (o.topNav && o.topNav.length) ? "<nav class=\"khs-top-nav\" aria-label=\"Main\">" + o.topNav.map(function (l) {
    return "<a href=\"" + esc(l.href) + "\">" + esc(l.label) + "</a>";
  }).join("") + "</nav>" : "";
  return "<header class=\"khs-top\">"
    + "<button class=\"khs-menu-btn\" type=\"button\" aria-label=\"" + esc(s.menu) + "\" data-khs-action=\"menu\">☰</button>"
    + brand + nav
    + "<button class=\"khs-search-btn\" type=\"button\" data-khs-action=\"search\" aria-label=\"" + esc(s.searchAria) + "\"><span>" + esc(s.search) + "</span><kbd>⌘K</kbd></button>"
    + "<a class=\"khs-me\" id=\"khs-me\" href=\"" + esc((o.me && o.me.href) || "#") + "\" hidden></a>"
    + "<div class=\"khs-zoom\" role=\"group\" aria-label=\"" + esc(s.zoomGroup) + "\"><button type=\"button\" data-khs-action=\"zoom-out\" aria-label=\"" + esc(s.zoomOut) + "\">A−</button><button type=\"button\" data-khs-action=\"zoom-in\" aria-label=\"" + esc(s.zoomIn) + "\">A+</button></div>"
    + "<button class=\"khs-help-btn\" type=\"button\" data-khs-action=\"help\" aria-label=\"" + esc(s.help) + "\">?</button>"
    + "</header>";
}

/** Left panel navigation from the registry (badge on every entry with a key). */
export function khsNav(reg, o) {
  const lang = (o && o.lang) || "en";
  const cur = o && o.current;
  const groups = (o && o.groups) || [{ label: null, ids: reg.items.filter(function (i) { return i.context === "nav"; }).map(function (i) { return i.id; }) }];
  return "<div class=\"khs-side-nav\">" + groups.map(function (g) {
    const links = g.ids.map(function (id) { return reg.items.filter(function (i) { return i.id === id; })[0]; }).filter(Boolean).map(function (it) {
      return "<a class=\"khs-nav-item" + (it.id === cur ? " khs-active" : "") + "\" href=\"" + esc(it.href) + "\" data-khs-key=\"" + esc(it.id) + "\">"
        + "<span>" + esc(it.label[lang] || it.label.en) + "</span><kbd class=\"khs-badge-key\">" + esc(badgeOf(reg, it)) + "</kbd></a>";
    }).join("");
    return "<div class=\"khs-nav-group\">" + (g.label ? "<div class=\"khs-nav-label\">" + esc(g.label) + "</div>" : "") + links + "</div>";
  }).join("") + "</div>";
}

/** The ONE place for build metadata: bottom of the left panel (KH: not in a footer at the end of a long page). */
export function khsBuildMeta(o) {
  const s = t(o.lang);
  const b = o.build || {};
  const parts = [];
  if (b.version) parts.push(b.versionHref ? "<a href=\"" + esc(b.versionHref) + "\">v" + esc(b.version) + "</a>" : "v" + esc(b.version));
  if (b.build) parts.push(esc(s.build) + " " + esc(b.build));
  if (b.commit) parts.push("<code>" + esc(b.commit) + "</code>");
  if (b.data) parts.push(esc(s.data) + " " + esc(b.data));
  return "<div class=\"khs-ver\" data-khs-build>" + parts.join(" · ")
    + "<span class=\"khs-ver-kit\">" + esc(s.kit) + " " + esc(KHS_ID) + " " + esc(KHS_VERSION) + "</span></div>";
}

/** ⌘K search panel + "?" help generated from the registry. */
export function khsOverlays(o) {
  const s = t(o.lang);
  const lang = o.lang || "en";
  const ctx = { global: s.ctxGlobal, nav: s.ctxNav, search: s.ctxSearch, page: s.ctxPage };
  const helpHtml = helpGroups(o.keys).map(function (g) {
    return "<h3>" + esc(ctx[g.context] || g.context) + "</h3><dl>" + g.entries.map(function (e) {
      return "<dt>" + kbds(e.keys) + "</dt><dd>" + esc(e.label[lang] || e.label.en) + "</dd>";
    }).join("") + "</dl>";
  }).join("");
  return "<div class=\"khs-overlay\" id=\"khs-search\" hidden><div class=\"khs-panel\">"
    + "<input id=\"khs-q\" type=\"search\" placeholder=\"" + esc(s.searchPlaceholder) + "\" autocomplete=\"off\" aria-label=\"" + esc(s.searchAria) + "\">"
    + "<ul id=\"khs-results\"></ul><div class=\"khs-s-foot\">" + s.searchFoot + "</div></div></div>"
    + "<div class=\"khs-overlay\" id=\"khs-help\" hidden><div class=\"khs-panel khs-help\" role=\"dialog\" aria-label=\"" + esc(s.helpTitle) + "\">"
    + "<h2>" + esc(s.helpTitle) + "</h2>" + helpHtml
    + (o.helpExtraHtml ? "<div class=\"khs-gloss\">" + o.helpExtraHtml + "</div>" : "") + "</div></div>";
}

/** Runtime configuration for khs.js. */
export function khsConfig(o) {
  const s = t(o.lang);
  const cfg = {
    version: KHS_VERSION, lang: o.lang || "en", keys: runtimeKeys(o.keys, o.lang || "en"),
    strings: { searchEmpty: s.searchEmpty, me: s.me, goTo: s.ctxNav },
    me: o.me || null, search: o.search || null,
  };
  return "<script type=\"application/json\" id=\"khs-config\">" + JSON.stringify(cfg).replace(/</g, "\\u003c") + "</script>";
}

/** Map an e-mail to a person of the consumer's people list (nothing guessed: unknown e-mail → monogram from e-mail). */
export function personFromEmail(email, people) {
  const em = String(email || "").toLowerCase();
  if (!em) return null;
  const p = (people || []).filter(function (x) { return (x.emails || []).indexOf(em) >= 0; })[0];
  return p ? { short: p.short, name: p.name, initials: p.initials || p.short, portrait: p.portrait || null }
    : { short: em, name: em, initials: em.slice(0, 2).toUpperCase(), portrait: null };
}

/**
 * Whole page. o = { lang, title, consumer, usedVersion, brand, topNav, keys (defineKeys), current, navGroups,
 *   sideExtraHtml, main, build, me, search, helpExtraHtml, favicon, accent, css, fonts }
 */
export function khsPage(o) {
  const lang = o.lang || "en";
  return "<!doctype html><html lang=\"" + esc(lang) + "\" class=\"khs-root\" data-khs=\"" + esc(KHS_VERSION) + "\" data-khs-consumer=\"" + esc(o.consumer || "") + "\""
    + (o.usedVersion && o.usedVersion !== KHS_VERSION ? " data-khs-stale=\"" + esc(o.usedVersion) + "\"" : "") + "><head>"
    + khsHead(o) + "</head><body class=\"khs\">"
    + khsHeader(o)
    + "<div class=\"khs-layout\"><nav class=\"khs-side\" aria-label=\"Project\">" + khsNav(o.keys, { lang: lang, current: o.current, groups: o.navGroups })
    + (o.sideExtraHtml || "") + khsBuildMeta(o) + "</nav>"
    + "<main class=\"khs-content\">" + o.main + "</main></div>"
    + khsOverlays(o) + khsConfig(o) + "<script>" + KHS_JS + "</script></body></html>";
}

export { GLOBAL_KEYS };
