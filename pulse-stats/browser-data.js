/** Browser public-seam fallbacks when /api/* is unavailable (GitHub Pages). */

const SUBGRAPH = "https://graph.pulsechain.com/subgraphs/name/pulsechain/pulsexv2";
const DEX = "https://api.dexscreener.com/latest/dex";
const PULSE_RPCS = [
  "https://rpc.pulsechain.com",
  "https://pulsechain-rpc.publicnode.com",
];
const HEX = "0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39";
const PLSX = "0x95B303987A60C71504D99Aa1b13B4DA07b0790ab";
const WPLS = "0xA1077a294dDE1B09bB078844df40758a5D0f9a27";
const INC = "0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d";
const DAI = "0xefD766cCb38EaF1dfd701853BFCe31359239F305";
const USDC = "0x15D38573d2Feeb82e7ad5187aB8c1D52810B1f07";
const PULSE_LAUNCH = Date.UTC(2023, 4, 13);

const WATCH = [
  { symbol: "PLS", q: "WPLS USDC PulseChain", role: "Gas Token", primary: true },
  { symbol: "HEX", q: "HEX PulseChain", role: "HEX", primary: true },
  { symbol: "PLSX", q: "PLSX PulseChain", role: "Buy & Burn", primary: true },
  { symbol: "INC", q: "INC PulseChain", role: "Incentive", primary: false },
  { symbol: "DAI", q: "DAI PulseChain", role: "Stable", primary: false },
  { symbol: "USDC", q: "USDC PulseChain", role: "Stable", primary: false },
];

