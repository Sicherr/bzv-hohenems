/* Bienenzuchtverein Hohenems – progressive Enhancements. Alle Inhalte funktionieren auch ohne dieses Skript. */
(() => {
  "use strict";
  const ROOT_URL = (document.currentScript?.getAttribute("src") || "").replace(/assets\/js\/site\.js.*$/, "");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Alte Links der ersten Version (#/beitrag/...) auf die neuen Adressen umleiten */
  if (location.hash.startsWith("#/")) {
    const h = decodeURIComponent(location.hash.slice(2)).split("?")[0].replace(/\/$/, "");
    const map = { journal: "aktuelles", "verein/chronik": "verein/#chronik", "beitrag/chronik": "verein/#chronik" };
    location.replace(ROOT_URL + (map[h] || h).replace(/#|$/, (c) => (h ? "/" : "") + "index.html" + c));
    return;
  }

  /* ---------- Fokus-Falle für Dialoge ---------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
  function trap(container, e) {
    if (e.key !== "Tab") return;
    const f = $$(FOCUSABLE, container).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  const lock = (on) => document.body.classList.toggle("is-locked", on);

  /* ---------- Farbschema ---------- */
  const themeBtns = $$("[data-theme-toggle]");
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const syncTheme = () => {
    root.dataset.theme = isDark() ? "dark" : "light";
    const label = isDark() ? "Helles Farbschema einschalten" : "Dunkles Farbschema einschalten";
    themeBtns.forEach((b) => { b.setAttribute("aria-label", label); const s = $("span", b); if (s) s.textContent = label; });
  };
  syncTheme();
  themeBtns.forEach((b) => b.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("bzv-theme", root.dataset.theme); } catch {}
    syncTheme();
  }));

  /* ---------- Mobilmenü ---------- */
  const nav = $("#mainnav"), menuBtn = $("[data-menu]"), backdrop = $("[data-backdrop]");
  const menuOpen = () => menuBtn?.getAttribute("aria-expanded") === "true";
  function setMenu(open) {
    if (!menuBtn) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    nav.classList.toggle("is-open", open);
    backdrop.hidden = !open;
    lock(open);
    if (open) $("a", nav)?.focus(); else if (nav.contains(document.activeElement)) menuBtn.focus();
  }
  menuBtn?.addEventListener("click", () => setMenu(!menuOpen()));
  backdrop?.addEventListener("click", () => setMenu(false));
  addEventListener("resize", () => { if (menuOpen() && innerWidth > 1040) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (!menuOpen()) return;
    if (e.key === "Escape") setMenu(false);
    if (e.key === "Tab") {
      const f = [menuBtn, ...$$("a, button", nav)];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Verschleierte E-Mail-Adressen ---------- */
  $$(".js-mail").forEach((a) => { const m = `${a.dataset.u}@${a.dataset.d}`; a.href = "mailto:" + m; a.textContent = m; });

  /* ---------- IBAN kopieren ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const label = $("span", b); const old = label.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = "Kopiert ✓"; }
    catch { label.textContent = "Bitte manuell kopieren"; }
    setTimeout(() => (label.textContent = old), 2200);
  }));

  /* ---------- Termine: Status anhand des heutigen Datums ---------- */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  $$("[data-event-date]").forEach((ev) => {
    const past = new Date(ev.dataset.eventDate + "T00:00") < today;
    if (past === ev.classList.contains("is-past")) return;
    ev.classList.toggle("is-past", past);
    const st = $(".status", ev);
    if (st) { st.className = "status " + (past ? "status--past" : "status--next"); st.textContent = past ? "Vorbei" : "Nächster Termin"; }
    $(".event__next", ev)?.toggleAttribute("hidden", !past);
  });

  /* ---------- Galerie: „Alle Fotos anzeigen“ ---------- */
  $$("[data-gallery-more]").forEach((b) => b.addEventListener("click", () => {
    const g = b.previousElementSibling;
    const firstNew = $(".is-extra", g);
    g.classList.remove("is-collapsed"); b.remove(); firstNew?.focus();
  }));

  /* ---------- Lightbox ---------- */
  const lb = $("[data-lightbox]"), lbImg = $("[data-lb-img]"), lbCap = $("[data-lb-cap]");
  let lbItems = [], lbIndex = 0, lbReturn = null;
  function lbShow() {
    const a = lbItems[lbIndex];
    const thumb = $("img", a);
    lbImg.src = a.href; lbImg.alt = thumb?.alt || "";
    const n = lbItems.length > 1 ? `Bild ${lbIndex + 1} von ${lbItems.length}` : "";
    lbCap.textContent = [a.dataset.caption, n].filter(Boolean).join(" · ");
    $("[data-lb-prev]", lb).hidden = $("[data-lb-next]", lb).hidden = lbItems.length < 2;
    [lbItems[lbIndex + 1], lbItems[lbIndex - 1]].forEach((x) => { if (x) new Image().src = x.href; });
  }
  function lbOpen(a) {
    lbItems = $$(`[data-lb="${CSS.escape(a.dataset.lb)}"]`);
    lbIndex = Math.max(0, lbItems.indexOf(a)); lbReturn = a;
    lb.hidden = false; lock(true); lbShow(); $("[data-lb-close]", lb).focus();
  }
  function lbClose() { lb.hidden = true; lbImg.removeAttribute("src"); lock(false); lbReturn?.focus(); }
  const lbStep = (d) => { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; lbShow(); };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-lb]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); lbOpen(a);
  });
  $("[data-lb-close]", lb).addEventListener("click", lbClose);
  $("[data-lb-prev]", lb).addEventListener("click", () => lbStep(-1));
  $("[data-lb-next]", lb).addEventListener("click", () => lbStep(1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox__fig")) lbClose(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowLeft") lbStep(-1);
    else if (e.key === "ArrowRight") lbStep(1);
    else trap(lb, e);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50 && lbItems.length > 1) lbStep(dx < 0 ? 1 : -1); tx = null; });

  /* ---------- Suche ---------- */
  const sBox = $("[data-search]"), sIn = $("#search-input"), sRes = $("#search-results"), sStatus = $("[data-search-status]");
  let index = null, sel = -1, sReturn = null;
  async function loadIndex() {
    if (index) return index;
    sStatus.textContent = "Suchindex wird geladen …";
    try { index = await new Promise((ok, fail) => { const s = document.createElement("script"); s.src = ROOT_URL + "assets/js/search-data.js"; s.onload = async () => { try { let d = window.BZV_SEARCH; if (!d && window.BZV_SEARCH_ENC) { const e = window.BZV_SEARCH_ENC, b = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0)); const k = await crypto.subtle.importKey("raw", b(localStorage.getItem("bzv-key")), "AES-GCM", false, ["decrypt"]); d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b(e.iv) }, k, b(e.ct)))); } ok(d.map((r) => ({ ...r, u: ROOT_URL + r.u, i: r.i ? ROOT_URL + r.i : r.i }))); } catch (err) { fail(err); } }; s.onerror = fail; document.head.append(s); }); }
    catch { index = []; sStatus.textContent = "Die Suche ist gerade nicht verfügbar."; }
    return index;
  }
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
  async function runSearch() {
    await loadIndex();
    const q = sIn.value.trim();
    sel = -1;
    if (q.length < 2) { sRes.innerHTML = ""; sStatus.textContent = "Mindestens 2 Zeichen eingeben – z. B. Honig, Schwarm, Bienenhaus oder 1933."; return; }
    const terms = norm(q).split(/\s+/);
    const hits = index.map((r) => {
      const t = norm(r.t), x = norm(r.x);
      if (!terms.every((w) => t.includes(w) || x.includes(w))) return null;
      return { r, score: terms.reduce((s, w) => s + (t.includes(w) ? 10 : 0) + (t.startsWith(w) ? 5 : 0) + 1, 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
    const rx = new RegExp("(" + q.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    const hl = (s) => esc(s).replace(rx, "<mark>$1</mark>");
    const snip = (x) => { const i = norm(x).indexOf(terms[0]); return i < 0 ? x.slice(0, 120) : (i > 40 ? "…" : "") + x.slice(Math.max(0, i - 40), i + 100); };
    sRes.innerHTML = hits.map(({ r }, i) => `<a href="${esc(r.u)}" role="option" id="sr-${i}" aria-selected="false">${r.i ? `<img src="${esc(r.i)}" alt="" loading="lazy">` : '<span class="ph"></span>'}<span><b>${hl(r.t)}</b><small>${r.d ? esc(r.d) + " · " : ""}${hl(snip(r.x))}</small></span></a>`).join("");
    sStatus.textContent = hits.length ? `${hits.length} Treffer · ↑ ↓ zum Auswählen, Enter zum Öffnen` : `Keine Treffer für „${q}“.`;
  }
  function openSearch() { sReturn = document.activeElement; sBox.hidden = false; lock(true); sIn.value = ""; runSearch(); sIn.focus(); }
  function closeSearch() { sBox.hidden = true; lock(false); sReturn?.focus(); }
  $$("[data-search-open]").forEach((b) => b.addEventListener("click", openSearch));
  $("[data-search-close]").addEventListener("click", closeSearch);
  sBox.addEventListener("click", (e) => { if (e.target === sBox) closeSearch(); });
  sIn.addEventListener("input", runSearch);
  sBox.addEventListener("keydown", (e) => {
    const opts = $$("a", sRes);
    if (e.key === "Escape") { closeSearch(); return; }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && opts.length) {
      e.preventDefault();
      sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.setAttribute("aria-selected", String(i === sel)));
      opts[sel].scrollIntoView({ block: "nearest" });
      sIn.setAttribute("aria-activedescendant", opts[sel].id);
      return;
    }
    if (e.key === "Enter" && document.activeElement === sIn) { const o = opts[sel >= 0 ? sel : 0]; if (o) location.href = o.href; return; }
    trap(sBox, e);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && sBox.hidden && lb.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });

  /* ---------- Aktuelles: Filter ---------- */
  const list = $("[data-filter-list]");
  if (list) {
    const st = { q: "", cat: "", year: "" };
    const cards = $$("[data-cats]", list), groups = $$(".yeargroup", list);
    const count = $("[data-filter-count]"), empty = $("[data-filter-empty]");
    const qIn = $("[data-filter-q]"), ySel = $("[data-filter-year]"), chips = $$("[data-filter-cat]");
    function apply() {
      const q = norm(st.q.trim());
      let n = 0;
      cards.forEach((c) => {
        const ok = (!st.cat || c.dataset.cats.split(" ").includes(st.cat)) && (!q || norm(c.dataset.search).includes(q)) && (!st.year || c.closest(".yeargroup").dataset.year === st.year);
        c.hidden = !ok; if (ok) n++;
      });
      groups.forEach((g) => (g.hidden = !$$("[data-cats]:not([hidden])", g).length));
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filterCat === st.cat)));
      count.textContent = `${n} ${n === 1 ? "Beitrag" : "Beiträge"}`;
      empty.hidden = n > 0;
    }
    qIn.addEventListener("input", () => { st.q = qIn.value; apply(); });
    ySel.addEventListener("change", () => { st.year = ySel.value; apply(); });
    chips.forEach((c) => c.addEventListener("click", () => { st.cat = c.dataset.filterCat; apply(); }));
    $("[data-filter-reset]")?.addEventListener("click", () => { st.q = st.cat = st.year = ""; qIn.value = ""; ySel.value = ""; apply(); qIn.focus(); });
  }

  /* ---------- Galerie: Jahresfilter ---------- */
  const albumsEl = $("[data-albums]");
  if (albumsEl) {
    const chips = $$("[data-album-year]");
    chips.forEach((c) => c.addEventListener("click", () => {
      chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      $$(".album", albumsEl).forEach((a) => (a.hidden = !!c.dataset.albumYear && a.dataset.year !== c.dataset.albumYear));
    }));
  }
})();
