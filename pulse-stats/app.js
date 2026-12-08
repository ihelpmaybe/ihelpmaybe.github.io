/** PulseChain Statistics — SPA shell */
import * as paint from "./paint.js";
import { browserRoute } from "./browser-data.js";

paint.setNavHooks({
  go: (tab) => {
    location.hash = tab;
    closeMenus();
  },
  openRpc: () => document.getElementById("btn-rpc")?.click(),
});

async function getJson(path) {
  try {
    const res = await fetch(path);
    if (res.ok) return res.json();
  } catch {
    /* fall through to browser seams (Pages / offline API) */
  }
  const alt = browserRoute(path);
  if (!alt) throw new Error(`Unavailable ${path}`);
  return alt();
}

function go(tab) {
  location.hash = tab;
  closeMenus();
}


async function render() {
  const raw = (location.hash || "#overview").replace(/^#/, "") || "overview";
  const [id, qs] = raw.split("?");
  const params = new URLSearchParams(qs || "");
  const root = document.getElementById("view");
  document.querySelectorAll(".nav-tab, .portfolio-cta").forEach((el) => {
    el.classList.toggle("active", el.getAttribute("data-tab") === id);
  });
  root.innerHTML = `<div class="inner-page"><p class="meta">Loading…</p></div>`;
  try {
    if (id === "overview") return paint.paintOverview(root, await getJson("/api/markets"));
    if (id === "hex-stats") return paint.paintHex(root, await getJson("/api/hex"));
    if (id === "pulse-stats") return paint.paintPulseNetwork(root, await getJson("/api/pulse"));
    if (id === "pulsex-stats") return paint.paintPulsex(root, await getJson("/api/pulsex"));
    if (id === "plsx-stats") return paint.paintPlsx(root, await getJson("/api/plsx"));
    if (id === "pls-supply-stats") return paint.paintPlsSupply(root, await getJson("/api/pls-supply"));
    if (id === "token-rankings" || id === "rankings") return paint.paintRankings(root, await getJson("/api/rankings"));
    if (id === "liquidity-stats") return paint.paintLiquidity(root, await getJson("/api/liquidity"));
    if (id === "bubbles") return paint.paintBubbles(root, await getJson("/api/rankings"));
    if (id === "validators") return paint.paintValidators(root, await getJson("/api/validators"));
    if (id === "gas-stats") return paint.paintGas(root, await getJson("/api/gas"));
    if (id === "leagues") {
      const rawSym = (params.get("symbol") || "HEX").toUpperCase();
      const symbol = rawSym === "PLS" ? "WPLS" : rawSym;
      return paint.paintLeagues(root, await getJson(`/api/leagues?symbol=${encodeURIComponent(symbol)}`), {
        onSymbol: (s) => {
          location.hash = `leagues?symbol=${encodeURIComponent(s)}`;
          render();
        },
      });
    }
    if (id === "bridge-stats") return paint.paintBridge(root, await getJson("/api/bridge"));
    if (id === "ecosystem") return paint.paintEcosystem(root, await getJson("/api/ecosystem"));
    if (id === "portfolio") {
      const address = params.get("address");
      const data = address
        ? await getJson(`/api/portfolio?address=${encodeURIComponent(address)}`)
        : { ok: false, error: "Enter a PulseChain address" };
      return paint.paintPortfolio(root, data, address);
    }
    if (id === "getting-started") return paint.paintGettingStarted(root);
    if (id === "hex-stake") return paint.paintHexStake(root);
    if (id === "intel") return paint.paintIntel(root);
    if (id === "token-intel") return paint.paintTokenIntel(root);
    if (id === "hex-stakes-ending") {
      paint.paintGapPage(
        root,
        "HEX Stakes Ending",
        "Unlock calendar needs a public stake-end dataset wrap (HEX-watch / analyzer). Face is routed; series not invented.",
        [{ href: "https://go.hex.com", label: "go.hex.com" }],
      );
      const extra = document.createElement("button");
      extra.type = "button";
      extra.className = "hero-cta-btn";
      extra.textContent = "HEX Stats";
      extra.addEventListener("click", () => go("hex-stats"));
      root.querySelector(".cta-row")?.appendChild(extra);
      return;
    }
    if (id === "pumptires-stats") {
      return paint.paintGapPage(root, "PumpTires Stats", "Launch-pair board next via public Dex pairs. Deep-link meanwhile.", [
        { href: "https://dexscreener.com/pulsechain", label: "DexScreener" },
      ]);
    }
    if (id === "provex-stats") {
      return paint.paintGapPage(root, "ProveX Stats", "Deep-link only — we do not clone P2P key UI.", [
        { href: "https://provex.io", label: "ProveX (if online)" },
      ]);
    }
    root.innerHTML = paint.pageShell(id, "gap", "", `<div class="soon-box"><h3>Unknown tab</h3><p>No route for ${id}.</p></div>`);
  } catch (e) {
    root.innerHTML = `<div class="inner-page"><div class="soon-box"><h3>Load failed</h3><p>${String(e.message || e)}</p></div></div>`;
  }
}

function setMenuOpen(wrap, open) {
  wrap.classList.toggle("open", open);
  const btn = wrap.querySelector(".nav-drop-btn");
  if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
}

function closeMenus() {
  document.querySelectorAll(".nav-dropdown.open").forEach((el) => setMenuOpen(el, false));
}

function bootNav() {
  document.querySelectorAll("[data-tab]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.disabled) return;
      const tab = el.getAttribute("data-tab");
      if (!tab) return;
      e.preventDefault();
      e.stopPropagation();
      go(tab);
    });
  });
  document.querySelectorAll(".nav-dropdown").forEach((wrap) => {
    const btn = wrap.querySelector(".nav-drop-btn");
    const panel = wrap.querySelector(".nav-drop-panel");
    btn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      closeMenus();
      setMenuOpen(wrap, willOpen);
    });
    panel?.addEventListener("click", (e) => e.stopPropagation());
  });
  document.addEventListener("click", () => closeMenus());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenus();
  });
  document.getElementById("btn-refresh")?.addEventListener("click", () => location.reload());
  window.addEventListener("hashchange", render);
}

