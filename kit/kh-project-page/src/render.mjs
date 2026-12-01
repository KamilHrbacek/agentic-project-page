// Canonical project page renderer. Pure functions, no I/O: Node build script, Cloudflare Worker or Pages build.
// Chrome (header, left panel with key badges, ⌘K search, "?" help, A−/A+, portrait, build metadata) comes from
// @kh/project-shell; this file renders the CONTENT from one data file (schema kh-project-page/1) in the section order
// of KH OS standard S-WEB-04 (§4.1 overview first, then status, questions, ADR, team, plan, releases, tests, practices,
// files). Numbers on the overview are links to the list behind them. Nothing unknown is shown as a fact.
import { khsPage, defineKeys, esc, KHS_VERSION } from "../../kh-project-shell/src/index.mjs";
import { SECTIONS } from "./keys.mjs";
import { s as strings, L } from "./i18n.mjs";
import { ganttSvg } from "./gantt.mjs";
import { KPP_CSS, KPP_JS } from "./assets.mjs";
import { KPP_VERSION, KPP_ID } from "./version.mjs";

const arr = (v) => (Array.isArray(v) ? v : []);
const day = (iso) => (iso ? String(iso).slice(0, 10) : "");
const fmtTok = (n) => (n === null || n === undefined ? null : Number(n) >= 1e6 ? (Number(n) / 1e6).toFixed(1).replace(/\.0$/, "") + " M" : Number(n) >= 1e3 ? Math.round(Number(n) / 1e3) + " k" : String(n));
const fmtUsd = (n) => (n === null || n === undefined ? null : "$" + Number(n).toFixed(Number(n) < 100 ? 2 : 0));
// http(s), mailto and scheme-less (relative / root / #) URLs only — never javascript: or data: from project data
const safeUrl = (u) => { const v = String(u || "").trim(); return v && (/^(https?:|mailto:)/i.test(v) || !/^[a-z][a-z0-9+.-]*:/i.test(v)) ? v : "#"; };
const asset = (u, ab) => { const v = safeUrl(u); return ab && v !== "#" && !/^(https?:|\/|#|mailto:)/i.test(v) ? ab + v.replace(/^\.\//, "") : v; };
const lnk = (href, text) => "<a href=\"" + esc(safeUrl(href)) + "\">" + esc(text) + "</a>";
const ref = (r) => (r ? (/^https?:\/\//.test(r) ? " " + lnk(r, "↗") : " <span class=\"kpp-meta\">" + esc(r) + "</span>") : "");

/** Section wrapper: anchor + search block (data-khs-s) + heading. */
function sec(id, title, inner, words) {
  return "<section class=\"kpp-sec\" id=\"" + id + "\" data-khs-s=\"" + esc(words || title) + "\"><h2>" + esc(title) + "</h2>" + inner + "</section>";
}

function stageOf(st, T) { const k = ["alpha", "beta", "stable"].includes(st) ? st : "alpha"; return "<span class=\"khs-pill khs-pill-" + k + "\">" + esc(T.stageNames[k]) + "</span>"; }

/** Normalised counts used on the overview (each is a link to its list; the unit test checks they match). */
export function counts(data) {
  const ms = arr(data.milestones);
  const p = data.summary && data.summary.progress;
  return {
    waiting: arr(data.waiting).length,
    openQuestions: arr(data.questions).filter((q) => q.state !== "answered").length,
    answered: arr(data.questions).filter((q) => q.state === "answered").length,
    decisions: arr(data.decisions).length,
    milestonesDone: p && p.done !== undefined ? p.done : ms.filter((m) => m.done).length,
    milestonesTotal: p && p.total !== undefined ? p.total : ms.length,
    tests: arr(data.tests).length,
    testsManual: arr(data.tests).filter((t) => !t.automated).length,
  };
}

/** Project logo for the header (S-WEB-04 §4.4: logo of the project in the header); none → the shell shows the name. */
function logoHtml(data, lang, ab) {
  const lg = data.theme && data.theme.logo;
  if (!lg || !lg.src) return "";
  return "<img src=\"" + esc(asset(lg.src, ab)) + "\" alt=\"" + esc(L(lg.alt, lang) || (data.project && data.project.name) || "") + "\" width=\"" + esc(lg.width || 160) + "\" height=\"" + esc(lg.height || 56) + "\">";
}

function overview(data, lang, T, ab) {
  const P = data.project || {};
  const C = counts(data);
  const links = arr(P.links).map((l, i) => "<a class=\"" + (i === 0 ? "kpp-primary" : "") + "\" href=\"" + esc(safeUrl(l.href)) + "\">" + esc(L(l.label, lang)) + "</a>").join("");
  const kpi = (href, n, label, hi) => "<a class=\"khs-kpi" + (hi ? " khs-kpi-kh" : "") + "\" href=\"" + href + "\"><b>" + esc(n) + "</b><span>" + esc(label) + "</span></a>";
  const waiting = arr(data.waiting);
  const byWho = {};
  for (const w of waiting) (byWho[w.who] = byWho[w.who] || []).push(w);
  const waitHtml = waiting.length ? Object.keys(byWho).map((who) => "<h3>" + esc(who) + " <span class=\"kpp-meta\">(" + byWho[who].length + ")</span></h3><ul class=\"kpp-wait\">"
    + byWho[who].map((w) => "<li id=\"w-" + esc(w.id) + "\"><span class=\"kpp-num\">" + esc(w.id) + "</span>" + esc(L(w.text, lang)) + " <span class=\"khs-pill\">" + esc(T[w.kind] || w.kind) + "</span>"
      + "<br><small>" + esc(T.whyOnly) + ": " + esc(L(w.why_only, lang)) + "</small>" + ref(w.ref) + "</li>").join("") + "</ul>").join("")
    : "<p class=\"kpp-meta\">" + esc(T.waitingNone) + "</p>";
  const S = data.summary || {};
  const rel = S.current_release ? esc(S.current_release) : esc(T.unknown);
  const goals = arr(data.goals).map((g) => "<li>" + esc(L(g, lang)) + "</li>").join("");
  const ach = arr(data.achievements).slice(0, 8).map((a) => "<li><span class=\"kpp-meta\">" + esc(day(a.utc)) + "</span> " + esc(L(a.text, lang)) + ref(a.ref) + "</li>").join("");
  const gallery = arr(data.images).length ? "<h2 class=\"kpp-h\">" + esc(T.gallery) + "</h2><div class=\"kpp-gallery\">" + arr(data.images).map((im) =>
    "<figure><button type=\"button\" data-kpp-zoom=\"" + esc(asset(im.src, ab)) + "\" data-kpp-alt=\"" + esc(L(im.alt, lang)) + "\" data-kpp-caption=\"" + esc(L(im.caption, lang)) + "\">"
    + "<img src=\"" + esc(asset(im.thumb || im.src, ab)) + "\" alt=\"" + esc(L(im.alt, lang)) + "\" width=\"" + esc(im.width || 320) + "\" height=\"" + esc(im.height || 200) + "\" loading=\"lazy\" decoding=\"async\"></button>"
    + (im.caption ? "<figcaption>" + esc(L(im.caption, lang)) + "</figcaption>" : "") + "</figure>").join("") + "</div>" : "";
  return "<section class=\"kpp-sec\" id=\"home\" data-khs-s=\"" + esc(P.name + " " + L(P.description, lang)) + "\">"
    + "<div class=\"kpp-hero\"><div><h1>" + esc(P.name) + "</h1><p>" + esc(L(P.description, lang)) + "</p></div></div>"
    + (links ? "<div class=\"kpp-links\">" + links + "</div>" : "")
    + "<div class=\"khs-kpis\">"
    + kpi("#waiting", C.waiting, T.waiting, C.waiting > 0)
    + kpi("#questions", C.openQuestions, T.open + " · " + L({ cs: "otázky", en: "questions" }, lang))
    + kpi("#decisions", C.decisions, L({ cs: "rozhodnutí (ADR)", en: "decisions (ADR)" }, lang))
    + kpi("#roadmap", C.milestonesDone + " / " + C.milestonesTotal, T.progress + " · " + T.milestones)
    + kpi("#tests", C.tests, L({ cs: "testů z chyb", en: "tests from bugs" }, lang))
    + "</div>"
    + "<div class=\"khs-grid2\">"
    + "<div class=\"khs-card\"><h2 class=\"kpp-h\">" + esc(T.goal) + "</h2><p>" + esc(L(P.goal, lang) || T.unknown) + "</p><p class=\"kpp-meta\">" + esc(T.deadline) + ": " + esc(day(P.deadline_utc) || T.unknown) + " · " + esc(T.stage) + ": " + stageOf(P.stage, T) + "</p>"
    + "<p class=\"kpp-meta\">" + esc(T.release) + ": " + rel + (S.next_release ? " · " + esc(T.nextRelease) + ": " + esc(S.next_release) : "") + "</p></div>"
    + "<div class=\"khs-card\" id=\"waiting\"><h2 class=\"kpp-h\">" + esc(T.waiting) + "</h2>" + waitHtml + "</div>"
    + "</div>"
    + (goals ? "<h2 class=\"kpp-h\">" + esc(T.goals) + "</h2><ul>" + goals + "</ul>" : "")
    + (ach ? "<h2 class=\"kpp-h\">" + esc(T.achievements) + "</h2><ul>" + ach + "</ul>" : "")
    + gallery + "</section>";
}

function status(data, lang, T, title) {
  const st = { green: T.stateGreen, amber: T.stateAmber, red: T.stateRed, unknown: T.stateUnknown };
  const rows = arr(data.status).map((a) => { const k = st[a.state] ? a.state : "unknown"; return "<tr><td>" + esc(L(a.area, lang)) + "</td><td><span class=\"kpp-dot kpp-" + k + "\" aria-hidden=\"true\"></span>" + esc(st[k]) + "</td><td class=\"kpp-right\">" + esc(day(a.updated_utc) || T.unknown) + "</td><td>" + esc(L(a.note, lang)) + "</td></tr>"; }).join("");
  const gaps = arr(data.known_gaps).map((g) => "<li>" + esc(L(g, lang)) + "</li>").join("");
  return sec("status", title, (rows ? "<table><thead><tr><th>" + esc(L({ cs: "Oblast", en: "Area" }, lang)) + "</th><th>" + esc(L({ cs: "Stav", en: "State" }, lang)) + "</th><th>" + esc(T.updated) + "</th><th>" + esc(L({ cs: "Poznámka", en: "Note" }, lang)) + "</th></tr></thead><tbody>" + rows + "</tbody></table>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>")
    + (gaps ? "<h3>" + esc(T.knownGaps) + "</h3><ul>" + gaps + "</ul>" : ""));
}

function questions(data, lang, T, title) {
  const q = arr(data.questions);
  const item = (x) => "<li id=\"" + esc(x.id) + "\"><span class=\"kpp-num\">" + esc(x.id) + "</span>" + esc(L(x.text, lang))
    + " <span class=\"kpp-meta\">— " + esc(T.asked) + " " + esc(x.asked_by || "?") + ", " + esc(day(x.asked_utc)) + (x.owner ? " · " + esc(T.owner) + ": " + esc(x.owner) : "") + "</span>"
    + (x.state === "answered" ? "<br><b>" + esc(T.answer) + ":</b> " + esc(L(x.answer, lang)) + " <span class=\"kpp-meta\">(" + esc(day(x.answered_utc)) + ")</span>" : "") + ref(x.ref) + "</li>";
  const open = q.filter((x) => x.state !== "answered"), ans = q.filter((x) => x.state === "answered");
  return sec("questions", title, "<h3>" + esc(T.open) + " (" + open.length + ")</h3>" + (open.length ? "<ol>" + open.map(item).join("") + "</ol>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>")
    + "<h3>" + esc(T.answered) + " (" + ans.length + ")</h3>" + (ans.length ? "<ol>" + ans.map(item).join("") + "</ol>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>"));
}

function decisions(data, lang, T, title) {
  const list = arr(data.decisions).slice().sort((a, b) => String(b.id).localeCompare(String(a.id))); // newest first (S-WEB-04 §4.8)
  const body = list.map((a) => "<details class=\"kpp-adr\" id=\"" + esc(a.id) + "\"><summary><span class=\"kpp-num\">" + esc(a.id) + "</span>" + esc(L(a.title, lang))
    + " <span class=\"khs-pill\">" + esc(T.adrState[a.state] || a.state) + (a.superseded_by ? " → " + esc(a.superseded_by) : "") + "</span> <span class=\"kpp-meta\">" + esc(day(a.date_utc)) + " · " + esc(a.who || "") + "</span></summary><dl>"
    + "<dt>" + esc(T.context) + "</dt><dd>" + esc(L(a.context, lang)) + "</dd>"
    + (arr(a.options).length ? "<dt>" + esc(T.options) + "</dt><dd><ul>" + arr(a.options).map((o) => "<li><b>" + esc(L(o.name, lang)) + "</b> — " + esc(T.pro) + ": " + esc(L(o.pro, lang)) + "; " + esc(T.con) + ": " + esc(L(o.con, lang)) + "</li>").join("") + "</ul></dd>" : "")
    + "<dt>" + esc(T.decisionText) + "</dt><dd>" + esc(L(a.decision, lang)) + "</dd>"
    + (a.consequences ? "<dt>" + esc(T.consequences) + "</dt><dd>" + esc(L(a.consequences, lang)) + "</dd>" : "")
    + (a.source ? "<dt>" + esc(T.source) + "</dt><dd>" + (/^https?:\/\//.test(a.source) ? lnk(a.source, a.source) : esc(a.source)) + "</dd>" : "")
    + "</dl></details>").join("");
  return sec("decisions", title, body || "<p class=\"kpp-meta\">" + esc(T.none) + "</p>", "ADR " + title);
}

function team(data, lang, T, title) {
  const rows = arr(data.team).map((p) => "<tr><td><b>" + esc(p.short || "") + "</b> " + esc(L(p.name, lang)) + "</td><td>" + esc(L(p.role, lang)) + "</td><td>" + esc(L(p.decides, lang)) + "</td><td>" + esc(L(p.channel, lang)) + "</td><td>" + esc(L(p.sees, lang)) + "</td></tr>").join("");
  return sec("team", title, "<p>" + esc(T.teamIntro) + "</p>" + (rows ? "<table><thead><tr><th>" + esc(L({ cs: "Kdo", en: "Who" }, lang)) + "</th><th>" + esc(T.role) + "</th><th>" + esc(T.decides) + "</th><th>" + esc(T.channel) + "</th><th>" + esc(T.sees) + "</th></tr></thead><tbody>" + rows + "</tbody></table>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>"), "team matrix komunikace " + title);
}

function plan(data, lang, T, title, now) {
  const sp = arr(data.sprints);
  const cell = (c) => (c && (c.tokens !== null && c.tokens !== undefined) ? esc(fmtTok(c.tokens)) + " " + esc(T.tokens) + " · " + esc(fmtUsd(c.usd)) : "<span class=\"kpp-meta\">" + esc(T.notMeasured) + "</span>");
  let te = 0, ue = 0, ta = 0, ua = 0, anyA = false;
  const rows = sp.map((x) => {
    if (x.estimate) { te += Number(x.estimate.tokens) || 0; ue += Number(x.estimate.usd) || 0; }
    if (x.actual && x.actual.tokens !== null && x.actual.tokens !== undefined) { anyA = true; ta += Number(x.actual.tokens) || 0; ua += Number(x.actual.usd) || 0; }
    return "<tr id=\"" + esc(x.id) + "\"><td><span class=\"kpp-num\">" + esc(x.id) + "</span>" + esc(L(x.title, lang)) + "<br><span class=\"kpp-meta\">" + esc(L(x.scope, lang)) + "</span></td><td>" + esc(day(x.start_utc)) + " → " + esc(day(x.end_utc)) + "<br><span class=\"khs-pill\">" + esc(T.sprintState[x.state] || x.state || "") + "</span></td>"
      + "<td class=\"kpp-right\">" + cell(x.estimate) + "</td><td class=\"kpp-right\">" + cell(x.actual) + (x.actual && x.actual.source ? "<br><span class=\"kpp-meta\">" + esc(L(x.actual.source, lang)) + "</span>" : "") + "</td></tr>";
  }).join("");
  const total = sp.length ? "<tr><td><b>" + esc(T.total) + "</b></td><td></td><td class=\"kpp-right\"><b>" + esc(fmtTok(te)) + " " + esc(T.tokens) + " · " + esc(fmtUsd(ue)) + "</b></td><td class=\"kpp-right\"><b>" + (anyA ? esc(fmtTok(ta)) + " " + esc(T.tokens) + " · " + esc(fmtUsd(ua)) : esc(T.notMeasured)) + "</b></td></tr>" : "";
  const svg = ganttSvg(sp, data.milestones, { now, lang, todayLabel: T.today, title: T.gantt });
  return sec("plan", title, (sp.length ? "<table><thead><tr><th>" + esc(T.sprint) + "</th><th>" + esc(T.dates) + "</th><th>" + esc(T.estimate) + "</th><th>" + esc(T.actual) + "</th></tr></thead><tbody>" + rows + total + "</tbody></table>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>")
    + (svg ? "<h3>" + esc(T.gantt) + "</h3>" + svg : ""), "sprint gantt plan " + title);
}

function roadmap(data, lang, T, title) {
  const ms = arr(data.milestones).map((m) => "<li>" + (m.done ? "✓ " : "○ ") + esc(L(m.title, lang)) + " <span class=\"kpp-meta\">" + esc(day(m.due_utc)) + (m.done ? " · " + esc(T.done) : "") + "</span></li>").join("");
  const rel = arr(data.releases).map((r) => "<li><b>" + esc(r.version) + "</b> " + stageOf(r.stage, T) + " <span class=\"kpp-meta\">" + esc(day(r.date_utc)) + "</span> — " + esc(L(r.notes, lang)) + "</li>").join("");
  const pool = arr(data.wishlist).map((w) => "<li><span class=\"kpp-num\">" + esc(w.id || "") + "</span>" + esc(L(w.text, lang)) + (w.awaits_decision ? " <span class=\"khs-pill khs-pill-alpha\">" + esc(T.awaitsDecision) + "</span>" : "") + "</li>").join("");
  return sec("roadmap", title, (ms ? "<h3>" + esc(T.milestonesTitle) + "</h3><ul>" + ms + "</ul>" : "") + (rel ? "<h3>" + esc(T.releases) + "</h3><ul>" + rel + "</ul>" : "") + (pool ? "<h3>" + esc(T.pool) + "</h3><ul>" + pool + "</ul>" : "") || "<p class=\"kpp-meta\">" + esc(T.none) + "</p>", "roadmap release changelog wishlist " + title);
}

function tests(data, lang, T, title) {
  const rows = arr(data.tests).map((t) => "<tr id=\"" + esc(t.id) + "\"><td><span class=\"kpp-num\">" + esc(t.id) + "</span>" + esc(L(t.title, lang)) + "</td><td>" + esc(L(t.origin, lang)) + "</td><td>" + (t.automated ? esc(T.automated) : "<b>" + esc(T.manual) + "</b> — " + esc(L(t.reason_if_not, lang))) + "</td><td class=\"kpp-right\">" + esc(day(t.added_utc)) + "</td></tr>").join("");
  return sec("tests", title, "<p>" + esc(T.testsIntro) + "</p>" + (rows ? "<table><thead><tr><th>Test</th><th>" + esc(T.origin) + "</th><th>" + esc(L({ cs: "Běh", en: "Run" }, lang)) + "</th><th>" + esc(T.added) + "</th></tr></thead><tbody>" + rows + "</tbody></table>" : "<p class=\"kpp-meta\">" + esc(T.none) + "</p>"), "test register chyby " + title);
}

function practices(data, lang, T, title) {
  const rows = arr(data.practices).map((p) => "<tr><td><b>" + esc(L(p.name, lang)) + "</b><br><span class=\"kpp-meta\">" + esc(L(p.what, lang)) + "</span></td><td>" + esc(T.enforcement[p.enforcement] || p.enforcement) + "</td><td>" + esc(L(p.where, lang)) + "</td></tr>").join("");
  const gl = arr(data.glossary).map((g) => "<dt id=\"g-" + esc(L(g.term, "en").toLowerCase().replace(/[^a-z0-9]+/g, "-")) + "\"><b>" + esc(L(g.term, lang)) + "</b></dt><dd>" + esc(L(g.def, lang)) + "</dd>").join("");
  return sec("practices", title, "<p>" + esc(T.practicesIntro) + "</p>" + (rows ? "<table><thead><tr><th>" + esc(L({ cs: "Praxe", en: "Practice" }, lang)) + "</th><th>" + esc(L({ cs: "Vynucení", en: "Enforced" }, lang)) + "</th><th>" + esc(T.where) + "</th></tr></thead><tbody>" + rows + "</tbody></table>" : "")
    + (gl ? "<h3 id=\"glossary\">" + esc(T.glossary) + "</h3><dl>" + gl + "</dl>" : ""), "practices glossary slovníček ADR SemVer " + title);
}

function files(data, lang, T, title) {
  const F = data.files || {};
  const items = ["readme", "claude_md", "changelog", "wishlist", "agent_core", "llms_txt", "data"].map((k) => "<li>" + (F[k] ? lnk(F[k], T.fileLabels[k]) : esc(T.fileLabels[k]) + " <span class=\"kpp-meta\">— " + esc(T.missing) + "</span>") + "</li>").join("");
  return sec("files", title, "<p>" + esc(T.filesIntro) + "</p><ul class=\"kpp-files\">" + items + "</ul>", "files README CLAUDE.md CHANGELOG WISHLIST " + title);
}

/** CSS custom properties from the project's theme (customer colours). Only the accent is themable in the shell. */
export function themeCss(theme) {
  const t = theme || {};
  const hex = /^#[0-9a-fA-F]{3,8}$/;
  let css = "";
  if (t.accent && hex.test(t.accent)) css += ":root{--khs-accent:" + t.accent + ";--khs-accent-soft:" + (t.accent_soft && hex.test(t.accent_soft) ? t.accent_soft : "color-mix(in srgb," + t.accent + " 8%,var(--khs-bg))") + "}";
  return css;
}

/**
 * Render the whole page for one language.
 * @param {object} data  project.json (kh-project-page/1)
 * @param {object} [o]   { lang, now (ISO, build time), me (shell me option), commit, href (canonical URL), langHref: {cs,en},
 *                         assetBase (prefix for relative logo/image paths, e.g. "../" for the second language) }
 */
export function renderProjectPage(data, o) {
  o = o || {};
  const lang = o.lang || (arr(data.languages)[0]) || "cs";
  const T = strings(lang);
  const P = data.project || {};
  const now = o.now || new Date().toISOString();
  const keys = defineKeys({ prefix: "g", items: SECTIONS.map((x) => ({ id: "sec-" + x.id, key: x.key, label: x.label, href: "#" + x.id })) });
  const titleOf = (id) => L(SECTIONS.find((x) => x.id === id).label, lang);
  const ab = o.assetBase || "";
  const main = overview(data, lang, T, ab)
    + status(data, lang, T, titleOf("status"))
    + questions(data, lang, T, titleOf("questions"))
    + decisions(data, lang, T, titleOf("decisions"))
    + team(data, lang, T, titleOf("team"))
    + plan(data, lang, T, titleOf("plan"), now)
    + roadmap(data, lang, T, titleOf("roadmap"))
    + tests(data, lang, T, titleOf("tests"))
    + practices(data, lang, T, titleOf("practices"))
    + files(data, lang, T, titleOf("files"))
    + "<div class=\"kpp-lb\" id=\"kpp-lb\" hidden role=\"dialog\" aria-modal=\"true\" aria-label=\"" + esc(T.gallery) + "\"><button class=\"kpp-lb-x\" type=\"button\" aria-label=\"" + esc(L({ cs: "Zavřít", en: "Close" }, lang)) + "\">×</button><figure><img alt=\"\"><figcaption></figcaption></figure></div>";
  const langs = arr(data.languages).length ? arr(data.languages) : [lang];
  const topNav = langs.length > 1 && o.langHref ? langs.filter((l) => l !== lang && o.langHref[l]).map((l) => ({ href: o.langHref[l], label: l.toUpperCase() })) : [];
  const B = data.build || {};
  let html = khsPage({
    lang, title: P.name + " | " + L({ cs: "Projekt", en: "Project" }, lang), consumer: P.id || "project", usedVersion: KHS_VERSION,
    brand: { href: "#home", name: P.name, product: L({ cs: "Projekt", en: "Project" }, lang), logoHtml: logoHtml(data, lang, ab) },
    topNav, keys, main,
    build: { version: B.version || null, versionHref: "#roadmap", build: day(now) + " " + String(now).slice(11, 16) + " UTC", commit: o.commit || B.commit || null, data: (B.data_utc ? day(B.data_utc) : day(data.updated_utc)) + " · " + KPP_ID.replace("@kh/", "") + " " + KPP_VERSION },
    me: o.me || (data.identity && arr(data.identity.endpoints).length ? { endpoints: data.identity.endpoints, people: [] } : null),
    accent: null, css: KPP_CSS + themeCss(data.theme), favicon: data.theme && data.theme.favicon ? asset(data.theme.favicon, ab) : null, noindex: data.visibility === "public" ? false : true,
    fonts: !(data.theme && data.theme.fonts === false),
  });
  const desc = L(P.description, lang);
  const head = "<meta name=\"description\" content=\"" + esc(desc) + "\">" + (o.href ? "<link rel=\"canonical\" href=\"" + esc(o.href) + "\">" : "")
    + (o.langHref ? langs.filter((l) => o.langHref[l]).map((l) => "<link rel=\"alternate\" hreflang=\"" + esc(l) + "\" href=\"" + esc(o.langHref[l]) + "\">").join("") : "");
  // function replacers: project text may contain "$&" etc., which a string replacement would interpret
  html = html.replace("</title>", () => "</title>" + head)
    .replace("<html ", () => "<html data-kpp=\"" + esc(KPP_VERSION) + "\" data-kpp-data=\"" + esc(data.kit_version || "") + "\" ")
    .replace("</body>", () => "<script>" + KPP_JS + "</script></body>");
  return html;
}

export { KPP_VERSION, KPP_ID };
