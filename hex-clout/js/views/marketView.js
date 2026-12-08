/**
 * Hex Clout — Market view (prices + chart + whale sketch).
 */
(() => {
  function escapeHtmlLocal(value) {
    const s = value == null ? "" : String(value);
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  const esc = (v) => (window.HexCloutFormat?.escapeHtml || escapeHtmlLocal)(v);
  const finiteNum = (n) => {
    const x = Number(n);
    return Number.isFinite(x) ? x : null;
  };
  const usdSink = (n) => {
    const x = finiteNum(n);
    return x == null ? esc("—") : esc(x);
  };
  const pctSink = (fmt, n) => {
    const x = finiteNum(n);
    return x == null ? esc("—") : esc(fmt(x));
  };

  window.HexCloutViews = window.HexCloutViews || {};

  window.HexCloutViews.market = function marketView(ctx) {
    const { root, S, show, fmtUSD, fmtPct, lineChartSVG } = ctx;
    const fmtHEX =
      window.HexCloutFormat?.fmtHEX ||
      ((n) => (Number(n) || 0).toLocaleString() + " HEX");

    const pricesApi = window.HexCloutPrices;
    const chartsApi = window.HexCloutCharts;

    const px = S().prices;
    const blocks = { spots: "demo", chart: "demo", missing: [], error: "" };

    const renderMode = () => {
      const tag = root.querySelector("#mkt-mode-tag");
      const detail = root.querySelector("#mkt-mode-detail");
      const strip = root.querySelector("#mkt-mode");
      if (!tag || !detail || !strip) return;
      const spotBit =
        blocks.spots === "live"
          ? "HEX, eHEX, PLS, and PLSX spots are live"
          : blocks.spots === "partial"
            ? `spots are partial${blocks.missing.length ? " — missing " + blocks.missing.join(", ") : ""}`
            : blocks.spots === "loading"
              ? "spots are loading"
              : "spots are demo";
      const chartBit =
        blocks.chart === "live"
          ? "chart series is live"
          : blocks.chart === "loading"
            ? "chart is loading"
            : "chart series is demo";
      const anyLive = blocks.spots === "live" || blocks.spots === "partial" || blocks.chart === "live";
      const loading = blocks.spots === "loading" || blocks.chart === "loading";
      let label = "demo";
      if (loading && !anyLive) label = "loading";
      else if (blocks.spots === "partial") label = "partial";
      else if (anyLive) label = "mixed";
      tag.textContent = label;
      tag.className = label === "mixed" || label === "partial" ? "tag pulse" : "tag";
      const agree =
        blocks.spots === "live" && blocks.chart === "live"
          ? "Headline and chart agree. "
          : "";
      detail.textContent = `${agree}${spotBit}. ${chartBit}. 24h changes, INC, and whale rows stay demo.`;
      if (blocks.error) strip.title = blocks.error;
      else strip.removeAttribute("title");
    };

    root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">Market</h1>
            <p class="page-lede">Wide board · the strip names which blocks are live and which stay demo</p>
          </div>
          <div class="head-actions">
            <button class="btn btn-sm" id="px-refresh">Refresh prices</button>
            <button class="btn btn-sm on-range" data-range="30">30D</button>
            <button class="btn btn-sm on-range" data-range="90">90D</button>
            <button class="btn btn-sm btn-primary on-range" data-range="180">180D</button>
          </div>
        </div>
        <p class="mode-strip" id="mkt-mode" role="status">
          <span class="tag" id="mkt-mode-tag">demo</span>
          <span class="mode-strip-detail" id="mkt-mode-detail">Spots, chart, 24h changes, INC, and whales are demo until refresh finishes.</span>
        </p>
        <div class="grid-2 market-board">
          <div class="card">
            <div class="card-row" style="margin-bottom:0.75rem;">
              <div>
                <div class="label">HEX / USD</div>
                <div class="big-num" id="mkt-hex">$${usdSink(px.hexUSD)}</div>
                <div class="delta" id="mkt-hex-ch">${pctSink(fmtPct, px.hexUSDChange)} <span class="label">24h sketch</span></div>
              </div>
            </div>
            <div class="chart-box tall" id="mkt-chart"></div>
            <p class="notice chart-summary" id="mkt-chart-summary" style="text-align:left;padding-top:0.5rem;"></p>
          </div>
          <div class="stack">
            <div class="grid-auto" id="tickers"></div>
            <div class="card">
              <div class="section-title" style="margin-top:0;">Whale watch</div>
              <div class="list" id="whales"></div>
              <p class="notice" style="text-align:left;margin-top:0.75rem;margin-bottom:0;">Whale rows are demo sketch only — not indexed live wallets.</p>
              <button class="btn btn-full" style="margin-top:0.5rem;" data-go="learn">Learn about T-Shares</button>
            </div>
          </div>
        </div>`;

    const setChartSource = (live) => {
      const chart = root.querySelector("#mkt-chart");
      if (chart) chart.dataset.series = live ? "live" : "demo";
    };

    const draw = async (n) => {
      blocks.chart = "loading";
      renderMode();
      let series = S().marketChart.slice(-n);
      let liveChart = false;
      if (chartsApi?.fetchHexSeries) {
        try {
          const live = await chartsApi.fetchHexSeries({ days: n, chain: "pulse" });
          if (Array.isArray(live) && live.length > 5) {
            series = live;
            liveChart = true;
          } else if (live?.points?.length > 5) {
            series = live.points;
            liveChart = true;
          }
        } catch {
          /* keep demo series */
        }
      }
      setChartSource(liveChart);
      blocks.chart = liveChart ? "live" : "demo";
      renderMode();
      root.querySelector("#mkt-chart").innerHTML = lineChartSVG(series, { h: 260, w: 720 });
      const summary = root.querySelector("#mkt-chart-summary");
      if (summary && series.length) {
        const ys = series.map((d) => d.p);
        const lo = Math.min(...ys).toFixed(4);
        const hi = Math.max(...ys).toFixed(4);
        summary.textContent = `HEX price ${liveChart ? "live" : "demo"} series: $${lo} to $${hi} across ${series.length} points. Chart is decorative; values are in the headline tile.`;
      }
    };

    const spotKind = (p) => {
      const fields = [
        ["HEX", p.hexUSD],
        ["eHEX", p.ehexUSD],
        ["PLS", p.plsUSD],
        ["PLSX", p.plsxUSD],
      ];
      const missing = fields.filter(([, v]) => finiteNum(v) == null).map(([name]) => name);
      const any = missing.length < fields.length;
      if (!any) return { kind: "demo", missing: [] };
      if (missing.length || p.error) return { kind: "partial", missing };
      return { kind: "live", missing: [] };
    };

    const paintHeadline = (price) => {
      const hexEl = root.querySelector("#mkt-hex");
      const chEl = root.querySelector("#mkt-hex-ch");
      const shown = finiteNum(price) == null ? px.hexUSD : price;
      if (hexEl) {
        const n = finiteNum(shown);
        hexEl.textContent = "$" + (n == null ? "—" : String(n));
      }
      if (chEl) {
        const chNum = finiteNum(px.hexUSDChange);
        chEl.className = chNum == null ? "delta" : chNum >= 0 ? "delta up" : "delta down";
        chEl.innerHTML = `${pctSink(fmtPct, px.hexUSDChange)} <span class="label">24h sketch</span>`;
      }
    };

    const paintTickers = (p) => {
      const liveSpot = {
        HEX: finiteNum(p.hexUSD) != null,
        eHEX: finiteNum(p.ehexUSD) != null,
        PLS: finiteNum(p.plsUSD) != null,
        PLSX: finiteNum(p.plsxUSD) != null,
        INC: false,
      };
      root.querySelector("#tickers").innerHTML = [
        ["HEX", p.hexUSD ?? px.hexUSD, px.hexUSDChange],
        ["eHEX", p.ehexUSD ?? px.ehexUSD, px.ehexUSDChange],
        ["PLS", p.plsUSD ?? px.plsUSD, px.plsUSDChange],
        ["PLSX", p.plsxUSD ?? px.plsxUSD, px.plsxUSDChange],
        ["INC", px.incUSD, px.incUSDChange],
      ]
        .map(([sym, price, ch]) => {
          const chNum = finiteNum(ch);
          const chClass = chNum == null ? "delta" : chNum >= 0 ? "delta up" : "delta down";
          const badge = liveSpot[sym] ? "live spot" : "demo";
          const badgeClass = liveSpot[sym] ? "tag up" : "tag";
          return `<div class="card"><div class="card-row" style="margin-bottom:0.35rem;"><div class="label">${esc(sym)}</div><span class="${badgeClass}">${esc(badge)}</span></div>
            <div style="font-family:'Russo One';font-size:1.2rem;">$${usdSink(price)}</div>
            <div class="${chClass}">${pctSink(fmtPct, ch)} <span class="label">24h sketch</span></div></div>`;
        })
        .join("");
      const kind = spotKind(p);
      blocks.spots = kind.kind;
      blocks.missing = kind.missing;
      blocks.error = p.error || "";
      paintHeadline(p.hexUSD);
      renderMode();
    };

    paintTickers({});
    draw(180);

    const refreshPx = async () => {
      if (!pricesApi?.fetchLivePrices) return;
      blocks.spots = "loading";
      blocks.error = "";
      renderMode();
      try {
        const live = await pricesApi.fetchLivePrices();
        if (live.hexUSD != null) S().prices.hexUSD = live.hexUSD;
        if (live.ehexUSD != null) S().prices.ehexUSD = live.ehexUSD;
        if (live.plsUSD != null) S().prices.plsUSD = live.plsUSD;
        if (live.plsxUSD != null) S().prices.plsxUSD = live.plsxUSD;
        paintTickers(live);
      } catch (err) {
        blocks.spots = "demo";
        blocks.missing = [];
        blocks.error = err?.message || String(err);
        paintTickers({});
        blocks.error = err?.message || String(err);
        renderMode();
      }
    };

    root.querySelector("#px-refresh").onclick = refreshPx;
    refreshPx();

    root.querySelectorAll(".on-range").forEach((btn) => {
      btn.onclick = () => {
        root.querySelectorAll(".on-range").forEach((b) => b.classList.remove("btn-primary"));
        btn.classList.add("btn-primary");
        draw(Number(btn.dataset.range));
      };
    });

    root.querySelector("#whales").innerHTML = S()
      .whales.map(
        (w) => `<div class="list-row"><span class="ic">W</span>
          <div class="meta"><div class="t">${esc(w.addr)}</div><div class="s">${w.tshares.toLocaleString()} T-Shares</div></div>
          <div class="v"><div class="t">${fmtHEX(w.totalHEX)}</div><div class="s">${esc(w.lastMove)}</div></div></div>`
      )
      .join("");
    root.querySelector("[data-go]").onclick = () => show("learn");
  };
})();