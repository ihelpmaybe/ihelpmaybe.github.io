const MIRRORS = {
      pulse: "https://hexstats.chingching.xyz/fulldatapulsechain",
      eth: "https://hexstats.chingching.xyz/fulldataethereum",
    };
    const LOCALS = {
      pulse: "./data/fulldatapulsechain.json",
      eth: "./data/fulldataethereum.json",
    };
    const MIRROR_BURN = "https://hexstats.chingching.xyz/burnvalue";
    const LOCAL_BURN = "./data/burnvalue.json";
    const $ = (id) => document.getElementById(id);
    function esc(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    /** @type {any[]} */
    let ROWS = [];
    let BURN = null;
    let chart = null;
    let series = null;
    let activeKey = null;
    let rangeDays = 365;
    let histDays = 40;
    let histRichOnly = false;
    const PREFS_KEY = "hexdaily-kit-prefs";

    function loadPrefs() {
      try {
        const p = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
        if (p.rangeDays === 0 || p.rangeDays === 90 || p.rangeDays === 365) rangeDays = p.rangeDays;
        if (p.histDays === 0 || p.histDays === 40 || p.histDays === 90 || p.histDays === 365)
          histDays = p.histDays;
        if (typeof p.histRichOnly === "boolean") histRichOnly = p.histRichOnly;
        if (p.chain === "eth" || p.chain === "pulse") $("chain").value = p.chain;
      } catch (_) {}
    }

    function savePrefs() {
      try {
        localStorage.setItem(
          PREFS_KEY,
          JSON.stringify({
            rangeDays,
            histDays,
            histRichOnly,
            chain: chain(),
          })
        );
      } catch (_) {}
    }

    function isPctSeries(key) {
      return (
        /Change|Percent|APY|priceChange|actualAPYRate|stakedHEXPercent|roiMultiplier/i.test(
          key || ""
        ) || key === "priceChangePulseX"
      );
    }

    function chartMetaLine(key, data) {
      const range = rangeDays ? rangeDays + "d" : "all";
      const last = data[data.length - 1].value;
      const vals = data.map((p) => p.value);
      const lo = Math.min(...vals);
      const hi = Math.max(...vals);
      if (isPctSeries(key)) {
        return (
          data.length +
          " pts · " +
          range +
          " · last " +
          fmt(last, 2) +
          " · " +
          fmt(lo, 2) +
          "…" +
          fmt(hi, 2)
        );
      }
      const first = data[0].value;
      const chg = first ? ((last - first) / Math.abs(first)) * 100 : 0;
      return data.length + " pts · " + range + " · " + fmt(last, 4) + " · " + fmtPct(chg);
    }

    const LABELS = {
      pricePulseX: "HEX price (PulseX)",
      priceChangePulseX: "Price Δ %",
      marketCap: "Market cap",
      totalValueLocked: "TVL",
      pricePulseX_PLS: "PLS",
      pricePulseX_PLSX: "PLSX",
      pricePulseX_INC: "INC",
      priceUV2: "ETH HEX (UV2)",
      priceUV2UV3: "ETH HEX (UV2/3)",
      totalHEX: "Total HEX",
      circulatingHEX: "Circulating",
      circulatingSupplyChange: "Circ Δ",
      stakedHEX: "Staked",
      stakedHEXPercent: "Staked %",
      stakedSupplyChange: "Staked Δ",
      stakedHEXGA: "Staked GA",
      dailyMintedInflationTotal: "Minted inflation",
      dailyPayoutHEX: "Daily payout",
      penaltiesHEX: "Penalties",
      payoutPerTshareHEX: "Payout / T-Share",
      tshareRateHEX: "T-Share rate HEX",
      tshareRateUSD: "T-Share rate USD",
      totalTshares: "Total T-Shares",
      totalTsharesChange: "T-Shares Δ",
      actualAPYRate: "APY",
      averageStakeLength: "Avg stake length yr",
      tshareMarketCap: "Tshare mcap",
      liquidityPulseX_HEX: "PulseX HEX liq",
      liquidityPulseX_PLS: "PulseX PLS liq",
      liquidityPulseX_EHEX: "PulseX eHEX liq",
      liquidityUV2_HEXUSDC: "UV2 HEX/USDC",
      liquidityUV2_USDC: "UV2 USDC",
      liquidityUV3_HEX: "UV3 HEX",
      liquidityUV2UV3_USDC: "UV2UV3 USDC",
      currentHolders: "Current holders",
      currentHoldersChange: "Holders Δ",
      numberOfHolders: "Ever holders",
      currentStakerCount: "Current stakers",
      currentStakerCountChange: "Stakers Δ",
      totalStakerCount: "Ever stakers",
      roiMultiplierFromATL: "ROI from ATL ×",
      tshareMarketCapToMarketCapRatio: "Tshare/mcap ratio",
      tshareRateIncrease: "Tshare rate ↑",
      burnUsd: "Burn addr $",
    };

    function fmt(n, d = 2) {
      if (n == null || !Number.isFinite(Number(n))) return "—";
      return Number(n).toLocaleString(undefined, { maximumFractionDigits: d });
    }
    function fmtUsd(n) {
      if (n == null || !Number.isFinite(Number(n))) return "—";
      const x = Number(n);
      if (Math.abs(x) >= 1e9) return "$" + (x / 1e9).toFixed(2) + "B";
      if (Math.abs(x) >= 1e6) return "$" + (x / 1e6).toFixed(2) + "M";
      if (Math.abs(x) >= 1e3) return "$" + (x / 1e3).toFixed(1) + "k";
      if (Math.abs(x) >= 1) return "$" + x.toFixed(4);
      return "$" + x.toPrecision(3);
    }
    function fmtHex(n) {
      if (n == null || !Number.isFinite(Number(n))) return "—";
      const x = Number(n);
      if (Math.abs(x) >= 1e9) return (x / 1e9).toFixed(2) + "B";
      if (Math.abs(x) >= 1e6) return (x / 1e6).toFixed(2) + "M";
      if (Math.abs(x) >= 1e3) return (x / 1e3).toFixed(1) + "k";
      return fmt(x, 2);
    }
    function fmtPct(n) {
      if (n == null || !Number.isFinite(Number(n))) return "—";
      const sign = Number(n) > 0 ? "+" : "";
      return sign + Number(n).toFixed(2) + "%";
    }

    function pick(key) {
      for (const r of ROWS) {
        const v = valueAt(r, key);
        if (v != null && Number.isFinite(Number(v))) {
          return { v: Number(v), day: r.currentDay, mirror: !!r._mirror };
        }
      }
      return null;
    }

    function valueAt(r, key) {
      if (key === "burnUsd") return null;
      if (key === "pricePulseX") return r.pricePulseX ?? r.priceUV2UV3 ?? r.priceUV2;
      if (key === "priceChangePulseX")
        return r.priceChangePulseX ?? r.priceChangeUV2UV3 ?? r.priceChangeUV2;
      return r[key];
    }

    function medianAbs(vals) {
      const a = vals.map(Math.abs).filter((x) => Number.isFinite(x) && x > 0).sort((x, y) => x - y);
      if (!a.length) return 0;
      return a[Math.floor(a.length / 2)];
    }

    function recentAbsMedian(key, n = 60) {
      const vals = [];
      for (let i = 0; i < Math.min(ROWS.length, n); i++) {
        const v = valueAt(ROWS[i], key);
        if (v != null && Number.isFinite(Number(v))) vals.push(Number(v));
      }
      return medianAbs(vals);
    }

    /** Green / red / amber glow when a move is outsized. */
    function attnFromPct(pct) {
      if (pct == null || !Number.isFinite(pct)) return "";
      const a = Math.abs(pct);
      if (a < 2) return "";
      const dir = pct >= 0 ? "attn-up" : "attn-down";
      return a >= 5 ? dir + " attn-strong" : dir;
    }

    function attnFromSpike(key, v) {
      if (v == null || !Number.isFinite(v)) return "";
      const med = recentAbsMedian(key);
      if (!med) return "";
      const ratio = Math.abs(v) / med;
      if (ratio < 2) return "";
      if (key === "penaltiesHEX") return ratio >= 3.5 ? "attn-hot attn-strong" : "attn-hot";
      const dir = v >= 0 ? "attn-up" : "attn-down";
      return ratio >= 3.5 ? dir + " attn-strong" : dir;
    }

    function attnForKey(key) {
      if (!key) return "";
      if (key === "pricePulseX" || key === "priceChangePulseX") {
        const ch = pick("priceChangePulseX");
        return ch ? attnFromPct(ch.v) : "";
      }
      const p = pick(key);
      if (!p) return "";
      const spike = {
        stakedSupplyChange: 1,
        circulatingSupplyChange: 1,
        totalTsharesChange: 1,
        currentHoldersChange: 1,
        currentStakerCountChange: 1,
        penaltiesHEX: 1,
        dailyPayoutHEX: 1,
      };
      if (spike[key]) return attnFromSpike(key, p.v);
      return "";
    }

    function tdAttn(cls, html) {
      return '<td class="' + esc(cls || "") + '">' + esc(html) + "</td>";
    }

    function card(label, value, hint, key, attn) {
      const chartable = key && key !== "_row";
      const glow = attn || "";
      const active = activeKey === key;
      const cls =
        "card" +
        (chartable ? " chartable" : " inert") +
        (active ? " active" : "") +
        (glow ? " " + esc(glow) : "");
      const body =
        '<div class="k">' +
        esc(label) +
        (chartable ? " · chart" : "") +
        '</div><div class="v">' +
        esc(value) +
        "</div>" +
        (hint ? '<div class="hint">' + esc(hint) + "</div>" : "");
      if (!chartable) {
        return (
          '<div class="' +
          cls +
          '"' +
          (glow ? ' title="Notable vs recent days"' : "") +
          ">" +
          body +
          "</div>"
        );
      }
      return (
        '<button type="button" class="' +
        cls +
        '" data-key="' +
        esc(key) +
        '"' +
        (active ? ' aria-pressed="true"' : ' aria-pressed="false"') +
        (glow ? ' title="Notable vs recent days"' : "") +
        ">" +
        body +
        "</button>"
      );
    }

    function cardPick(label, key, format) {
      const p = pick(key);
      if (!p) return card(label, "—", "", key, "");
      const hint =
        p.day !== ROWS[0]?.currentDay ? "as of day " + p.day : p.mirror ? "mirror row" : "";
      return card(label, format(p.v), hint, key, attnForKey(key));
    }

    function fill(id, html) {
      $(id).innerHTML = html;
      $(id).querySelectorAll(".chartable").forEach((el) => {
        el.addEventListener("click", () => openChart(el.getAttribute("data-key")));
      });
    }

    function unixDay(r) {
      if (r.date) {
        const t = Date.parse(r.date);
        if (Number.isFinite(t)) return Math.floor(t / 1000);
      }
      // HEX day 0 ≈ 2019-12-03 UTC
      const base = Date.UTC(2019, 11, 3) / 1000;
      return base + Number(r.currentDay || 0) * 86400;
    }

    function seriesFor(key) {
      if (key === "burnUsd" && BURN?.series) {
        return BURN.series
          .map((s) => {
            const t = Date.parse(s.date + "T00:00:00Z");
            if (!Number.isFinite(t) || s.usd == null) return null;
            return { time: Math.floor(t / 1000), value: Number(s.usd) };
          })
          .filter(Boolean)
          .sort((a, b) => a.time - b.time);
      }
      const out = [];
      // ROWS are newest-first
      for (let i = ROWS.length - 1; i >= 0; i--) {
        const r = ROWS[i];
        const v = valueAt(r, key);
        if (v == null || !Number.isFinite(Number(v))) continue;
        out.push({ time: unixDay(r), value: Number(v) });
      }
      // dedupe same timestamps keep last
      const map = new Map();
      for (const p of out) map.set(p.time, p);
      return [...map.values()].sort((a, b) => a.time - b.time);
    }

    function priceFormatFor(data) {
      const abs = data.map((p) => Math.abs(p.value)).filter((v) => v > 0);
      const sample = abs.length ? abs[Math.floor(abs.length / 2)] : 1;
      let precision = 2;
      let minMove = 0.01;
      if (sample < 0.000001) {
        precision = 10;
        minMove = 1e-10;
      } else if (sample < 0.0001) {
        precision = 8;
        minMove = 1e-8;
      } else if (sample < 0.01) {
        precision = 6;
        minMove = 1e-6;
      } else if (sample < 1) {
        precision = 4;
        minMove = 0.0001;
      } else if (sample >= 1e6) {
        precision = 0;
        minMove = 1;
      } else if (sample >= 100) {
        precision = 1;
        minMove = 0.1;
      }
      return { type: "price", precision, minMove };
    }

    function syncRangeButtons() {
      document.querySelectorAll("[data-range]").forEach((btn) => {
        const n = Number(btn.getAttribute("data-range")) || 0;
        const on = n === rangeDays;
        btn.classList.toggle("range-on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function syncChainChrome() {
      const eth = chain() === "eth";
      const label = eth ? "Ethereum" : "Pulse";
      const h = $("pageTitle");
      if (h) h.textContent = "Pulse HEX Daily · " + label;
      document.title = "Pulse HEX Daily · " + label + " — ihelpmaybe";
    }

    function ensureChart() {
      if (chart) return;
      if (!window.LightweightCharts) {
        $("chartMeta").textContent = "Chart lib failed to load (need network once for CDN).";
        return;
      }
      chart = LightweightCharts.createChart($("chartBox"), {
        layout: {
          background: { color: "#0e1218" },
          textColor: "#9aa0a6",
        },
        grid: {
          vertLines: { color: "#1a2030" },
          horzLines: { color: "#1a2030" },
        },
        rightPriceScale: { borderColor: "#2a2f36" },
        timeScale: { borderColor: "#2a2f36", timeVisible: false },
        crosshair: {
          horzLine: { color: "#6dcf8a", labelBackgroundColor: "#1c2a22" },
          vertLine: { color: "#6dcf8a", labelBackgroundColor: "#1c2a22" },
        },
        width: $("chartBox").clientWidth,
        height: 360,
      });
      series = chart.addAreaSeries({
        lineColor: "#6dcf8a",
        topColor: "rgba(109,207,138,0.35)",
        bottomColor: "rgba(109,207,138,0.02)",
        lineWidth: 2,
        priceLineVisible: true,
        lastValueVisible: true,
      });
      window.addEventListener("resize", () => {
        if (chart) chart.applyOptions({ width: $("chartBox").clientWidth });
      });
    }

    function applyRange(data) {
      if (!data.length) return data;
      if (!rangeDays) return data;
      const last = data[data.length - 1].time;
      const min = last - rangeDays * 86400;
      return data.filter((p) => p.time >= min);
    }

    function openChart(key, { toggle = true } = {}) {
      if (!key) return;
      if (toggle && activeKey === key && $("chartDock").classList.contains("open")) {
        closeChart();
        return;
      }
      activeKey = key;
      $("chartDock").classList.add("open");
      $("chartTitle").textContent = LABELS[key] || key;
      syncRangeButtons();
      // Dock must be visible before createChart or width stays 0.
      ensureChart();
      if (!series) return;
      chart.applyOptions({ width: $("chartBox").clientWidth || $("chartDock").clientWidth });
      const data = applyRange(seriesFor(key));
      if (!data.length) {
        $("chartMeta").textContent = "No points for this metric";
        series.setData([]);
      } else {
        series.applyOptions({
          priceFormat: priceFormatFor(data),
          lineColor: data[data.length - 1].value >= data[0].value ? "#6dcf8a" : "#e07a7a",
          topColor:
            data[data.length - 1].value >= data[0].value
              ? "rgba(109,207,138,0.35)"
              : "rgba(224,122,122,0.32)",
          bottomColor:
            data[data.length - 1].value >= data[0].value
              ? "rgba(109,207,138,0.02)"
              : "rgba(224,122,122,0.02)",
        });
        series.setData(data);
        chart.timeScale().fitContent();
        $("chartMeta").textContent = chartMetaLine(key, data);
      }
      paint(false);
      const smooth =
        !window.matchMedia ||
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("chartDock").scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "nearest",
      });
    }

    function closeChart() {
      activeKey = null;
      $("chartDock").classList.remove("open");
      paint(false);
    }

    function paint(doTable = true) {
      syncChainChrome();
      if (!ROWS.length) {
        $("strip").innerHTML = '<span class="err">No rows</span>';
        return;
      }
      const latest = ROWS[0];
      const rich = ROWS.find((r) => r.currentHolders != null || r.liquidityPulseX_HEX != null);
      $("strip").innerHTML =
        "Latest day <b>" +
        esc(latest.currentDay) +
        "</b> · rows <b>" +
        esc(ROWS.length) +
        "</b>" +
        (rich ? " · rich fields thru day <b>" + esc(rich.currentDay) + "</b>" : "") +
        " · click a card for chart · " +
        esc(new Date().toLocaleTimeString());

      fill(
        "gSpot",
        [
          cardPick("HEX price", "pricePulseX", fmtUsd),
          cardPick("Price Δ", "priceChangePulseX", fmtPct),
          cardPick("Market cap", "marketCap", fmtUsd),
          cardPick("TVL", "totalValueLocked", fmtUsd),
          cardPick("PLS", "pricePulseX_PLS", fmtUsd),
          cardPick("PLSX", "pricePulseX_PLSX", fmtUsd),
          cardPick("INC", "pricePulseX_INC", fmtUsd),
          cardPick("ETH HEX (UV2)", "priceUV2", fmtUsd),
        ].join("")
      );

      fill(
        "gSupply",
        [
          cardPick("Total HEX", "totalHEX", fmtHex),
          cardPick("Circulating", "circulatingHEX", fmtHex),
          cardPick("Circ Δ", "circulatingSupplyChange", fmtHex),
          cardPick("Staked", "stakedHEX", fmtHex),
          cardPick("Staked %", "stakedHEXPercent", (n) => n.toFixed(2) + "%"),
          cardPick("Staked Δ", "stakedSupplyChange", fmtHex),
          cardPick("Staked GA", "stakedHEXGA", fmtHex),
          cardPick("Minted inflation", "dailyMintedInflationTotal", fmtHex),
        ].join("")
      );

      fill(
        "gYield",
        [
          cardPick("Daily payout", "dailyPayoutHEX", fmtHex),
          cardPick("Penalties", "penaltiesHEX", fmtHex),
          cardPick("Payout / T-Share", "payoutPerTshareHEX", (n) => fmt(n, 4)),
          cardPick("T-Share rate HEX", "tshareRateHEX", (n) => fmt(n, 1)),
          cardPick("T-Share rate USD", "tshareRateUSD", fmtUsd),
          cardPick("Total T-Shares", "totalTshares", fmtHex),
          cardPick("T-Shares Δ", "totalTsharesChange", fmt),
          cardPick("APY", "actualAPYRate", (n) => n.toFixed(2) + "%"),
          cardPick("Avg stake length yr", "averageStakeLength", (n) => fmt(n, 2)),
          cardPick("Tshare mcap", "tshareMarketCap", fmtUsd),
        ].join("")
      );

      fill(
        "gLiq",
        [
          cardPick("PulseX HEX liq", "liquidityPulseX_HEX", fmtUsd),
          cardPick("PulseX PLS liq", "liquidityPulseX_PLS", fmtUsd),
          cardPick("PulseX eHEX liq", "liquidityPulseX_EHEX", fmtUsd),
          cardPick("UV2 HEX/USDC", "liquidityUV2_HEXUSDC", fmtUsd),
          cardPick("UV2 USDC", "liquidityUV2_USDC", fmtUsd),
          cardPick("UV3 HEX", "liquidityUV3_HEX", fmtUsd),
          cardPick("UV2UV3 USDC", "liquidityUV2UV3_USDC", fmtUsd),
        ].join("")
      );

      fill(
        "gAdopt",
        [
          cardPick("Current holders", "currentHolders", (n) => fmt(n, 0)),
          cardPick("Holders Δ", "currentHoldersChange", (n) => fmt(n, 0)),
          cardPick("Ever holders", "numberOfHolders", (n) => fmt(n, 0)),
          cardPick("Current stakers", "currentStakerCount", (n) => fmt(n, 0)),
          cardPick("Stakers Δ", "currentStakerCountChange", (n) => fmt(n, 0)),
          cardPick("Ever stakers", "totalStakerCount", (n) => fmt(n, 0)),
          cardPick("ROI from ATL ×", "roiMultiplierFromATL", (n) => fmt(n, 1)),
        ].join("")
      );

      const burnUsd = BURN?.series?.[0]?.usd;
      fill(
        "gOther",
        [
          card(
            "Burn addr $",
            burnUsd != null ? fmtUsd(burnUsd) : "—",
            BURN?.series?.[0]?.date || "",
            BURN?.series?.length ? "burnUsd" : null
          ),
          cardPick("Tshare/mcap ratio", "tshareMarketCapToMarketCapRatio", (n) => fmt(n, 3)),
          cardPick("Tshare rate ↑", "tshareRateIncrease", fmt),
          card("Row type", latest._mirror ? "Worker mirror" : "Upstream backfill", "", null),
        ].join("")
      );

      if (!doTable) return;

      let pool = ROWS;
      if (histRichOnly) {
        pool = pool.filter(
          (r) => r.currentHolders != null || r.liquidityPulseX_HEX != null
        );
      }
      const slice = histDays ? pool.slice(0, histDays) : pool;
      $("histTitle").textContent =
        "History (" +
        slice.length +
        (histDays ? " / " + histDays + "d" : " · all") +
        (histRichOnly ? " · rich" : "") +
        ")";
      $("tbody").innerHTML = slice
        .map((r) => {
          const d = r.date ? new Date(r.date).toISOString().slice(0, 10) : "—";
          const price = r.pricePulseX ?? r.priceUV2UV3 ?? r.priceUV2;
          const chg = r.priceChangePulseX ?? r.priceChangeUV2UV3 ?? r.priceChangeUV2;
          const chgN = chg != null ? Number(chg) : null;
          const penN = r.penaltiesHEX != null ? Number(r.penaltiesHEX) : null;
          const stakeDn = r.stakedSupplyChange != null ? Number(r.stakedSupplyChange) : null;
          return (
            "<tr><td>" +
            esc(r.currentDay) +
            "</td><td>" +
            esc(d) +
            "</td>" +
            tdAttn(attnFromPct(chgN), fmtUsd(price)) +
            tdAttn(attnFromPct(chgN), fmtPct(chg)) +
            "<td>" +
            esc(fmtUsd(r.marketCap)) +
            "</td><td>" +
            esc(fmtUsd(r.totalValueLocked)) +
            "</td><td>" +
            esc(fmtHex(r.circulatingHEX)) +
            "</td>" +
            tdAttn(attnFromSpike("stakedSupplyChange", stakeDn), fmtHex(r.stakedHEX)) +
            "<td>" +
            esc(r.stakedHEXPercent != null ? Number(r.stakedHEXPercent).toFixed(2) + "%" : "—") +
            "</td><td>" +
            esc(fmtHex(r.dailyPayoutHEX)) +
            "</td>" +
            tdAttn(attnFromSpike("penaltiesHEX", penN), fmtHex(r.penaltiesHEX)) +
            "<td>" +
            esc(r.payoutPerTshareHEX != null ? fmt(r.payoutPerTshareHEX, 3) : "—") +
            "</td><td>" +
            esc(fmt(r.tshareRateHEX, 1)) +
            "</td><td>" +
            esc(r.actualAPYRate != null ? Number(r.actualAPYRate).toFixed(2) + "%" : "—") +
            "</td><td>" +
            esc(fmt(r.currentHolders, 0)) +
            "</td><td>" +
            esc(fmt(r.currentStakerCount, 0)) +
            "</td><td>" +
            esc(fmtUsd(r.liquidityPulseX_HEX)) +
            "</td></tr>"
          );
        })
        .join("");
    }

    function syncHistButtons() {
      document.querySelectorAll("[data-hist]").forEach((btn) => {
        const n = Number(btn.getAttribute("data-hist")) || 0;
        const on = n === histDays;
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      const richOn = histRichOnly;
      $("btnHistRich").classList.toggle("on", richOn);
      $("btnHistRich").setAttribute("aria-pressed", richOn ? "true" : "false");
    }

    async function load(feedUrl, burnUrl, label) {
      syncChainChrome();
      $("strip").textContent = "Fetching " + label + "…";
      closeChart();
      try {
        const [feedRes, burnRes] = await Promise.all([
          fetch(feedUrl),
          fetch(burnUrl).catch(() => null),
        ]);
        if (!feedRes.ok) throw new Error("HTTP " + feedRes.status);
        ROWS = await feedRes.json();
        BURN = burnRes && burnRes.ok ? await burnRes.json() : null;
        paint(true);
      } catch (e) {
        $("strip").innerHTML = '<span class="err">' + esc(e.message || e) + "</span>";
      }
    }

    function chain() {
      return $("chain").value === "eth" ? "eth" : "pulse";
    }

    loadPrefs();
    // Pages has no local JSON — hide the snapshot button there.
    if (/ihelpmaybe\.github\.io$/i.test(location.hostname)) {
      $("btnLocal").hidden = true;
    }
    $("btnLocal").onclick = () => {
      savePrefs();
      load(LOCALS[chain()], LOCAL_BURN, "local " + chain());
    };
    $("btnLive").onclick = () => {
      savePrefs();
      load(MIRRORS[chain()], MIRROR_BURN, "mirror " + chain());
    };
    $("chain").onchange = () => {
      savePrefs();
      // Same as boot — public mirror first (local JSON is optional / gitignored).
      load(MIRRORS[chain()], MIRROR_BURN, "mirror " + chain());
    };
    $("btnCloseChart").onclick = closeChart;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("chartDock").classList.contains("open")) closeChart();
    });
    document.querySelectorAll("[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rangeDays = Number(btn.getAttribute("data-range")) || 0;
        savePrefs();
        syncRangeButtons();
        if (activeKey) openChart(activeKey, { toggle: false });
      });
    });
    syncRangeButtons();
    document.querySelectorAll("[data-hist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        histDays = Number(btn.getAttribute("data-hist")) || 0;
        savePrefs();
        syncHistButtons();
        paint(true);
      });
    });
    $("btnHistRich").onclick = () => {
      histRichOnly = !histRichOnly;
      savePrefs();
      syncHistButtons();
      paint(true);
    };
    syncHistButtons();

    // Pages has no data/*.json (gitignored). Live mirror is the default path.
    load(MIRRORS[chain()], MIRROR_BURN, "mirror " + chain());
