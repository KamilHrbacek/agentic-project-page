// Validation of project.json (kh-project-page/1) without dependencies. Errors stop the build (generator --check runs in
// PR checks, S-WEB-04 §4.12); warnings are printed. The JSON Schema in schema/ documents the same model for editors and
// agents; this file is the executable gate (it also enforces rules a schema cannot: unique ids, "why only this person",
// superseded ADR targets, no e-mails or secrets on the page).
import { KPP_SCHEMA, KPP_VERSION } from "./version.mjs";
import { SECTIONS, checkDictionary } from "./keys.mjs";

const arr = (v) => (Array.isArray(v) ? v : []);
const isText = (v) => typeof v === "string" ? v.trim().length > 0 : !!(v && typeof v === "object" && Object.values(v).some((x) => typeof x === "string" && x.trim()));
const isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v.length === 10 ? v + "T00:00:00Z" : v));
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const SECRET = /(gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:api[_-]?key|secret|password|token)\s*[:=]\s*["']?[A-Za-z0-9_\-]{12,})/i;

export function validateProject(d) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);
  if (!d || typeof d !== "object") return { errors: ["project.json is not an object"], warnings };
  if (d.schema !== KPP_SCHEMA) E("schema must be \"" + KPP_SCHEMA + "\" (is " + JSON.stringify(d.schema) + ")");
  if (!d.kit_version) E("kit_version missing — every project records which kit version it runs");
  else if (d.kit_version !== KPP_VERSION) W("kit_version " + d.kit_version + " ≠ kit " + KPP_VERSION + " — update project.json kit_version after taking the new kit (CHANGELOG says what to do)");
  if (!isDate(d.updated_utc)) E("updated_utc missing or not a date (UTC)");
  const langs = arr(d.languages);
  if (!langs.length) W("languages missing — defaults to [\"cs\"]");
  for (const l of langs) if (!/^[a-z]{2}$/.test(l)) E("languages: '" + l + "' is not a 2-letter code");
  const P = d.project || {};
  if (!P.id || !/^[a-z0-9][a-z0-9-]*$/.test(P.id)) E("project.id missing or not kebab-case");
  if (!P.name) E("project.name missing");
  if (!isText(P.description)) E("project.description missing");
  if (!["alpha", "beta", "stable"].includes(P.stage)) E("project.stage must be alpha | beta | stable");
  if (P.deadline_utc && !isDate(P.deadline_utc)) E("project.deadline_utc is not a date");
  for (const l of arr(P.links)) if (!l.href || !isText(l.label)) E("project.links: every link needs label + href");
  const th = d.theme || {};
  if (th.accent && !/^#[0-9a-fA-F]{3,8}$/.test(th.accent)) E("theme.accent must be a hex colour like #FF6000");
  if (th.logo && (!th.logo.src || !isText(th.logo.alt))) E("theme.logo needs src + alt (alt is real text, not text baked into the image)");
  const ids = new Set();
  const uniq = (id, where) => { if (!id) { E(where + ": id missing"); return; } if (ids.has(id)) E(where + ": id " + id + " used twice (ids are permanent and never recycled)"); ids.add(id); };
  for (const w of arr(d.waiting)) {
    uniq(w.id, "waiting");
    if (!w.who) E("waiting " + w.id + ": who missing");
    if (!["question", "decision", "action"].includes(w.kind)) E("waiting " + w.id + ": kind must be question | decision | action");
    if (!isText(w.why_only)) E("waiting " + w.id + ": why_only missing — an item waits on a person only if only that person can do it (S-WEB-04 §4.1)");
  }
  for (const a of arr(d.status)) {
    if (!isText(a.area)) E("status: area missing");
    if (!["green", "amber", "red", "unknown"].includes(a.state)) E("status " + JSON.stringify(a.area) + ": state must be green | amber | red | unknown");
    if (a.state !== "unknown" && !isDate(a.updated_utc)) E("status " + JSON.stringify(a.area) + ": updated_utc needed (the light comes from the last change)");
  }
  for (const q of arr(d.questions)) {
    uniq(q.id, "questions");
    if (!/^Q-\d{3,}$/.test(q.id || "")) E("questions: id " + q.id + " must look like Q-001");
    if (!isText(q.text)) E("question " + q.id + ": text missing");
    if (!["open", "answered"].includes(q.state)) E("question " + q.id + ": state must be open | answered");
    if (q.state === "answered" && !isText(q.answer)) E("question " + q.id + ": answered without answer");
  }
  const adr = new Set(arr(d.decisions).map((a) => a.id));
  for (const a of arr(d.decisions)) {
    uniq(a.id, "decisions");
    if (!/^ADR-\d{4}$/.test(a.id || "")) E("decisions: id " + a.id + " must look like ADR-0001");
    if (!["proposed", "accepted", "superseded"].includes(a.state)) E(a.id + ": state must be proposed | accepted | superseded");
    if (!isDate(a.date_utc)) E(a.id + ": date_utc missing");
    for (const f of ["title", "context", "decision"]) if (!isText(a[f])) E(a.id + ": " + f + " missing");
    if (a.state === "superseded" && !adr.has(a.superseded_by)) E(a.id + ": superseded without an existing superseded_by ADR (an ADR is never rewritten; a change is a new ADR)");
  }
  for (const p of arr(d.team)) { if (!p.short && !p.name) E("team: a row needs short or name"); if (!isText(p.role)) E("team " + (p.short || p.name) + ": role missing"); }
  for (const sp of arr(d.sprints)) {
    uniq(sp.id, "sprints");
    if (!isDate(sp.start_utc) || !isDate(sp.end_utc)) E("sprint " + sp.id + ": start_utc and end_utc needed");
    if (!sp.estimate || typeof sp.estimate.tokens !== "number" || typeof sp.estimate.usd !== "number") E("sprint " + sp.id + ": estimate {tokens, usd} needed before the sprint (S-WEB-04 §4.16)");
    if (sp.actual && sp.actual.tokens !== null && sp.actual.tokens !== undefined && !sp.actual.source) E("sprint " + sp.id + ": actual without measurement source — unmeasured stays null (shown as \"not measured\")");
    if (sp.state === "done" && !sp.actual) W("sprint " + sp.id + ": done but actual cost not recorded (shown as \"not measured\")");
  }
  for (const m of arr(d.milestones)) { uniq(m.id, "milestones"); if (!isText(m.title)) E("milestone " + m.id + ": title missing"); }
  const pr = d.summary && d.summary.progress;
  if (pr && arr(d.milestones).length) {
    const done = arr(d.milestones).filter((m) => m.done).length;
    if (pr.done !== done || pr.total !== arr(d.milestones).length) E("summary.progress " + pr.done + "/" + pr.total + " does not match milestones " + done + "/" + arr(d.milestones).length + " (every number is backed by its list)");
  }
  for (const t of arr(d.tests)) {
    uniq(t.id, "tests");
    if (!isText(t.title) || !isText(t.origin)) E("test " + t.id + ": title and origin (the bug it comes from) needed");
    if (!t.automated && !isText(t.reason_if_not)) E("test " + t.id + ": outside the automated run without a reason");
  }
  for (const p of arr(d.practices)) if (!["automatic", "checklist", "not_yet"].includes(p.enforcement)) E("practice " + p.name + ": enforcement must be automatic | checklist | not_yet");
  for (const im of arr(d.images)) if (!im.src || !isText(im.alt)) E("images: every image needs src + alt");
  if (!d.files || !d.files.readme) W("files.readme missing — the page should link the git parallel (README, CLAUDE.md, CHANGELOG, WISHLIST)");
  // privacy: the page is shared with people and agents — no e-mail addresses, no secrets (S-WEB-04 §4.10)
  const walk = (v, path) => {
    if (typeof v === "string") {
      if (path.indexOf("identity") !== 0 && EMAIL.test(v) && !/^mailto:/.test(v)) E(path + ": e-mail address on the page — use names/monograms, e-mails stay out (S-WEB-04 §4.10)");
      if (SECRET.test(v)) E(path + ": looks like a secret — never put keys or tokens into project.json");
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, path + "[" + i + "]"));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], path ? path + "." + k : k);
  };
  walk(d, "");
  for (const m of checkDictionary(SECTIONS)) E("kit keys: " + m);
  return { errors, warnings };
}
