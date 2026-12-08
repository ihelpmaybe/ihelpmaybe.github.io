(() => {
  const views = {};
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

  const DEMO_BANNER =
    '<p class="notice demo-banner" role="status">Demo shell — nothing is sent from Hex Clout. You finish buys and swaps on external sites.</p>';

  views.buy = function buy(ctx) {
    const { root, S, fmtHEX } = ctx;
    root.innerHTML = `
        ${DEMO_BANNER}
        <div class="page-head">
          <div>
            <h1 class="page-title">Buy HEX</h1>
            <p class="page-lede">Onramp index · open a provider in a new tab</p>
          </div>
        </div>
        <div class="grid-2">
          <div class="stack">
            <div class="card gradient">
              <div style="font-family:'Russo One';font-size:1.3rem;margin-bottom:0.4rem;">Pick a door</div>
              <p style="margin:0;color:var(--text-2);">Card, bank, or crypto swap. Hex Clout lists paths — you complete KYC and payment on the provider.</p>
            </div>
            <div class="list">
              ${S()
                .ramps.map(
                  (r) => `<div class="list-row">
                  <span class="ic">$</span>
                  <div class="meta"><div class="t">${esc(r.name)}</div><div class="s">${esc(r.note)}</div></div>
                  <div class="v" style="display:flex;flex-direction:column;align-items:flex-end;gap:0.35rem;">
                    <div class="t">${esc(r.fee)}</div><div class="s">${esc(r.est)}</div>
                    ${
                      r.url
                        ? `<a class="btn btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open provider</a>`
                        : ""
                    }
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>
          <div class="card">
            <div class="section-title" style="margin-top:0;">Sketch receive (demo math)</div>
            <div class="field" style="margin-bottom:0.75rem;"><label class="label">Spend (USD)</label>
              <input type="number" id="buy-amt" value="250" min="10"/></div>
            <div class="field" style="margin-bottom:0.75rem;"><label class="label">Receive asset</label>
              <select id="buy-asset"><option>pHEX</option><option>eHEX</option><option>PLS</option></select></div>
            <div class="card-row" style="margin:0.85rem 0;">
              <div><div class="label">Est. receive</div><div id="buy-out" style="font-family:'Russo One';font-size:1.35rem;">—</div></div>
              <span class="tag">demo math</span>
            </div>
            <button type="button" class="btn btn-full" id="buy-cta">Show desk notice</button>
            <p class="notice demo-status" id="buy-feedback" role="status" aria-live="polite">No checkout on this page — use Open provider on the left.</p>
          </div>
        </div>`;
    const amt = root.querySelector("#buy-amt");
    const asset = root.querySelector("#buy-asset");
    const out = root.querySelector("#buy-out");
    const sync = () => {
      const dollars = Number(amt.value) || 0;
      const price =
        asset.value === "eHEX"
          ? S().prices.ehexUSD
          : asset.value === "PLS"
            ? S().prices.plsUSD
            : S().prices.hexUSD;
      out.textContent = fmtHEX(dollars / price) + " " + asset.value;
    };
    amt.oninput = sync;
    asset.onchange = sync;
    sync();
    const status = window.HexCloutFormat?.showUiStatus;
    root.querySelector("#buy-cta").onclick = () => {
      status?.(root, "buy-feedback", "Still demo — pick Open provider to leave the desk. No payment is captured here.");
    };
  };

  views.swap = function swap(ctx) {
    const { root, show } = ctx;
    root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">Swap</h1>
            <p class="page-lede">Removed from slim starter nav</p>
          </div>
        </div>
        <div class="card">
          <p style="margin:0 0 0.75rem;color:var(--text-2);">Use PulseX, Piteas, or another DEX in your wallet. Hex Clout does not host live swap quotes.</p>
          <button type="button" class="btn btn-primary" data-go="support">Support FAQ</button>
        </div>`;
    root.querySelector("[data-go]").onclick = () => show("support");
  };

  views.news = function news(ctx) {
    const { root, show, S } = ctx;
    const doors = (S().news || []).filter((n) => /^https:\/\//i.test(String(n.url || "")));
    root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">News</h1>
            <p class="page-lede">Off the starter nav. Official doors only. Links leave the desk.</p>
          </div>
        </div>
        <div class="card">
          <p style="margin:0 0 0.75rem;color:var(--text-2);line-height:1.55;">Hex Clout does not publish a news feed. Old <code>#news</code> links land here. Each button opens the site in a new tab.</p>
          <div class="list">
            ${
              doors.length
                ? doors
                    .map(
                      (n) => `<a class="list-row" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">
                  <span class="ic">↗</span>
                  <div class="meta"><div class="t">${esc(n.title)}</div><div class="s">${esc(n.note || n.src || "")}</div></div>
                  <div class="v"><div class="s">${esc(n.src || "")}</div></div>
                </a>`
                    )
                    .join("")
                : `<div class="list-row"><div class="meta"><div class="t">No outbound doors listed</div><div class="s">Support FAQ has the product model.</div></div></div>`
            }
          </div>
          <button type="button" class="btn btn-primary" style="margin-top:0.85rem;" data-go="support">Support FAQ</button>
        </div>`;
    root.querySelector("[data-go]").onclick = () => show("support");
  };

  function stakeCountLine(side, name) {
    if (!side) return `${name}: not loaded`;
    if (side.error) return `${name}: read failed`;
    const n = Number(side.stakeCount);
    const count = Number.isFinite(n) ? n : (side.stakes || []).length;
    return `${name}: ${count} open stake${count === 1 ? "" : "s"}`;
  }

  views.leagues = function leagues(ctx) {
    const { root, show, liveBag } = ctx;
    const pulseLine = stakeCountLine(liveBag?.pulse, "Pulse");
    const ethLine = stakeCountLine(liveBag?.eth, "Ethereum");
    const total = liveBag
      ? Number(liveBag.totals?.stakeCount) ||
        (Number(liveBag.pulse?.stakeCount) || 0) + (Number(liveBag.eth?.stakeCount) || 0)
      : null;
    const banner = liveBag
      ? `Live bag loaded. Open stakes: ${total} (${pulseLine}; ${ethLine}). Rank names stay off this desk.`
      : "No live bag on this desk. Portfolio → Read live shows your open-stake count. Rank names stay off.";
    root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">Leagues</h1>
            <p class="page-lede">Off the starter nav. Stake count only — no demo rank.</p>
          </div>
        </div>
        <div class="card">
          <p class="notice" role="status" style="text-align:left;margin:0 0 0.75rem;">${esc(banner)}</p>
          <button type="button" class="btn" data-go="portfolio">Open portfolio</button>
          <button type="button" class="btn btn-primary" style="margin-top:0.5rem;" data-go="support">Support FAQ</button>
        </div>`;
    root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => show(b.dataset.go)));
  };

  window.HexCloutViews = Object.assign(window.HexCloutViews || {}, views);
})();