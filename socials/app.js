(() => {
  const wall = document.getElementById("wall");
  const ROOM_URLS = [new URL("./rooms.json?v=49", location.href).href];
  const THEME_KEY = "socials-theme";
  const THEMES = {
    pulse: {
      mark: "./assets/pulsechain.png",
      eyebrow: "PulseChain",
      label: "Switch to HEX theme",
    },
    hex: {
      mark: "./assets/hex-mark.png",
      eyebrow: "HEX",
      label: "Switch to PulseChain theme",
    },
  };
  const SOCIAL_URLS = [
    new URL("../social.json", location.href).href,
    "https://ihelpmaybe.github.io/social.json",
  ];

  const FALLBACK_X = [
    { name: "PulseChain Garden / Memes", url: "https://x.com/i/chat/group_join/g2127176217011081329/m8yWmOujV3", platform: "x", kind: "group", official: false, icon: "./assets/icon-garden.png" },
    { name: "FreeRH", url: "https://x.com/i/chat/group_join/g2125741445747494981/r6ANZlu5sE", platform: "x", kind: "group", official: false, icon: "./assets/icon-freerh.png" },
    { name: "Pulsechain Signal Boost", url: "https://x.com/i/chat/group_join/g2126610624226767255/WDvTaofN9q", platform: "x", kind: "group", official: false, icon: "./assets/pulse-signal-boost.jpg" },
    { name: "PumpTires", url: "https://x.com/i/chat/group_join/g2128807271773905403/hG8NJzMRK2", platform: "x", kind: "group", official: false, icon: "./assets/pumptires-mark.png" },
    { name: "PulseChain", url: "https://x.com/i/chat/group_join/g2128807375431950761/NxX5EdDV06", platform: "x", kind: "group", official: false, icon: "./assets/pulsechain-chip.png" },
    { name: "Hexico", url: "https://x.com/i/chat/group_join/g2128807519183372314/UwTcA33rXu", platform: "x", kind: "group", official: false, icon: "./assets/hex-chip.png" },
    { name: "The Shit Storm", url: "https://x.com/i/chat/group_join/g2117310601877926139/VdVb3r354E", platform: "x", kind: "group", official: false, icon: "./assets/icon-storm.png" },
    { name: "Pulse Gaming", url: "https://x.com/i/chat/group_join/g2129401453982982628/F13zMUv3KJ", platform: "x", kind: "group", official: false, icon: "./assets/pulse-gaming.jpg" },
    { name: "Pulse Music", url: "https://x.com/i/chat/group_join/g2129401685277913402/0yPx307QcP", platform: "x", kind: "group", official: false, icon: "./assets/pulse-music.jpg" },
    { name: "Off Topic", url: "https://x.com/i/chat/group_join/g2129401849497469251/Q7CBiV60U3", platform: "x", kind: "group", official: false, icon: "./assets/icon-offtopic.png" },
    { name: "Pulse Spam", url: "https://x.com/i/chat/group_join/g2129402124023029949/hmK0oB46CH", platform: "x", kind: "group", official: false, icon: "./assets/icon-spam.png" },
    { name: "Squad Up", url: "https://x.com/i/chat/group_join/g2129402258123288817/9YNFGUjqy1", platform: "x", kind: "group", official: false, icon: "./assets/icon-squad.png" },
    { name: "Pulse Charts", url: "https://x.com/i/chat/group_join/g2129417600329523460/mhXVd72tj5", platform: "x", kind: "group", official: false, icon: "./assets/icon-charts.png" },
  ];

  function platformLabel(p) {
    if (p === "telegram") return "Telegram";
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

  function sectionTitle(room) {
    if (room.platform === "x" && room.kind === "group") return "X Group Chats";
    if (room.platform === "x" && room.kind === "profile") return "X Accounts";
    if (room.platform === "reddit") return "Reddit";
    if (room.group === "Languages") return "Languages";
    if (room.official) return "Official";
    return "Community";
  }

  function sectionOrder(title) {
    const order = ["X Group Chats", "X Accounts", "Official", "Languages", "Reddit", "Community"];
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
        const star = c.official
          ? `<span class="star" title="Official" aria-label="Official">★</span>`
          : "";
        const kind =
          c.platform === "x" && c.kind === "profile"
            ? `<span class="pill">Account</span>`
            : c.platform === "x" && c.kind === "group"
              ? `<span class="pill">Group</span>`
              : "";
        const icon = c.icon
          ? `<img class="logo" src="${escapeHtml(c.icon)}" alt="" width="48" height="48" loading="lazy" decoding="async" />`
          : "";
        const xGroup =
          c.platform === "x" && c.kind === "group" ? " is-x-group" : "";
        parts.push(
          `<a class="chat${c.icon ? " has-logo" : ""}${c.official ? " is-official" : ""}${xGroup}" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">` +
            `<span class="chat-fill" aria-hidden="true"><span class="chat-fill-wave"></span></span>` +
            star +
            `<span class="chat-face">` +
            icon +
            `<span class="body"><span class="name">${escapeHtml(c.name)}</span>` +
            `<span class="row"><span class="pill ${escapeHtml(c.platform)}">${platformLabel(
              c.platform
            )}</span>${kind}</span></span>` +
            `</span></a>`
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

  function applyTheme(theme) {
    const next = theme === "hex" ? "hex" : "pulse";
    const cfg = THEMES[next];
    document.documentElement.setAttribute("data-theme", next);
    const mark = document.getElementById("theme-mark");
    const btn = document.getElementById("theme-toggle");
    const eyebrow = document.getElementById("theme-eyebrow");
    if (mark) mark.src = cfg.mark;
    if (eyebrow) eyebrow.textContent = cfg.eyebrow;
    if (btn) {
      btn.setAttribute("aria-pressed", next === "hex" ? "true" : "false");
      btn.setAttribute("aria-label", cfg.label);
      btn.title = cfg.label;
    }
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
  }

  function initTheme() {
    let saved = "pulse";
    try {
      saved = localStorage.getItem(THEME_KEY) || "pulse";
    } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "hex" ? "hex" : "pulse";
      applyTheme(cur === "hex" ? "pulse" : "hex");
    });
  }

  initTheme();
  load().catch(() => render(FALLBACK_X.slice()));
})();
