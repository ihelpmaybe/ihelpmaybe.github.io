/** Page painters — original UI, peer IA */
import { money, compact, priceFmt, pct, num, esc, sparkline, barSpark } from "./fmt.js";

let go = (tab) => {
  location.hash = tab;
};
let openRpc = () => document.getElementById("btn-rpc")?.click();

export function setNavHooks({ go: g, openRpc: o } = {}) {
  if (g) go = g;
  if (o) openRpc = o;
}

export function markClass(symbol) {
  const s = String(symbol || "").toLowerCase();
  if (s === "hex") return "hex";
  if (s === "plsx") return "plsx";
  if (s === "inc") return "inc";
  return "";
}

export function limitationsBox(list) {
  if (!list?.length) return "";
  return `<div class="panel gaps"><h3>Honest gaps</h3>${list
    .map((x) => `<div class="row"><span>${x}</span><strong></strong></div>`)
    .join("")}</div>`;
}

export function wireChart(btn, frame) {
  btn?.addEventListener("click", () => {
    if (!frame?.dataset.src) return;
    const open = frame.classList.toggle("open");
    btn.textContent = open ? "Hide Chart" : "Show Chart";
    if (open && !frame.querySelector("iframe")) {
      const iframe = document.createElement("iframe");
      iframe.src = frame.dataset.src;
      iframe.title = "Chart";
      iframe.loading = "lazy";
      iframe.allow = "clipboard-write";
      frame.appendChild(iframe);
    }
  });
}

export function tokenCard(t, day) {
  const up = (t.change24h || 0) >= 0;
  const mcap = t.marketCap ?? t.fdv;
  const dayHtml =
    t.symbol === "PLS" && day != null
      ? `<div class="day-counter">Day: <strong>${day}</strong></div>`
      : "";
  const chartId = `chart-${t.symbol}`;
  return `<article class="token-card ${t.primary ? "primary" : ""}" data-symbol="${t.symbol}">
    <div class="token-card-head">
      <div class="token-id">
        <div class="token-mark ${markClass(t.symbol)}">${String(t.symbol).slice(0, 3)}</div>
        <div>
          <h2>${t.symbol}</h2>
          <span class="token-role">${t.role || ""}</span>
          ${dayHtml}
        </div>
      </div>
      <div class="price-block">
        <span class="price">${priceFmt(t.priceUsd)}</span>
        <span class="chg ${up ? "up" : "down"}">${pct(t.change24h)}</span>
      </div>
    </div>
    <div class="token-stats">
      <div class="stat-item"><span class="stat-label">Market Cap</span><span class="stat-value">${money(mcap, 0)}</span></div>
      <div class="stat-item"><span class="stat-label">Liquidity</span><span class="stat-value">${money(t.liquidityUsd, 0)}</span></div>
      <div class="stat-item"><span class="stat-label">Volume 24h</span><span class="stat-value">${money(t.volume24h, 0)}</span></div>
      <div class="stat-item"><span class="stat-label">Pair</span><span class="stat-value">${t.quoteToken || "—"}</span></div>
    </div>
    <button type="button" class="chart-toggle" data-chart="${chartId}" ${t.embedUrl ? "" : "disabled"}>
      ${t.embedUrl ? "Show Chart" : "Chart unavailable"}
    </button>
    <div class="chart-frame" id="${chartId}" data-src="${t.embedUrl || ""}"></div>
  </article>`;
}

export function kpiGrid(items) {
  return `<div class="kpi-grid">${items
    .map(
      ([label, value]) =>
        `<div class="kpi"><span class="kpi-label">${label}</span><strong class="kpi-value">${value}</strong></div>`,
    )
    .join("")}</div>`;
}

export function pageShell(title, badge, meta, body) {
  return `<div class="inner-page">
    <div class="page-head">
      <h2>${title}</h2>
      <span class="badge ${badge === "gap" ? "soon" : "live"}">${badge === "gap" ? "Public gap" : "Live"}</span>
      <span class="meta">${meta || ""}</span>
    </div>
    ${body}
  </div>`;
}

