/**
 * Anonymous visit pixel → dedicated visits sheet (IHMB_VISITS).
 * Does NOT use the HEX TV Guide channel spreadsheet.
 *
 * Session visit:
 *   <script src="/js/visits-config.js"></script>
 *   <script src="/js/visit-pixel.js" data-site="chart" defer></script>
 *
 * Action hit (allowlisted event names — see project-progress/ANALYTICS.md):
 *   IHMB.hit("hex-watch", "lookup")
 */
(() => {
  "use strict";

  const cfg = window.IHMB_VISITS || {};
  const COUNT_URL = String(cfg.countUrl || "").trim();

  function normalize(raw, max) {
    return (
      String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .slice(0, max || 32) || ""
    );
  }

  function beacon(site, eventName) {
    if (!COUNT_URL || !site) return;
    let src =
      COUNT_URL +
      "?site=" +
      encodeURIComponent(site) +
      "&ts=" +
      Date.now();
    if (eventName) src += "&event=" + encodeURIComponent(eventName);
    const hit = new Image();
    hit.referrerPolicy = "no-referrer";
    hit.src = src;
  }

  function onceKey(key) {
    try {
      if (sessionStorage.getItem(key)) return false;
      sessionStorage.setItem(key, "1");
      return true;
    } catch {
      return false;
    }
  }

  function sessionVisit(siteRaw) {
    const site = normalize(siteRaw, 32);
    if (!site || site === "unknown") return;
    if (!onceKey("ihmb-visit-" + site)) return;
    beacon(site);
  }

  function hit(siteRaw, eventRaw) {
    const site = normalize(siteRaw, 32);
    const eventName = normalize(eventRaw, 24);
    if (!site || site === "unknown" || !eventName) return;
    if (!onceKey("ihmb-hit-" + site + "-" + eventName)) return;
    beacon(site, eventName);
  }

  const root = (window.IHMB = window.IHMB || {});
  root.hit = hit;
  root.visit = sessionVisit;

  const script = document.currentScript;
  const siteAttr = script && script.getAttribute("data-site");
  if (siteAttr) sessionVisit(siteAttr);
})();
