// Section keys of the canonical project page. Letters come from the KH group key dictionary — canonical text:
// KH OS standard S-WEB-04 §4.6 "Jednotný slovník kláves skupiny" (portal: g + letter). This table is a COPY; when they
// differ, the standard wins and this file is fixed. A new letter is never chosen here: it goes through the KH OS steward
// (bus kh-os:cowork), who checks collisions and writes it into the dictionary first.
export const PORTAL_DICTIONARY = {
  h: "Home", q: "Questions", s: "Status", r: "Roadmap", m: "My tasks", b: "Build", t: "Team",
  d: "Development plan", p: "Practices", j: "Journal of decisions", l: "Lab tests", f: "Files",
};

// Order = order on the page and in the left panel. id = in-page anchor.
export const SECTIONS = [
  { id: "home", key: "h", label: { en: "Home", cs: "Přehled" } },
  { id: "status", key: "s", label: { en: "Status", cs: "Stav" } },
  { id: "questions", key: "q", label: { en: "Questions", cs: "Otázky" } },
  { id: "decisions", key: "j", label: { en: "Journal of decisions", cs: "Rozhodnutí (ADR)" } },
  { id: "team", key: "t", label: { en: "Team", cs: "Tým a komunikace" } },
  { id: "plan", key: "d", label: { en: "Development plan", cs: "Plán vývoje" } },
  { id: "roadmap", key: "r", label: { en: "Roadmap", cs: "Vydání a pool" } },
  { id: "tests", key: "l", label: { en: "Lab tests", cs: "Chyby a testy" } },
  { id: "practices", key: "p", label: { en: "Practices", cs: "Jak vyvíjíme" } },
  { id: "files", key: "f", label: { en: "Files", cs: "Soubory" } },
];

/** Errors when a section key leaves the dictionary (letter ≠ dictionary label, or label not English-first-letter). */
export function checkDictionary(sections) {
  const errors = [];
  const seen = new Set();
  for (const s of sections) {
    const dict = PORTAL_DICTIONARY[s.key];
    if (!dict) errors.push(s.id + ": key '" + s.key + "' is not in the S-WEB-04 §4.6 portal dictionary");
    else if (dict !== s.label.en) errors.push(s.id + ": key '" + s.key + "' means '" + dict + "' in the dictionary, not '" + s.label.en + "'");
    if (seen.has(s.key)) errors.push(s.id + ": key '" + s.key + "' used twice");
    seen.add(s.key);
  }
  return errors;
}
