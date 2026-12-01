// UI strings of the canonical project page, CS + EN. Project content itself is i18n-ready: every text field in
// project.json may be a plain string or { "cs": "...", "en": "..." } (see schema). Unknown lang falls back to EN.
export const STRINGS = {
  cs: {
    goal: "Cíl", deadline: "Termín", stage: "Stupeň", progress: "Pokrok", milestones: "milníky",
    waiting: "Čeká na koho", waitingNone: "Nikdo na nikoho nečeká.", whyOnly: "Proč jen tato osoba",
    question: "otázka", decision: "rozhodnutí", action: "krok",
    goals: "Cíle", status: "Stav po oblastech", achievements: "Úspěchy a poslední změny", release: "Aktuální vydání", nextRelease: "Další vydání",
    unknown: "zatím nevíme", stateGreen: "v pořádku", stateAmber: "pozor", stateRed: "problém", stateUnknown: "zatím nevíme",
    updated: "změna", knownGaps: "Známé mezery",
    open: "Otevřené", answered: "Zodpovězené", asked: "položil(a)", answer: "Odpověď", owner: "Vlastník", none: "Žádné položky.",
    adrState: { proposed: "návrh", accepted: "přijato", superseded: "nahrazeno" }, context: "Kontext", options: "Varianty", pro: "pro", con: "proti",
    decisionText: "Rozhodnutí", consequences: "Důsledky", source: "Zdroj", supersededBy: "nahrazeno",
    teamIntro: "Kdo co rozhoduje, kudy se s ním mluví a kdo co vidí (komunikační matice).",
    role: "Role", decides: "Rozhoduje", channel: "Kanál", sees: "Vidí",
    sprint: "Sprint", scope: "Rozsah", dates: "Termín (UTC)", estimate: "Odhad", actual: "Skutečnost", notMeasured: "neměřeno",
    tokens: "tokenů", gantt: "Ganttův diagram", today: "dnes", total: "Celkem",
    sprintState: { planned: "plán", active: "běží", done: "hotovo" },
    releases: "Vydání (z CHANGELOG)", pool: "Pool úkolů (WISHLIST)", awaitsDecision: "čeká na rozhodnutí", milestonesTitle: "Milníky", done: "hotovo",
    testsIntro: "Každá chyba, která se dostala do buildu nebo k uživateli, má trvalý automatický test.",
    origin: "Původ", automated: "automaticky", manual: "mimo automatický běh", added: "přidáno",
    practicesIntro: "Oborové praxe, které projekt používá, a jak se vynucují.", enforcement: { automatic: "automaticky", checklist: "kontrolním seznamem", not_yet: "zatím ne" },
    where: "Kde", glossary: "Slovníček",
    filesIntro: "Git je paralelní paměť projektu: tahle stránka je rozhraní pro lidi, soubory níže čtou agenti.",
    fileLabels: { readme: "README — co projekt je a jak ho spustit", claude_md: "CLAUDE.md — pravidla pro agenty", changelog: "CHANGELOG — co se změnilo", wishlist: "WISHLIST — co chceme", agent_core: "agent-core.md — jádro pro agenty", llms_txt: "llms.txt — index pro agenty", data: "project.json — data této stránky" },
    gallery: "Obrázky", missing: "chybí",
    stageNames: { alpha: "alfa", beta: "beta", stable: "stable" },
    lang: "Jazyk",
  },
  en: {
    goal: "Goal", deadline: "Deadline", stage: "Stage", progress: "Progress", milestones: "milestones",
    waiting: "Waiting on whom", waitingNone: "Nobody is waiting on anybody.", whyOnly: "Why only this person",
    question: "question", decision: "decision", action: "step",
    goals: "Goals", status: "Status by area", achievements: "Achievements and recent changes", release: "Current release", nextRelease: "Next release",
    unknown: "not known yet", stateGreen: "on track", stateAmber: "attention", stateRed: "problem", stateUnknown: "not known yet",
    updated: "changed", knownGaps: "Known gaps",
    open: "Open", answered: "Answered", asked: "asked by", answer: "Answer", owner: "Owner", none: "No items.",
    adrState: { proposed: "proposed", accepted: "accepted", superseded: "superseded" }, context: "Context", options: "Options", pro: "pro", con: "con",
    decisionText: "Decision", consequences: "Consequences", source: "Source", supersededBy: "superseded by",
    teamIntro: "Who decides what, how to reach them and who sees what (communication matrix).",
    role: "Role", decides: "Decides", channel: "Channel", sees: "Sees",
    sprint: "Sprint", scope: "Scope", dates: "Dates (UTC)", estimate: "Estimate", actual: "Actual", notMeasured: "not measured",
    tokens: "tokens", gantt: "Gantt chart", today: "today", total: "Total",
    sprintState: { planned: "planned", active: "running", done: "done" },
    releases: "Releases (from CHANGELOG)", pool: "Task pool (WISHLIST)", awaitsDecision: "awaits a decision", milestonesTitle: "Milestones", done: "done",
    testsIntro: "Every bug that reached a build or a user has a permanent automated test.",
    origin: "Origin", automated: "automated", manual: "outside the automated run", added: "added",
    practicesIntro: "Industry practices the project uses and how they are enforced.", enforcement: { automatic: "automatically", checklist: "by checklist", not_yet: "not yet" },
    where: "Where", glossary: "Glossary",
    filesIntro: "Git is the project's parallel memory: this page is the interface for people, agents read the files below.",
    fileLabels: { readme: "README — what the project is and how to run it", claude_md: "CLAUDE.md — rules for agents", changelog: "CHANGELOG — what changed", wishlist: "WISHLIST — what we want", agent_core: "agent-core.md — core context for agents", llms_txt: "llms.txt — index for agents", data: "project.json — data of this page" },
    gallery: "Images", missing: "missing",
    stageNames: { alpha: "alpha", beta: "beta", stable: "stable" },
    lang: "Language",
  },
};
export function s(lang) { return STRINGS[lang] || STRINGS.en; }
/** A text field: plain string or { cs, en }. */
export function L(v, lang) {
  if (v === null || v === undefined) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  return v[lang] || v.en || v.cs || Object.values(v)[0] || "";
}