async function jget(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function jpost(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function rpc(method, params) {
  let last;
  for (const url of PULSE_RPCS) {
    try {
      const raw = await jpost(url, { jsonrpc: "2.0", id: 1, method, params });
      if (raw.error) throw new Error(raw.error.message || "rpc error");
      return { result: raw.result, rpc: url };
    } catch (e) {
      last = e;
    }
  }
  throw last || new Error("rpc failed");
}

function pulseDay() {
  return Math.max(0, Math.floor((Date.now() - PULSE_LAUNCH) / 86400000));
}

function pickPulse(pairs) {
  const pulse = (pairs || []).filter((p) => p.chainId === "pulsechain");
  const list = pulse.length ? pulse : pairs || [];
  return list.slice().sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0] || null;
}

function rowFromPair(meta, pair) {
  if (!pair) {
    return {
      symbol: meta.symbol,
      role: meta.role,
      primary: !!meta.primary,
      priceUsd: null,
      change24h: null,
      liquidityUsd: null,
      volume24h: null,
      marketCap: null,
      fdv: null,
      embedUrl: null,
      quoteToken: null,
    };
  }
  return {
    symbol: meta.symbol,
    role: meta.role,
    primary: !!meta.primary,
    priceUsd: pair.priceUsd != null ? Number(pair.priceUsd) : null,
    change24h: pair.priceChange?.h24 != null ? Number(pair.priceChange.h24) : null,
    liquidityUsd: pair.liquidity?.usd != null ? Number(pair.liquidity.usd) : null,
    volume24h: pair.volume?.h24 != null ? Number(pair.volume.h24) : null,
    marketCap: pair.marketCap != null ? Number(pair.marketCap) : null,
    fdv: pair.fdv != null ? Number(pair.fdv) : null,
    embedUrl: pair.pairAddress
      ? `https://dexscreener.com/pulsechain/${pair.pairAddress}?embed=1&theme=dark&trades=0&info=0`
      : null,
    quoteToken: pair.quoteToken?.symbol || null,
  };
}

export async function browserMarkets() {
  const tokens = [];
  for (const item of WATCH) {
    try {
      const data = await jget(`${DEX}/search?q=${encodeURIComponent(item.q)}`);
      tokens.push(rowFromPair(item, pickPulse(data.pairs)));
    } catch {
      tokens.push(rowFromPair(item, null));
    }
  }
  return {
    source: "dexscreener-browser",
    brand: "PulseChain Statistics",
    pulsechainDay: pulseDay(),
    fetchedAt: new Date().toISOString(),
    tokens,
  };
}

export async function browserPulsex() {
  const raw = await jpost(SUBGRAPH, {
    query: `{ pulseXFactories(first:1){ id totalVolumeUSD totalLiquidityUSD totalTransactions totalPairs } pulsexDayDatas(first:14,orderBy:date,orderDirection:desc){ date dailyVolumeUSD totalLiquidityUSD } }`,
  });
  const factory = raw.data?.pulseXFactories?.[0] || null;
  const days = (raw.data?.pulsexDayDatas || []).map((d) => ({
    date: d.date != null ? new Date(Number(d.date) * 1000).toISOString().slice(0, 10) : null,
    volumeUsd: d.dailyVolumeUSD != null ? Number(d.dailyVolumeUSD) : null,
    tvlUsd: d.totalLiquidityUSD != null ? Number(d.totalLiquidityUSD) : null,
  }));
  return {
    source: "pulsexv2-browser",
    factoryId: factory?.id || null,
    tvlUsd: factory ? Number(factory.totalLiquidityUSD) : null,
    volumeAllTimeUsd: factory ? Number(factory.totalVolumeUSD) : null,
    txCount: factory ? Number(factory.totalTransactions) : null,
    pairCount: factory ? Number(factory.totalPairs) : null,
    volume24hUsd: days[0]?.volumeUsd ?? null,
    days,
    fetchedAt: new Date().toISOString(),
    limitations: ["Browser subgraph path — buy-and-burn series still null."],
  };
}

export async function browserPlsx() {
  const DEAD = "0x000000000000000000000000000000000000dEaD";
  const [graph, dex, burnHit] = await Promise.all([
    jpost(SUBGRAPH, {
      query: `{ token(id:"${PLSX.toLowerCase()}"){ totalSupply tradeVolumeUSD totalLiquidity derivedPLS } }`,
    }),
    jget(`${DEX}/tokens/${PLSX}`),
    rpc("eth_call", [
      {
        to: PLSX,
        data: `0x70a08231${DEAD.slice(2).toLowerCase().padStart(64, "0")}`,
      },
      "latest",
    ]).catch(() => null),
  ]);
  const tok = graph.data?.token;
  const top = pickPulse(dex.pairs);
  const supply = tok?.totalSupply != null ? Number(tok.totalSupply) / 1e18 : null;
  const priceUsd = top?.priceUsd != null ? Number(top.priceUsd) : null;
  const burnedPlsx = burnHit?.result != null ? Number(BigInt(burnHit.result)) / 1e18 : null;
  return {
    source: "browser",
    symbol: "PLSX",
    address: PLSX,
    totalSupply: supply,
    burnedPlsx,
    burnedUsd: burnedPlsx != null && priceUsd != null ? burnedPlsx * priceUsd : null,
    burnSink: DEAD,
    tradeVolumeUsd: tok?.tradeVolumeUSD != null ? Number(tok.tradeVolumeUSD) : null,
    derivedPls: tok?.derivedPLS != null ? Number(tok.derivedPLS) : null,
    priceUsd,
    change24h: top?.priceChange?.h24 != null ? Number(top.priceChange.h24) : null,
    liquidityUsd: top?.liquidity?.usd != null ? Number(top.liquidity.usd) : null,
    volume24h: top?.volume?.h24 != null ? Number(top.volume.h24) : null,
    marketCap: top?.marketCap != null ? Number(top.marketCap) : null,
    fdv: top?.fdv != null ? Number(top.fdv) : null,
    embedUrl: top?.pairAddress
      ? `https://dexscreener.com/pulsechain/${top.pairAddress}?embed=1&theme=dark&trades=0&info=0`
      : null,
    fetchedAt: new Date().toISOString(),
    limitations: ["Burned PLSX = balanceOf(0xdead) cumulative proxy."],
  };
}

export async function browserPlsSupply() {
  const dex = await jget(`${DEX}/tokens/${WPLS}`);
  const top = pickPulse(dex.pairs);
  return {
    source: "browser-wpls",
    pulsechainDay: pulseDay(),
    priceUsd: top?.priceUsd != null ? Number(top.priceUsd) : null,
    change24h: top?.priceChange?.h24 != null ? Number(top.priceChange.h24) : null,
    liquidityUsd: top?.liquidity?.usd != null ? Number(top.liquidity.usd) : null,
    volume24h: top?.volume?.h24 != null ? Number(top.volume.h24) : null,
    marketCap: top?.marketCap != null ? Number(top.marketCap) : null,
    fdv: top?.fdv != null ? Number(top.fdv) : null,
    embedUrl: top?.pairAddress
      ? `https://dexscreener.com/pulsechain/${top.pairAddress}?embed=1&theme=dark&trades=0&info=0`
      : null,
    circulatingSupply: null,
    fetchedAt: new Date().toISOString(),
    limitations: ["Circulating supply null — no public index in browser path."],
  };
}

export async function browserRankings() {
  const addrs = [HEX, PLSX, INC, WPLS, DAI, USDC].join(",");
  const data = await jget(`${DEX}/tokens/${addrs}`);
  const by = new Map();
  for (const p of data.pairs || []) {
    if (p.chainId !== "pulsechain") continue;
    const a = (p.baseToken?.address || "").toLowerCase();
    if (!a) continue;
    const prev = by.get(a);
    if (!prev || (p.liquidity?.usd || 0) > (prev.liquidity?.usd || 0)) by.set(a, p);
  }
  const tokens = [...by.values()]
    .map((p) => ({
      symbol: p.baseToken?.symbol || "?",
      name: p.baseToken?.name || null,
      address: p.baseToken?.address || null,
      priceUsd: p.priceUsd != null ? Number(p.priceUsd) : null,
      change24h: p.priceChange?.h24 != null ? Number(p.priceChange.h24) : null,
      volume24h: p.volume?.h24 != null ? Number(p.volume.h24) : null,
      liquidityUsd: p.liquidity?.usd != null ? Number(p.liquidity.usd) : null,
      marketCap: p.marketCap != null ? Number(p.marketCap) : p.fdv != null ? Number(p.fdv) : null,
    }))
    .sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0));
  return {
    source: "dexscreener-browser",
    count: tokens.length,
    tokens,
    fetchedAt: new Date().toISOString(),
    limitations: ["Browser Dex sample — not a closed Top-100 indexer."],
  };
}

