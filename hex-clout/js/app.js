(() => {
  const S = () => window.SAMPLE;
  const views = [
    "start",
    "portfolio",
    "market",
    "buy",
    "stake",
    "swap",
    "news",
    "learn",
    "ladder",
    "leagues",
    "support",
    "settings",
  ];

  const fmtApi = window.HexCloutFormat || window.PrimerFormat || {};
  const {
    fmtUSD,
    fmtHEX,
    fmtPct,
    donutSVG,
    lineChartSVG,
    bindSlider,
    escapeHtml,
  } = fmtApi;

  function escapeHtmlLocal(value) {
    const s = value == null ? "" : String(value);
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  const escHtml = (v) => (typeof escapeHtml === "function" ? escapeHtml : escapeHtmlLocal)(v);

  const ADDR_KEY = "hexclout.addr";
  const ADDR_KEY_LEGACY = "primer.addr";
  const MODE_KEY = "hexclout.mode";
  const PORTFOLIO_INTENT_KEY = "hexclout.portfolioIntent";
  const REMOVED_SHELLS = new Set(["swap"]);

  function getMode() {
    try {
      return localStorage.getItem(MODE_KEY) === "pro" ? "pro" : "beginner";
    } catch {
      return "beginner";
    }
  }

  function setMode(mode) {
    const next = mode === "pro" ? "pro" : "beginner";
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      /* private mode */
    }
    applyNavMode(next);
  }

  function applyNavMode(mode) {
    const chip = document.getElementById("mode-chip");
    if (chip) chip.textContent = mode === "pro" ? "Pro desk" : "Guide mode";
    document.body.dataset.navMode = mode === "pro" ? "pro" : "beginner";
    document.querySelectorAll("[data-nav-advanced]").forEach((el) => {
      el.classList.toggle("nav-mode-hidden", mode === "beginner");
    });
  }

  function setPortfolioIntent(intent) {
    try {
      if (intent) sessionStorage.setItem(PORTFOLIO_INTENT_KEY, intent);
      else sessionStorage.removeItem(PORTFOLIO_INTENT_KEY);
    } catch {
      /* private mode */
    }
  }

  function takePortfolioIntent() {
    try {
      const v = sessionStorage.getItem(PORTFOLIO_INTENT_KEY);
      sessionStorage.removeItem(PORTFOLIO_INTENT_KEY);
      return v || "";
    } catch {
      return "";
    }
  }

  function readSavedAddr() {
    try {
      const raw = localStorage.getItem(ADDR_KEY) || localStorage.getItem(ADDR_KEY_LEGACY);
      if (raw && /^0x[a-fA-F0-9]{40}$/.test(raw.trim())) {
        const addr = raw.trim();
        if (!localStorage.getItem(ADDR_KEY)) localStorage.setItem(ADDR_KEY, addr);
        return addr;
      }
      if (raw) {
        localStorage.removeItem(ADDR_KEY);
        localStorage.removeItem(ADDR_KEY_LEGACY);
      }
    } catch {
      /* private mode */
    }
    return "";
  }

  const WALLET_KEY = "hexclout.wallet";
  const WALLET_KEY_LEGACY = "primer.wallet";

  function shortAddr(addr) {
    const a = String(addr || "");
    if (!/^0x[a-fA-F0-9]{40}$/.test(a)) return "";
    return a.slice(0, 6) + "…" + a.slice(-4);
  }

  function paintWatchChip() {
    const el = document.getElementById("watch-chip");
    if (!el) return;
    const short = shortAddr(lastAddr);
    if (!short) {
      el.hidden = true;
      el.textContent = "";
      el.removeAttribute("title");
      return;
    }
    el.hidden = false;
    el.textContent = "Watching " + short;
    el.title = "Saved watch address " + lastAddr + " · read-only";
  }

  function clearSavedAddresses() {
    lastAddr = "";
    liveBag = null;
    paintWatchChip();
    try {
      localStorage.removeItem(ADDR_KEY);
      localStorage.removeItem(ADDR_KEY_LEGACY);
      localStorage.removeItem(WALLET_KEY);
      localStorage.removeItem(WALLET_KEY_LEGACY);
    } catch {
      /* private mode */
    }
    (window.HexCloutWallet || window.PrimerWallet)?.disconnect?.();
  }

  function saveAddr(addr) {
    lastAddr = addr || "";
    try {
      if (lastAddr) {
        localStorage.setItem(ADDR_KEY, lastAddr);
        localStorage.removeItem(ADDR_KEY_LEGACY);
      }
    } catch {
      /* private mode */
    }
    paintWatchChip();
  }

  let tourIndex = 0;
  let current = "start";
  let lastAddr =
    readSavedAddr() ||
    window.HexCloutWallet?.getAccount?.() ||
    window.PrimerWallet?.getAccount?.() ||
    "";
  let liveBag = null;

  function setTourIndex(i) {
    tourIndex = Number(i) || 0;
  }

  function setLiveBag(v) {
    liveBag = v;
  }

  function getLiveBag() {
    return liveBag;
  }

  function viewCtx(root) {
    return {
      root,
      S,
      tourIndex,
      setTourIndex,
      show,
      lastAddr,
      liveBag,
      setLiveBag,
      getLiveBag,
      saveAddr,
      clearSavedAddresses,
      setPortfolioIntent,
      takePortfolioIntent,
      getMode,
      setMode,
      fmtUSD,
      fmtHEX,
      fmtPct,
      donutSVG,
      lineChartSVG,
      bindSlider,
    };
  }

  function renderRemovedShell(root, name) {
    const esc = escHtml;
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${esc(name.charAt(0).toUpperCase() + name.slice(1))}</h1>
          <p class="page-lede">Removed from this honest slim starter desk</p>
        </div>
      </div>
      <div class="card">
        <p style="margin:0 0 0.75rem;color:var(--text-2);line-height:1.55;">
          Hex Clout keeps tour, live bag read, market sketch, learn, stake calculator, and buy onramps.
          ${esc(name)} had demo-only content — use external DEX or community tools instead.
        </p>
        <button type="button" class="btn btn-primary" data-go="support">Open Support FAQ</button>
      </div>`;
    root.querySelector("[data-go]")?.addEventListener("click", () => show("support"));
  }

  function setActiveNav(name) {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const on = btn.dataset.nav === name;
      btn.classList.toggle("active", on);
      if (on) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
  }

  let drawerEscapeHandler = null;

  function setDrawerOpen(open, options = {}) {
    const drawer = document.getElementById("drawer");
    const menuBtn = document.getElementById("menu-btn");
    if (!drawer) return;
    const returnFocus = options.returnFocus !== false;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn?.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      drawer.querySelector(".drawer-panel button")?.focus();
      drawerEscapeHandler = (e) => {
        if (e.key === "Escape") setDrawerOpen(false);
      };
      document.addEventListener("keydown", drawerEscapeHandler);
    } else {
      if (drawerEscapeHandler) {
        document.removeEventListener("keydown", drawerEscapeHandler);
        drawerEscapeHandler = null;
      }
      if (returnFocus) menuBtn?.focus();
    }
  }

  function show(name) {
    if (!views.includes(name)) name = "start";
    if (REMOVED_SHELLS.has(name)) {
      current = name;
      document.querySelectorAll("[data-view]").forEach((el) => {
        el.classList.toggle("hidden", el.dataset.view !== name);
      });
      setActiveNav("support");
      if (document.getElementById("drawer")?.classList.contains("open")) {
        setDrawerOpen(false, { returnFocus: false });
      }
      const root = document.querySelector(`[data-view="${name}"]`);
      if (root) renderRemovedShell(root, name);
      history.replaceState(null, "", "#" + name);
      return;
    }
    current = name;
    document.querySelectorAll("[data-view]").forEach((el) => {
      el.classList.toggle("hidden", el.dataset.view !== name);
    });
    setActiveNav(name);
    if (document.getElementById("drawer")?.classList.contains("open")) {
      setDrawerOpen(false, { returnFocus: false });
    }
    const root = document.querySelector(`[data-view="${name}"]`);
    const render = window.HexCloutViews?.[name];
    if (root && typeof render === "function") {
      render(viewCtx(root));
    } else if (root) {
      const esc = escHtml;
      root.innerHTML = `<div class="card"><p class="notice">This screen is not available (${esc(name)}).</p></div>`;
    }
    history.replaceState(null, "", "#" + name);
  }

  function wireChrome() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.nav;
        show(views.includes(id) ? id : "start");
      });
    });
    document.getElementById("menu-btn")?.addEventListener("click", () => {
      const drawer = document.getElementById("drawer");
      setDrawerOpen(!drawer?.classList.contains("open"));
    });
    document.getElementById("drawer")?.addEventListener("click", (e) => {
      if (e.target.id === "drawer") setDrawerOpen(false);
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    wireChrome();
    applyNavMode(getMode());
    paintWatchChip();
    const wallet = window.HexCloutWallet || window.PrimerWallet;
    const walletAddr = wallet?.getAccount?.();
    if (walletAddr) saveAddr(walletAddr);
    wallet?.onAccountChange?.((addr) => {
      if (addr) saveAddr(addr);
      const input = document.querySelector("#addr");
      if (input && addr) input.value = addr;
      else if (input && !addr) input.value = "";
    });
    wallet?.onNetworkChange?.(() => {
      if (current === "settings") show("settings");
    });
    const hash = (location.hash || "#start").slice(1);
    show(views.includes(hash) ? hash : "start");
  });
  window.addEventListener("hashchange", () => {
    const hash = (location.hash || "#start").slice(1);
    if (views.includes(hash) && hash !== current) show(hash);
  });

  window.HexCloutViews = window.HexCloutViews || {};
  window.PrimerViews = window.HexCloutViews;
})();