export function paintOverview(root, data) {
  const primary = (data.tokens || []).filter((t) => t.primary);
  const secondary = (data.tokens || []).filter((t) => !t.primary);
  root.innerHTML = `
  <div class="page">
    <header class="overview-header">
      <div class="landing-bg" aria-hidden="true"></div>
      <div class="hero-content">
        <p class="hero-eyebrow">Real-time on-chain analytics</p>
        <h1>PulseChain Statistics</h1>
        <p class="hero-subtitle">Your complete PulseChain command center: live token data, portfolio lookup, PulseX stats, HEX staking reads, bridge depth proxies, gas, validators, holder leagues, and ecosystem links. Everything from public seams, in one place.</p>
        <div class="hero-cta-row">
          <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="pulsex-stats">PulseX Stats</button>
          <button type="button" class="hero-cta-btn" data-tab="hex-stats">HEX Stats</button>
          <button type="button" class="hero-cta-btn" data-tab="validators">Validators</button>
          <button type="button" class="hero-cta-btn" data-tab="portfolio">Portfolio</button>
        </div>
      </div>
    </header>

    <nav class="overview-section-nav" aria-label="Page sections">
      <a href="#overview-market-section">Markets</a>
      <a href="#overview-holders">Holders</a>
      <a href="#overview-network">Network</a>
      <a href="#overview-start">Get Started</a>
      <a href="#overview-faq">FAQ</a>
    </nav>

    <section class="section-block" id="overview-market-section">
      <h2 class="section-intro__title">Token Markets</h2>
      <p class="section-intro__desc">Live PulseChain prices, percent moves, and DexScreener charts. Open Chart on any token for the full pair view.</p>
      <div class="charts-controls-row">
        <div class="time-range-selector" id="timeRange">
          ${["24h", "7d", "30d", "3m", "6m", "1y", "atl", "all"]
            .map(
              (r, i) =>
                `<button type="button" class="time-range-btn ${i === 0 ? "active" : ""}" data-range="${r}">${r.toUpperCase()}</button>`,
            )
            .join("")}
        </div>
        <button type="button" class="ghost-btn" id="shareBtn">Share</button>
        <span class="meta">DexScreener · Day ${data.pulsechainDay ?? "—"} · ${data.fetchedAt || ""}</span>
      </div>
      <div class="charts-row">
        ${primary.map((t) => tokenCard(t, data.pulsechainDay)).join("")}
      </div>
      <div class="charts-row secondary">
        ${secondary.map((t) => tokenCard(t, data.pulsechainDay)).join("")}
      </div>
    </section>

    <section class="section-block" id="overview-holders">
      <h2 class="section-intro__title">Holders</h2>
      <p class="section-intro__desc">League tiers and top holders from Blockscout samples — not a closed social board.</p>
      <div class="cta-row">
        <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="leagues">Open Holder Leagues</button>
        <button type="button" class="hero-cta-btn" data-tab="token-rankings">Token Rankings</button>
      </div>
    </section>

    <section class="section-block" id="overview-network">
      <h2 class="section-intro__title">Network</h2>
      <p class="section-intro__desc">Chain TVL, PulseX factory stats, gas, bridge depth proxies, and validator probes.</p>
      <div class="cta-row">
        <button type="button" class="hero-cta-btn" data-tab="pulse-stats">PulseChain Stats</button>
        <button type="button" class="hero-cta-btn" data-tab="pulsex-stats">PulseX</button>
        <button type="button" class="hero-cta-btn" data-tab="gas-stats">Gas</button>
        <button type="button" class="hero-cta-btn" data-tab="bridge-stats">Bridge</button>
        <button type="button" class="hero-cta-btn" data-tab="validators">Validators</button>
      </div>
    </section>

    <section class="section-block" id="overview-start">
      <h2 class="section-intro__title">Get started</h2>
      <p class="section-intro__desc">Self-host with Node, set Custom RPC to your node, and use only public data seams.</p>
      <div class="cta-row">
        <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="getting-started">Getting Started</button>
        <button type="button" class="hero-cta-btn" id="open-rpc-from-hero">Custom RPC</button>
      </div>
    </section>

    <section class="section-block" id="overview-faq">
      <h2 class="section-intro__title">FAQ</h2>
      <div class="faq-list">
        <details open><summary>Is this affiliated with PulseChain Stats?</summary><p>No. This is an independent MIT open-source project (PulseChain Statistics). Layout inspiration only — original code and public data.</p></details>
        <details><summary>Where does the data come from?</summary><p>Public RPC, DexScreener, Blockscout, DefiLlama, and the PulseX subgraph. No peer <code>/api/</code> scrape.</p></details>
        <details><summary>Why are some numbers blank?</summary><p>Indexer-only series without a public seam stay null on purpose. Gaps are labeled on each page.</p></details>
        <details><summary>Can I use my own node?</summary><p>Yes — Custom RPC (top right). Saved to local <code>rpc.json</code>, never committed.</p></details>
      </div>
    </section>
  </div>`;

  root.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => go(btn.getAttribute("data-tab")));
  });
  root.querySelector("#open-rpc-from-hero")?.addEventListener("click", () => {
    openRpc();
  });
  root.querySelectorAll(".chart-toggle").forEach((btn) => {
    const id = btn.getAttribute("data-chart");
    wireChart(btn, document.getElementById(id));
  });
  const tr = root.querySelector("#timeRange");
  tr?.addEventListener("click", (e) => {
    const b = e.target.closest(".time-range-btn");
    if (!b) return;
    tr.querySelectorAll(".time-range-btn").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
  });
  root.querySelector("#shareBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      alert("Link copied.");
    } catch {
      alert(location.href);
    }
  });
}