export async function browserLiquidity() {
  const addrs = [HEX, PLSX, INC, WPLS, DAI, USDC];
  const data = await jget(`${DEX}/tokens/${addrs.join(",")}`);
  const rows = addrs.map((addr) => {
    const pairs = (data.pairs || []).filter(
      (p) =>
        p.chainId === "pulsechain" &&
        (p.baseToken?.address || "").toLowerCase() === addr.toLowerCase(),
    );
    const top = pickPulse(pairs);
    const depth = pairs.reduce((s, p) => s + (p.liquidity?.usd || 0), 0);
    return {
      symbol: top?.baseToken?.symbol || addr.slice(0, 8),
      address: addr,
      pairCount: pairs.length,
      topPairLiquidityUsd: top?.liquidity?.usd != null ? Number(top.liquidity.usd) : null,
      totalTrackedLiquidityUsd: depth || null,
      quote: top?.quoteToken?.symbol || null,
    };
  });
  return { source: "dexscreener-browser", rows, fetchedAt: new Date().toISOString() };
}

export async function browserPulse() {
  const hist = await jget("https://api.llama.fi/v2/historicalChainTvl/PulseChain");
  const points = Array.isArray(hist) ? hist : [];
  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  const tvl = last?.tvl != null ? Number(last.tvl) : null;
  const prevTvl = prev?.tvl != null ? Number(prev.tvl) : null;
  const delta =
    tvl != null && prevTvl != null && prevTvl !== 0 ? ((tvl - prevTvl) / prevTvl) * 100 : null;
  let stable = null;
  try {
    const st = await jget("https://api.llama.fi/stablecoinchains");
    const hit = (Array.isArray(st) ? st : []).find((c) => /pulse/i.test(c.name || ""));
    stable = hit?.totalCirculatingUSD?.peggedUSD ?? hit?.totalCirculatingUSD ?? null;
    if (stable != null) stable = Number(stable);
  } catch {
    /* optional */
  }
  return {
    source: "defillama-browser",
    tvlUsd: tvl,
    tvlDeltaPctApprox: delta,
    stablecoinMcapUsd: stable,
    historyPoints: points.length,
    sparklike: points.slice(-14).map((p) => ({ t: p.date, tvl: p.tvl })),
    fetchedAt: new Date().toISOString(),
    limitations: ["DAU/tx series null in browser path."],
  };
}

