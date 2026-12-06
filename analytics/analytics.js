/** Hub rollup — dedicated visits sheet only (IHMB_VISITS). Never the TV Guide channel sheet. */

function siteRoster() {
  const list = Array.isArray(window.IHMB_VISIT_SITES) ? window.IHMB_VISIT_SITES : [];
  return list.filter((row) => row && row.slug);
}

function label(site) {
  for (const row of siteRoster()) {
    if (row.slug === site) return row.label || site;
  }
  return site;
}

function allSlugs() {
  return siteRoster().map((row) => row.slug);
}

function cellText(cell) {
  if (!cell || cell.v == null || cell.v === "") return "";
  const raw = String(cell.v);
  const date = raw.match(/^Date\((\d+),(\d+),(\d+)/);
  if (date) {
    const month = String(Number(date[2]) + 1).padStart(2, "0");
    const day = String(date[3]).padStart(2, "0");
    return date[1] + "-" + month + "-" + day;
  }
  return cell.f || raw;
}

function siteKey(raw) {
  const key = String(raw || "")
    .trim()
    .toLowerCase();
  if (!key) return "unknown";
  if (key === "from the bottom" || key === "ftb") return "chart";
  return key.replace(/[^a-z0-9_-]+/g, "-").slice(0, 32);
}

function visitRows(table) {
  const days = new Map();
  const sites = new Set();
  for (const row of table?.rows || []) {
    const date = cellText(row.c?.[0]).slice(0, 10);
    const second = cellText(row.c?.[1]);
    const third = cellText(row.c?.[2]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const hasSite = !/^\d/.test(second) && second.length > 0;
    const site = hasSite ? siteKey(second) : "unknown";
    const visits = Number(hasSite ? third : second);
    if (!Number.isFinite(visits)) continue;
    sites.add(site);
    const cur = days.get(date) || { date, by: {} };
    cur.by[site] = (cur.by[site] || 0) + visits;
    days.set(date, cur);
  }
  const siteList = [...sites].sort();
  const rows = [...days.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
  return { rows, siteList };
}

/** Full face list first; keep any surprise slugs from the sheet at the end. */
function roster(siteList) {
  const base = allSlugs();
  const seen = new Set(base);
  const extra = (siteList || []).filter((s) => s && s !== "unknown" && !seen.has(s));
  return base.concat(extra);
}

function paint({ rows, siteList }) {
  const totalEl = document.getElementById("total");
  const totalsEl = document.getElementById("totals");
  const daysEl = document.getElementById("days");
  const sites = roster(siteList);
  const dayRows = Array.isArray(rows) ? rows : [];

  const sums = Object.fromEntries(sites.map((s) => [s, 0]));
  for (const row of dayRows) {
    for (const s of sites) sums[s] += Number(row.by?.[s]) || 0;
  }
  const grand = sites.reduce((n, s) => n + sums[s], 0);
  if (!dayRows.length || grand === 0) {
    totalEl.textContent =
      sites.length + " faces listed — no visits counted yet.";
  } else {
    totalEl.textContent =
      grand === 1
        ? "1 visit across " + sites.length + " faces."
        : grand + " visits across " + sites.length + " faces.";
  }

  totalsEl.hidden = false;
  totalsEl.replaceChildren(
    ...sites.map((s) => {
      const card = document.createElement("div");
      card.className = "tot";
      const b = document.createElement("b");
      b.textContent = String(sums[s]);
      const span = document.createElement("span");
      span.textContent = label(s);
      card.append(b, span);
      return card;
    }),
  );

  if (!dayRows.length) {
    daysEl.replaceChildren();
    return;
  }

  daysEl.replaceChildren(
    ...dayRows.map((row) => {
      const card = document.createElement("article");
      card.className = "day";
      const when = document.createElement("b");
      when.textContent = row.date;
      const split = document.createElement("span");
      const active = sites.filter((s) => (row.by?.[s] || 0) > 0);
      split.textContent = (active.length ? active : sites.slice(0, 8))
        .map((s) => label(s) + " " + (row.by?.[s] || 0))
        .join(" · ");
      card.append(when, split);
      return card;
    }),
  );
}

async function loadFromCountUrl(countUrl) {
  const url =
    countUrl.replace(/\?.*$/, "") +
    "?action=summary&ts=" +
    Date.now();
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("summary");
  const data = await res.json();
  if (!data || !Array.isArray(data.rows)) throw new Error("summary-shape");
  return {
    rows: data.rows,
    siteList: Array.isArray(data.siteList) ? data.siteList : [],
  };
}

async function loadFromSheet(sheetId, tab) {
  const url =
    "https://docs.google.com/spreadsheets/d/" +
    sheetId +
    "/gviz/tq?tqx=out:json&sheet=" +
    encodeURIComponent(tab) +
    "&ts=" +
    Date.now();
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("sheet " + res.status);
  const text = await res.text();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("sheet-parse");
  const json = JSON.parse(text.slice(start, end + 1));
  return visitRows(json.table);
}

async function loadCounts() {
  const cfg = window.IHMB_VISITS || {};
  const sheetId = String(cfg.sheetId || "").trim();
  const tab = String(cfg.tab || "Sheet1").trim() || "Sheet1";
  const countUrl = String(cfg.countUrl || "").trim();
  const unconfigured = document.getElementById("unconfigured");
  const totalEl = document.getElementById("total");

  if (!sheetId && !countUrl) {
    if (unconfigured) unconfigured.hidden = false;
    // Still paint the full roster so every face is visible.
    paint({ rows: [], siteList: [] });
    totalEl.textContent =
      allSlugs().length + " faces listed — visits sheet not configured yet.";
    return;
  }
  if (unconfigured) unconfigured.hidden = true;

  let painted = false;
  if (countUrl) {
    try {
      paint(await loadFromCountUrl(countUrl));
      painted = true;
    } catch (_) {
      /* fall through to sheet */
    }
  }
  if (!painted) {
    if (!sheetId) {
      paint({ rows: [], siteList: [] });
      return;
    }
    try {
      paint(await loadFromSheet(sheetId, tab));
    } catch (_) {
      paint({ rows: [], siteList: [] });
      totalEl.textContent =
        allSlugs().length +
        " faces listed — couldn’t read counts (sheet still readable later).";
    }
  }
  if (!countUrl) {
    const note = document.createElement("p");
    note.className = "note";
    note.textContent =
      "Sheet is readable. Counting is still off until Apps Script countUrl is set — visits will stay at zero until then.";
    totalEl.after(note);
  }
}

loadCounts().catch(() => {
  paint({ rows: [], siteList: [] });
  document.getElementById("total").textContent =
    allSlugs().length +
    " faces listed — couldn’t read counts. Check visits-config.js.";
});
