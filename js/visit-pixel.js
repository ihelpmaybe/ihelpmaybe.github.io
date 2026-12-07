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
 *
 * Operator / Cursor flag (net-zero on real traffic):
 *   localStorage.ihmb-omit-visits = "1"
 *   or open any face with ?ihmb_omit=1
 *   or IHMB.omit(true)
 * Tagged browsers still beacon with self=1 → Self tab only (+1 self, not +1 visits).
 * Cursor / headless / Playwright walkthroughs auto-tag as self.
 */
(() => {
  "use strict";

  const cfg = window.IHMB_VISITS || {};
  const COUNT_URL = String(cfg.countUrl || "").trim();
  const OMIT_KEY = "ihmb-omit-visits";

  function normalize(raw, max) {
    return (
      String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_.-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, max || 32) || ""
    );
  }

  function omitted() {
    try {
      if (localStorage.getItem(OMIT_KEY) === "1") return true;
    } catch (_) {}
    return false;
  }

  function setOmit(on) {
    try {
      if (on) localStorage.setItem(OMIT_KEY, "1");
      else localStorage.removeItem(OMIT_KEY);
    } catch (_) {}
  }

  /** Cursor IDE browser, Playwright, headless — walkthroughs, not strangers. */
  function agentBrowser() {
    try {
      if (navigator.webdriver) return true;
      const ua = String(navigator.userAgent || "");
      if (/HeadlessChrome|Playwright|Puppeteer|PhantomJS/i.test(ua)) return true;
      if (/\bCursor\b/i.test(ua)) return true;
      if (/VSCode|vscode/i.test(ua)) return true;
      if (typeof window.acquireVsCodeApi === "function") return true;
      // Agent-stack / desk can stamp this before loading a face.
      if (window.__IHMB_SELF__ === true || window.__IHMB_SELF__ === 1) return true;
      if (document.documentElement.getAttribute("data-ihmb-self") === "1") return true;
    } catch (_) {}
    return false;
  }

  function isSelf() {
    return omitted() || agentBrowser();
  }

  function absorbOmitFlag() {
    try {
      const q = new URLSearchParams(location.search || "");
      if (
        q.get("ihmb_omit") === "1" ||
        q.get("ihmb_omit") === "true" ||
        q.get("ihmb_self") === "1" ||
        q.get("ihmb_self") === "true"
      ) {
        setOmit(true);
      }
    } catch (_) {}
  }

  function sourceToken() {
    try {
      const q = new URLSearchParams(location.search || "");
      const fromQ = normalize(q.get("from") || q.get("ref") || "", 40);
      if (fromQ && fromQ !== "unknown") return fromQ;

      const ref = String(document.referrer || "").trim();
      if (!ref) return "direct";
      let host = "";
      try {
        host = new URL(ref).hostname.toLowerCase().replace(/^www\./, "");
      } catch (_) {
        return "direct";
      }
      if (!host) return "direct";
      const here = String(location.hostname || "")
        .toLowerCase()
        .replace(/^www\./, "");
      if (here && (host === here || host.endsWith("." + here) || here.endsWith("." + host))) {
        return "internal";
      }
      if (host === "t.co" || host === "x.com" || host === "twitter.com" || host.endsWith(".twitter.com")) {
        return "x";
      }
      if (host === "google.com" || host.endsWith(".google.com")) return "google";
      if (host === "bing.com" || host.endsWith(".bing.com")) return "bing";
      if (host === "duckduckgo.com") return "duckduckgo";
      if (host === "reddit.com" || host.endsWith(".reddit.com")) return "reddit";
      if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") {
        return "youtube";
      }
      if (host === "github.com" || host.endsWith(".github.io")) return "github";
      return normalize(host, 40) || "direct";
    } catch (_) {
      return "direct";
    }
  }

  function dayPart() {
    const h = new Date().getHours();
    if (h >= 5 && h <= 11) return "morning";
    if (h >= 12 && h <= 16) return "afternoon";
    if (h >= 17 && h <= 21) return "evening";
    return "night";
  }

  function beacon(site, eventName, extra) {
    if (!COUNT_URL || !site) return;
    let src =
      COUNT_URL +
      "?site=" +
      encodeURIComponent(site) +
      "&ts=" +
      Date.now();
    if (eventName) src += "&event=" + encodeURIComponent(eventName);
    if (extra && extra.from) src += "&from=" + encodeURIComponent(extra.from);
    if (extra && extra.part) src += "&part=" + encodeURIComponent(extra.part);
    if (extra && extra.self) src += "&self=1";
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
    const self = isSelf();
    if (!onceKey("ihmb-visit-" + (self ? "self-" : "") + site)) return;
    if (self) {
      // Net-zero on real traffic. Silent skip works with the *current* live
      // Apps Script (old builds ignore self= and would still +1 Sheet1).
      // After redeploy, optional Self-tab audit: IHMB_VISITS.selfAudit = true
      if (cfg.selfAudit) {
        beacon(site, "", { from: "self", part: dayPart(), self: true });
      }
      return;
    }
    beacon(site, "", { from: sourceToken(), part: dayPart() });
  }

  function hit(siteRaw, eventRaw) {
    if (isSelf()) return; // actions from flagged browsers never count
    const site = normalize(siteRaw, 32);
    const eventName = normalize(eventRaw, 24);
    if (!site || site === "unknown" || !eventName) return;
    if (!onceKey("ihmb-hit-" + site + "-" + eventName)) return;
    beacon(site, eventName, { from: sourceToken(), part: dayPart() });
  }

  absorbOmitFlag();

  const root = (window.IHMB = window.IHMB || {});
  root.hit = hit;
  root.visit = sessionVisit;
  root.omit = function (on) {
    setOmit(on !== false);
  };
  root.omitted = omitted;
  root.isSelf = isSelf;

  const script = document.currentScript;
  const siteAttr = script && script.getAttribute("data-site");
  if (siteAttr) sessionVisit(siteAttr);
})();