export async function browserGas() {
  const hit = await rpc("eth_gasPrice", []);
  const gwei = Number(BigInt(hit.result)) / 1e9;
  const blockHit = await rpc("eth_blockNumber", []);
  const blockNumber = Number(BigInt(blockHit.result));
  return {
    source: "public-rpc-browser",
    gasPriceGwei: gwei,
    baseFeeGwei: null,
    blockNumber,
    sampleCosts: [
      { label: "Transfer (21k)", costPls: (21000 * gwei) / 1e9 },
      { label: "Swap (~150k)", costPls: (150000 * gwei) / 1e9 },
    ],
    note: "Browser public RPC — set Custom RPC on self-host for your node.",
    fetchedAt: new Date().toISOString(),
  };
}

export async function browserHex() {
  const daySel = "0x5c9302c9"; // currentDay()
  const supplySel = "0x18160ddd"; // totalSupply()
  const [dayHit, supplyHit, dex] = await Promise.all([
    rpc("eth_call", [{ to: HEX, data: daySel }, "latest"]),
    rpc("eth_call", [{ to: HEX, data: supplySel }, "latest"]),
    jget(`${DEX}/tokens/${HEX}`),
  ]);
  const currentDay = Number(BigInt(dayHit.result));
  const hearts = Number(BigInt(supplyHit.result));
  const totalSupplyHex = hearts / 1e8;
  const top = pickPulse(dex.pairs);
  const price = top?.priceUsd != null ? Number(top.priceUsd) : null;
  return {
    source: "browser-rpc+dex",
    currentDay,
    totalSupplyHex,
    totalSupplyHearts: hearts,
    holders: null,
    market: rowFromPair({ symbol: "HEX", role: "HEX", primary: true }, top),
    impliedFullyDilutedUsd: price != null ? price * totalSupplyHex : null,
    rpcMasked: "public",
    fetchedAt: new Date().toISOString(),
    limitations: ["Holders/APY series null in browser mode."],
  };
}

export async function browserBridge() {
  const data = await jget(`${DEX}/tokens/${[DAI, USDC].join(",")}`);
  const assets = [DAI, USDC].map((addr, i) => {
    const sym = i === 0 ? "DAI" : "USDC";
    const top = pickPulse(
      (data.pairs || []).filter(
        (p) =>
          p.chainId === "pulsechain" &&
          (p.baseToken?.address || "").toLowerCase() === addr.toLowerCase(),
      ),
    );
    return {
      symbol: sym,
      ok: true,
      liquidityUsd: top?.liquidity?.usd != null ? Number(top.liquidity.usd) : null,
    };
  });
  const total = assets.reduce((s, a) => s + (a.liquidityUsd || 0), 0);
  return {
    source: "dex-browser",
    total_bridged_stable_liquidity_usd: total,
    inflow_usd: null,
    bridged_assets: assets,
    fetchedAt: new Date().toISOString(),
  };
}

export async function browserEcosystem() {
  return {
    source: "curated",
    links: [
      { name: "PulseX", href: "https://pulsex.com", tag: "DEX" },
      { name: "PulseChain Bridge", href: "https://bridge.pulsechain.com", tag: "Bridge" },
      { name: "Scan (Blockscout)", href: "https://scan.pulsechain.com", tag: "Explorer" },
      { name: "Validator Launchpad", href: "https://launchpad.pulsechain.com", tag: "Staking" },
      { name: "HEX", href: "https://hex.com", tag: "HEX" },
      { name: "go.hex.com", href: "https://go.hex.com", tag: "HEX" },
      { name: "DexScreener Pulse", href: "https://dexscreener.com/pulsechain", tag: "Markets" },
      { name: "DefiLlama PulseChain", href: "https://defillama.com/chain/PulseChain", tag: "TVL" },
      { name: "ihelpmaybe hub", href: "https://ihelpmaybe.github.io/", tag: "Hub" },
    ],
    fetchedAt: new Date().toISOString(),
    note: "Curated deep-links — browser mode.",
  };
}

