/** Shared formatters + HTML escape for PulseChain Statistics UI */
export const money = (n, d = 2) => {
  if (n == null || Number.isNaN(n)) return "—";
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return Number(n).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: d,
  });
};

export const compact = (n) => {
  if (n == null || Number.isNaN(n)) return "—";
  if (Math.abs(n) >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
};

export const priceFmt = (n) => {
  if (n == null || Number.isNaN(n)) return "—";
  if (n >= 1) return `$${n.toFixed(4)}`;
  if (n >= 0.01) return `$${n.toFixed(6)}`;
  if (n >= 0.0001) return `$${n.toFixed(8)}`.replace(/0+$/, "").replace(/\.$/, "");
  return `$${Number(n).toFixed(10)}`.replace(/0+$/, "").replace(/\.$/, "");
};

export const pct = (n) => {
  if (n == null || Number.isNaN(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${Number(n).toFixed(1)}%`;
};

export const num = (n, d = 2) =>
  n == null || Number.isNaN(n) ? "—" : Number(n).toLocaleString(undefined, { maximumFractionDigits: d });

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Tiny SVG sparkline from number array (oldest → newest). */
export function sparkline(values, { w = 220, h = 48, stroke = "#00d4ff" } = {}) {
  const nums = (values || []).map(Number).filter((n) => Number.isFinite(n));
  if (nums.length < 2) return "";
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const step = w / (nums.length - 1);
  const pts = nums
    .map((n, i) => {
      const x = i * step;
      const y = h - ((n - min) / span) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline fill="none" stroke="${stroke}" stroke-width="2" points="${pts}"/></svg>`;
}

/** Compact SVG bar series (e.g. unlock heat). */
export function barSpark(values, { w = 420, h = 64, fill = "#e619e6" } = {}) {
  const nums = (values || []).map(Number).filter((n) => Number.isFinite(n) && n >= 0);
  if (!nums.length) return "";
  const max = Math.max(...nums, 1);
  const gap = 1;
  const bw = Math.max(2, (w - gap * nums.length) / nums.length);
  const rects = nums
    .map((n, i) => {
      const bh = Math.max(1, (n / max) * (h - 4));
      const x = i * (bw + gap);
      const y = h - bh;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${fill}" opacity="0.85"/>`;
    })
    .join("");
  return `<svg class="spark bars" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${rects}</svg>`;
}
