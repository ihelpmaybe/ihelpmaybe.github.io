/**
 * Hex Clout — Start view (guided tour + illustrative investment slider).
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

  window.HexCloutViews = window.HexCloutViews || {};

  window.HexCloutViews.start = function startView(ctx) {
    const { root, S, tourIndex, setTourIndex, show, setPortfolioIntent, lineChartSVG, bindSlider } =
      ctx;

    const tour = S().tour;
    root.innerHTML = `
        <div class="start-hero card gradient" style="margin-bottom:0.9rem;">
          <p class="label" style="margin:0 0 0.35rem;">Unofficial HEX starter desk</p>
          <h1 class="page-title" style="margin:0 0 0.5rem;font-size:clamp(1.6rem,3vw,2.1rem);">Read your bag live — or try the demo tour</h1>
          <p class="page-lede" style="margin:0 0 1rem;max-width:42rem;">Hex Clout loads HEX balances and open stakes from public RPC (Pulse + Ethereum). No custody. Demo data is labeled everywhere.</p>
          <div class="start-cta-row">
            <button type="button" class="btn btn-primary" id="cta-read-live">Read my bag (live)</button>
            <button type="button" class="btn" id="cta-demo-bag">Load demo bag</button>
          </div>
        </div>
        <details class="card tour-details" ${tourIndex > 0 ? "open" : ""}>
          <summary class="section-title" style="margin:0;cursor:pointer;">New here? 5-step tour</summary>
          <div class="step-row" id="tour-steps" style="margin-top:0.75rem;">
          ${tour
            .map(
              (t, i) => `<button type="button" class="step ${i === tourIndex ? "active" : ""}" data-tour="${i}">
              <div class="n">${i + 1}</div><div class="l">${esc(t.title)}</div><div class="t">${esc(t.mins)}</div>
            </button>`
            )
            .join("")}
        </div>
        <div class="grid-2" style="margin-top:0.85rem;">
          <div class="stack">
            <div class="card">
              <div class="section-title" style="margin-top:0;">${esc(tour[tourIndex].title)}</div>
              <p style="margin:0;color:var(--text-2);line-height:1.55;font-size:1.02rem;">${esc(tour[tourIndex].body)}</p>
              <div style="display:flex;gap:0.55rem;margin-top:1rem;">
                <button class="btn" id="tour-back" style="flex:1">Back</button>
                <button class="btn" id="tour-next" style="flex:1.4">${tourIndex >= tour.length - 1 ? "Open portfolio" : "Next"}</button>
              </div>
            </div>
          </div>
          <div class="stack">
            <div class="card">
              <div class="section-title" style="margin-top:0;" id="inv-slider-label">Illustrative spend (demo)</div>
              <div class="slider-block">
                <div class="head"><div class="v" id="inv-val">$ 1,038</div><button class="btn btn-sm" id="inv-reset">Reset</button></div>
                <input type="range" id="inv-slider" min="100" max="10000" step="50" value="1038" aria-labelledby="inv-slider-label"/>
              </div>
            </div>
            <div class="card">
              <div class="card-row" style="margin-bottom:0.65rem;">
                <div>
                  <div class="label">Historical sketch</div>
                  <div style="font-family:'Russo One';font-size:1.15rem;">$1.04K → <span style="color:var(--green)">17M HEX</span></div>
                </div>
                <span class="tag pulse">illustrative</span>
              </div>
              <div class="chart-box" id="start-chart"></div>
              <p class="sr-only" id="start-chart-summary"></p>
              <div class="notice" style="text-align:left;padding-top:0.65rem;">Demo chart only. Not a return promise.</div>
            </div>
          </div>
        </div>
        </details>
        <p class="notice">Educational UI only — not financial advice. Not affiliated with HEX or PulseChain.</p>`;

    const sketch = S().marketChart.slice(-90);
    root.querySelector("#start-chart").innerHTML = lineChartSVG(sketch, { h: 180 });
    const ys = sketch.map((d) => d.p);
    const sumEl = root.querySelector("#start-chart-summary");
    if (sumEl && ys.length) {
      sumEl.textContent = `Illustrative HEX price from $${Math.min(...ys).toFixed(4)} to $${Math.max(...ys).toFixed(4)} over ${sketch.length} demo points.`;
    }
    const sl = root.querySelector("#inv-slider");
    const val = root.querySelector("#inv-val");
    bindSlider(sl, (v) => {
      val.textContent = "$ " + v.toLocaleString();
    });
    root.querySelector("#inv-reset").onclick = () => {
      sl.value = 1038;
      sl.dispatchEvent(new Event("input"));
    };
    root.querySelectorAll("[data-tour]").forEach((btn) => {
      btn.onclick = () => {
        setTourIndex(Number(btn.dataset.tour));
        show("start");
      };
    });
    root.querySelector("#tour-back").onclick = () => {
      if (tourIndex === 0) return;
      setTourIndex(tourIndex - 1);
      show("start");
    };
    root.querySelector("#tour-next").onclick = () => {
      if (tourIndex >= tour.length - 1) {
        setPortfolioIntent?.("live");
        show("portfolio");
        return;
      }
      setTourIndex(tourIndex + 1);
      show("start");
    };
    root.querySelector("#cta-read-live").onclick = () => {
      setPortfolioIntent?.("live");
      show("portfolio");
    };
    root.querySelector("#cta-demo-bag").onclick = () => {
      setPortfolioIntent?.("demo");
      show("portfolio");
    };
  };
})();