export async function browserValidators() {
  const B = "https://pulsechain-beacon-api.publicnode.com";
  let snap = null;
  try {
    snap = await jget("./data/validators-snapshot.json");
  } catch {
    try {
      snap = await jget("/data/validators-snapshot.json");
    } catch {
      snap = null;
    }
  }
  let version = null;
  let sync = null;
  let fin = null;
  try {
    [version, sync, fin] = await Promise.all([
      jget(`${B}/eth/v1/node/version`),
      jget(`${B}/eth/v1/node/syncing`),
      jget(`${B}/eth/v1/beacon/states/head/finality_checkpoints`),
    ]);
  } catch {
    /* snapshot only */
  }
  return {
    source: "beacon-publicnode-browser",
    beacon: {
      reachable: !!version || !!sync,
      base: B,
      version: version?.data?.version || null,
      syncing: sync?.data?.is_syncing ?? snap?.syncing ?? null,
      headSlot: sync?.data?.head_slot ?? snap?.headSlot ?? null,
      finalizedEpoch: fin?.data?.finalized?.epoch ?? snap?.finalizedEpoch ?? null,
    },
    activeValidators: snap?.activeValidators ?? null,
    totalStakedPlsApprox: snap?.totalStakedPlsApprox ?? null,
    stakingAprPct: snap?.stakingAprPct ?? null,
    aprMethod: snap?.aprMethod || null,
    snapshotAt: snap?.fetchedAt || null,
    launchpadUrl: "https://launchpad.pulsechain.com/",
    fetchedAt: new Date().toISOString(),
    limitations: [
      "Active count + APR estimate from committed snapshot (full validator list is too large for the browser).",
      "APR uses Ethereum consensus base-reward math on Pulse effective balances.",
    ],
  };
}

export async function browserPortfolio({ address } = {}) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(String(address || ""))) {
    return { ok: false, error: "Pass a PulseChain address (?address=0x…)", fetchedAt: new Date().toISOString() };
  }
  const addr = address.toLowerCase();
  const SCAN = "https://api.scan.pulsechain.com/api";
  const [balHit, tokens] = await Promise.all([
    rpc("eth_getBalance", [addr, "latest"]),
    jget(`${SCAN}?module=account&action=tokenlist&address=${addr}`).catch(() => null),
  ]);
  const nativePls = Number(BigInt(balHit.result)) / 1e18;
  const list = Array.isArray(tokens?.result) ? tokens.result : [];
  const holdings = list.slice(0, 80).map((t) => {
    const decimals = Number(t.decimals || 18);
    const raw = Number(t.balance || 0);
    return {
      symbol: t.symbol || "?",
      name: t.name || null,
      address: t.contractAddress || null,
      amount: decimals >= 0 ? raw / 10 ** Math.min(decimals, 18) : raw,
      decimals,
    };
  });
  return {
    source: "browser-rpc+blockscout",
    ok: true,
    address: addr,
    nativePls,
    holdings,
    holdingCount: holdings.length,
    fetchedAt: new Date().toISOString(),
    limitations: ["USD values null until joined to spot prices."],
  };
}

const LEAGUE_TIERS = [
  { id: "poseidon", minUsd: 1_000_000 },
  { id: "whale", minUsd: 100_000 },
  { id: "shark", minUsd: 10_000 },
  { id: "dolphin", minUsd: 1_000 },
  { id: "squid", minUsd: 100 },
  { id: "turtle", minUsd: 0 },
];

