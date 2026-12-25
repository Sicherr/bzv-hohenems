/* Bienenzuchtverein Hohenems: nur das mobile Menü. Alle Inhalte funktionieren auch ohne dieses Skript. */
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
})();
