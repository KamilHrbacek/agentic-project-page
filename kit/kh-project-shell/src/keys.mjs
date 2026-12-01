// ONE key registry for the whole project chrome: the same entries drive the key binding (khs.js), the visible key
// badges (render.mjs) and the "?" help (render.mjs). Nothing else may define a shortcut (bin/khs-check.mjs).
//
// KH web standard: shortcut letter taken from the ENGLISH label, the same in every language and across all group
// tools; every element with a key shows a visible key badge; every combination is listed in "?" help.
//
// Contexts: "global" (anywhere), "nav" (go to a place), "search" (inside the ⌘K panel), "page" (page-specific action).

export const GLOBAL_KEYS = [
  { id: "search", context: "global", keys: ["⌘K", "/"], action: "search", label: { en: "Search", cs: "Hledat" } },
  { id: "help", context: "global", keys: ["?"], action: "help", label: { en: "Keyboard shortcuts (this help)", cs: "Klávesové zkratky (tato nápověda)" } },
  { id: "zoom-in", context: "global", keys: ["+"], action: "zoom-in", label: { en: "Larger text", cs: "Větší text" } },
  { id: "zoom-out", context: "global", keys: ["−"], action: "zoom-out", label: { en: "Smaller text", cs: "Menší text" } },
  { id: "zoom-reset", context: "global", keys: ["0"], action: "zoom-reset", label: { en: "Default text size", cs: "Výchozí velikost textu" } },
  { id: "close", context: "global", keys: ["Esc"], action: "close", label: { en: "Close / cancel", cs: "Zavřít / zrušit" } },
  { id: "search-move", context: "search", keys: ["↑", "↓"], action: null, label: { en: "Move in results", cs: "Pohyb ve výsledcích" } },
  { id: "search-open", context: "search", keys: ["Enter"], action: null, label: { en: "Open the selected result", cs: "Otevřít vybraný výsledek" } },
];

// Characters the global entries already use as single keys — a nav letter must not collide with them.
const RESERVED = new Set(["/", "?", "+", "-", "=", "0"]);

/**
 * Build a project's registry.
 * @param {object} o
 * @param {string|null} [o.prefix] null = single letters (FlowSmith), "g" = "g h"-style sequences (CU).
 * @param {Array<{key:string,label:{en:string,cs?:string},href?:string,context?:string,id?:string}>} o.items
 */
export function defineKeys(o) {
  const prefix = o && o.prefix ? String(o.prefix) : null;
  const items = ((o && o.items) || []).map(function (it) {
    return {
      id: it.id || ("nav-" + it.key),
      context: it.context || "nav",
      key: String(it.key || "").toLowerCase(),
      label: { en: it.label && it.label.en, cs: (it.label && (it.label.cs || it.label.en)) },
      href: it.href || null,
    };
  });
  const reg = { prefix: prefix, items: items };
  const errors = validateKeys(reg);
  if (errors.length) throw new Error("khs key registry invalid: " + errors.join("; "));
  return reg;
}

export function validateKeys(reg) {
  const errors = [];
  const seen = new Map();
  if (reg.prefix !== null && !/^[a-z]$/.test(reg.prefix)) errors.push("prefix must be one letter or null");
  for (const it of reg.items) {
    if (!/^[a-z0-9]$/.test(it.key)) errors.push(it.id + ": key must be one letter/digit (" + it.key + ")");
    if (RESERVED.has(it.key) && !reg.prefix) errors.push(it.id + ": key " + it.key + " is reserved by the global keys");
    if (reg.prefix && it.key === reg.prefix) errors.push(it.id + ": key equals the sequence prefix");
    if (!it.label.en) errors.push(it.id + ": English label missing");
    else if (/^[a-z]$/.test(it.key) && it.label.en.toLowerCase().indexOf(it.key) < 0) {
      errors.push(it.id + ": letter '" + it.key + "' is not taken from the English label '" + it.label.en + "'");
    }
    if (it.context === "nav" && !it.href) errors.push(it.id + ": nav entry needs href");
    const k = it.context + ":" + it.key;
    if (seen.has(k)) errors.push(it.id + ": key '" + it.key + "' already used by " + seen.get(k));
    seen.set(k, it.id);
  }
  return errors;
}

/** Badge text for an entry: "O" or "G O". */
export function badgeOf(reg, it) {
  const k = it.key.toUpperCase();
  return reg.prefix ? reg.prefix.toUpperCase() + " " + k : k;
}

/** All entries grouped by context, in help order. */
export function helpGroups(reg) {
  const order = ["global", "nav", "page", "search"];
  const all = GLOBAL_KEYS.map(function (g) { return { context: g.context, keys: g.keys, label: g.label }; })
    .concat(reg.items.map(function (it) {
      return { context: it.context, keys: reg.prefix ? [reg.prefix, it.key] : [it.key], label: it.label };
    }));
  return order.map(function (c) { return { context: c, entries: all.filter(function (e) { return e.context === c; }) }; })
    .filter(function (g) { return g.entries.length; });
}

/** What khs.js needs at runtime (serialised into the page). */
export function runtimeKeys(reg, lang) {
  return { prefix: reg.prefix, items: reg.items.map(function (it) { return { k: it.key, h: it.href, id: it.id, l: it.label[lang] || it.label.en }; }) };
}
