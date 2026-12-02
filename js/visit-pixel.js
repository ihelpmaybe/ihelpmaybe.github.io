/**
 * Anonymous visit pixel → dedicated visits sheet (IHMB_VISITS).
 * Does NOT use the HEX TV Guide channel spreadsheet.
 * Usage: <script src="/js/visits-config.js"></script>
 *         <script src="/js/visit-pixel.js" data-site="chart" defer></script>
 */
(() => {
  "use strict";

  const cfg = window.IHMB_VISITS || {};
  const COUNT_URL = String(cfg.countUrl || "").trim();
  if (!COUNT_URL) return;

  const script = document.currentScript;
  const siteRaw = (script && script.getAttribute("data-site")) || "unknown";
  const site = String(siteRaw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .slice(0, 32);
  if (!site || site === "unknown") return;

  const KEY = "ihmb-visit-" + site;
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
  } catch {
    return;
  }

  const hit = new Image();
  hit.referrerPolicy = "no-referrer";
  hit.src =
    COUNT_URL + "?site=" + encodeURIComponent(site) + "&ts=" + Date.now();
})();
