(() => {
  const wall = document.getElementById("wall");
  const ROOM_URLS = [new URL("./rooms.json?v=8", location.href).href];
  const SOCIAL_URLS = [
    new URL("../social.json", location.href).href,
    "https://ihelpmaybe.github.io/social.json",
  ];

  const FALLBACK_X = [
    { name: "PulseChain Garden / Memes", url: "https://x.com/i/chat/group_join/g2127176217011081329/m8yWmOujV3", platform: "x", kind: "group", official: false, topic: "memes" },
    { name: "FreeRH", url: "https://x.com/i/chat/group_join/g2125741445747494981/r6ANZlu5sE", platform: "x", kind: "group", official: false },
    { name: "Pulsechain Signal Boost", url: "https://x.com/i/chat/group_join/g2126610624226767255/WDvTaofN9q", platform: "x", kind: "group", official: false },
    { name: "PumpTires", url: "https://x.com/i/chat/group_join/g2128807271773905403/hG8NJzMRK2", platform: "x", kind: "group", official: false },
    { name: "PulseChain", url: "https://x.com/i/chat/group_join/g2128807375431950761/NxX5EdDV06", platform: "x", kind: "group", official: false },
    { name: "Hexico", url: "https://x.com/i/chat/group_join/g2128807519183372314/UwTcA33rXu", platform: "x", kind: "group", official: false },
    { name: "The Shit Storm", url: "https://x.com/i/chat/group_join/g2117310601877926139/VdVb3r354E", platform: "x", kind: "group", official: false },
    { name: "Pulse Beats", url: "https://x.com/i/chat/group_join/g2129401453982982628/F13zMUv3KJ", platform: "x", kind: "group", official: false, topic: "gaming" },
    { name: "Producer Desk", url: "https://x.com/i/chat/group_join/g2129401685277913402/0yPx307QcP", platform: "x", kind: "group", official: false, topic: "music" },
    { name: "Pulse Gamers", url: "https://x.com/i/chat/group_join/g2129401849497469251/Q7CBiV60U3", platform: "x", kind: "group", official: false, topic: "offtopic" },
    { name: "Squad Up", url: "https://x.com/i/chat/group_join/g2129402258123288817/9YNFGUjqy1", platform: "x", kind: "group", official: false, topic: "gaming" },
    { name: "Pulse Food", url: "https://x.com/i/chat/group_join/g2129403229243126226/WRsXfY28Y5", platform: "x", kind: "group", official: false, topic: "food" },
  ];

  function platformLabel(p) {
    if (p === "telegram") return "Telegram";
    if (p === "reddit") return "Reddit";
    if (p === "x") return "X";
    return p || "link";
  }

  function topicLabel(t) {
    if (t === "music") return "Music";
    if (t === "gaming") return "Gaming";
    if (t === "food") return "Food";
    if (t === "memes") return "Memes";
    if (t === "offtopic") return "Off Topic";
    return "";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  function render(rooms) {
    if (!rooms.length) {
      wall.innerHTML = `<p class="ghost">No links yet.</p>`;
      return;
    }

    const buckets = new Map();
    for (const room of rooms) {
      const title = sectionTitle(room);
      if (!buckets.has(title)) buckets.set(title, []);
      buckets.get(title).push(room);
    }

    const titles = [...buckets.keys()].sort((a, b) => sectionOrder(a) - sectionOrder(b));
    const parts = [];

    for (const title of titles) {
      const items = buckets.get(title);
      parts.push(`<section class="section"><h2>${escapeHtml(title)}</h2><div class="grid">`);
      for (const c of items) {
        const off = c.official ? `<span class="pill official">Official</span>` : "";
        const topic = topicLabel(c.topic);
        const topicPill = topic ? `<span class="pill topic ${escapeHtml(c.topic)}">${escapeHtml(topic)}</span>` : "";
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
            )}</span>${kind}${topicPill}${off}</span>` +
            `</a>`
        );
      }
      parts.push(`</div></section>`);
    }

    wall.innerHTML = parts.join("");
  }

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
      render(data.rooms);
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
        }))
      : [];
    render(fromSocial.length ? fromSocial : FALLBACK_X.slice());
  }

  load().catch(() => render(FALLBACK_X.slice()));
})();
