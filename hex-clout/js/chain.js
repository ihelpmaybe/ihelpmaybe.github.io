/** Read-only HEX bag fetch — public or custom RPC. No wallet, no writes. */
(() => {
  const HEX = "0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39";
  const SELECTORS = {
    balanceOf: "0x70a08231",
    stakeCount: "0x33060d90",
    stakeLists: "0x2607443b",
    currentDay: "0x5c9302c9",
  };
  const DEFAULT_RPC = {
    pulse: "https://pulsechain.publicnode.com",
    eth: "https://ethereum.publicnode.com",
  };
  const CHAINS = {
    pulse: {
      id: 369,
      name: "PulseChain",
      rpc: DEFAULT_RPC.pulse,
      tag: "pulse",
    },
    eth: {
      id: 1,
      name: "Ethereum",
      rpc: DEFAULT_RPC.eth,
      tag: "eth",
    },
  };
  const LS_KEY = "hexclout.rpc";
  /** Serial stake cap per chain — see SECURITY.md for RPC cost. */
  const STAKE_SOFT_CEILING = 40;
  const RPC_TIMEOUT_MS = 18_000;

  function friendlyRpcError(err) {
    if (err?.name === "AbortError") {
      return "Public RPC timed out — retry in a moment or check your network.";
    }
    const msg = err?.message || String(err);
    if (/failed to fetch|networkerror|load failed|cors/i.test(msg)) {
      return "Public RPC unreachable — retry or check your network.";
    }
    if (/^RPC HTTP \d+/.test(msg)) {
      return "Public RPC returned an error — retry in a moment.";
    }
    return msg;
  }

  function fetchWithTimeout(url, options, ms = RPC_TIMEOUT_MS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(timer));
  }

  function isAddress(a) {
    return typeof a === "string" && /^0x[a-fA-F0-9]{40}$/.test(a.trim());
  }

  function isRpcUrl(u) {
    if (typeof u !== "string") return false;
    const s = u.trim();
    if (s.length < 8 || s.length > 512) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol === "https:") return true;
      if (
        parsed.protocol === "http:" &&
        (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost")
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function readOverrides() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return {};
      const j = JSON.parse(raw);
      const out = {};
      if (isRpcUrl(j.pulse)) out.pulse = j.pulse.trim();
      if (isRpcUrl(j.eth)) out.eth = j.eth.trim();
      return out;
    } catch {
      return {};
    }
  }

  function getRpc(key) {
    const o = readOverrides();
    if (key === "pulse" || key === "eth") return o[key] || DEFAULT_RPC[key];
    return { pulse: o.pulse || DEFAULT_RPC.pulse, eth: o.eth || DEFAULT_RPC.eth };
  }

  function setRpc(partial) {
    const next = { ...readOverrides() };
    if (partial.pulse != null) {
      const v = String(partial.pulse).trim();
      if (!v) delete next.pulse;
      else if (!isRpcUrl(v)) throw new Error("Pulse RPC must be https://… or http://127.0.0.1|localhost");
      else next.pulse = v;
    }
    if (partial.eth != null) {
      const v = String(partial.eth).trim();
      if (!v) delete next.eth;
      else if (!isRpcUrl(v)) throw new Error("ETH RPC must be https://… or http://127.0.0.1|localhost");
      else next.eth = v;
    }
    if (!Object.keys(next).length) localStorage.removeItem(LS_KEY);
    else localStorage.setItem(LS_KEY, JSON.stringify(next));
    return getRpc();
  }

  function resetRpc() {
    localStorage.removeItem(LS_KEY);
    return getRpc();
  }

  function rpcMeta() {
    const o = readOverrides();
    return {
      pulse: getRpc("pulse"),
      eth: getRpc("eth"),
      customPulse: Boolean(o.pulse),
      customEth: Boolean(o.eth),
      defaults: { ...DEFAULT_RPC },
    };
  }

  function padAddr(a) {
    return a.replace(/^0x/i, "").toLowerCase().padStart(64, "0");
  }

  function padUint(n) {
    return BigInt(n).toString(16).padStart(64, "0");
  }

  function word(data, i) {
    return BigInt("0x" + data.slice(2 + i * 64, 2 + (i + 1) * 64));
  }

  async function rpc(url, method, params) {
    let res;
    try {
      res = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      });
    } catch (err) {
      throw new Error(friendlyRpcError(err));
    }
    if (!res.ok) throw new Error(friendlyRpcError(new Error(`RPC HTTP ${res.status}`)));
    const body = await res.json();
    if (body.error) throw new Error(body.error.message || "RPC error");
    return body.result;
  }

  async function ethCall(url, data) {
    return rpc(url, "eth_call", [{ to: HEX, data }, "latest"]);
  }

  async function getBalance(url, address) {
    const data = SELECTORS.balanceOf + padAddr(address);
    const raw = await ethCall(url, data);
    return Number(BigInt(raw)) / 1e8;
  }

  async function getNativeBalance(url, address) {
    const raw = await rpc(url, "eth_getBalance", [address, "latest"]);
    return Number(BigInt(raw)) / 1e18;
  }

  async function getStakeCount(url, address) {
    const data = SELECTORS.stakeCount + padAddr(address);
    const raw = await ethCall(url, data);
    return Number(BigInt(raw));
  }

  async function getCurrentDay(url) {
    const raw = await ethCall(url, SELECTORS.currentDay);
    return Number(BigInt(raw));
  }

  async function getStakeAt(url, address, index) {
    const data = SELECTORS.stakeLists + padAddr(address) + padUint(index);
    const raw = await ethCall(url, data);
    if (!raw || raw === "0x" || raw.length < 2 + 64 * 6) return null;
    const stakeId = Number(word(raw, 0));
    const hearts = Number(word(raw, 1)) / 1e8;
    const shares = Number(word(raw, 2)) / 1e8;
    const lockedDay = Number(word(raw, 3));
    const stakedDays = Number(word(raw, 4));
    const unlockedDay = Number(word(raw, 5));
    return { stakeId, hearts, shares, lockedDay, stakedDays, unlockedDay };
  }

  async function loadChain(key, address) {
    const chain = CHAINS[key];
    const rpcUrl = getRpc(key);
    const out = {
      chain: chain.name,
      tag: chain.tag,
      rpc: rpcUrl,
      liquid: 0,
      native: 0,
      stakeCount: 0,
      stakes: [],
      truncated: false,
      currentDay: 0,
      error: null,
    };
    try {
      const [liquid, stakeCount, currentDay, native] = await Promise.all([
        getBalance(rpcUrl, address),
        getStakeCount(rpcUrl, address),
        getCurrentDay(rpcUrl),
        getNativeBalance(rpcUrl, address),
      ]);
      out.liquid = liquid;
      out.native = native;
      out.stakeCount = stakeCount;
      out.currentDay = currentDay;
      const take = Math.min(stakeCount, STAKE_SOFT_CEILING);
      out.truncated = stakeCount > take;
      const stakeErrors = [];
      for (let i = 0; i < take; i++) {
        try {
          const row = await getStakeAt(rpcUrl, address, i);
          if (!row) continue;
          const progressed = Math.max(0, currentDay - row.lockedDay);
          const progress = row.stakedDays
            ? Math.min(100, Math.round((progressed / row.stakedDays) * 100))
            : 0;
          out.stakes.push({
            type: `Stake #${row.stakeId}`,
            chain: chain.name,
            tag: chain.tag,
            stakeId: row.stakeId,
            principal: row.hearts,
            tshares: row.shares,
            days: row.stakedDays,
            stakedDays: row.stakedDays,
            lockedDay: row.lockedDay,
            currentDay,
            progress,
            unlocked: row.unlockedDay > 0,
          });
        } catch (err) {
          stakeErrors.push(`stake #${i}: ${friendlyRpcError(err)}`);
        }
      }
      if (stakeErrors.length && out.stakeCount > 0 && !out.stakes.length) {
        out.error = stakeErrors[0];
      } else if (stakeErrors.length) {
        out.stakePartialNote = `Some stake rows failed (${stakeErrors.length}). Listed stakes are partial.`;
      }
    } catch (err) {
      out.error = friendlyRpcError(err);
    }
    return out;
  }

  /**
   * @param {string} address
   * @returns {Promise<{address:string, pulse:object, eth:object, totals:object, source:string, rpc:object}>}
   */
  async function loadBag(address) {
    const addr = address.trim();
    if (!isAddress(addr)) throw new Error("Paste a valid 0x address");
    const meta = rpcMeta();
    const [pulse, eth] = await Promise.all([loadChain("pulse", addr), loadChain("eth", addr)]);
    const stakedPartial =
      pulse.stakes.reduce((s, x) => s + x.principal, 0) +
      eth.stakes.reduce((s, x) => s + x.principal, 0);
    const liquid = pulse.liquid + eth.liquid;
    const anyTruncated = pulse.truncated || eth.truncated;
    return {
      address: addr,
      source: "live",
      rpc: { pulse: meta.pulse, eth: meta.eth },
      pulse,
      eth,
      totals: {
        liquid,
        staked: stakedPartial,
        stakedPartial,
        stakedKnown: !anyTruncated,
        hex: liquid + stakedPartial,
        stakeCount: pulse.stakeCount + eth.stakeCount,
        stakesLoaded: pulse.stakes.length + eth.stakes.length,
        truncated: anyTruncated,
      },
      fetchedAt: Date.now(),
    };
  }

  window.PrimerChain = window.HexCloutChain = {
    isAddress,
    isRpcUrl,
    loadBag,
    getRpc,
    setRpc,
    resetRpc,
    rpcMeta,
    HEX,
    CHAINS,
    DEFAULT_RPC,
    STAKE_SOFT_CEILING,
    RPC_TIMEOUT_MS,
    RPC_HOSTS: Object.fromEntries(Object.entries(CHAINS).map(([k, c]) => [k, c.rpc])),
  };
})();