export function paintGas(root, data) {
  const costs = (data.sampleCosts || [])
    .map((c) => `<div class="row"><span>${c.label}</span><strong>${num(c.costPls, 4)} PLS</strong></div>`)
    .join("");
  root.innerHTML = pageShell(
    "Gas Stats",
    "live",
    "Public PulseChain RPC",
    `${kpiGrid([
      ["Gas price", `${num(data.gasPriceGwei, 4)} gwei`],
      ["Base fee", data.baseFeeGwei != null ? `${num(data.baseFeeGwei, 4)} gwei` : "—"],
      ["Block", num(data.blockNumber, 0)],
    ])}<div class="panel"><h3>Sample costs</h3>${costs}</div><p class="meta" style="margin-top:0.75rem">${data.note || ""}</p>`,
  );
}

export function paintLeagues(root, data, { onSymbol } = {}) {
  const symbol = String(data.token?.symbol || "HEX").toUpperCase();
  const activeChip = symbol === "WPLS" ? "PLS" : symbol;
  const chips = ["HEX", "PLSX", "INC", "PLS"]
    .map(
      (s) =>
        `<button type="button" class="time-range-btn ${s === activeChip ? "active" : ""}" data-symbol="${s}">${s}</button>`,
    )
    .join("");
  const bucketRows = Object.entries(data.buckets || {})
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${num(v, 0)}</td></tr>`)
    .join("");
  const holders = (data.holders || [])
    .slice(0, 40)
    .map((h) => {
      const addr = h.address ? `${h.address.slice(0, 6)}…${h.address.slice(-4)}` : "—";
      return `<tr><td>${esc(h.league || "—")} · ${esc(addr)}</td><td class="num">${money(h.usd, 0)}</td></tr>`;
    })
    .join("");
  root.innerHTML = pageShell(
    "Holder Leagues",
    "live",
    `${esc(symbol)} · Blockscout sample · Dex spot`,
    `<div class="charts-controls-row"><div class="time-range-selector" id="leagueSym">${chips}</div></div>
     <div class="panel table-wrap"><h3>Tier counts</h3><table><thead><tr><th>League</th><th class="num">Count</th></tr></thead><tbody>${bucketRows}</tbody></table></div>
     <div class="panel table-wrap"><h3>Top holders</h3><table><thead><tr><th>League · address</th><th class="num">USD</th></tr></thead><tbody>${holders}</tbody></table></div>`,
  );
  root.querySelector("#leagueSym")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-symbol]");
    if (!b || !onSymbol) return;
    onSymbol(b.getAttribute("data-symbol"));
  });
}

export function paintPulseNetwork(root, data) {
  const sparkVals = (data.sparklike || []).map((p) => Number(p.tvl));
  const spark = sparkline(sparkVals, { stroke: "#00d4ff", w: 280, h: 56 });
  root.innerHTML = pageShell(
    "PulseChain Stats",
    "live",
    `DefiLlama · ${data.historyPoints || 0} TVL points`,
    `${kpiGrid([
      ["Chain TVL", money(data.tvlUsd, 0)],
      ["TVL Δ (step)", pct(data.tvlDeltaPctApprox)],
      ["Stablecoin mcap", money(data.stablecoinMcapUsd, 0)],
    ])}
    <div class="panel"><h3>TVL spark (recent)</h3>${spark || "<p class='meta'>No series</p>"}</div>
    ${limitationsBox(data.limitations)}`,
  );
}

export function paintHex(root, data) {
  const m = data.market || {};
  const up = (m.change24h || 0) >= 0;
  root.innerHTML = pageShell(
    "HEX Stats",
    "live",
    `pHEX · day ${num(data.currentDay, 0)} · ${data.rpcMasked || "RPC"}`,
    `<p class="lead">On-chain HEX day + supply via Custom RPC. Spot from DexScreener.</p>
    <div class="charts-row" style="margin-top:0.75rem">
      <article class="token-card primary">
        <div class="token-card-head">
          <div class="token-id">
            <div class="token-mark hex">HEX</div>
            <div>
              <h2>HEX</h2>
              <span class="token-role">pHEX · PulseChain</span>
              <div class="day-counter">HEX day: <strong>${num(data.currentDay, 0)}</strong></div>
            </div>
          </div>
          <div class="price-block">
            <span class="price">${priceFmt(m.priceUsd)}</span>
            <span class="chg ${up ? "up" : "down"}">${pct(m.change24h)}</span>
          </div>
        </div>
        <div class="token-stats">
          <div class="stat-item"><span class="stat-label">Total supply</span><span class="stat-value">${compact(data.totalSupplyHex)}</span></div>
          <div class="stat-item"><span class="stat-label">Holders</span><span class="stat-value">${data.holders != null ? num(data.holders, 0) : "—"}</span></div>
          <div class="stat-item"><span class="stat-label">Liquidity</span><span class="stat-value">${money(m.liquidityUsd, 0)}</span></div>
          <div class="stat-item"><span class="stat-label">Vol 24h</span><span class="stat-value">${money(m.volume24h, 0)}</span></div>
          <div class="stat-item"><span class="stat-label">FDV (spot×supply)</span><span class="stat-value">${money(data.impliedFullyDilutedUsd, 0)}</span></div>
          <div class="stat-item"><span class="stat-label">Market cap (Dex)</span><span class="stat-value">${money(m.marketCap ?? m.fdv, 0)}</span></div>
        </div>
        <button type="button" class="chart-toggle" id="hex-chart-btn" ${m.embedUrl ? "" : "disabled"}>${m.embedUrl ? "Show Chart" : "Chart unavailable"}</button>
        <div class="chart-frame" id="hex-chart-frame" data-src="${m.embedUrl || ""}"></div>
      </article>
    </div>
    ${limitationsBox(data.limitations)}`,
  );
  wireChart(root.querySelector("#hex-chart-btn"), root.querySelector("#hex-chart-frame"));
}

export function paintBridge(root, data) {
  const rows = (data.bridged_assets || [])
    .map(
      (t) =>
        `<div class="row"><span>${t.symbol}</span><strong>${t.ok === false ? "error" : money(t.liquidityUsd, 0)}</strong></div>`,
    )
    .join("");
  root.innerHTML = pageShell(
    "Bridge Stats",
    "live",
    "Stable depth proxy · inflow null until honest indexer",
    `${kpiGrid([
      ["Total stable depth", money(data.total_bridged_stable_liquidity_usd, 0)],
      ["Inflow USD", data.inflow_usd == null ? "null" : money(data.inflow_usd)],
    ])}<div class="panel"><h3>Bridged stables</h3>${rows}</div>`,
  );
}

export function paintPulsex(root, data) {
  const chron = [...(data.days || [])].reverse();
  const spark = sparkline(chron.map((d) => d.volumeUsd), { stroke: "#e619e6" });
  const dayRows = (data.days || [])
    .slice(0, 14)
    .map((d) => `<tr><td>${esc(d.date || "—")}</td><td class="num">${money(d.volumeUsd, 0)}</td><td class="num">${money(d.tvlUsd, 0)}</td></tr>`)
    .join("");
  root.innerHTML = pageShell(
    "PulseX Stats",
    "live",
    "Public PulseX v2 subgraph",
    `${kpiGrid([
      ["TVL", money(data.tvlUsd, 0)],
      ["Vol (calendar day)", money(data.volume24hUsd, 0)],
      ["Pairs", num(data.pairCount, 0)],
      ["Transactions", compact(data.txCount)],
      ["All-time volume", money(data.volumeAllTimeUsd, 0)],
      ["Factory", data.factoryId ? `${esc(data.factoryId.slice(0, 8))}…` : "—"],
    ])}
    <div class="panel"><h3>Volume spark (14d)</h3>${spark || "<p class='meta'>No series</p>"}</div>
    <div class="panel table-wrap"><h3>Daily volume</h3>
      <table><thead><tr><th>Date</th><th class="num">Volume</th><th class="num">TVL</th></tr></thead><tbody>${dayRows}</tbody></table>
    </div>
    ${limitationsBox(data.limitations)}`,
  );
}

export function paintPlsx(root, data) {
  const up = (data.change24h || 0) >= 0;
  root.innerHTML = pageShell(
    "PLSX Supply",
    "live",
    "Subgraph + Dex + 0xdead burn sink",
    `${kpiGrid([
      ["Price", priceFmt(data.priceUsd)],
      ["24h", `<span class="${up ? "up" : "down"}">${pct(data.change24h)}</span>`],
      ["Supply", compact(data.totalSupply)],
      ["Burned (0xdead)", compact(data.burnedPlsx)],
      ["Burned USD", money(data.burnedUsd, 0)],
      ["Liquidity", money(data.liquidityUsd, 0)],
      ["Vol 24h", money(data.volume24h, 0)],
      ["Market cap", money(data.marketCap ?? data.fdv, 0)],
    ])}
    <button type="button" class="chart-toggle" id="plsx-chart-btn" ${data.embedUrl ? "" : "disabled"}>${data.embedUrl ? "Show Chart" : "Chart unavailable"}</button>
    <div class="chart-frame" id="plsx-chart-frame" data-src="${data.embedUrl || ""}"></div>
    ${limitationsBox(data.limitations)}`,
  );
  wireChart(root.querySelector("#plsx-chart-btn"), root.querySelector("#plsx-chart-frame"));
}

export function paintPlsSupply(root, data) {
  root.innerHTML = pageShell(
    "PLS Supply",
    "live",
    `WPLS spot · Pulse day ${data.pulsechainDay ?? "—"}`,
    `${kpiGrid([
      ["PLS price (WPLS)", priceFmt(data.priceUsd)],
      ["24h", pct(data.change24h)],
      ["Liquidity", money(data.liquidityUsd, 0)],
      ["Vol 24h", money(data.volume24h, 0)],
      ["Market cap", money(data.marketCap ?? data.fdv, 0)],
      ["Circulating", data.circulatingSupply == null ? "null" : compact(data.circulatingSupply)],
    ])}
    <button type="button" class="chart-toggle" id="pls-chart-btn" ${data.embedUrl ? "" : "disabled"}>${data.embedUrl ? "Show Chart" : "Chart unavailable"}</button>
    <div class="chart-frame" id="pls-chart-frame" data-src="${data.embedUrl || ""}"></div>
    ${limitationsBox(data.limitations)}`,
  );
  wireChart(root.querySelector("#pls-chart-btn"), root.querySelector("#pls-chart-frame"));
}

export function paintRankings(root, data) {
  const rows = (data.tokens || [])
    .map(
      (t, i) =>
        `<tr><td class="num">${i + 1}</td><td><strong>${t.symbol}</strong><div class="sub">${t.name || ""}</div></td><td class="num">${priceFmt(t.priceUsd)}</td><td class="num ${ (t.change24h||0)>=0?"up":"down"}">${pct(t.change24h)}</td><td class="num">${money(t.volume24h,0)}</td><td class="num">${money(t.liquidityUsd,0)}</td><td class="num">${money(t.marketCap,0)}</td></tr>`,
    )
    .join("");
  root.innerHTML = pageShell(
    "Token Rankings",
    "live",
    `${data.count || 0} PulseChain pairs · sorted by 24h volume`,
    `<div class="panel table-wrap"><table><thead><tr><th class="num">#</th><th>Token</th><th class="num">Price</th><th class="num">24h</th><th class="num">Vol</th><th class="num">Liq</th><th class="num">Mcap</th></tr></thead><tbody>${rows}</tbody></table></div>${limitationsBox(data.limitations)}`,
  );
}

