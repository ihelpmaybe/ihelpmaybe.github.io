(() => {
  const board = document.getElementById("board");
  const snapEl = document.getElementById("snap");
  const linkCountEl = document.getElementById("link-count");
  const shownEl = document.getElementById("shown");
  const qEl = document.getElementById("q");

  /** @type {{columns: any[], linkCount?: number, cloned?: string, enriched?: string, healthChecked?: string, owner?: string, title?: string}} */
  let data = { columns: [] };
  let totalLinks = 0;

  function safeUrl(u) {
    try {
      const x = new URL(String(u), window.location.href);
      if (x.protocol === "https:" || x.protocol === "http:") return x.href;
    } catch (_) {}
    return "";
  }

  function decode(s) {
    const t = document.createElement("textarea");
    t.innerHTML = String(s || "");
    return t.value;
  }

  function hostOf(href) {
    try {
      return new URL(href).hostname || "";
    } catch (_) {
      return "";
    }
  }

  function faviconCandidates(href) {
    const host = hostOf(href);
    if (!host || host === "127.0.0.1" || host === "localhost") return [];
    return [
      `https://icons.duckduckgo.com/ip3/${host}.ico`,
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`,
    ];
  }

  function letterIcon(label) {
    const span = document.createElement("span");
    span.className = "fav letter";
    const ch = String(label || "?").trim().charAt(0) || "?";
    span.textContent = ch;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function attachFavicon(a, href, label) {
    const urls = faviconCandidates(href);
    if (!urls.length) {
      a.appendChild(letterIcon(label));
      return;
    }
    const img = document.createElement("img");
    img.className = "fav";
    img.width = 16;
    img.height = 16;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    let i = 0;
    img.src = urls[0];
    img.addEventListener("error", () => {
      i += 1;
      if (i < urls.length) {
        img.src = urls[i];
        return;
      }
      img.replaceWith(letterIcon(label));
    });
    a.appendChild(img);
  }

  function noteHtmlToNodes(note) {
    const wrap = document.createElement("div");
    wrap.className = "note";
    const text = String(note || "");
    const parts = text.split(/(\[[^\]]+\]\([^)]+\)|https?:\/\/\S+)/g);
    for (const part of parts) {
      const md = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (md) {
        const href = safeUrl(md[2]);
        if (!href) {
          wrap.appendChild(document.createTextNode(md[1]));
          continue;
        }
        const a = document.createElement("a");
        a.href = href;
        a.rel = "noopener";
        a.target = "_blank";
        a.textContent = md[1];
        wrap.appendChild(a);
        continue;
      }
      if (/^https?:\/\//.test(part)) {
        const href = safeUrl(part);
        if (!href) {
          wrap.appendChild(document.createTextNode(part));
          continue;
        }
        const a = document.createElement("a");
        a.href = href;
        a.rel = "noopener";
        a.target = "_blank";
        a.textContent = part;
        wrap.appendChild(a);
        continue;
      }
      wrap.appendChild(document.createTextNode(part));
    }
    return wrap;
  }

  function makeRow(link) {
    const href = safeUrl(link.u);
    if (!href) return null;
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "row";
    if (link.src === "ihmb" || link.src === "ihmb-sponsor") a.classList.add("ihmb");
    a.href = href;
    a.rel = "noopener";
    a.target = "_blank";
    const label = decode(link.t || href);
    a.title = decode(link.d || label);
    a.dataset.hay = `${label} ${decode(link.d || "")} ${href}`.toLowerCase();
    attachFavicon(a, href, label);
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = label;
    a.appendChild(name);
    li.appendChild(a);
    return li;
  }

  function widgetKind(title) {
    const t = String(title || "").trim().toLowerCase();
    if (t === "ihelpmaybe") return "ours-primary";
    if (
      t === "sponsored by ihelpmaybe" ||
      t === "page sponsors (ours)"
    ) {
      return "ours-dup";
    }
    return "normal";
  }

  function toneFor(title) {
    const t = String(title || "").trim().toLowerCase();
    if (t === "hexico") return "hex";
    if (t === "tokens") return "3";
    let h = 0;
    for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
    return String((h % 8) + 1);
  }

  function buildWidget(w) {
    const widget = document.createElement("section");
    widget.className = "widget";
    widget.dataset.type = w.type || "urllist";
    const title = decode(w.title || "");
    const kind = widgetKind(title);
    if (kind === "ours-primary" || kind === "ours-dup") widget.classList.add("ours");
    widget.dataset.tone = kind === "ours-primary" ? "ours" : toneFor(title);

    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = kind === "ours-primary" ? "ihelpmaybe tools" : title;
      widget.appendChild(h2);
    }

    if (w.type === "notes") {
      widget.appendChild(noteHtmlToNodes(w.note || ""));
    } else if (w.type === "finance") {
      const ul = document.createElement("ul");
      ul.className = "finance";
      for (const sym of w.symbols || []) {
        const li = document.createElement("li");
        li.textContent = String(sym);
        ul.appendChild(li);
      }
      if (!(w.symbols || []).length) {
        const li = document.createElement("li");
        li.textContent = "No symbols in snapshot";
        ul.appendChild(li);
      }
      widget.appendChild(ul);
    } else if (w.type === "iframe") {
      const href = safeUrl(w.embed || "");
      if (href) {
        const a = document.createElement("a");
        a.className = "embed";
        a.href = href;
        a.rel = "noopener";
        a.target = "_blank";
        a.textContent = "Open embed →";
        widget.appendChild(a);
      }
    } else {
      const ul = document.createElement("ul");
      for (const link of w.links || []) {
        const li = makeRow(link);
        if (!li) continue;
        totalLinks += 1;
        ul.appendChild(li);
      }
      widget.appendChild(ul);
    }
    return widget;
  }

  function colCount() {
    const w = window.innerWidth || 1200;
    if (w <= 720) return 2;
    if (w <= 1100) return 3;
    return 4;
  }

  function packColumns(widgets, n) {
    const cols = Array.from({ length: n }, () => []);
    const heights = Array.from({ length: n }, () => 0);
    const scored = widgets.map((w) => ({
      w,
      weight: Math.max(1, (w.links || []).length || (w.type === "notes" ? 4 : 2)),
    }));
    scored.sort((a, b) => b.weight - a.weight);
    for (const item of scored) {
      let best = 0;
      for (let i = 1; i < n; i++) {
        if (heights[i] < heights[best]) best = i;
      }
      cols[best].push(item.w);
      heights[best] += item.weight;
    }
    return cols;
  }

  function render() {
    board.replaceChildren();
    totalLinks = 0;
    const columns = Array.isArray(data.columns) ? data.columns : [];

    const ours = [];
    const rest = [];
    for (const col of columns) {
      for (const w of col.widgets || []) {
        const title = decode(w.title || "");
        const kind = widgetKind(title);
        if (kind === "ours-primary") {
          ours.push(w);
          continue;
        }
        if (kind === "ours-dup") continue;
        rest.push(w);
      }
    }

    const n = colCount();
    board.classList.remove("cols-2", "cols-3", "cols-4");
    board.classList.add(n === 2 ? "cols-2" : n === 3 ? "cols-3" : "cols-4");

    if (ours.length) {
      const rail = document.createElement("div");
      rail.className = "ours-rail";
      rail.setAttribute("aria-label", "ihelpmaybe tools");
      for (const w of ours) rail.appendChild(buildWidget(w));
      board.appendChild(rail);
    }

    for (const bucket of packColumns(rest, n)) {
      const colEl = document.createElement("div");
      colEl.className = "col";
      for (const w of bucket) colEl.appendChild(buildWidget(w));
      board.appendChild(colEl);
    }

    if (snapEl) {
      const bits = [data.enriched || data.cloned || "unknown"];
      if (data.healthChecked) bits.push(`health ${data.healthChecked}`);
      snapEl.textContent = bits.join(" · ");
    }
    if (linkCountEl) {
      linkCountEl.textContent = String(data.linkCount || totalLinks);
    }
    applyFilter(qEl ? qEl.value : "");
  }

  function applyFilter(raw) {
    const q = String(raw || "").trim().toLowerCase();
    let shown = 0;
    const rows = board.querySelectorAll("a.row");
    for (const a of rows) {
      const ok = !q || (a.dataset.hay || "").includes(q);
      a.classList.toggle("hidden", !ok);
      if (ok) shown += 1;
    }
    for (const widget of board.querySelectorAll(".widget")) {
      if (widget.dataset.type !== "urllist") {
        widget.classList.toggle("hidden", Boolean(q));
        continue;
      }
      const any = widget.querySelector("a.row:not(.hidden)");
      widget.classList.toggle("hidden", Boolean(q) && !any);
    }
    for (const rail of board.querySelectorAll(".ours-rail")) {
      const any = rail.querySelector(".widget:not(.hidden)");
      rail.classList.toggle("hidden", Boolean(q) && !any);
    }
    for (const col of board.querySelectorAll(".col")) {
      const any = col.querySelector(".widget:not(.hidden)");
      col.style.display = q && !any ? "none" : "";
    }
    if (shownEl) {
      shownEl.textContent = q
        ? `${shown} shown · filter “${raw.trim()}”`
        : `${totalLinks} links`;
    }
  }

  if (qEl) {
    qEl.addEventListener("input", () => applyFilter(qEl.value));
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (data && Array.isArray(data.columns)) render();
    }, 120);
  });

  fetch("./plstart.json?v=2026-12-11m", { cache: "no-store" })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((json) => {
      data = json;
      render();
    })
    .catch(() => {
      board.replaceChildren();
      const p = document.createElement("p");
      p.className = "ghost";
      p.textContent = "Could not load catalog.";
      board.appendChild(p);
    });
})();
