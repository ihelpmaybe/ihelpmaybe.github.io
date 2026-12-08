/**
 * Historical HEX USD series for Primer charts.
 * Pair pick: DexScreener (CORS). Candles: GeckoTerminal OHLCV (CORS).
 * DexScreener documents no public chart/OHLC endpoint — see DEXSCREENER_CHART_NOTE.
 */
(() => {
  const DEX_TOKENS = "https://api.dexscreener.com/latest/dex/tokens";
  const GECKO_BASE = "https://api.geckoterminal.com/api/v2";
  const FETCH_MS = 14_000;
  const HEX = "0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39";

  /** @type {string} */
  const DEXSCREENER_CHART_NOTE =
    "DexScreener public API has no OHLCV/chart endpoint (only live pair snapshots).";

  const CHAIN = {
    pulse: { dex: "pulsechain", gecko: "pulsechain" },
    pulsechain: { dex: "pulsechain", gecko: "pulsechain" },
    eth: { dex: "ethereum", gecko: "eth" },
    ethereum: { dex: "ethereum", gecko: "eth" },
  };

  function resolveChain(chain) {
    const key = String(chain || "pulse").toLowerCase();
    return CHAIN[key] || CHAIN.pulse;
  }

  function corsMessage(err) {
    const msg = err?.message || String(err);
    if (err?.name === "AbortError") return "Request timed out";
    if (/failed to fetch|networkerror|cors/i.test(msg)) {
      return "Network or CORS blocked the request";
    }
    return msg || "Fetch failed";
  }

  async function fetchJson(url, headers = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), FETCH_MS);
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: ctrl.signal,
        credentials: "omit",
        headers,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function bestPairAddress(pairs, dexChainId) {
    if (!Array.isArray(pairs) || !pairs.length) return null;
    let best = null;
    let bestLiq = -1;
    for (const p of pairs) {
      if (p?.chainId !== dexChainId) continue;
      const addr = p?.pairAddress;
      if (!addr) continue;
      const liq = Number(p?.liquidity?.usd) || 0;
      const usd = Number(p?.priceUsd);
      if (!Number.isFinite(usd) || usd <= 0) continue;
      if (liq > bestLiq) {
        bestLiq = liq;
        best = String(addr);
      }
    }
    return best;
  }

  async function resolveHexPool(dexChainId) {
    const url = `${DEX_TOKENS}/${HEX}`;
    const body = await fetchJson(url);
    const pool = bestPairAddress(body?.pairs, dexChainId);
    if (!pool) throw new Error(`No liquid HEX pair on ${dexChainId}`);
    return { pool, endpoint: url };
  }

  /**
   * DexScreener has no versioned chart API; probing would be scraping. Skip fetch.
   * @returns {null}
   */
  function tryDexScreenerChart() {
    return null;
  }

  async function fetchGeckoDailyOhlcv(geckoNetwork, poolAddress, days) {
    const limit = Math.min(Math.max(1, Math.floor(Number(days) || 90)), 1000);
    const url =
      `${GECKO_BASE}/networks/${encodeURIComponent(geckoNetwork)}` +
      `/pools/${encodeURIComponent(poolAddress)}` +
      `/ohlcv/day?aggregate=1&limit=${limit}&currency=usd`;
    const body = await fetchJson(url, {
      Accept: "application/json;version=20230302",
    });
    const list = body?.data?.attributes?.ohlcv_list;
    if (!Array.isArray(list) || !list.length) {
      throw new Error("GeckoTerminal returned no OHLCV rows");
    }
    return { url, rows: list };
  }

  /**
   * Coerce assorted point shapes to ascending `{ t: ms, p: number }[]`.
   * @param {unknown[]} points
   */
  function normalizeSeries(points) {
    if (!Array.isArray(points)) return [];
    const out = [];
    for (const row of points) {
      let t;
      let p;
      if (row && typeof row === "object" && !Array.isArray(row)) {
        t = Number(row.t ?? row.time ?? row.timestamp ?? row.ts);
        p = Number(row.p ?? row.price ?? row.close ?? row.c);
      } else if (Array.isArray(row)) {
        t = Number(row[0]);
        p = Number(row.length >= 5 ? row[4] : row[1]);
      } else continue;

      if (!Number.isFinite(t) || !Number.isFinite(p) || p <= 0) continue;
      if (t > 0 && t < 1e12) t *= 1000;
      out.push({ t: Math.round(t), p });
    }

    out.sort((a, b) => a.t - b.t);
    const deduped = [];
    for (const pt of out) {
      const prev = deduped[deduped.length - 1];
      if (prev && prev.t === pt.t) deduped[deduped.length - 1] = pt;
      else deduped.push(pt);
    }
    return deduped;
  }

  function ohlcvToPoints(rows) {
    return normalizeSeries(rows);
  }

  /**
   * @param {{ days?: number, chain?: string }} [opts]
   * @returns {Promise<{ points: { t: number, p: number }[]|null, error: string|null, source: string|null, endpoint: string|null }>}
   */
  async function fetchHexSeries({ days = 90, chain = "pulse" } = {}) {
    const empty = {
      points: null,
      error: null,
      source: null,
      endpoint: null,
    };
    const { dex, gecko } = resolveChain(chain);

    tryDexScreenerChart();

    let pairEndpoint;
    let pool;
    try {
      const resolved = await resolveHexPool(dex);
      pool = resolved.pool;
      pairEndpoint = resolved.endpoint;
    } catch (e) {
      return {
        ...empty,
        error: `Pair resolution: ${corsMessage(e)}`,
        source: "none",
        endpoint: `${DEX_TOKENS}/${HEX}`,
      };
    }

    let ohlcvEndpoint;
    try {
      const { url, rows } = await fetchGeckoDailyOhlcv(gecko, pool, days);
      ohlcvEndpoint = url;
      const points = ohlcvToPoints(rows);
      if (!points.length) {
        return {
          ...empty,
          error: "No usable price points after normalize",
          source: "geckoterminal",
          endpoint: ohlcvEndpoint,
        };
      }
      const maxDays = Math.max(1, Math.floor(Number(days) || 90));
      const sliced = points.slice(-maxDays);
      return {
        points: sliced,
        error: null,
        source: "geckoterminal",
        endpoint: ohlcvEndpoint,
      };
    } catch (e) {
      return {
        ...empty,
        error: `${DEXSCREENER_CHART_NOTE} Series: ${corsMessage(e)}`,
        source: "geckoterminal",
        endpoint: ohlcvEndpoint || `${GECKO_BASE}/networks/${gecko}/pools/${pool}/ohlcv/day`,
      };
    }
  }

  window.PrimerCharts = window.HexCloutCharts = {
    fetchHexSeries,
    normalizeSeries,
    HEX,
    /** Primary historical series provider (daily USD close). */
    API: "geckoterminal",
    /** Used to pick highest-liquidity pool per chain before OHLCV. */
    PAIR_API: "dexscreener",
    DEXSCREENER_CHART_NOTE,
    endpoints: {
      dexToken: `${DEX_TOKENS}/{hexAddress}`,
      geckoOhlcvDay:
        `${GECKO_BASE}/networks/{network}/pools/{pool}/ohlcv/day?aggregate=1&limit={days}&currency=usd`,
    },
    /** Last successful pair-resolution URL family (documentary). */
    pairEndpoint: `${DEX_TOKENS}/${HEX}`,
  };
})();