export async function browserLeagues({ symbol = "HEX" } = {}) {
  const map = { HEX, PLSX, INC, WPLS, PLS: WPLS };
  const key = String(symbol || "HEX").toUpperCase();
  const token = map[key] || HEX;
  const SCAN = "https://api.scan.pulsechain.com/api";
  const [holders, dex] = await Promise.all([
    jget(`${SCAN}?module=token&action=getTokenHolders&contractaddress=${token}&page=1&offset=50`),
    jget(`${DEX}/tokens/${token}`),
  ]);
  const top = pickPulse(dex.pairs);
  const priceUsd = top?.priceUsd != null ? Number(top.priceUsd) : null;
  const decimals = key === "HEX" ? 8 : 18;
  const buckets = Object.fromEntries(LEAGUE_TIERS.map((t) => [t.id, 0]));
  const rows = [];
  for (const h of holders?.result || []) {
    const qty = Number(h.value || 0) / 10 ** decimals;
    const usd = priceUsd != null ? qty * priceUsd : null;
    let league = "unknown";
    if (usd != null) {
      league = LEAGUE_TIERS.find((t) => usd >= t.minUsd)?.id || "turtle";
      if (buckets[league] != null) buckets[league] += 1;
    }
    rows.push({
      address: h.address,
      league,
      usd,
    });
  }
  return {
    source: "blockscout-browser",
    token: { symbol: key === "PLS" ? "WPLS" : key, address: token },
    buckets,
    holders: rows,
    fetchedAt: new Date().toISOString(),
  };
}

async function browserGlobalUnlock({ daysAhead = 90 } = {}) {
  const HEX_G = "https://graph.pulsechain.com/subgraphs/name/pulsechain/hex";
  const dayHit = await rpc("eth_call", [{ to: HEX, data: "0x5c9302c9" }, "latest"]);
  const currentDay = Number(BigInt(dayHit.result));
  const endCap = currentDay + Math.max(14, Math.min(daysAhead, 180));
  const buckets = new Map();
  let openRows = 0;
  let scanned = 0;
  let cursor = currentDay;
  while (cursor <= endCap) {
    const winEnd = Math.min(cursor + 10, endCap);
    let skip = 0;
    for (;;) {
      const q = `{ stakeStarts(first:1000, skip:${skip}, where:{endDay_gte:${cursor}, endDay_lte:${winEnd}}, orderBy:endDay) { endDay stakedHearts stakeEnd { id } } }`;
      let graph;
      try {
        graph = await jpost(HEX_G, { query: q });
      } catch {
        break;
      }
      if (graph.errors?.length) break;
      const rows = graph.data?.stakeStarts || [];
      scanned += rows.length;
      for (const r of rows) {
        if (r.stakeEnd) continue;
        openRows += 1;
        const d = Number(r.endDay);
        buckets.set(d, (buckets.get(d) || 0) + Number(r.stakedHearts) / 1e8);
      }
      if (rows.length < 1000) break;
      skip += 1000;
      if (skip > 8000) break;
    }
    cursor = winEnd + 1;
  }
  const series = [...buckets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([endDay, hexAmount]) => ({
      endDay,
      daysLeft: Math.max(0, endDay - currentDay),
      hexAmount,
    }));
  let priceUsd = null;
  try {
    const dex = await jget(`${DEX}/tokens/${HEX}`);
    const top = pickPulse(dex.pairs);
    priceUsd = top?.priceUsd != null ? Number(top.priceUsd) : null;
  } catch {
    /* optional */
  }
  return {
    ok: true,
    mode: "global",
    source: "browser-hex-subgraph",
    currentDay,
    daysAhead: endCap - currentDay,
    openStakeSamples: openRows,
    scannedRows: scanned,
    priceUsd,
    series,
    totalHexEnding: series.reduce((s, r) => s + r.hexAmount, 0),
    totalUsdEnding:
      priceUsd != null ? series.reduce((s, r) => s + r.hexAmount * priceUsd, 0) : null,
    fetchedAt: new Date().toISOString(),
    limitations: ["Global open-stake buckets from public pulsechain/hex subgraph."],
  };
}