export function paintLiquidity(root, data) {
  const rows = (data.rows || [])
    .map(
      (r) =>
        `<tr><td><strong>${r.symbol}</strong></td><td class="num">${num(r.pairCount, 0)}</td><td class="num">${money(r.topPairLiquidityUsd, 0)}</td><td class="num">${money(r.totalTrackedLiquidityUsd, 0)}</td><td>${r.quote || "—"}</td></tr>`,
    )
    .join("");
  root.innerHTML = pageShell(
    "Liquidity Breakdowns",
    "live",
    "DexScreener core-token pairs",
    `<div class="panel table-wrap"><table><thead><tr><th>Token</th><th class="num">Pairs</th><th class="num">Top pair</th><th class="num">Tracked depth</th><th>Quote</th></tr></thead><tbody>${rows}</tbody></table></div>`,
  );
}

export function paintValidators(root, data) {
  const b = data.beacon || {};
  root.innerHTML = pageShell(
    "Validators",
    "live",
    b.reachable ? `Beacon ${esc(b.base || "")}` : "Beacon unreachable",
    `${kpiGrid([
      ["Beacon", b.reachable ? "live" : "down"],
      ["Active validators", data.activeValidators != null ? num(data.activeValidators, 0) : "null"],
      ["Head slot", b.headSlot != null ? esc(String(b.headSlot)) : "—"],
      ["Finalized epoch", b.finalizedEpoch != null ? esc(String(b.finalizedEpoch)) : "—"],
      ["Syncing", b.syncing == null ? "—" : b.syncing ? "yes" : "no"],
      ["Staking APR (est.)", data.stakingAprPct == null ? "—" : pct(data.stakingAprPct)],
      ["Staked PLS (approx)", data.totalStakedPlsApprox != null ? compact(data.totalStakedPlsApprox) : "—"],
      ["Deposit (PLS)", data.depositBalancePls != null ? compact(data.depositBalancePls) : "—"],
      ["Snapshot", data.snapshotAt ? esc(String(data.snapshotAt).slice(0, 19)) : "—"],
    ])}
    <div class="panel"><h3>Node</h3>
      <div class="row"><span>Version</span><strong>${esc(b.version || "—")}</strong></div>
      <div class="row"><span>Endpoint</span><strong>${esc(b.base || "—")}</strong></div>
      <div class="row"><span>APR method</span><strong>${esc(data.aprMethod || "—")}</strong></div>
    </div>
    <div class="cta-row" style="margin-top:1rem">
      <a class="hero-cta-btn hero-cta-btn--primary" href="${esc(data.launchpadUrl || "https://launchpad.pulsechain.com/")}" target="_blank" rel="noopener noreferrer">Open Launchpad</a>
    </div>
    ${limitationsBox(data.limitations)}`,
  );
}

