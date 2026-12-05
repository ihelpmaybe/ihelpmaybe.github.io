/**
 * Shared Pulse tip resolve — Ed25519-verified donate.json (same rules as footer.js).
 * Host: https://ihelpmaybe.github.io/donate-resolve.js
 *
 *   const tip = await ihmbResolveDonate(); // { label, address }
 */
(function (global) {
  const HUB = "https://ihelpmaybe.github.io";
  const DONATE_URL = HUB + "/donate.json";
  const FALLBACK_ADDR = "0x64fB4919D9336a059cbD5F4428E319d0F232F64d";
  const FALLBACK_LABEL = "Donate (PLS / PulseChain)";
  const PUBKEY_B64 = "MCowBQYDK2VwAyEAL0vlzfs/pP7qrgq3K61S1MisC0YCCSTJuiOrrVXlw2w=";
  const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const SEEN_KEY = "ihmb-donate-updated";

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

  async function verifyDonateSig(v, updated, address, label, sigB64) {
    if (!global.crypto || !crypto.subtle) return false;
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

  async function ihmbResolveDonate(opts) {
    const url = (opts && opts.url) || DONATE_URL;
    const fallback = {
      label: FALLBACK_LABEL,
      address: FALLBACK_ADDR,
    };
    const ctrl = new AbortController();
    const timer = setTimeout(function () {
      ctrl.abort();
    }, 2500);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        cache: "no-store",
      });
      if (!res.ok) return fallback;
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
        return fallback;
      }
      if (!(await verifyDonateSig(v, updated, address, label, sig))) {
        return fallback;
      }
      try {
        const prev = localStorage.getItem(SEEN_KEY);
        if (!prev || updated > prev) localStorage.setItem(SEEN_KEY, updated);
      } catch (_) {}
      return { label: label, address: address };
    } catch (_) {
      return fallback;
    } finally {
      clearTimeout(timer);
    }
  }

  global.ihmbResolveDonate = ihmbResolveDonate;
  global.ihmbDonateFallback = FALLBACK_ADDR;
})(typeof globalThis !== "undefined" ? globalThis : window);
