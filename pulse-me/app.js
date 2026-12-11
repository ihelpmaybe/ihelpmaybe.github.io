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

  function faviconUrl(href) {
    try {
      const host = new URL(href).hostname;
      if (!host || host === "127.0.0.1" || host === "localhost") return "";
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
    } catch (_) {
      return "";
    }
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

    const icon = faviconUrl(href);
    if (icon) {
      const img = document.createElement("img");
      img.className = "fav";
      img.src = icon;
      img.width = 14;
      img.height = 14;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => {
        img.classList.add("missing");
      });
      a.appendChild(img);
    } else {
      const ph = document.createElement("span");
      ph.className = "fav ph";
      a.appendChild(ph);
    }

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = label;
    a.appendChild(name);
    li.appendChild(a);
    return li;
  }

  function render() {
    board.replaceChildren();
    totalLinks = 0;
    const columns = Array.isArray(data.columns) ? data.columns : [];

    for (const col of columns) {
      const colEl = document.createElement("div");
      colEl.className = "col";

      for (const w of col.widgets || []) {
        const widget = document.createElement("section");
        widget.className = "widget";
        widget.dataset.type = w.type || "urllist";
        const title = decode(w.title || "");
        if (/ihelpmaybe|sponsored by ihelpmaybe|page sponsors \(ours\)/i.test(title)) {
          widget.classList.add("ours");
        }

        if (title) {
          const h2 = document.createElement("h2");
          h2.textContent = title;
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

        colEl.appendChild(widget);
      }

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
    if (shownEl) {
      shownEl.textContent = q
        ? `${shown} shown · filter “${raw.trim()}”`
        : `${totalLinks} links`;
    }
  }

  if (qEl) {
    qEl.addEventListener("input", () => applyFilter(qEl.value));
  }

  fetch("./plstart.json?v=2026-12-11", { cache: "no-store" })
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
      p.textContent =
        "Could not load catalog.";
      board.appendChild(p);
    });
})();
