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

  /** USD for `tokenAddress` on a chain. Dex priceUsd is always the *base* token. */
  function bestUsdOnChain(pairs, chainId, tokenAddress) {
    if (!Array.isArray(pairs) || !pairs.length) return null;
    const want = String(tokenAddress || "").toLowerCase();
    let best = null;
    let bestLiq = -1;
    for (const p of pairs) {
      if (p?.chainId !== chainId) continue;
      const base = String(p?.baseToken?.address || "").toLowerCase();
      const quote = String(p?.quoteToken?.address || "").toLowerCase();
      const raw = parseUsd(p.priceUsd);
      if (raw == null) continue;
      let usd = null;
      if (base === want) usd = raw;
      else if (quote === want) {
        const native = Number(p?.priceNative);
        if (Number.isFinite(native) && native > 0) usd = raw / native;
      } else continue;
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
          // Same address on both chains: Pulse = pHEX, Ethereum = HEX (not Pulse eHEX).
          out.hexUSD = bestUsdOnChain(pairs, "pulsechain", HEX);
          out.ehexUSD = bestUsdOnChain(pairs, "ethereum", HEX);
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
          out.plsUSD = bestUsdOnChain(pairs, "pulsechain", WPLS);
          if (out.plsUSD == null) errors.push("PLS: no priced pairs");
        } catch (e) {
          errors.push(`PLS: ${e?.message || "fetch failed"}`);
        }
      })(),
      (async () => {
        try {
          const pairs = await fetchDexPairs(PLSX);
          out.plsxUSD = bestUsdOnChain(pairs, "pulsechain", PLSX);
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