export function paintHexStakesEnding(root, data, { onLookup } = {}) {
  const addr = data.address || "";
  const isGlobal = data.mode === "global" || (!!data.series && !data.stakes);
  const stakeRows = (data.stakes || [])
    .map(
      (s) =>
        `<tr><td class="num">${s.stakeId}</td><td class="num">${compact(s.stakedHex)}</td><td class="num">${num(s.lockedDay, 0)}</td><td class="num">${num(s.endDay, 0)}</td><td class="num">${num(s.daysLeft, 0)}</td><td>${esc(s.status)}</td></tr>`,
    )
    .join("");
  const seriesRows = (data.series || [])
    .slice(0, 60)
    .map(
      (s) =>
        `<tr><td class="num">${num(s.endDay, 0)}</td><td class="num">${num(s.daysLeft, 0)}</td><td class="num">${compact(s.hexAmount)}</td><td class="num">${data.priceUsd != null ? money(s.hexAmount * data.priceUsd, 0) : "—"}</td></tr>`,
    )
    .join("");
  const bars = barSpark((data.series || []).map((s) => s.hexAmount), { fill: "#ffcc00" });

  let body = "";
  if (data.ok && isGlobal) {
    body = `${kpiGrid([
      ["Current HEX day", num(data.currentDay, 0)],
      ["Days ahead", num(data.daysAhead, 0)],
      ["Open samples", compact(data.openStakeSamples)],
      ["HEX ending", compact(data.totalHexEnding)],
      ["USD ending", money(data.totalUsdEnding, 0)],
      ["Spot", priceFmt(data.priceUsd)],
    ])}
    <div class="panel"><h3>Unlock heat (HEX / end day)</h3>${bars || "<p class='meta'>No series</p>"}</div>
    <div class="panel table-wrap"><h3>Buckets</h3>
      <table><thead><tr><th class="num">End day</th><th class="num">Days left</th><th class="num">HEX</th><th class="num">USD</th></tr></thead>
      <tbody>${seriesRows || "<tr><td colspan=4>Empty window</td></tr>"}</tbody></table>
    </div>
    ${limitationsBox(data.limitations)}`;
  } else if (data.ok) {
    body = `${kpiGrid([
      ["Current HEX day", num(data.currentDay, 0)],
      ["Stake count", num(data.stakeCount, 0)],
      ["Shown", num(data.shown, 0)],
      ["Spot", priceFmt(data.priceUsd)],
    ])}
    <div class="panel table-wrap"><h3>Unlock calendar</h3>
      <table><thead><tr><th class="num">ID</th><th class="num">HEX</th><th class="num">Locked</th><th class="num">End day</th><th class="num">Days left</th><th>Status</th></tr></thead>
      <tbody>${stakeRows || "<tr><td colspan=6>No open stakes</td></tr>"}</tbody></table>
    </div>
    ${limitationsBox(data.limitations)}`;
  } else {
    body = `<div class="soon-box"><h3>${esc(data.error || "Loading…")}</h3></div>`;
  }

  root.innerHTML = pageShell(
    "HEX Stakes Ending",
    data.ok ? "live" : "gap",
    isGlobal
      ? `Global unlock · day ${num(data.currentDay, 0)}`
      : data.ok
        ? `Address · day ${num(data.currentDay, 0)}`
        : "Global + address lookup",
    `<form class="addr-form" id="hex-end-form">
      <label class="rpc-label" for="hex-end-addr">Optional staker (blank = global)</label>
      <div class="addr-row">
        <input id="hex-end-addr" type="text" spellcheck="false" placeholder="0x… or leave blank" value="${esc(addr)}" />
        <button type="submit" class="rpc-btn rpc-btn-primary">Load</button>
      </div>
    </form>
    ${body}`,
  );
  root.querySelector("#hex-end-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const a = String(root.querySelector("#hex-end-addr")?.value || "").trim();
    onLookup?.(a);
  });
}

