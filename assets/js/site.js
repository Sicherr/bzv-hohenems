/* Bienenzuchtverein Hohenems: mobiles Menü und Slideshow der Sponsoren. Alle Inhalte funktionieren auch ohne dieses Skript. */
(() => {
  "use strict";
  const ROOT_URL = (document.currentScript?.getAttribute("src") || "").replace(/assets\/js\/site\.js.*$/, "");

  /* Alte Links der ersten Version (#/beitrag/...) auf die neuen Adressen umleiten */
  if (location.hash.startsWith("#/")) {
    const h = decodeURIComponent(location.hash.slice(2)).split("?")[0].replace(/\/$/, "");
    const map = { "verein/chronik": "verein/#chronik", "beitrag/chronik": "verein/#chronik" };
    location.replace(ROOT_URL + (map[h] || h).replace(/#|$/, (c) => (h ? "/" : "") + "index.html" + c));
    return;
  }

  const nav = document.getElementById("mainnav");
  const btn = document.querySelector("[data-menu]");
  const isOpen = () => btn.getAttribute("aria-expanded") === "true";
  function setMenu(open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    nav.classList.toggle("is-open", open);
  }
  btn.addEventListener("click", () => setMenu(!isOpen()));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { setMenu(false); btn.focus(); } });
  document.addEventListener("click", (e) => { if (isOpen() && !e.target.closest(".site-header")) setMenu(false); });

  /* Sponsoren: gruppenweise weiterblenden. Sind Animationen am Gerät abgeschaltet, wechseln die Logos ohne Überblendung und langsamer. */
  const slides = document.querySelector("[data-slides]");
  if (slides) {
    const list = slides.querySelector("ul"), items = [...list.children];
    const bar = slides.querySelector(".slides__bar"), dots = bar.querySelector(".slides__dots"), toggle = bar.querySelector("button");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0, stopped = false, hover = false, focus = false, visible = false;

    const step = () => items[1].offsetLeft - items[0].offsetLeft;
    const perView = () => Math.max(1, Math.round((list.clientWidth + 1) / step()));
    const pages = () => Math.ceil(items.length / perView());
    const atEnd = () => list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
    const page = () => (atEnd() ? pages() - 1 : Math.round(list.scrollLeft / step() / perView()));

    function draw() {
      if (dots.children.length !== pages()) dots.replaceChildren(...Array.from({ length: pages() }, () => document.createElement("i")));
      const p = page();
      [...dots.children].forEach((d, i) => d.classList.toggle("is-on", i === p));
    }
    function plan() {
      clearTimeout(timer);
      if (!stopped && !hover && !focus && visible && !document.hidden) timer = setTimeout(next, calm.matches ? 6000 : 4000);
    }
    function next() {
      if (!calm.matches) list.classList.add("is-fading");
      timer = setTimeout(() => {
        list.scrollLeft = atEnd() ? 0 : (page() + 1) * perView() * step();
        list.classList.remove("is-fading");
        plan();
      }, calm.matches ? 0 : 520);
    }
    function halt() { list.classList.remove("is-fading"); plan(); }

    toggle.addEventListener("click", () => {
      stopped = !stopped;
      toggle.classList.toggle("is-paused", stopped);
      toggle.setAttribute("aria-label", stopped ? "Wechsel fortsetzen" : "Wechsel anhalten");
      halt();
    });
    list.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hover = true; halt(); } });
    list.addEventListener("pointerleave", () => { hover = false; plan(); });
    list.addEventListener("focusin", (e) => { focus = e.target.matches(":focus-visible"); halt(); });
    list.addEventListener("focusout", () => { focus = false; plan(); });
    list.addEventListener("scroll", () => { draw(); if (!list.classList.contains("is-fading")) plan(); }, { passive: true });
    document.addEventListener("visibilitychange", halt);
    calm.addEventListener("change", halt);
    new ResizeObserver(draw).observe(list);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) list.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
      halt();
    }, { threshold: .3 }).observe(slides);
    bar.hidden = false;
    draw();
  }
})();
