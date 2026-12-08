/** Portfolio view — shell HTML + Read live / Demo bag wiring. */
(() => {
  function portfolio(ctx) {
    const {
      root,
      S,
      lastAddr,
      liveBag,
      setLiveBag,
      getLiveBag,
      saveAddr,
      show,
      fmtUSD,
      fmtHEX,
      fmtPct,
      donutSVG,
      takePortfolioIntent,
    } = ctx;
    const paint = window.HexCloutPortfolioPaint;
    const deps = { S, fmtUSD, fmtHEX, fmtPct, donutSVG };

    root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">Portfolio</h1>
            <p class="page-lede">Read your HEX bag live · or load the demo layout</p>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
            <span class="tag" id="bag-status">pick data source</span>
            <button class="btn" data-go="stake">Stake calculator</button>
            <button class="btn btn-magenta nav-mode-hidden" data-go="buy" data-nav-advanced>Buy doors</button>
          </div>
        </div>
        <div class="grid-4" id="price-tiles" style="margin-bottom:0.9rem;"></div>
        <div class="card" id="portfolio-chooser">
          <div class="section-title" style="margin-top:0;">How should we load your bag?</div>
          <p style="margin:0 0 0.85rem;color:var(--text-2);line-height:1.55;">Demo data is illustrative only. Live read uses public RPC on Pulse + Ethereum — read-only, no keys.</p>
          <div class="grid-2" style="gap:0.75rem;">
            <button type="button" class="card card-interactive" id="choose-live" style="text-align:left;">
              <div class="label">Recommended</div>
              <div style="font-family:'Russo One';font-size:1.1rem;margin:0.35rem 0;">Read live address</div>
              <div style="color:var(--text-muted);font-size:0.9rem;">Paste or connect a wallet · real balances and stakes</div>
            </button>
            <button type="button" class="card card-interactive" id="choose-demo" style="text-align:left;">
              <div class="label">Learning layout</div>
              <div style="font-family:'Russo One';font-size:1.1rem;margin:0.35rem 0;">Load demo bag</div>
              <div style="color:var(--text-muted);font-size:0.9rem;">Fabricated numbers · labeled demo everywhere</div>
            </button>
          </div>
        </div>
        <div id="portfolio-data">
        <div class="grid-2">
          <div class="card">
            <div style="display:flex;justify-content:center;" id="donut"></div>
            <p class="notice chart-summary" id="donut-summary" style="text-align:left;padding-top:0.5rem;"></p>
            <div class="legend" id="legend"></div>
          </div>
          <div class="stack">
            <div class="stat-grid">
              <div class="stat"><div class="v" id="stat-hex">—</div><div class="l">HEX total</div></div>
              <div class="stat"><div class="v" id="stat-yield">—</div><div class="l" id="stat-yield-l">Daily yield</div></div>
              <div class="stat"><div class="v" id="stat-delta">—</div><div class="l" id="stat-delta-l">24h</div></div>
            </div>
            <div class="card">
              <label class="label" for="addr">Watch address</label>
              <div style="display:flex;gap:0.5rem;margin-top:0.55rem;flex-wrap:wrap;">
                <input id="addr" name="addr" spellcheck="false" autocomplete="off" placeholder="0x…" style="flex:1;min-width:0;border-radius:10px;border:1px solid var(--border);background:rgba(0,0,0,.22);color:var(--text);padding:.7rem .8rem;font:inherit;" value=""/>
                <button class="btn btn-primary" id="read-live">Read live</button>
                <button class="btn" id="reload-demo">Demo bag</button>
                <button class="btn" id="export-stakes" title="Download JSON of current bag">Export</button>
                <button class="btn" id="import-stakes" title="Load stake JSON snapshot">Import</button>
              </div>
              <p class="notice" id="live-note" style="text-align:left;padding-top:0.65rem;"></p>
            </div>
            <div class="section-title" style="margin-top:0;">Chain split</div>
            <div class="list" id="assets"></div>
          </div>
        </div>
        </div>
        <div id="stakes-block">
        <div class="section-title">Active stakes</div>
        <p class="notice" id="stakes-cap" role="status" hidden style="text-align:left;padding:0 0 0.65rem;margin:0;"></p>
        <div class="list stakes-grid" id="stakes"></div>
        </div>`;

    const addrEl = root.querySelector("#addr");
    const chainApi = window.HexCloutChain;
    const validAddr =
      lastAddr &&
      (chainApi?.isAddress?.(lastAddr) ?? /^0x[a-fA-F0-9]{40}$/.test(String(lastAddr).trim()));
    if (validAddr && addrEl) addrEl.value = String(lastAddr).trim();
    if (addrEl && !addrEl.value.trim()) {
      const wa = window.HexCloutWallet?.getAccount?.() || window.PrimerWallet?.getAccount?.();
      if (wa) addrEl.value = wa;
    }

    root.querySelector("#choose-live")?.addEventListener("click", () => {
      paint.paintChooser(root, deps, { savedAddr: !!validAddr });
      const panel = root.querySelector("#portfolio-data");
      panel?.classList.remove("hidden");
      root.querySelector("#portfolio-chooser")?.classList.add("hidden");
      root.querySelector("#stakes-block")?.classList.add("hidden");
      root.querySelector("#addr")?.focus();
      const status = root.querySelector("#bag-status");
      if (status) {
        status.textContent = "ready for live read";
        status.className = "tag pulse";
      }
    });

    root.querySelector("#choose-demo")?.addEventListener("click", () => {
      setLiveBag(null);
      paint.paintDemo(root, deps);
    });

    async function runLiveRead() {
      const addr = root.querySelector("#addr").value.trim();
      const btn = root.querySelector("#read-live");
      const note = root.querySelector("#live-note");
      const meta = window.HexCloutChain?.rpcMeta?.();
      const hostOf = window.HexCloutStakeIo?.hostOf;
      btn.disabled = true;
      btn.textContent = "Reading…";
      note.textContent = meta
        ? `RPC · Pulse ${hostOf?.(meta.pulse) || meta.pulse} · ETH ${hostOf?.(meta.eth) || meta.eth}…`
        : "Reading Pulse + ETH HEX…";
      try {
        let priceNote = "";
        if (window.HexCloutPrices?.fetchLivePrices) {
          try {
            const livePx = await window.HexCloutPrices.fetchLivePrices();
            paint.applyLivePriceFetch(livePx, S);
            if (livePx.error) priceNote = `Prices: ${livePx.error}`;
            else if (livePx.partial) priceNote = "Prices: partial — some spots missing";
            paint.refreshPriceTiles(root, deps);
          } catch (err) {
            priceNote = `Prices: ${err?.message || String(err)} — sketch spots`;
            paint.setDemoPriceTags(S);
            paint.refreshPriceTiles(root, deps);
          }
        }
        const bag = await window.HexCloutChain.loadBag(addr);
        setLiveBag(bag);
        saveAddr(bag.address);
        paint.paintLive(root, bag, deps, { priceNote });
        paint.refreshPriceTiles(root, deps);
      } catch (err) {
        note.textContent = err?.message || String(err);
        const status = root.querySelector("#bag-status");
        if (status) {
          status.textContent = "error";
          status.className = "tag";
        }
        setLiveBag(null);
      } finally {
        btn.disabled = false;
        btn.textContent = "Read live";
      }
    }

    root.querySelector("#reload-demo").onclick = () => {
      setLiveBag(null);
      paint.setDemoPriceTags(S);
      paint.paintDemo(root, deps);
    };
    root.querySelector("#export-stakes").onclick = () => {
      const note = root.querySelector("#live-note");
      try {
        const bag = getLiveBag?.() ?? liveBag;
        if (!bag) throw new Error("Read live or import a bag before export");
        const r = window.HexCloutStakeIo.exportBag(bag);
        note.textContent = `Exported ${r.name} (${r.bytes} bytes) — snapshot only, not a wallet backup.`;
      } catch (err) {
        note.textContent = err?.message || String(err);
      }
    };
    root.querySelector("#import-stakes").onclick = async () => {
      const note = root.querySelector("#live-note");
      try {
        const file = await window.HexCloutStakeIo.pickFile();
        const bag = await window.HexCloutStakeIo.importFromFile(file);
        setLiveBag(bag);
        saveAddr(bag.address);
        if (addrEl) addrEl.value = bag.address;
        paint.paintLive(root, bag, deps);
      } catch (err) {
        note.textContent = err?.message || String(err);
      }
    };
    root.querySelector("#read-live").onclick = () => runLiveRead();
    root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => show(b.dataset.go)));

    function revealLiveForm() {
      root.querySelector("#portfolio-data")?.classList.remove("hidden");
      root.querySelector("#portfolio-chooser")?.classList.add("hidden");
      root.querySelector("#stakes-block")?.classList.add("hidden");
      const status = root.querySelector("#bag-status");
      if (status) {
        status.textContent = "ready for live read";
        status.className = "tag pulse";
      }
    }

    const intent = takePortfolioIntent?.() || "";
    if (liveBag && intent !== "live") {
      paint.paintLive(root, liveBag, deps);
    } else if (intent === "demo") {
      paint.paintDemo(root, deps);
    } else if (intent === "live") {
      paint.paintChooser(root, deps, { savedAddr: !!validAddr });
      revealLiveForm();
      const addrNow = root.querySelector("#addr")?.value.trim();
      if (addrNow) runLiveRead();
      else root.querySelector("#addr")?.focus();
    } else if (validAddr) {
      paint.paintChooser(root, deps, { savedAddr: true });
    } else {
      paint.paintChooser(root, deps, { savedAddr: false });
    }
  }

  window.HexCloutViews = window.HexCloutViews || {};
  window.HexCloutViews.portfolio = portfolio;
})();