export function paintBubbles(root, data) {
  const tokens = (data.tokens || []).slice(0, 36);
  const maxVol = Math.max(...tokens.map((t) => t.volume24h || 0), 1);
  const cells = tokens
    .map((t) => {
      const size = 72 + Math.round((Math.sqrt((t.volume24h || 0) / maxVol) || 0) * 88);
      const up = (t.change24h || 0) >= 0;
      return `<button type="button" class="bubble ${up ? "up" : "down"}" style="--s:${size}px" title="${t.symbol}">
        <strong>${t.symbol}</strong>
        <span>${pct(t.change24h)}</span>
      </button>`;
    })
    .join("");
  root.innerHTML = pageShell(
    "Crypto Bubbles",
    "live",
    "Volume-weighted movers · DexScreener",
    `<div class="bubble-field">${cells}</div>
     <p class="meta" style="margin-top:0.75rem">Original bubble grid — size ≈ √(24h volume). Not a third-party widget embed.</p>`,
  );
}

export function paintPortfolio(root, data, address) {
  const rows = (data.holdings || [])
    .map((h) => `<tr><td><strong>${h.symbol}</strong><div class="sub">${h.name || ""}</div></td><td class="num">${compact(h.amount)}</td></tr>`)
    .join("");
  root.innerHTML = pageShell(
    "Portfolio",
    "live",
    "Blockscout tokenlist · local lookup only",
    `<form class="addr-form" id="pf-form">
      <label class="rpc-label" for="pf-addr">PulseChain address</label>
      <div class="addr-row">
        <input id="pf-addr" type="text" spellcheck="false" placeholder="0x…" value="${address || data.address || ""}" />
        <button type="submit" class="rpc-btn rpc-btn-primary">Load</button>
      </div>
    </form>
    ${
      data.ok
        ? `${kpiGrid([
            ["Native PLS", compact(data.nativePls)],
            ["Tokens", num(data.holdingCount, 0)],
            ["Address", data.address ? `${data.address.slice(0, 10)}…` : "—"],
          ])}<div class="panel table-wrap"><h3>Holdings</h3><table><thead><tr><th>Token</th><th class="num">Amount</th></tr></thead><tbody>${rows || "<tr><td colspan=2>No tokens</td></tr>"}</tbody></table></div>${limitationsBox(data.limitations)}`
        : `<div class="soon-box"><h3>${data.error || "Enter an address"}</h3><p>Public Blockscout only — no whale packs or paid CPU APIs.</p></div>`
    }`,
  );
  root.querySelector("#pf-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const a = String(root.querySelector("#pf-addr")?.value || "").trim();
    location.hash = a ? `portfolio?address=${a}` : "portfolio";
    // hashchange may not fire if only query changes on same path — force render
    render();
  });
}

