/** Portfolio paint helpers — demo / live bag DOM updates. */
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

  const PRICE_FIELDS = [
    ["eHEX", "ehexUSD", "ehexUSDChange"],
    ["pHEX", "hexUSD", "hexUSDChange"],
    ["PLS", "plsUSD", "plsUSDChange"],
    ["PLSX", "plsxUSD", "plsxUSDChange"],
  ];

  function enrichStake(s) {
    const days = window.HexCloutHexDays;
    if (!days?.stakeWindow || s.lockedDay == null) return s;
    const win = days.stakeWindow({
      lockedDay: s.lockedDay,
      stakedDays: s.days || s.stakedDays,
      currentDay: s.currentDay,
    });
    return {
      ...s,
      endDate: win.endISO || s.endDate,
      progress: win.progressPct ?? s.progress,
      status: win.status,
      daysLeft: win.daysLeft,
    };
  }

  function depFmt(deps) {
    const fmt = window.HexCloutFormat || {};
    return {
      S: deps?.S || (() => window.SAMPLE),
      fmtUSD: deps?.fmtUSD || fmt.fmtUSD,
      fmtHEX: deps?.fmtHEX || fmt.fmtHEX,
      fmtPct: deps?.fmtPct || fmt.fmtPct,
      donutSVG: deps?.donutSVG || fmt.donutSVG,
    };
  }

  function ensurePriceTags(S) {
    const p = S().prices;
    if (!p.priceTag) {
      p.priceTag = {
        ehexUSD: "sketch",
        hexUSD: "sketch",
        plsUSD: "sketch",
        plsxUSD: "sketch",
      };
    }
    if (!p.changeTag) {
      p.changeTag = {
        ehexUSDChange: "sketch",
        hexUSDChange: "sketch",
        plsUSDChange: "sketch",
        plsxUSDChange: "sketch",
      };
    }
    return p;
  }

  function setDemoPriceTags(S) {
    const p = ensurePriceTags(S);
    for (const [, key] of PRICE_FIELDS) {
      p.priceTag[key] = "sketch";
    }
    for (const [, , chKey] of PRICE_FIELDS) {
      p.changeTag[chKey] = "sketch";
    }
    p.usdSketch = true;
  }

  function applyLivePriceFetch(livePx, S) {
    const p = ensurePriceTags(S);
    if (livePx.hexUSD != null) {
      p.hexUSD = livePx.hexUSD;
      p.priceTag.hexUSD = "live";
    }
    if (livePx.ehexUSD != null) {
      p.ehexUSD = livePx.ehexUSD;
      p.priceTag.ehexUSD = "live";
    }
    if (livePx.plsUSD != null) {
      p.plsUSD = livePx.plsUSD;
      p.priceTag.plsUSD = "live";
    }
    if (livePx.plsxUSD != null) {
      p.plsxUSD = livePx.plsxUSD;
      p.priceTag.plsxUSD = "live";
    }
  }

  function priceTileTagClass(tag) {
    if (tag === "live") return "tag up";
    if (tag === "partial") return "tag pulse";
    return "tag";
  }

  function refreshPriceTiles(root, deps) {
    const { S, fmtPct } = depFmt(deps);
    const p = ensurePriceTags(S);
    const el = root.querySelector("#price-tiles");
    if (!el) return;
    el.innerHTML = PRICE_FIELDS.map(([label, key, chKey]) => {
      const tag = p.priceTag[key] || "sketch";
      const ch = p[chKey];
      const chNum = finiteNum(ch);
      const chTag = p.changeTag?.[chKey] || "sketch";
      const chText = chTag === "sketch" ? esc("—") : pctSink(fmtPct, ch);
      const chClass =
        chTag === "sketch" || chNum == null ? "delta" : chNum >= 0 ? "delta up" : "delta down";
      return `<div class="card price-tile">
        <div class="card-row" style="margin-bottom:0.35rem;">
          <div class="label">${esc(label)}</div>
          <span class="${priceTileTagClass(tag)}">${esc(tag)}</span>
        </div>
        <div style="font-family:'Russo One';font-size:1.25rem;margin-top:0.15rem;">$${usdSink(p[key])}</div>
        <div class="${chClass}">${chText}${chTag === "sketch" ? ' <span class="label">24h sketch</span>' : ""}</div>
      </div>`;
    }).join("");
  }

  function setPortfolioPanels(root, mode) {
    const chooser = root.querySelector("#portfolio-chooser");
    const data = root.querySelector("#portfolio-data");
    const stakesBlock = root.querySelector("#stakes-block");
    if (chooser) chooser.classList.toggle("hidden", mode !== "chooser");
    if (data) data.classList.toggle("hidden", mode === "chooser");
    if (stakesBlock) stakesBlock.classList.toggle("hidden", mode === "chooser");
  }

  function stakeCards(rows, deps) {
    const { fmtHEX } = depFmt(deps);
    if (!rows.length) {
      return `<div class="card"><div class="label">No open stakes on this face</div></div>`;
    }
    return rows
      .map((raw) => {
        const s = enrichStake(raw);
        const endBit = s.endDate ? ` · ends ${s.endDate}` : s.days ? ` · ${Number(s.days) || 0}d lock` : "";
        const leftBit =
          s.daysLeft != null
            ? ` · ${Number(s.daysLeft) || 0}d left`
            : s.days
              ? ` · ${Number(s.days) || 0}d`
              : "";
        const width = Math.max(0, Math.min(100, Number(s.progress) || 0));
        return `<div class="list-row">
          <span class="ic">${s.chain === "PulseChain" || s.tag === "pulse" ? "P" : "E"}</span>
          <div class="meta">
            <div class="t">${esc(s.type)} <span class="tag ${s.chain === "PulseChain" || s.tag === "pulse" ? "pulse" : "eth"}">${esc(s.chain)}</span>${s.status ? ` <span class="tag">${esc(s.status)}</span>` : ""}</div>
            <div class="s">${Number(s.tshares).toFixed(2)} T-Shares${esc(endBit)}</div>
            <div class="progress"><span style="width:${width}%"></span></div>
          </div>
          <div class="v"><div class="t">${fmtHEX(s.principal)}</div><div class="s">${esc(String(width) + "%" + leftBit)}</div></div>
        </div>`;
      })
      .join("");
  }

  function setDonutSummary(root, breakdown, fmtUSD, netLabel) {
    const el = root.querySelector("#donut-summary");
    if (!el || !breakdown?.length) return;
    const parts = breakdown.map(
      (b) => `${b.name} ${b.pct.toFixed(1)}% (${fmtUSD(b.usd, { compact: true })})`
    );
    el.textContent = `Allocation: ${parts.join("; ")}. Net worth ${netLabel}.`;
  }

  function paintChooser(root, deps, opts = {}) {
    const { S } = depFmt(deps);
    setPortfolioPanels(root, "chooser");
    const status = root.querySelector("#bag-status");
    if (status) {
      status.textContent = "pick data source";
      status.className = "tag pulse";
    }
    const note = root.querySelector("#live-note");
    if (note) {
      note.textContent = opts.savedAddr
        ? "Saved watch address on this device — Read live loads real balances. Demo bag is illustrative only."
        : "Choose how to load this page. Demo numbers are not your wallet.";
    }
    refreshPriceTiles(root, deps);
    setDemoPriceTags(S);
    refreshPriceTiles(root, deps);
  }

  function paintDemo(root, deps) {
    const { S, fmtUSD, fmtHEX, fmtPct, donutSVG } = depFmt(deps);
    setDemoPriceTags(S);
    setPortfolioPanels(root, "data");
    refreshPriceTiles(root, deps);
    const p = S().portfolio;
    root.querySelector("#donut").innerHTML = donutSVG(p.breakdown, {
      center: fmtUSD(p.networthUSD, { compact: true }),
      sub: "demo USD",
    });
    setDonutSummary(root, p.breakdown, fmtUSD, `demo ${fmtUSD(p.networthUSD, { compact: true })}`);
    root.querySelector("#legend").innerHTML = p.breakdown
      .map(
        (b) => `<div class="row"><span class="sw" style="background:${window.HexCloutFormat.sanitizeSvgColor(b.color)}"></span>
        <span class="name">${esc(b.name)}</span><span class="pct">${b.pct.toFixed(1)}%</span>
        <span style="min-width:64px;text-align:right;">${fmtUSD(b.usd, { compact: true })}</span></div>`
      )
      .join("");
    root.querySelector("#stat-hex").textContent = fmtHEX(p.totals.hex);
    root.querySelector("#stat-yield").textContent = fmtHEX(p.stakeYield24h);
    root.querySelector("#stat-delta").textContent = fmtPct(p.networthDelta24h);
    root.querySelector("#stat-yield-l").textContent = "Daily yield";
    root.querySelector("#stat-delta-l").textContent = "24h sketch";
    root.querySelector("#bag-status").textContent = "demo bag";
    root.querySelector("#bag-status").className = "tag";
    root.querySelector("#assets").innerHTML = S()
      .assets.map(
        (a) => `<div class="list-row"><span class="ic">${esc(a.sym[0])}</span>
        <div class="meta"><div class="t">${esc(a.name)}</div><div class="s">${esc(a.sym)}</div></div>
        <div class="v"><div class="t">${fmtUSD(a.usd, { compact: true })}</div><div class="s">${fmtHEX(a.bal)} ${a.sym}</div></div></div>`
      )
      .join("");
    root.querySelector("#stakes").innerHTML = stakeCards(S().stakes, deps);
    const demoCap = root.querySelector("#stakes-cap");
    if (demoCap) {
      demoCap.hidden = true;
      demoCap.textContent = "";
    }
    root.querySelector("#live-note").textContent =
      "Fabricated demo bag for learning the layout. Paste a real 0x address and hit Read live for Pulse + ETH HEX.";
  }

  function paintLive(root, bag, deps, opts = {}) {
    const { S, fmtUSD, fmtHEX, donutSVG } = depFmt(deps);
    const imported = bag.source === "import";
    setPortfolioPanels(root, "data");
    refreshPriceTiles(root, deps);
    const p = ensurePriceTags(S);
    const pHex = S().prices.hexUSD || 0.0093;
    const eHex = S().prices.ehexUSD || pHex;
    const hasLivePx = Object.values(p.priceTag).some((t) => t === "live");
    const pulseStaked = bag.pulse.stakes.reduce((s, x) => s + x.principal, 0);
    const ethStaked = bag.eth.stakes.reduce((s, x) => s + x.principal, 0);
    const liquidUsd = bag.pulse.liquid * pHex + bag.eth.liquid * eHex;
    const stakedUsd = pulseStaked * pHex + ethStaked * eHex;
    const totalUsd = liquidUsd + stakedUsd;
    const breakdown = [
      { name: "Pulse liquid", color: "#f48a1f", usd: bag.pulse.liquid * pHex, pct: 0 },
      { name: "Pulse stakes", color: "#ff4a2b", usd: pulseStaked * pHex, pct: 0 },
      { name: "ETH liquid", color: "#45a7ff", usd: bag.eth.liquid * eHex, pct: 0 },
      { name: "ETH stakes", color: "#d92cb0", usd: ethStaked * eHex, pct: 0 },
    ].filter((b) => b.usd > 0);
    const sum = breakdown.reduce((s, b) => s + b.usd, 0) || 1;
    breakdown.forEach((b) => {
      b.pct = (b.usd / sum) * 100;
    });
    const emptyBag = bag.totals.hex === 0 && !breakdown.length;
    const pulseFail = Boolean(bag.pulse?.error);
    const ethFail = Boolean(bag.eth?.error);
    const hostOf = window.HexCloutStakeIo?.hostOf || ((u) => u || "—");
    const pulseHost = hostOf(bag.pulse?.rpc || bag.rpc?.pulse || "");
    const ethHost = hostOf(bag.eth?.rpc || bag.rpc?.eth || "");
    if (emptyBag) {
      const pulseLine = pulseFail ? "PulseChain: read failed" : `PulseChain (${pulseHost}): 0 HEX, 0 open stakes`;
      const ethLine = ethFail ? "Ethereum: read failed" : `Ethereum (${ethHost}): 0 HEX, 0 open stakes`;
      const bothChecked = !pulseFail && !ethFail;
      const checked = bothChecked
        ? `Checked Pulse (${pulseHost}) and Ethereum (${ethHost}).`
        : "One or both chain reads failed, so this is not a confirmed empty bag.";
      const next = imported
        ? "Next: run Read live on this address, or open Learn for staking basics."
        : "Next: confirm the 0x address. If it is correct, HEX staking starts in your own wallet. Learn covers the basics.";
      root.querySelector("#donut").innerHTML = `<div class="empty-bag" role="status">
        <div class="label">${imported ? "Imported snapshot" : "Live read"}</div>
        <p class="empty-bag-title">No HEX on this address</p>
        <p>${esc(checked)} No liquid HEX and no open stakes in the rows that returned.</p>
        <p>${esc(next)}</p>
        <p class="empty-bag-plain">Balances only. No dollar total on an empty bag.</p>
      </div>`;
      const summary = root.querySelector("#donut-summary");
      if (summary) summary.textContent = `${checked} ${pulseLine}. ${ethLine}. ${next} Balances only — no dollar total.`;
      root.querySelector("#legend").innerHTML = `
        <div class="row"><span class="name">${esc(pulseLine)}</span></div>
        <div class="row"><span class="name">${esc(ethLine)}</span></div>`;
    } else {
      const centerLabel = totalUsd > 0 ? fmtUSD(totalUsd, { compact: true }) : "$0";
      const centerSub = imported
        ? "import · USD sketch"
        : hasLivePx
          ? "USD estimate"
          : "USD sketch";
      root.querySelector("#donut").innerHTML = donutSVG(breakdown, {
        center: centerLabel,
        sub: centerSub,
      });
      root.querySelector("#legend").innerHTML = breakdown
        .map(
          (b) => `<div class="row"><span class="sw" style="background:${window.HexCloutFormat.sanitizeSvgColor(b.color)}"></span>
        <span class="name">${esc(b.name)}</span><span class="pct">${b.pct.toFixed(1)}%</span>
        <span style="min-width:64px;text-align:right;">${fmtUSD(b.usd, { compact: true })}</span></div>`
        )
        .join("");
      setDonutSummary(
        root,
        breakdown,
        fmtUSD,
        imported
          ? `imported · USD sketch ${fmtUSD(totalUsd, { compact: true })}`
          : hasLivePx
            ? `live USD estimate ${fmtUSD(totalUsd, { compact: true })}`
            : `USD sketch ${fmtUSD(totalUsd, { compact: true })}`
      );
    }
    root.querySelector("#stat-hex").textContent = fmtHEX(bag.totals.hex);
    root.querySelector("#stat-yield").textContent = fmtHEX(bag.totals.staked);
    root.querySelector("#stat-delta").textContent = String(bag.totals.stakeCount);
    const truncated = Boolean(bag.totals?.truncated);
    root.querySelector("#stat-yield-l").textContent =
      truncated || !bag.totals?.stakedKnown ? "Staked HEX (partial)" : "Staked HEX";
    root.querySelector("#stat-delta-l").textContent = "Open stakes (on-chain)";
    const partialChain = pulseFail !== ethFail && (pulseFail || ethFail);
    const errs = [
      bag.pulse.error && `Pulse: ${bag.pulse.error}`,
      bag.eth.error && `ETH: ${bag.eth.error}`,
      bag.pulse.stakePartialNote,
      bag.eth.stakePartialNote,
      opts.priceNote,
    ]
      .filter(Boolean)
      .join(" · ");
    const statusEl = root.querySelector("#bag-status");
    if (imported) {
      statusEl.textContent = "imported snapshot";
      statusEl.className = "tag";
    } else if (errs || pulseFail || ethFail) {
      statusEl.textContent = partialChain ? "partial read" : "read error";
      statusEl.className = "tag";
    } else if (emptyBag) {
      statusEl.textContent = "empty bag";
      statusEl.className = "tag";
    } else {
      statusEl.textContent = "live read";
      statusEl.className = "tag up";
    }
    root.querySelector("#assets").innerHTML = `
      <div class="list-row"><span class="ic">P</span><div class="meta"><div class="t">PulseChain liquid HEX</div><div class="s">${
        pulseFail
          ? "fetch failed"
          : `${bag.pulse.stakeCount} stakes${bag.pulse.truncated ? ` · showing ${bag.pulse.stakes.length}` : ""} · ${Number(bag.pulse.native || 0).toFixed(2)} PLS · ${esc(pulseHost)}`
      }</div></div><div class="v"><div class="t">${pulseFail ? "—" : fmtHEX(bag.pulse.liquid)}</div></div></div>
      <div class="list-row"><span class="ic">E</span><div class="meta"><div class="t">Ethereum liquid HEX</div><div class="s">${
        ethFail
          ? "fetch failed"
          : `${bag.eth.stakeCount} stakes${bag.eth.truncated ? ` · showing ${bag.eth.stakes.length}` : ""} · ${Number(bag.eth.native || 0).toFixed(4)} ETH · ${esc(ethHost)}`
      }</div></div><div class="v"><div class="t">${ethFail ? "—" : fmtHEX(bag.eth.liquid)}</div></div></div>`;
    const allStakes = [...bag.pulse.stakes, ...bag.eth.stakes];
    root.querySelector("#stakes").innerHTML = stakeCards(allStakes, deps);
    const cap = root.querySelector("#stakes-cap");
    if (cap) {
      if (truncated) {
        const loaded = bag.totals?.stakesLoaded ?? allStakes.length;
        const total = bag.totals?.stakeCount ?? loaded;
        const pulseN = bag.pulse?.stakeCount ?? 0;
        const ethN = bag.eth?.stakeCount ?? 0;
        cap.hidden = false;
        cap.textContent = `Showing ${loaded} loaded of ${total} open stakes. Each chain stops at 40 (Pulse ${pulseN}, Ethereum ${ethN} on-chain). This list is not the full bag — use a block explorer or the Support FAQ.`;
      } else {
        cap.hidden = true;
        cap.textContent = "";
      }
    }
    const pxNote = hasLivePx
      ? "Spot tiles: live where tagged · 24h % sketch unless noted"
      : "Spot tiles: sketch — refresh failed or partial";
    if (imported) {
      root.querySelector("#live-note").textContent = errs
        ? `${errs} · Imported snapshot (not live RPC). ${pxNote}`
        : `Imported snapshot for ${bag.address.slice(0, 6)}…${bag.address.slice(-4)} — not a live chain read. Re-run Read live to refresh. ${pxNote}`;
    } else if (emptyBag) {
      const bothChecked = !pulseFail && !ethFail;
      const short = `${bag.address.slice(0, 6)}…${bag.address.slice(-4)}`;
      root.querySelector("#live-note").textContent = bothChecked
        ? `Checked Pulse (${pulseHost}) and Ethereum (${ethHost}) for ${short}. No HEX and no open stakes. Next: confirm the address, or open Learn. ${pxNote}`
        : `${errs} · Rows that failed are not a confirmed empty bag. ${pxNote}`;
    } else {
      root.querySelector("#live-note").textContent = errs
        ? `${errs} · ${pxNote}`
        : `Live read-only · Pulse ${pulseHost} · ETH ${ethHost} · ${bag.address.slice(0, 6)}…${bag.address.slice(-4)} · max 40 stakes/chain · ${pxNote}`;
    }
  }

  const api = {
    paintDemo,
    paintLive,
    paintChooser,
    stakeCards,
    enrichStake,
    refreshPriceTiles,
    applyLivePriceFetch,
    setDemoPriceTags,
    ensurePriceTags,
  };
  window.HexCloutPortfolioPaint = api;
  window.PrimerPortfolioPaint = api;
})();