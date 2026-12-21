(() => {
  const wall = document.getElementById("wall");
  const countEl = document.getElementById("count");
  const summaryEl = document.getElementById("summary");
  const qEl = document.getElementById("q");
  const kindBtns = Array.from(document.querySelectorAll(".kind[data-kind]"));

  /** @type {{ lanes: any[], products: any[] } | null} */
  let catalog = null;
  let kindFilter = "all";

  function safeUrl(u) {
    if (typeof u !== "string") return "";
    const raw = u.trim();
    if (!raw) return "";
    try {
      const x = new URL(raw, window.location.href);
      if (x.protocol === "https:" || x.protocol === "http:") return x.href;
    } catch (_) {}
    return "";
  }

  function chipClass(kind) {
    const k = String(kind || "live").toLowerCase();
    if (k === "live") return "chip live";
    if (k === "peek" || k === "apk" || k === "releases" || k === "github") {
      return `chip ${k}`;
    }
    return "chip";
  }

  function matchesKind(p) {
    if (kindFilter === "all") return true;
    const k = String(p.kind || "").toLowerCase();
    if (kindFilter === "live") return k === "live";
    if (kindFilter === "peek") {
      return k === "peek" || k === "apk" || k === "releases";
    }
    if (kindFilter === "kit") return k === "github";
    return true;
  }

  function matchesQuery(p, q) {
    if (!q) return true;
    const hay = `${p.name || ""} ${p.id || ""} ${p.note || ""} ${p.kind || ""}`.toLowerCase();
    return hay.includes(q);
  }

  function render() {
    if (!catalog || !wall) return;
    const lanes = Array.isArray(catalog.lanes) ? catalog.lanes : [];
    const products = Array.isArray(catalog.products) ? catalog.products : [];
    const q = String(qEl && qEl.value ? qEl.value : "")
      .trim()
      .toLowerCase();

    const visible = products.filter(
      (p) => matchesKind(p) && matchesQuery(p, q) && safeUrl(p.href)
    );

    wall.replaceChildren();

    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "ghost";
      empty.textContent = "No products match that filter.";
      wall.appendChild(empty);
    } else {
      for (const lane of lanes) {
        const items = visible.filter((p) => p.lane === lane.id);
        if (!items.length) continue;

        const section = document.createElement("section");
        section.className = "lane";
        section.setAttribute("aria-label", lane.label);

        const h2 = document.createElement("h2");
        h2.textContent = lane.label;
        section.appendChild(h2);

        const ul = document.createElement("ul");
        for (const p of items) {
          const href = safeUrl(p.href);
          const li = document.createElement("li");

          const row = document.createElement("div");
          row.className = "row";

          const a = document.createElement("a");
          a.className = "row-main";
          a.href = href;
          a.rel = "noopener";
          a.target = "_blank";
          a.title = p.note || p.name;

          const name = document.createElement("span");
          name.className = "name";
          name.textContent = p.name;

          const chip = document.createElement("span");
          chip.className = chipClass(p.kind);
          chip.textContent = p.kind || "link";

          a.appendChild(name);
          a.appendChild(chip);
          row.appendChild(a);

          const gh = safeUrl(p.github);
          if (gh) {
            const g = document.createElement("a");
            g.className = "gh";
            g.href = gh;
            g.rel = "noopener";
            g.target = "_blank";
            g.title = "GitHub";
            g.textContent = "GH";
            row.appendChild(g);
          }

          li.appendChild(row);
          ul.appendChild(li);
        }
        section.appendChild(ul);
        wall.appendChild(section);
      }
    }

    const shown = visible.length;
    const total = products.length;
    if (countEl) countEl.textContent = `${shown} shown · ${total} catalog`;
    if (summaryEl) {
      summaryEl.textContent =
        kindFilter === "all" && !q
          ? `${total} products`
          : `${shown} of ${total}`;
    }
  }

  kindBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      kindFilter = btn.getAttribute("data-kind") || "all";
      kindBtns.forEach((b) => {
        b.classList.toggle("on", b === btn);
      });
      render();
    });
  });

  if (qEl) {
    qEl.addEventListener("input", () => render());
  }

  function loadCatalog() {
    const urls = ["./data/products.json", "../data/products.json"];
    return urls.reduce(
      (chain, url) =>
        chain.catch(() =>
          fetch(url, { cache: "no-store" }).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.json();
          })
        ),
      Promise.reject(new Error("start"))
    );
  }

  loadCatalog()
    .then((data) => {
      catalog = data;
      render();
    })
    .catch(() => {
      wall.replaceChildren();
      const p = document.createElement("p");
      p.className = "ghost";
      p.textContent =
        "Could not load products.json — serve this folder (or repo root) so ./data or ../data resolves.";
      wall.appendChild(p);
    });
})();
