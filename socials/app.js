(() => {
  const wall = document.getElementById("wall");
  const meta = document.getElementById("meta");
  const q = document.getElementById("q");
  const buttons = [...document.querySelectorAll(".seg button")];

  const ROOM_URLS = [
    new URL("./rooms.json", location.href).href,
  ];
  const SOCIAL_URLS = [
    new URL("../social.json", location.href).href,
    "https://ihelpmaybe.github.io/social.json",
  ];

  const FALLBACK_X = [
    { name: "PulseChain Garden", url: "https://x.com/i/chat/group_join/g2127176217011081329/m8yWmOujV3", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "FreeRH", url: "https://x.com/i/chat/group_join/g2125741445747494981/r6ANZlu5sE", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "Pulsechain Signal Boost", url: "https://x.com/i/chat/group_join/g2126610624226767255/WDvTaofN9q", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "PumpTires", url: "https://x.com/i/chat/group_join/g2128807271773905403/hG8NJzMRK2", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "PulseChain", url: "https://x.com/i/chat/group_join/g2128807375431950761/NxX5EdDV06", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "Hexico", url: "https://x.com/i/chat/group_join/g2128807519183372314/UwTcA33rXu", platform: "x", kind: "group", official: false, group: "X Groups" },
    { name: "The Shit Storm", url: "https://x.com/i/chat/group_join/g2117310601877926139/VdVb3r354E", platform: "x", kind: "group", official: false, group: "X Groups" },
  ];

  let rooms = [];
  let filter = "all";
  let query = "";

  function platformLabel(p) {
    if (p === "telegram") return "Telegram";
    if (p === "discord") return "Discord";
    if (p === "reddit") return "Reddit";
    if (p === "x") return "X";
    return p || "link";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function matches(room) {
    if (filter === "official" && !room.official) return false;
    if (filter === "community" && room.official) return false;
    if (filter === "x" && room.platform !== "x") return false;
    if (filter === "telegram" && room.platform !== "telegram") return false;
    if (filter === "reddit" && room.platform !== "reddit") return false;
    if (!query) return true;
    const hay = `${room.name} ${room.platform} ${room.kind || ""} ${room.note || ""} ${room.group || ""}`.toLowerCase();
    return hay.includes(query);
  }

  function sectionTitle(room) {
    if (room.platform === "x" && room.kind === "group") return "X Group Chats";
    if (room.platform === "x" && room.kind === "profile") return "X Accounts";
    if (room.official) return "Official";
    if (room.platform === "reddit") return "Reddit";
    return "Community";
  }

  function sectionOrder(title) {
    const order = ["X Group Chats", "X Accounts", "Official", "Reddit", "Community"];
    const i = order.indexOf(title);
    return i === -1 ? 99 : i;
  }

  function render() {
    const list = rooms.filter(matches);
    meta.textContent = `${list.length} / ${rooms.length} links`;

    if (!list.length) {
      wall.innerHTML = `<p class="ghost">No links match.</p>`;
      return;
    }

    const buckets = new Map();
    for (const room of list) {
      const title = sectionTitle(room);
      if (!buckets.has(title)) buckets.set(title, []);
      buckets.get(title).push(room);
    }

    const titles = [...buckets.keys()].sort((a, b) => sectionOrder(a) - sectionOrder(b));
    const parts = [];

    for (const title of titles) {
      const items = buckets.get(title);
      parts.push(`<section class="section"><h2>${escapeHtml(title)} · ${items.length}</h2><div class="grid">`);
      for (const c of items) {
        const off = c.official ? `<span class="pill official">Official</span>` : "";
        const kind =
          c.platform === "x" && c.kind === "profile"
            ? `<span class="pill">Account</span>`
            : c.platform === "x" && c.kind === "group"
              ? `<span class="pill">Group</span>`
              : "";
        parts.push(
          `<a class="chat" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">` +
            `<span class="name">${escapeHtml(c.name)}</span>` +
            `<span class="row"><span class="pill ${escapeHtml(c.platform)}">${platformLabel(
              c.platform
            )}</span>${kind}${off}</span>` +
            `</a>`
        );
      }
      parts.push(`</div></section>`);
    }

    wall.innerHTML = parts.join("");
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter || "all";
      buttons.forEach((b) => b.classList.toggle("on", b === btn));
      render();
    });
  });

  q.addEventListener("input", () => {
    query = q.value.trim().toLowerCase();
    render();
  });

  async function fetchJson(urls) {
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        return await res.json();
      } catch (_) {}
    }
    return null;
  }

  async function load() {
    const data = await fetchJson(ROOM_URLS);
    if (data && Array.isArray(data.rooms) && data.rooms.length) {
      rooms = data.rooms;
      render();
      return;
    }

    const social = await fetchJson(SOCIAL_URLS);
    const fromSocial = Array.isArray(social && social.groupChats)
      ? social.groupChats.map((g) => ({
          name: g.name,
          url: g.href,
          platform: "x",
          kind: "group",
          official: false,
          group: "X Groups",
        }))
      : [];
    rooms = fromSocial.length ? fromSocial : FALLBACK_X.slice();
    render();
  }

  load().catch(() => {
    rooms = FALLBACK_X.slice();
    render();
  });
})();
