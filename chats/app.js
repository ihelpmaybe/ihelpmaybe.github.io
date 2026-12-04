(() => {
  const wall = document.getElementById("wall");
  const SOCIAL_URLS = [
    new URL("../social.json", location.href).href,
    "https://ihelpmaybe.github.io/social.json",
  ];
  const CHAT_RE = /^https:\/\/x\.com\/i\/chat\/group_join\/[A-Za-z0-9/_-]+$/i;
  const FALLBACK = [
    { name: "PulseChain Garden", href: "https://x.com/i/chat/group_join/g2127176217011081329/m8yWmOujV3" },
    { name: "FreeRH", href: "https://x.com/i/chat/group_join/g2125741445747494981/r6ANZlu5sE" },
    { name: "Pulsechain Signal Boost", href: "https://x.com/i/chat/group_join/g2126610624226767255/WDvTaofN9q" },
    { name: "PumpTires", href: "https://x.com/i/chat/group_join/g2128807271773905403/hG8NJzMRK2" },
    { name: "PulseChain", href: "https://x.com/i/chat/group_join/g2128807375431950761/NxX5EdDV06" },
    { name: "Hexico", href: "https://x.com/i/chat/group_join/g2128807519183372314/UwTcA33rXu" },
    { name: "The Shit Storm", href: "https://x.com/i/chat/group_join/g2117310601877926139/VdVb3r354E" },
  ];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clean(list) {
    if (!Array.isArray(list)) return FALLBACK.slice();
    const out = [];
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const name = String(item.name || "").trim();
      const href = String(item.href || "").trim();
      if (!name || !CHAT_RE.test(href)) continue;
      out.push({ name, href });
    }
    return out.length ? out : FALLBACK.slice();
  }

  function render(chats) {
    const cards = chats
      .map(
        (c) =>
          `<a class="chat" href="${escapeHtml(c.href)}" target="_blank" rel="noopener noreferrer">` +
          `<span class="name">${escapeHtml(c.name)}</span>` +
          `<span class="row"><span class="pill x">X</span><span>Join group</span></span>` +
          `</a>`
      )
      .join("");

    wall.innerHTML =
      `<section class="section">` +
      `<h2>X group chats · ${chats.length}</h2>` +
      `<div class="grid">${cards}</div>` +
      `</section>`;
  }

  async function loadSocial() {
    for (const url of SOCIAL_URLS) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        return clean(data && data.groupChats);
      } catch (_) {}
    }
    return FALLBACK.slice();
  }

  loadSocial()
    .then(render)
    .catch(() => render(FALLBACK.slice()));
})();
