// Content styles + lightbox of the canonical project page (kit-owned, prefix .kpp-). They build ONLY on the shell's
// tokens var(--khs-*) — the chrome (header, left panel, search, help, keys) belongs to @kh/project-shell and is not
// restyled here. Theming: theme.accent → --khs-accent (shell), --khs-accent-soft derived from it for light and dark.
// String.raw keeps the text verbatim; no backticks or ${ inside.
export const KPP_CSS = String.raw`
.kpp-hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:6px 0 4px}
.kpp-hero img{display:block;height:56px;width:auto}
.kpp-hero p{margin:4px 0 0;color:var(--khs-muted)}
.kpp-links{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
body.khs .kpp-links a{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;border:1px solid var(--khs-accent);color:var(--khs-accent);font-weight:600}
body.khs .kpp-links a.kpp-primary{background:var(--khs-accent);color:#fff}
body.khs .kpp-links a:hover{text-decoration:none;background:var(--khs-accent-soft)}
body.khs .kpp-links a.kpp-primary:hover{background:var(--khs-accent);opacity:.9}
.kpp-sec{scroll-margin-top:calc(var(--khs-top-h) + 12px)}
.kpp-sec h2.kpp-h{font-size:19px;font-weight:600;margin:24px 0 8px;padding-bottom:0;border-bottom:0}
.kpp-wait{list-style:none;padding:0;margin:8px 0}
.kpp-wait li{border-left:3px solid var(--khs-accent);padding:6px 12px;margin:0 0 8px;background:var(--khs-bg-side);border-radius:0 8px 8px 0}
.kpp-wait small,.kpp-meta{color:var(--khs-muted);font-size:13.5px}
.kpp-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:baseline;background:var(--khs-muted)}
.kpp-green{background:#2f9e55}.kpp-amber{background:#d89a00}.kpp-red{background:#d64545}.kpp-unknown{background:transparent;border:1px dashed var(--khs-muted)}
.kpp-adr{border:1px solid var(--khs-line);border-radius:10px;margin:0 0 10px;padding:0 14px}
.kpp-adr>summary{cursor:pointer;padding:10px 0;font-weight:600;list-style-position:inside}
.kpp-adr dl{margin:0 0 12px;display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr);gap:4px 14px}
.kpp-adr dt{color:var(--khs-muted)}.kpp-adr dd{margin:0}
.kpp-num{font-family:var(--khs-mono);font-size:.9em;color:var(--khs-muted);margin-right:6px}
.kpp-gantt{display:block;width:100%;max-width:900px;height:auto;margin:10px 0 4px;border:1px solid var(--khs-line);border-radius:10px;background:var(--khs-bg)}
.kpp-g-grid{stroke:var(--khs-line);stroke-width:1}
.kpp-g-axis{font-size:11px;fill:var(--khs-muted)}
.kpp-g-label{font-size:12.5px;fill:var(--khs-fg)}
.kpp-g-bar{fill:var(--khs-accent);opacity:.45}.kpp-g-bar.kpp-g-done{opacity:1}.kpp-g-bar.kpp-g-active{opacity:.8}
.kpp-g-ms{fill:var(--khs-bg);stroke:var(--khs-accent);stroke-width:2}.kpp-g-ms.kpp-g-done{fill:var(--khs-accent)}
.kpp-g-today{stroke:#d64545;stroke-width:1.5;stroke-dasharray:4 3}.kpp-g-today-t{font-size:11px;fill:#d64545}
.kpp-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin:10px 0}
.kpp-gallery figure{margin:0}
.kpp-gallery button{display:block;width:100%;padding:0;border:1px solid var(--khs-line);border-radius:8px;overflow:hidden;background:none;cursor:zoom-in}
.kpp-gallery img{display:block;width:100%;height:auto}
.kpp-gallery figcaption{font-size:13px;color:var(--khs-muted);margin-top:4px}
.kpp-lb{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.82)}
.kpp-lb[hidden]{display:none}
.kpp-lb img{max-width:100%;max-height:calc(100vh - 96px);width:auto;height:auto;border-radius:6px;background:#fff}
.kpp-lb figure{margin:0;text-align:center;color:#eee}
.kpp-lb figcaption{margin-top:8px;font-size:14px}
.kpp-lb-x{position:absolute;top:12px;right:16px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.15);color:#fff;font-size:24px;cursor:pointer}
.kpp-files{list-style:none;padding:0;margin:8px 0}
.kpp-files li{padding:6px 0;border-bottom:1px solid var(--khs-line)}
.kpp-right{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
`;

// Lightbox: every <button data-kpp-zoom="src"> opens the image in an in-page modal (KH: images open in a lightbox, not a
// new page). Esc closes it (the shell lists Esc = "Close" in its help); click outside or on × closes too. No library.
export const KPP_JS = String.raw`(function(){
  var d=document,lb=d.getElementById("kpp-lb");if(!lb)return;
  var im=lb.querySelector("img"),cap=lb.querySelector("figcaption"),last=null;
  function open(b){last=b;im.src=b.getAttribute("data-kpp-zoom");im.alt=b.getAttribute("data-kpp-alt")||"";cap.textContent=b.getAttribute("data-kpp-caption")||"";lb.hidden=false;lb.querySelector(".kpp-lb-x").focus();}
  function close(){if(lb.hidden)return;lb.hidden=true;im.removeAttribute("src");if(last&&last.focus)last.focus();}
  d.addEventListener("click",function(e){var b=e.target.closest("[data-kpp-zoom]");if(b){e.preventDefault();open(b);return;}
    if(!lb.hidden&&(e.target===lb||e.target.closest(".kpp-lb-x")))close();});
  d.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
})();`;
