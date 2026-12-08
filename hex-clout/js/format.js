/** Shared format / chart helpers for Hex Clout desk. */
(() => {
  function escapeHtml(value) {
    const s = value == null ? "" : String(value);
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Allow fixed palette or #hex only — blocks attribute breakout in SVG. */
  function sanitizeSvgColor(color) {
    const c = String(color || "").trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(c)) return c;
    if (/^rgba?\(\s*[\d.,\s%]+\)$/.test(c)) return c;
    return "#8780b8";
  }

  const fmtUSD = (n, { compact = false, decimals = 0 } = {}) => {
    if (compact && Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (compact && Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return (
      "$" +
      Number(n).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    );
  };

  const fmtHEX = (n) => {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return n.toLocaleString();
  };

  const fmtPct = (n) => (n >= 0 ? "+" : "") + n.toFixed(2) + "%";

  function donutSVG(items, { size = 200, stroke = 22, center = "", sub = "NET WORTH" } = {}) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const cx = size / 2;
    const cy = size / 2;
    let acc = 0;
    const arcs = items
      .map((it) => {
        const len = (it.pct / 100) * c - 1.2;
        const off = -acc;
        acc += (it.pct / 100) * c;
        return `<circle r="${r}" cx="${cx}" cy="${cy}" fill="none" stroke="${sanitizeSvgColor(it.color)}" stroke-width="${stroke}" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})"/>`;
      })
      .join("");
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
      <circle r="${r}" cx="${cx}" cy="${cy}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="${stroke}"/>
      ${arcs}
      ${
        center
          ? `<text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#fff" font-family="Russo One" font-size="${size / 8}">${escapeHtml(center)}</text>
             <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#8780b8" font-size="11">${escapeHtml(sub)}</text>`
          : ""
      }
    </svg>`;
  }

  function lineChartSVG(data, { w = 640, h = 220, pad = 12 } = {}) {
    if (!data?.length) return "";
    const xs = data.map((d) => d.t);
    const ys = data.map((d) => d.p);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys);
    const x = (v) => pad + ((v - xMin) / (xMax - xMin || 1)) * (w - pad * 2);
    const y = (v) => h - pad - ((v - yMin) / (yMax - yMin || 1)) * (h - pad * 2);
    const path = data
      .map((d, i) => `${i ? "L" : "M"}${x(d.t).toFixed(1)},${y(d.p).toFixed(1)}`)
      .join(" ");
    const area = `${path} L${x(xs.at(-1)).toFixed(1)},${h - pad} L${x(xs[0]).toFixed(1)},${h - pad} Z`;
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none">
      <defs>
        <linearGradient id="strokeG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff4a2b"/><stop offset="100%" stop-color="#f48a1f"/>
        </linearGradient>
        <linearGradient id="fillG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(255,74,43,0.28)"/><stop offset="100%" stop-color="rgba(255,74,43,0)"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#fillG)"/>
      <path d="${path}" fill="none" stroke="url(#strokeG)" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  function showUiStatus(root, elId, message) {
    const el = root.querySelector("#" + elId);
    if (el) {
      el.textContent = message;
      el.hidden = false;
    }
  }

  function bindSlider(sl, onInput) {
    const sync = () => {
      const v = Number(sl.value);
      const pct = ((v - Number(sl.min)) / (Number(sl.max) - Number(sl.min))) * 100;
      sl.style.setProperty("--prog", pct + "%");
      onInput(v);
    };
    sl.addEventListener("input", sync);
    sync();
    return sync;
  }

  window.PrimerFormat = window.HexCloutFormat = {
    fmtUSD,
    fmtHEX,
    fmtPct,
    escapeHtml,
    sanitizeSvgColor,
    donutSVG,
    lineChartSVG,
    bindSlider,
    showUiStatus,
  };
})();