export function paintEcosystem(root, data) {
  const cards = (data.links || [])
    .map(
      (l) =>
        `<a class="eco-card" href="${l.href}" target="_blank" rel="noopener noreferrer"><span class="eco-tag">${l.tag}</span><strong>${l.name}</strong></a>`,
    )
    .join("");
  root.innerHTML = pageShell(
    "Ecosystem",
    "live",
    data.note || "Curated links",
    `<div class="eco-grid">${cards}</div>`,
  );
}

export function paintGettingStarted(root) {
  root.innerHTML = pageShell(
    "Getting Started",
    "live",
    "Self-host · public data",
    `<div class="panel prose">
      <ol>
        <li>Clone this repo and run <code>node src/server.js</code> (default port 8792).</li>
        <li>Open the local URL. Set <strong>Custom RPC</strong> to your Pulse node if you have one.</li>
        <li>Markets, PulseX, HEX, gas, leagues, bridge depth, rankings, and portfolio lookup use public seams only.</li>
        <li>Anything that needs a closed indexer stays labeled as a gap — we do not fake it.</li>
      </ol>
      <p>Not financial advice. Unofficial. MIT.</p>
    </div>
    <div class="cta-row">
      <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="overview">Back to Markets</button>
      <button type="button" class="hero-cta-btn" id="gs-rpc">Custom RPC</button>
    </div>`,
  );
  root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => go(b.getAttribute("data-tab"))));
  root.querySelector("#gs-rpc")?.addEventListener("click", () => openRpc());
}