function paintRpcChip(status) {
  const chip = document.getElementById("rpc-chip");
  if (!chip) return;
  chip.classList.remove("custom", "env");
  if (status.envSet) {
    chip.textContent = "env";
    chip.classList.add("env");
    chip.title = status.primaryMasked || "PULSE_RPC";
  } else if (status.configured?.length) {
    chip.textContent = status.primaryMasked || "custom";
    chip.classList.add("custom");
    chip.title = status.primaryMasked || "";
  } else {
    chip.textContent = "public";
    chip.title = "Using public Pulse RPC fallbacks";
  }
}

function setRpcStatus(text, kind) {
  const el = document.getElementById("rpc-status");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("ok", "err");
  if (kind) el.classList.add(kind);
}

async function refreshRpcUi() {
  const status = await getJson("/api/rpc");
  paintRpcChip(status);
  const input = document.getElementById("rpc-url");
  if (input && document.activeElement !== input) {
    input.value = status.configured?.[0] || "";
  }
  const bits = [`Active: ${status.primaryMasked || "—"}`, `Source: ${status.source}`];
  if (status.envSet) bits.push("PULSE_RPC env overrides the form until unset");
  setRpcStatus(bits.join(" · "));
  return status;
}

function bootRpc() {
  const dialog = document.getElementById("rpc-dialog");
  const input = document.getElementById("rpc-url");
  document.getElementById("btn-rpc")?.addEventListener("click", async (e) => {
    e.stopPropagation();
    closeMenus();
    try {
      await refreshRpcUi();
    } catch (err) {
      setRpcStatus(String(err.message || err), "err");
    }
    dialog?.showModal();
    input?.focus();
  });
  document.getElementById("rpc-close")?.addEventListener("click", () => dialog?.close());
  document.getElementById("rpc-save")?.addEventListener("click", async () => {
    const url = String(input?.value || "").trim();
    if (!url) {
      setRpcStatus("Paste an http(s) RPC URL first.", "err");
      return;
    }
    try {
      const res = await fetch("/api/rpc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || res.statusText);
      paintRpcChip(data);
      setRpcStatus(`Saved · active ${data.primaryMasked}`, "ok");
    } catch (err) {
      setRpcStatus(String(err.message || err), "err");
    }
  });
  document.getElementById("rpc-clear")?.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/rpc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clear: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || res.statusText);
      if (input) input.value = "";
      paintRpcChip(data);
      setRpcStatus(`Cleared · active ${data.primaryMasked} (${data.source})`, "ok");
    } catch (err) {
      setRpcStatus(String(err.message || err), "err");
    }
  });
  document.getElementById("rpc-ping")?.addEventListener("click", async () => {
    setRpcStatus("Testing…");
    try {
      const data = await getJson("/api/rpc/ping");
      setRpcStatus(`OK · block ${data.blockNumber} · ${data.rpcMasked}`, "ok");
    } catch (err) {
      setRpcStatus(String(err.message || err), "err");
    }
  });
  refreshRpcUi().catch(() => paintRpcChip({ configured: [] }));
}

bootNav();
bootRpc();
render();
