// Gantt chart as plain SVG generated at build time (no library, no request; PSI-friendly). Rows = sprints (bars) and
// milestones (diamonds); axis = weeks (UTC); a "today" line at the build time. Labels are real text (translatable).
import { esc } from "../../kh-project-shell/src/index.mjs";
import { L } from "./i18n.mjs";

const DAY = 86400000;
const d = (iso) => Date.parse(String(iso).length === 10 ? iso + "T00:00:00Z" : iso);

export function ganttSvg(sprints, milestones, opts) {
  const rows = [];
  for (const sp of sprints || []) if (sp.start_utc && sp.end_utc) rows.push({ kind: "bar", label: sp.id + " · " + L(sp.title, opts.lang), a: d(sp.start_utc), b: d(sp.end_utc), state: sp.state || "planned" });
  for (const m of milestones || []) if (m.due_utc) rows.push({ kind: "ms", label: L(m.title, opts.lang), a: d(m.due_utc), b: d(m.due_utc), state: m.done ? "done" : "planned" });
  if (!rows.length) return "";
  const now = d(opts.now);
  let min = Math.min(...rows.map((r) => r.a)), max = Math.max(...rows.map((r) => r.b));
  min = min - ((new Date(min).getUTCDay() + 6) % 7) * DAY; // start on Monday
  max = Math.max(max, min + 14 * DAY) + 3 * DAY;
  const W = 800, LEFT = 230, R = 12, TOP = 30, RH = 26;
  const H = TOP + rows.length * RH + 18;
  const x = (t) => LEFT + ((t - min) / (max - min)) * (W - LEFT - R);
  let g = "";
  for (let t = min; t <= max; t += 7 * DAY) {
    const dt = new Date(t);
    g += "<line x1=\"" + x(t).toFixed(1) + "\" y1=\"" + (TOP - 6) + "\" x2=\"" + x(t).toFixed(1) + "\" y2=\"" + H + "\" class=\"kpp-g-grid\"/>"
      + "<text x=\"" + (x(t) + 3).toFixed(1) + "\" y=\"16\" class=\"kpp-g-axis\">" + dt.getUTCDate() + ". " + (dt.getUTCMonth() + 1) + ".</text>";
  }
  rows.forEach((r, i) => {
    const y = TOP + i * RH;
    g += "<text x=\"6\" y=\"" + (y + 17) + "\" class=\"kpp-g-label\">" + esc(r.label.length > 34 ? r.label.slice(0, 33) + "…" : r.label) + "<title>" + esc(r.label) + "</title></text>";
    if (r.kind === "bar") {
      const w = Math.max(4, x(r.b + DAY) - x(r.a));
      g += "<rect x=\"" + x(r.a).toFixed(1) + "\" y=\"" + (y + 5) + "\" width=\"" + w.toFixed(1) + "\" height=\"16\" rx=\"3\" class=\"kpp-g-bar kpp-g-" + esc(r.state) + "\"/>";
    } else {
      const cx = x(r.a), cy = y + 13;
      g += "<path d=\"M" + cx.toFixed(1) + " " + (cy - 8) + " l8 8 l-8 8 l-8 -8z\" class=\"kpp-g-ms kpp-g-" + esc(r.state) + "\"/>";
    }
  });
  if (now >= min && now <= max) {
    g += "<line x1=\"" + x(now).toFixed(1) + "\" y1=\"" + (TOP - 8) + "\" x2=\"" + x(now).toFixed(1) + "\" y2=\"" + H + "\" class=\"kpp-g-today\"/>"
      + "<text x=\"" + (x(now) + 4).toFixed(1) + "\" y=\"" + (H - 4) + "\" class=\"kpp-g-today-t\">" + esc(opts.todayLabel) + "</text>";
  }
  return "<svg class=\"kpp-gantt\" viewBox=\"0 0 " + W + " " + H + "\" role=\"img\" aria-label=\"" + esc(opts.title) + "\" preserveAspectRatio=\"xMinYMin meet\">" + g + "</svg>";
}