export function paintHexStake(root) {
  root.innerHTML = pageShell(
    "Stake HEX",
    "live",
    "Official HEX surfaces · we do not custody",
    `<div class="panel prose">
      <p>Staking actions belong on the official HEX stack. This page deep-links — it does not invent a second stake engine.</p>
    </div>
    <div class="cta-row">
      <a class="hero-cta-btn hero-cta-btn--primary" href="https://go.hex.com" target="_blank" rel="noopener noreferrer">Open go.hex.com</a>
      <button type="button" class="hero-cta-btn" data-tab="hex-stats">HEX Stats</button>
    </div>`,
  );
  root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => go(b.getAttribute("data-tab"))));
}

export function paintGapPage(root, title, body, links = []) {
  const linkRow = links
    .map((l) => `<a class="hero-cta-btn" href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label}</a>`)
    .join("");
  root.innerHTML = pageShell(
    title,
    "gap",
    "Public seam incomplete",
    `<div class="soon-box"><h3>On the map</h3><p>${body}</p></div>
     <div class="cta-row" style="margin-top:1rem">${linkRow}</div>`,
  );
}

export function paintIntel(root) {
  root.innerHTML = pageShell(
    "Wallet Intel",
    "gap",
    "Lite · Blockscout + portfolio",
    `<div class="panel prose"><p>Full funding-tree intel needs a dedicated public graph wrap. For now: look up an address in Portfolio, then open it on Scan.</p></div>
     <div class="cta-row">
       <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="portfolio">Open Portfolio</button>
       <a class="hero-cta-btn" href="https://scan.pulsechain.com" target="_blank" rel="noopener noreferrer">Scan</a>
     </div>`,
  );
  root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => go(b.getAttribute("data-tab"))));
}

export function paintTokenIntel(root) {
  root.innerHTML = pageShell(
    "Token Intel",
    "gap",
    "Lite · Dex + Scan",
    `<div class="panel prose"><p>Holder clustering / bundling boards need public heuristics still being wrapped. Use Rankings + Scan for now.</p></div>
     <div class="cta-row">
       <button type="button" class="hero-cta-btn hero-cta-btn--primary" data-tab="token-rankings">Token Rankings</button>
       <a class="hero-cta-btn" href="https://dexscreener.com/pulsechain" target="_blank" rel="noopener noreferrer">DexScreener</a>
     </div>`,
  );
  root.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => go(b.getAttribute("data-tab"))));
}

