/**
 * Read-only USD spot quotes for Primer desks.
 * Browser fetch to public DexScreener token endpoints (CORS-enabled).
 */
(() => {
  const DEX_BASE = "https://api.dexscreener.com/latest/dex/tokens";
  const FETCH_MS = 12_000;

  /** Same HEX contract on Ethereum and PulseChain. */
  const HEX = "0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39";
  /** Wrapped Pulse — liquid PLS quote on PulseX. */
  const WPLS = "0xA1077a294dDE1B09bB078844df40758a5D0f9a27";
  const PLSX = "0x95B303987A60C71504D99Aa1b13B4DA07b0790ab";

  function emptyResult(overrides = {}) {
    return {
      hexUSD: null,
      ehexUSD: null,
      plsUSD: null,
      plsxUSD: null,
      updatedAt: Date.now(),
      source: "none",
      ...overrides,
    };
  }

  function parseUsd(priceUsd) {
    const n = Number(priceUsd);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  /** Highest-liquidity pair on a chain; DexScreener ranks vary so liquidity.usd wins. */
  function bestUsdOnChain(pairs, chainId) {
    if (!Array.isArray(pairs) || !pairs.length) return null;
    let best = null;
    let bestLiq = -1;
    for (const p of pairs) {
      if (p?.chainId !== chainId) continue;
      const usd = parseUsd(p.priceUsd);
      if (usd == null) continue;
      const liq = Number(p?.liquidity?.usd) || 0;
      if (liq > bestLiq) {
        bestLiq = liq;
        best = usd;
      }
    }
    return best;
  }

  async function fetchDexPairs(tokenAddress) {
    const url = `${DEX_BASE}/${tokenAddress}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), FETCH_MS);
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: ctrl.signal,
        credentials: "omit",
      });
      if (!res.ok) throw new Error(`DexScreener HTTP ${res.status}`);
      const body = await res.json();
      return Array.isArray(body?.pairs) ? body.pairs : [];
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchLivePrices() {
    const out = emptyResult({ source: "dexscreener" });
    const errors = [];

    const tasks = [
      (async () => {
        try {
          const pairs = await fetchDexPairs(HEX);
          out.hexUSD = bestUsdOnChain(pairs, "pulsechain");
          out.ehexUSD = bestUsdOnChain(pairs, "ethereum");
          if (out.hexUSD == null && out.ehexUSD == null) {
            errors.push("HEX: no priced pairs");
          }
        } catch (e) {
          errors.push(`HEX: ${e?.message || "fetch failed"}`);
        }
      })(),
      (async () => {
        try {
          const pairs = await fetchDexPairs(WPLS);
          out.plsUSD = bestUsdOnChain(pairs, "pulsechain");
          if (out.plsUSD == null) errors.push("PLS: no priced pairs");
        } catch (e) {
          errors.push(`PLS: ${e?.message || "fetch failed"}`);
        }
      })(),
      (async () => {
        try {
          const pairs = await fetchDexPairs(PLSX);
          out.plsxUSD = bestUsdOnChain(pairs, "pulsechain");
          if (out.plsxUSD == null) errors.push("PLSX: no priced pairs");
        } catch (e) {
          errors.push(`PLSX: ${e?.message || "fetch failed"}`);
        }
      })(),
    ];

    await Promise.all(tasks);
    out.updatedAt = Date.now();

    const any =
      out.hexUSD != null ||
      out.ehexUSD != null ||
      out.plsUSD != null ||
      out.plsxUSD != null;

    if (!any) {
      out.source = "none";
      out.error =
        errors.length > 0
          ? errors.join("; ")
          : "All quotes unavailable (network or CORS)";
    } else if (errors.length > 0) {
      out.error = errors.join("; ");
    }

    return out;
  }

  window.PrimerPrices = window.HexCloutPrices = {
    fetchLivePrices,
    HEX,
    WPLS,
    PLSX,
    /** Endpoint family used when quotes succeed. */
    API: "dexscreener",
  };
})();