export async function browserHexStakesEnding({ address } = {}) {
  if (!address) return browserGlobalUnlock();
  if (!/^0x[a-fA-F0-9]{40}$/.test(String(address || ""))) {
    return { ok: false, error: "Pass ?address=0x… or omit for global", fetchedAt: new Date().toISOString() };
  }
  const addr = address.toLowerCase();
  const pad = (a) => a.replace(/^0x/, "").padStart(64, "0");
  const padU = (n) => BigInt(n).toString(16).padStart(64, "0");
  const dayHit = await rpc("eth_call", [{ to: HEX, data: "0x5c9302c9" }, "latest"]);
  const currentDay = Number(BigInt(dayHit.result));
  const countHit = await rpc("eth_call", [
    { to: HEX, data: `0x33060d90${pad(addr)}` },
    "latest",
  ]);
  const count = Number(BigInt(countHit.result));
  const stakes = [];
  const max = Math.min(count, 40);
  for (let i = 0; i < max; i++) {
    const hit = await rpc("eth_call", [
      { to: HEX, data: `0x2607443b${pad(addr)}${padU(i)}` },
      "latest",
    ]);
    const h = String(hit.result || "").replace(/^0x/, "");
    if (h.length < 64 * 7) continue;
    const word = (j) => BigInt("0x" + h.slice(j * 64, j * 64 + 64));
    const lockedDay = Number(word(3));
    const stakedDays = Number(word(4));
    const unlockedDay = Number(word(5));
    const endDay = lockedDay + stakedDays;
    const daysLeft = unlockedDay > 0 ? 0 : Math.max(0, endDay - currentDay);
    stakes.push({
      index: i,
      stakeId: Number(word(0)),
      stakedHex: Number(word(1)) / 1e8,
      lockedDay,
      stakedDays,
      unlockedDay,
      endDay,
      daysLeft,
      status: unlockedDay > 0 ? "ended" : daysLeft === 0 ? "mature" : "active",
    });
  }
  stakes.sort((a, b) => a.daysLeft - b.daysLeft || a.endDay - b.endDay);
  return {
    ok: true,
    mode: "address",
    source: "browser-hex-stakeLists",
    address: addr,
    currentDay,
    stakeCount: count,
    shown: stakes.length,
    stakes,
    fetchedAt: new Date().toISOString(),
    limitations: ["Per-address on-chain calendar."],
  };
}

/** Map /api path → browser fetcher */
export function browserRoute(path) {
  const u = new URL(path, "http://local.invalid");
  const p = u.pathname;
  if (p === "/api/markets") return () => browserMarkets();
  if (p === "/api/pulsex" || p === "/api/pulsex-stats") return () => browserPulsex();
  if (p === "/api/plsx" || p === "/api/plsx-stats") return () => browserPlsx();
  if (p === "/api/pls-supply" || p === "/api/pls-supply-stats") return () => browserPlsSupply();
  if (p === "/api/rankings" || p === "/api/token-rankings") return () => browserRankings();
  if (p === "/api/liquidity" || p === "/api/liquidity-stats") return () => browserLiquidity();
  if (p === "/api/pulse" || p === "/api/pulse-stats") return () => browserPulse();
  if (p === "/api/gas") return () => browserGas();
  if (p === "/api/hex") return () => browserHex();
  if (p === "/api/bridge") return () => browserBridge();
  if (p === "/api/ecosystem") return () => browserEcosystem();
  if (p === "/api/validators") return () => browserValidators();
  if (p === "/api/portfolio") return () => browserPortfolio({ address: u.searchParams.get("address") });
  if (p === "/api/leagues") return () => browserLeagues({ symbol: u.searchParams.get("symbol") || "HEX" });
  if (p === "/api/hex-stakes-ending")
    return () => browserHexStakesEnding({ address: u.searchParams.get("address") });
  if (p === "/api/health") return async () => ({ ok: true, service: "pulsechain-statistics", mode: "browser" });
  if (p === "/api/rpc") return async () => ({ configured: [], source: "browser-public", primaryMasked: "public" });
  if (p === "/api/rpc/ping") {
    return async () => {
      const hit = await rpc("eth_blockNumber", []);
      return { ok: true, blockNumber: Number(BigInt(hit.result)), rpcMasked: "public" };
    };
  }
  return null;
}
