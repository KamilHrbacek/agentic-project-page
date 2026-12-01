// Source of truth for the kit's client script (String.raw keeps it verbatim; no backticks or ${ inside).
export const KHS_JS = String.raw`/* @kh/project-shell — client behaviour of the shared chrome (from CU apps/portal/portal.js blob ea51a6d5):
   ⌘K / "/" search, "?" help, key registry bindings (single letters or "g x" sequences), A−/A+ and + − 0 text size,
   user portrait (server-provided person or identity endpoints; nothing is guessed), mobile menu.
   Configuration: <script type="application/json" id="khs-config"> written by render.mjs from the ONE key registry. */
(function () {
  var d = document, $ = function (id) { return d.getElementById(id); };
  var cfgEl = $("khs-config");
  var cfg = {};
  try { cfg = JSON.parse(cfgEl ? cfgEl.textContent : "{}") || {}; } catch (e) { cfg = {}; }
  var keys = cfg.keys || { prefix: null, items: [] };
  var S = cfg.strings || {};
  var search = $("khs-search"), help = $("khs-help"), q = $("khs-q"), results = $("khs-results");
  var sel = 0, items = [], lastKey = "", lastAt = 0;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); };
  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };

  // ---- Search index: entries from the config (cross-page) + searchable blocks of this page ([data-khs-s]).
  function index() {
    var out = (cfg.search && cfg.search.items ? cfg.search.items : []).map(function (e) { return { t: e.t, r: e.r, s: e.s || "", x: e.x || "", k: norm([e.t, e.s, e.x, e.k].join(" ")) }; });
    // places of the key registry are always findable (also on pages without searchable blocks)
    keys.items.forEach(function (it) { if (it.h && it.l) out.push({ t: it.l, r: it.h, s: S.goTo || "", x: (keys.prefix ? keys.prefix.toUpperCase() + " " : "") + it.k.toUpperCase(), k: norm(it.l + " " + it.h) }); });
    var nodes = d.querySelectorAll("[data-khs-s]");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], h = n.querySelector("h1,h2,h3");
      var title = n.getAttribute("data-khs-title") || (h ? h.textContent : "") || n.id;
      out.push({ t: title, el: n, s: n.getAttribute("data-khs-group") || "", x: "", k: norm(title + " " + n.getAttribute("data-khs-s") + " " + n.textContent.slice(0, 400)) });
    }
    return out;
  }
  function run() {
    var terms = norm(q.value).split(/\s+/).filter(Boolean);
    var all = index();
    items = terms.length ? all.filter(function (e) { return terms.every(function (t) { return e.k.indexOf(t) >= 0; }); }).slice(0, 30) : all.slice(0, 12);
    sel = 0;
    results.innerHTML = items.length ? items.map(function (e, i) {
      return "<li" + (i === 0 ? " class=\"khs-sel\"" : "") + "><a href=\"" + esc(e.r || ("#" + (e.el && e.el.id || ""))) + "\" data-i=\"" + i + "\">"
        + (e.s ? "<div class=\"khs-r-s\">" + esc(e.s) + "</div>" : "") + "<div class=\"khs-r-t\">" + esc(e.t) + "</div>"
        + (e.x ? "<div class=\"khs-r-x\">" + esc(e.x) + "</div>" : "") + "</a></li>";
    }).join("") : "<li class=\"khs-r-none\">" + esc(S.searchEmpty || "") + "</li>";
  }
  function mark() { var li = results.querySelectorAll("li"); for (var i = 0; i < li.length; i++) li[i].classList.toggle("khs-sel", i === sel); var s = li[sel]; if (s && s.scrollIntoView) s.scrollIntoView({ block: "nearest" }); }
  function go(i) {
    var e = items[i]; if (!e) return; closeAll();
    if (e.el) { for (var p = e.el; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true; e.el.scrollIntoView({ block: "start" }); if (e.el.id) history.replaceState(null, "", "#" + e.el.id); }
    else location.href = e.r;
  }
  function open(el) { if (!el) return; el.hidden = false; if (el === search) { q.value = ""; run(); setTimeout(function () { q.focus(); }, 0); } }
  function closeAll() {
    if (search) search.hidden = true; if (help) help.hidden = true;
    // focus must not stay in the hidden search field, otherwise the next key press counts as typing
    var a = d.activeElement; if (a && a.closest && a.closest(".khs-overlay") && a.blur) a.blur();
  }
  window.KHS = { open: function (w) { open(w === "help" ? help : search); }, close: closeAll, version: cfg.version };

  if (q) {
    q.addEventListener("input", run);
    results.addEventListener("click", function (e) { var a = e.target.closest("a[data-i]"); if (a) { e.preventDefault(); go(+a.getAttribute("data-i")); } });
  }

  // ---- Text size (zoom of the content area; header stays usable) — CU A−/A+ and + − 0.
  var root = d.documentElement, ZK = "khs-zoom";
  var getZ = function () { try { return parseFloat(localStorage.getItem(ZK)) || 1; } catch (e) { return 1; } };
  var setZ = function (z) { z = Math.min(1.8, Math.max(0.8, Math.round(z * 10) / 10)); root.style.setProperty("--khs-zoom", z); try { localStorage.setItem(ZK, z); } catch (e) {} };
  setZ(getZ());

  function act(a) {
    if (a === "search") open(search);
    else if (a === "help") { if (help.hidden) { closeAll(); open(help); } else closeAll(); }
    else if (a === "zoom-in") setZ(getZ() + 0.1);
    else if (a === "zoom-out") setZ(getZ() - 0.1);
    else if (a === "zoom-reset") setZ(1);
    else if (a === "menu") d.body.classList.toggle("khs-nav-open");
    else if (a === "close") { closeAll(); d.body.classList.remove("khs-nav-open"); }
  }
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-khs-action]");
    if (b) { e.preventDefault(); act(b.getAttribute("data-khs-action")); return; }
    if (e.target.classList && e.target.classList.contains("khs-overlay")) closeAll();
  });

  function navTo(k) {
    for (var i = 0; i < keys.items.length; i++) {
      var it = keys.items[i];
      if (it.k !== k) continue;
      var el = d.querySelector("[data-khs-key=\"" + it.id + "\"]");
      if (el) el.click(); else if (it.h) location.href = it.h;
      return true;
    }
    return false;
  }
  d.addEventListener("keydown", function (e) {
    var tag = (d.activeElement && d.activeElement.tagName) || "";
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (d.activeElement && d.activeElement.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(search); return; }
    if (e.key === "Escape") { act("close"); return; }
    if (search && !search.hidden) {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      if (e.key === "Enter") { e.preventDefault(); go(sel); }
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); act("search"); return; }
    if (e.key === "?") { e.preventDefault(); act("help"); return; }
    if (e.key === "+" || e.key === "=") { act("zoom-in"); return; }
    if (e.key === "-" || e.key === "−") { act("zoom-out"); return; }
    if (e.key === "0") { act("zoom-reset"); return; }
    var k = e.key.toLowerCase(), now = Date.now();
    if (keys.prefix) {
      if (lastKey === keys.prefix && now - lastAt < 800) { lastKey = ""; if (navTo(k)) e.preventDefault(); return; }
      lastKey = k; lastAt = now; return;
    }
    if (navTo(k)) e.preventDefault();
  });

  // ---- Avatar (CU CUAvatar): round grayscale portrait or a monogram of the same size.
  function avatar(p, size) {
    var n = Math.min(40, Math.max(28, Math.round(Number(size)) || 32));
    var ini = p ? (p.initials || p.short || "?") : "?";
    var url = p && p.portrait ? p.portrait : null;
    var title = p && p.name ? " title=\"" + esc(p.name) + "\"" : "";
    return url
      ? "<span class=\"khs-av\" style=\"--av:" + n + "px\"" + title + "><img src=\"" + esc(url) + "\" alt=\"\" width=\"" + n + "\" height=\"" + n + "\" loading=\"lazy\" decoding=\"async\" data-i=\"" + esc(ini) + "\"></span>"
      : "<span class=\"khs-av\" style=\"--av:" + n + "px\"" + title + ">" + esc(ini) + "</span>";
  }
  d.addEventListener("error", function (e) {
    var im = e.target; if (!im || im.tagName !== "IMG" || !im.closest(".khs-av")) return;
    var s = im.closest(".khs-av"); s.textContent = im.getAttribute("data-i") || "?";
  }, true);
  window.KHSAvatar = { html: avatar };

  // ---- Who is signed in: server-provided person first, then identity endpoints (CU: /api/me, Access get-identity).
  var chip = $("khs-me");
  function showMe(p, email) {
    if (!chip || (!p && !email)) return;
    var person = p || { initials: String(email).slice(0, 2).toUpperCase(), name: email, short: email };
    chip.innerHTML = avatar(person, 28) + "<b>" + esc(person.short || person.initials) + "</b>";
    chip.title = (person.name || person.short || "") + (S.me ? " · " + S.me : "");
    chip.hidden = false;
  }
  if (chip && cfg.me && cfg.me.person) showMe(cfg.me.person, null);
  else if (chip && cfg.me && cfg.me.endpoints && cfg.me.endpoints.length && window.fetch) {
    (function next(i) {
      if (i >= cfg.me.endpoints.length) return;
      fetch(cfg.me.endpoints[i], { credentials: "same-origin", cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { var em = String(j.email || "").toLowerCase(); if (!em) throw 0; var ppl = cfg.me.people || []; var p = null; for (var k = 0; k < ppl.length; k++) if ((ppl[k].emails || []).indexOf(em) >= 0) p = ppl[k]; showMe(p, em); })
        .catch(function () { next(i + 1); });
    })(0);
  }
})();
`;
