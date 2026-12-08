/** Stake bag import / export — JSON snapshot only. Never signs. */
(() => {
  const FORMAT = "hex-clout-stakes";
  const VERSION = 1;

  function hostOf(url) {
    try {
      return new URL(url).host;
    } catch {
      return url || "—";
    }
  }

  function normalizeStake(s, fallbackChain, fallbackTag) {
    if (!s || typeof s !== "object") return null;
    const principal = Number(s.principal ?? s.hearts ?? 0);
    const tshares = Number(s.tshares ?? s.shares ?? 0);
    if (!Number.isFinite(principal) || principal < 0) return null;
    const stakedDays = Number(s.stakedDays ?? s.days ?? 0);
    const lockedDay = s.lockedDay != null ? Number(s.lockedDay) : null;
    const currentDay = s.currentDay != null ? Number(s.currentDay) : null;
    const stakeId = s.stakeId != null ? Number(s.stakeId) : null;
    const type =
      s.type ||
      (stakeId != null && Number.isFinite(stakeId) ? `Stake #${stakeId}` : "Stake");
    return {
      type: String(type).slice(0, 64),
      chain: String(s.chain || fallbackChain || "Unknown").slice(0, 32),
      tag: String(s.tag || fallbackTag || "").slice(0, 16),
      stakeId: Number.isFinite(stakeId) ? stakeId : undefined,
      principal,
      tshares: Number.isFinite(tshares) ? tshares : 0,
      days: Number.isFinite(stakedDays) ? stakedDays : 0,
      stakedDays: Number.isFinite(stakedDays) ? stakedDays : 0,
      lockedDay: Number.isFinite(lockedDay) ? lockedDay : undefined,
      currentDay: Number.isFinite(currentDay) ? currentDay : undefined,
      progress: Math.max(0, Math.min(100, Number(s.progress) || 0)),
      unlocked: Boolean(s.unlocked),
    };
  }

  function normalizeSide(side, fallbackName, fallbackTag) {
    const s = side && typeof side === "object" ? side : {};
    const stakesIn = Array.isArray(s.stakes) ? s.stakes : [];
    const stakes = stakesIn
      .map((row) => normalizeStake(row, fallbackName, fallbackTag))
      .filter(Boolean)
      .slice(0, 40);
    const liquid = Number(s.liquid) || 0;
    const native = Number(s.native) || 0;
    const stakeCount = Number(s.stakeCount);
    return {
      chain: String(s.chain || fallbackName),
      tag: String(s.tag || fallbackTag),
      rpc: typeof s.rpc === "string" ? s.rpc : undefined,
      liquid: liquid >= 0 && Number.isFinite(liquid) ? liquid : 0,
      native: native >= 0 && Number.isFinite(native) ? native : 0,
      stakeCount: Number.isFinite(stakeCount) ? stakeCount : stakes.length,
      stakes,
      truncated: Boolean(s.truncated) || stakesIn.length > stakes.length,
      currentDay: Number(s.currentDay) || 0,
      error: s.error ? String(s.error).slice(0, 200) : null,
    };
  }

  function totalsFrom(pulse, eth) {
    const staked =
      pulse.stakes.reduce((n, x) => n + x.principal, 0) +
      eth.stakes.reduce((n, x) => n + x.principal, 0);
    const liquid = pulse.liquid + eth.liquid;
    return {
      liquid,
      staked,
      hex: liquid + staked,
      stakeCount: (pulse.stakeCount || 0) + (eth.stakeCount || 0),
    };
  }

  function exportBag(bag) {
    if (!bag || typeof bag !== "object") throw new Error("No bag to export");
    const chain = window.HexCloutChain;
    const addr = String(bag.address || "").trim();
    if (chain?.isAddress && !chain.isAddress(addr)) {
      throw new Error("Bag needs a valid 0x address before export");
    }
    const meta = chain?.rpcMeta?.() || {};
    const payload = {
      format: FORMAT,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      address: addr,
      source: bag.source || "live",
      fetchedAt: bag.fetchedAt || null,
      rpc: bag.rpc || { pulse: meta.pulse, eth: meta.eth },
      pulse: bag.pulse,
      eth: bag.eth,
      totals: bag.totals || totalsFrom(bag.pulse || {}, bag.eth || {}),
      note: "Hex Clout stake snapshot. Read-only. Not a wallet backup. Not financial advice.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const short = addr.slice(2, 8) || "bag";
    const name = `hex-clout-stakes-${short}-${Date.now()}.json`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { name, bytes: blob.size };
  }

  function parseImport(text) {
    let j;
    try {
      j = JSON.parse(text);
    } catch {
      throw new Error("Import file is not valid JSON");
    }
    if (!j || typeof j !== "object") throw new Error("Import root must be an object");
    if (j.format && j.format !== FORMAT) {
      throw new Error(`Unknown format "${j.format}" — expected ${FORMAT}`);
    }
    const chain = window.HexCloutChain;
    const addr = String(j.address || "").trim();
    if (!chain?.isAddress?.(addr)) throw new Error("Import needs a valid 0x address");

    // Flat stakes[] fallback (export from other tools)
    let pulse;
    let eth;
    if (j.pulse || j.eth) {
      pulse = normalizeSide(j.pulse, "PulseChain", "pulse");
      eth = normalizeSide(j.eth, "Ethereum", "eth");
    } else if (Array.isArray(j.stakes)) {
      const all = j.stakes
        .map((row) => normalizeStake(row, "Unknown", ""))
        .filter(Boolean);
      pulse = normalizeSide(
        { stakes: all.filter((s) => s.tag === "pulse" || /pulse/i.test(s.chain)) },
        "PulseChain",
        "pulse"
      );
      eth = normalizeSide(
        { stakes: all.filter((s) => s.tag === "eth" || /eth/i.test(s.chain)) },
        "Ethereum",
        "eth"
      );
      const other = all.filter(
        (s) => !(s.tag === "pulse" || s.tag === "eth" || /pulse/i.test(s.chain) || /eth/i.test(s.chain))
      );
      other.forEach((s) => pulse.stakes.push(s));
    } else {
      throw new Error("JSON needs pulse/eth sides or a stakes array");
    }

    const totals = totalsFrom(pulse, eth);
    return {
      address: addr,
      source: "import",
      importedAt: Date.now(),
      fetchedAt: typeof j.fetchedAt === "number" ? j.fetchedAt : null,
      exportedAt: j.exportedAt || null,
      rpc: j.rpc && typeof j.rpc === "object" ? j.rpc : null,
      pulse,
      eth,
      totals,
    };
  }

  async function importFromFile(file) {
    if (!file) throw new Error("No file selected");
    if (file.size > 2_000_000) throw new Error("Import file too large (max 2MB)");
    const text = await file.text();
    return parseImport(text);
  }

  function pickFile() {
    return new Promise((resolve, reject) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.onchange = () => {
        const f = input.files && input.files[0];
        if (!f) reject(new Error("No file selected"));
        else resolve(f);
      };
      input.click();
    });
  }

  window.HexCloutStakeIo = {
    FORMAT,
    VERSION,
    exportBag,
    parseImport,
    importFromFile,
    pickFile,
    hostOf,
  };
})();
