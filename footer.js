/**
 * Shared ihelpmaybe footer — tip jar + Hub + Surveys + Chats + X.
 * Host: https://ihelpmaybe.github.io/footer.js (+ footer.css)
 *
 * Use:
 *   <div id="ihmb-footer"></div>
 *   <link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css" />
 *   <script src="https://ihelpmaybe.github.io/footer.js" defer></script>
 *
 * Or set data-ihmb-footer on <body> to auto-append a mount.
 */
(function () {
  const HUB = "https://ihelpmaybe.github.io";
  const DONATE_URL = HUB + "/donate.json";
  const SOCIAL_URL = HUB + "/social.json";
  const FALLBACK_ADDR = "0x64fB4919D9336a059cbD5F4428E319d0F232F64d";
  const FALLBACK_LABEL = "Donate (PLS / PulseChain)";
  const FALLBACK_SURVEYS = HUB + "/surveys/";
  const FALLBACK_X = "https://x.com/StakeHEX5555";
  const FALLBACK_CHATS = [
    { name: "PulseChain Garden", href: "https://x.com/i/chat/group_join/g2127176217011081329/m8yWmOujV3" },
    { name: "FreeRH", href: "https://x.com/i/chat/group_join/g2125741445747494981/r6ANZlu5sE" },
    { name: "Pulsechain Signal Boost", href: "https://x.com/i/chat/group_join/g2126610624226767255/WDvTaofN9q" },
    { name: "PumpTires", href: "https://x.com/i/chat/group_join/g2128807271773905403/hG8NJzMRK2" },
    { name: "PulseChain", href: "https://x.com/i/chat/group_join/g2128807375431950761/NxX5EdDV06" },
    { name: "Hexico", href: "https://x.com/i/chat/group_join/g2128807519183372314/UwTcA33rXu" },
  ];
  const PUBKEY_B64 = "MCowBQYDK2VwAyEAL0vlzfs/pP7qrgq3K61S1MisC0YCCSTJuiOrrVXlw2w=";
  const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const CHAT_RE = /^https:\/\/x\.com\/i\/chat\/group_join\/[A-Za-z0-9/_-]+$/i;
  const SEEN_KEY = "ihmb-donate-updated";

  function shortAddr(addr) {
    if (!addr || addr.length < 12) return addr || "—";
    return addr.slice(0, 6) + "…" + addr.slice(-4);
  }

  function b64ToU8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function dateOk(updated) {
    if (!DATE_RE.test(updated)) return false;
    const t = Date.parse(updated + "T00:00:00Z");
    if (!Number.isFinite(t) || t > Date.now() + 2 * 86_400_000) return false;
    try {
      const prev = localStorage.getItem(SEEN_KEY);
      if (prev && updated < prev) return false;
    } catch (_) {}
    return true;
  }

  function cleanChats(list) {
    if (!Array.isArray(list)) return FALLBACK_CHATS.slice();
    const out = [];
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const name = String(item.name || "").trim();
      const href = String(item.href || "").trim();
      if (!name || !CHAT_RE.test(href)) continue;
      out.push({ name: name, href: href });
    }
    return out.length ? out : FALLBACK_CHATS.slice();
  }

  async function verifyDonateSig(v, updated, address, label, sigB64) {
    if (!globalThis.crypto || !crypto.subtle) return false;
    try {
      const key = await crypto.subtle.importKey(
        "spki",
        b64ToU8(PUBKEY_B64),
        { name: "Ed25519" },
        false,
        ["verify"]
      );
      const msg = new TextEncoder().encode(
        "v" + v + "\n" + updated + "\n" + address.toLowerCase() + "\n" + label
      );
      return crypto.subtle.verify("Ed25519", key, b64ToU8(sigB64), msg);
    } catch (_) {
      return false;
    }
  }

  async function resolveDonate() {
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, 2500);
    try {
      const res = await fetch(DONATE_URL, {
        signal: ctrl.signal,
        cache: "no-store",
      });
      if (!res.ok) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      const data = await res.json();
      const v = Number(data && data.v != null ? data.v : 0);
      const updated = String((data && data.updated) || "");
      const sig = String((data && data.sig) || "");
      const address =
        (data && data.pulse && data.pulse.address) ||
        (data && data.address) ||
        "";
      const label =
        (data && data.pulse && data.pulse.label) ||
        (data && data.label) ||
        FALLBACK_LABEL;
      if (v !== 1 || !sig || !ADDR_RE.test(address) || !dateOk(updated)) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      if (!(await verifyDonateSig(v, updated, address, label, sig))) {
        return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
      }
      try {
        const prev = localStorage.getItem(SEEN_KEY);
        if (!prev || updated > prev) localStorage.setItem(SEEN_KEY, updated);
      } catch (_) {}
      return { label: label, address: address };
    } catch (_) {
      return { label: FALLBACK_LABEL, address: FALLBACK_ADDR };
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveSocial() {
    try {
      const res = await fetch(SOCIAL_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("social");
      const data = await res.json();
      return {
        hub: (data && data.hub) || HUB + "/",
        surveys: (data && data.surveys) || FALLBACK_SURVEYS,
        xUrl: (data && data.x && data.x.url) || FALLBACK_X,
        xHandle: (data && data.x && data.x.handle) || "@StakeHEX5555",
        chats: cleanChats(data && data.groupChats),
      };
    } catch (_) {
      return {
        hub: HUB + "/",
        surveys: FALLBACK_SURVEYS,
        xUrl: FALLBACK_X,
        xHandle: "@StakeHEX5555",
        chats: FALLBACK_CHATS.slice(),
      };
    }
  }

  function ensureCss() {
    if (document.getElementById("ihmb-footer-css")) return;
    const link = document.createElement("link");
    link.id = "ihmb-footer-css";
    link.rel = "stylesheet";
    link.href = HUB + "/footer.css?v=3";
    document.head.appendChild(link);
  }

  function mountEl() {
    let el = document.getElementById("ihmb-footer");
    if (el) return el;
    if (document.body && document.body.hasAttribute("data-ihmb-footer")) {
      el = document.createElement("div");
      el.id = "ihmb-footer";
      document.body.appendChild(el);
      return el;
    }
    return null;
  }

  function wantsDonate(root) {
    if (!root) return true;
    if (root.hasAttribute("data-ihmb-no-donate")) return false;
    if (document.body && document.body.hasAttribute("data-ihmb-no-donate")) return false;
    return true;
  }

  function fillChats(panel, chats) {
    if (!panel) return;
    panel.replaceChildren();
    for (const room of chats || []) {
      const a = document.createElement("a");
      a.className = "ihmb-footer-chat";
      a.href = room.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = room.name;
      panel.appendChild(a);
    }
  }

  async function paint(root) {
    ensureCss();
    const showDonate = wantsDonate(root);
    const social = await resolveSocial();
    const tip = showDonate ? await resolveDonate() : null;
    root.className = "ihmb-footer";
    root.setAttribute("role", "contentinfo");
    root.innerHTML =
      (showDonate
        ? '<span class="ihmb-footer-label"></span>' +
          '<code class="ihmb-footer-addr"></code>' +
          '<button type="button" class="ihmb-footer-copy">Copy</button>'
        : "") +
      '<a class="ihmb-footer-link ihmb-footer-hub" rel="noopener">Hub</a>' +
      '<a class="ihmb-footer-link ihmb-footer-surveys" rel="noopener">Surveys</a>' +
      '<details class="ihmb-footer-chats">' +
      '<summary class="ihmb-footer-chats-sum">Chats</summary>' +
      '<div class="ihmb-footer-chats-panel" role="list"></div>' +
      "</details>" +
      '<a class="ihmb-footer-link ihmb-footer-x" target="_blank" rel="noopener noreferrer">X</a>';

    const hubA = root.querySelector(".ihmb-footer-hub");
    const surveysA = root.querySelector(".ihmb-footer-surveys");
    const xA = root.querySelector(".ihmb-footer-x");
    const chatsPanel = root.querySelector(".ihmb-footer-chats-panel");

    hubA.href = (social && social.hub) || HUB + "/";
    surveysA.href = social.surveys;
    xA.href = social.xUrl;
    xA.textContent = "X";
    xA.setAttribute("title", social.xHandle);
    fillChats(chatsPanel, social.chats);

    if (!showDonate || !tip) return;

    const labelEl = root.querySelector(".ihmb-footer-label");
    const addrEl = root.querySelector(".ihmb-footer-addr");
    const copyBtn = root.querySelector(".ihmb-footer-copy");
    labelEl.textContent = tip.label;
    addrEl.textContent = shortAddr(tip.address);
    addrEl.setAttribute("title", tip.address);
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(tip.address).then(
        function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = "Copy";
          }, 1600);
        },
        function () {}
      );
    });
  }

  function boot() {
    const root = mountEl();
    if (!root) return;
    paint(root);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.ihmbFooter = { refresh: boot };
})();
