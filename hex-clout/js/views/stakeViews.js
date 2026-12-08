/** Hex Clout — Stake and Ladder views. */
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
  const mathNS = () => window.HexCloutStakeMath;

  function stake({ root, S, show, bindSlider, fmtHEX, liveBag }) {
    root.innerHTML = `
        <p class="notice demo-banner" role="status">Demo shell — stake review does not write to chain. Open stakes list uses your live bag when loaded.</p>
        <div class="page-head">
          <div>
            <h1 class="page-title">Stake</h1>
            <p class="page-lede">Length + amount calculator · sketch T-Shares</p>
          </div>
          <button class="btn nav-mode-hidden" data-nav-advanced data-go="ladder">Open ladder</button>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="slider-block" style="margin-bottom:1rem;">
              <div class="head"><div><div class="label">Amount (HEX)</div><div class="v" id="stk-amt">10,000</div></div></div>
              <input type="range" id="stk-amt-sl" min="100" max="1000000" step="100" value="10000"/>
            </div>
            <div class="slider-block">
              <div class="head"><div><div class="label">Days</div><div class="v" id="stk-days">5555</div></div></div>
              <input type="range" id="stk-days-sl" min="1" max="5555" step="1" value="5555"/>
            </div>
            <button class="btn btn-full" style="margin-top:1rem;" id="stk-go">Show demo message</button>
            <p class="notice demo-status" id="stk-feedback" role="status" aria-live="polite">No chain write — calculator only.</p>
          </div>
          <div class="stack">
            <div class="stat-grid">
              <div class="stat"><div class="v" id="stk-t">—</div><div class="l">T-Shares</div></div>
              <div class="stat"><div class="v" id="stk-apy">—</div><div class="l">Sketch APY</div></div>
              <div class="stat"><div class="v" id="stk-end">—</div><div class="l">Ends</div></div>
            </div>
            <div class="card">
              <div class="section-title" style="margin-top:0;" id="stk-list-title">Open stakes</div>
              <p class="notice" id="stk-live-banner" role="status" style="text-align:left;padding:0 0 0.65rem;margin:0;"></p>
              <div class="list" id="stk-list"></div>
            </div>
          </div>
        </div>`;
    const amtSl = root.querySelector("#stk-amt-sl");
    const daySl = root.querySelector("#stk-days-sl");
    const recalc = () => {
      const amt = Number(amtSl.value);
      const days = Number(daySl.value);
      root.querySelector("#stk-amt").textContent = amt.toLocaleString();
      root.querySelector("#stk-days").textContent = String(days);
      const math = mathNS();
      const tshares = math?.estimateTShares
        ? math.estimateTShares({ hexAmount: amt, days })
        : (amt / 1e8) * (days / 5555) * 10000;
      root.querySelector("#stk-t").textContent = Number(tshares).toFixed(2);
      root.querySelector("#stk-apy").textContent = math?.estimateSketchApy
        ? math.estimateSketchApy(days).toFixed(1) + "%"
        : (8 + (days / 5555) * 12).toFixed(1) + "%";
      root.querySelector("#stk-end").textContent = math?.estimateMaturityDate
        ? math.estimateMaturityDate(days)
        : (() => {
            const end = new Date();
            end.setDate(end.getDate() + days);
            return end.toISOString().slice(0, 10);
          })();
    };
    bindSlider(amtSl, recalc);
    bindSlider(daySl, recalc);
    recalc();
    const paint = window.HexCloutPortfolioPaint;
    const liveStakes = liveBag
      ? [...(liveBag.pulse?.stakes || []), ...(liveBag.eth?.stakes || [])]
      : [];
    const list = root.querySelector("#stk-list");
    const banner = root.querySelector("#stk-live-banner");
    const title = root.querySelector("#stk-list-title");
    const chainStakeCount = (side) => {
      if (!side || side.error) return null;
      const n = Number(side.stakeCount);
      return Number.isFinite(n) ? n : (side.stakes || []).length;
    };
    if (liveBag) {
      const pulseN = chainStakeCount(liveBag.pulse);
      const ethN = chainStakeCount(liveBag.eth);
      const totalKnown = [pulseN, ethN].every((n) => n != null);
      const total = totalKnown
        ? pulseN + ethN
        : Number(liveBag.totals?.stakeCount);
      const pulseBit = pulseN == null ? "Pulse not confirmed" : `Pulse ${pulseN}`;
      const ethBit = ethN == null ? "Ethereum not confirmed" : `Ethereum ${ethN}`;
      if (title) title.textContent = "Open stakes on this address";
      if (banner) {
        banner.textContent = totalKnown
          ? `Live bag · ${total} open stake${total === 1 ? "" : "s"} (${pulseBit}, ${ethBit}). Demo stakes stay off this list.`
          : `Live bag · stake count incomplete (${pulseBit}, ${ethBit}). Demo stakes stay off this list.`;
      }
      if (liveStakes.length) {
        list.innerHTML = paint.stakeCards(liveStakes.slice(0, 8), {
          fmtHEX,
        });
        const shown = Math.min(8, liveStakes.length);
        const chainCap = Boolean(liveBag.pulse?.truncated || liveBag.eth?.truncated);
        if (chainCap || liveStakes.length > shown) {
          const note = document.createElement("p");
          note.className = "notice";
          note.setAttribute("role", "status");
          note.style.cssText = "text-align:left;padding:0 0 0.65rem;margin:0;";
          const bits = [];
          if (liveStakes.length > shown) {
            bits.push(`Showing ${shown} of ${liveStakes.length} loaded stakes.`);
          }
          if (chainCap) {
            bits.push(
              `Each chain stops at 40 open stakes (Pulse ${liveBag.pulse?.stakeCount ?? 0} on-chain, Ethereum ${liveBag.eth?.stakeCount ?? 0}). This is not the full bag.`
            );
          }
          bits.push("See Support FAQ or a block explorer.");
          note.textContent = bits.join(" ");
          list.before(note);
        }
      } else {
        list.innerHTML = `<div class="card"><div class="label">${totalKnown ? `${total} open stakes` : "Stake count incomplete"}</div>
          <p class="notice" style="text-align:left;padding-top:0.5rem;">${esc(pulseBit)}. ${esc(ethBit)}. Nothing in this list is a demo stake.</p></div>`;
      }
    } else {
      if (title) title.textContent = "Open stakes";
      if (banner) {
        banner.textContent =
          "No live bag yet. Portfolio → Read live fills this list. Demo stakes stay off.";
      }
      list.innerHTML = `<div class="card"><div class="label">Waiting for a live read</div>
        <p class="notice" style="text-align:left;padding-top:0.5rem;">This list does not use sample stakes.</p></div>`;
    }
    const status = window.HexCloutFormat?.showUiStatus;
    root.querySelector("#stk-go").onclick = () => {
      status?.(root, "stk-feedback", "Demo only — no chain write. T-Share math is a sketch.");
    };
    root.querySelector("[data-go]").onclick = () => show("ladder");
  }

  function ladder({ root, S, show, bindSlider }) {
    root.innerHTML = `
        <div class="page-head"><div><h1 class="page-title">Stake ladder</h1><p class="page-lede">Split length risk across years (sketch)</p></div>
          <button class="btn" data-go="stake">Back to stake desk</button></div>
        <div class="grid-2">
          <div class="card"><div class="section-title" style="margin-top:0;">Allocation</div>
            <div class="list" id="ladder-list"></div></div>
          <div class="card">
            <div class="section-title" style="margin-top:0;">Rungs</div>
            <input type="range" id="ladder-sl" min="3" max="8" value="8"/>
            <div class="chart-box" id="ladder-chart" style="margin-top:0.85rem;height:200px;"></div>
          </div>
        </div>`;
    const draw = (n) => {
      const split = mathNS()?.ladderSplit?.({ totalHex: 100000, rungs: n });
      const rows = split?.length
        ? split.map((r) => ({
            y: r.year,
            pct: r.pct,
            tshares: Number(r.tshares) || Number(r.hex) / 1000,
          }))
        : S().ladder.slice(0, n);
      root.querySelector("#ladder-list").innerHTML = rows
        .map((r) => {
          const year = Number(r.y) || 0;
          const pct = Number(r.pct) || 0;
          const tshares = Number(r.tshares) || 0;
          return `<div class="list-row"><span class="ic">${esc(year)}</span>
            <div class="meta"><div class="t">Year ${esc(year)}</div><div class="s">${esc(pct.toFixed(1))}% of bag</div></div>
            <div class="v"><div class="t">${esc(tshares.toFixed(2))} T</div></div></div>`;
        })
        .join("");
      const max = Math.max(...rows.map((r) => Number(r.tshares) || 0), 1);
      root.querySelector("#ladder-chart").innerHTML = `<div style="display:flex;align-items:end;gap:8px;height:100%;padding:8px;">
          ${rows
            .map((r) => {
              const year = Number(r.y) || 0;
              const tshares = Number(r.tshares) || 0;
              const height = Math.max(0, Math.min(100, (tshares / max) * 85));
              return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:end;">
              <div style="width:100%;border-radius:8px 8px 4px 4px;background:var(--accent-grad);height:${height}%;"></div>
              <span class="label">Y${esc(year)}</span></div>`;
            })
            .join("")}
        </div>`;
    };
    const sl = root.querySelector("#ladder-sl");
    bindSlider(sl, (v) => draw(v));
    draw(8);
    root.querySelector("[data-go]").onclick = () => show("stake");
  }

  window.HexCloutViews = {
    ...(window.HexCloutViews || {}),
    stake,
    ladder,
  };
})();