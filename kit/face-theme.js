/**
 * Shared Pulse / HEX face theme toggle.
 * Host: https://ihelpmaybe.github.io/kit/face-theme.js (+ face-theme.css, kit/assets/*)
 *
 * Optional config before this script:
 *   window.IHMB_FACE_THEME = {
 *     storageKey: "pulse-me-theme",  // default: ihmb-face-theme
 *     assetBase: "https://ihelpmaybe.github.io/kit/assets", // optional override
 *   };
 *
 * Markup ids: #theme-toggle · #theme-mark · #theme-eyebrow
 */
(function () {
  const cfg = window.IHMB_FACE_THEME || {};
  const THEME_KEY = String(cfg.storageKey || "ihmb-face-theme").slice(0, 64);
  const PUB = "https://ihelpmaybe.github.io/kit/assets";

  function assetBase() {
    if (cfg.assetBase) return String(cfg.assetBase).replace(/\/$/, "");
    return PUB;
  }

  function themes() {
    const base = assetBase();
    return {
      pulse: {
        mark: base + "/pulsechain.png",
        eyebrow: "PulseChain",
        label: "Switch to HEX theme",
      },
      hex: {
        mark: base + "/hex-mark.png",
        eyebrow: "HEX",
        label: "Switch to PulseChain theme",
      },
    };
  }

  function applyTheme(theme) {
    const next = theme === "hex" ? "hex" : "pulse";
    const map = themes();
    const t = map[next];
    document.documentElement.setAttribute("data-theme", next);
    const mark = document.getElementById("theme-mark");
    const btn = document.getElementById("theme-toggle");
    const eyebrow = document.getElementById("theme-eyebrow");
    if (mark) mark.src = t.mark;
    if (eyebrow) eyebrow.textContent = t.eyebrow;
    if (btn) {
      btn.setAttribute("aria-pressed", next === "hex" ? "true" : "false");
      btn.setAttribute("aria-label", t.label);
      btn.title = t.label;
    }
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
  }

  function init() {
    if (!document.getElementById("theme-toggle")) return;
    document.body && document.body.classList.add("ihmb-face");
    let saved = "pulse";
    try {
      saved = localStorage.getItem(THEME_KEY) || "pulse";
    } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById("theme-toggle");
    btn.addEventListener("click", function () {
      const cur =
        document.documentElement.getAttribute("data-theme") === "hex" ? "hex" : "pulse";
      applyTheme(cur === "hex" ? "pulse" : "hex");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.IHMB_FACE_THEME_API = { applyTheme: applyTheme };
})();
