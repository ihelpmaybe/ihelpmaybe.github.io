/** Injected-wallet read-only bridge — accounts only, no sends or signing. */
(() => {
  const STORAGE_KEY = "hexclout.wallet";
  const LEGACY_STORAGE_KEY = "primer.wallet";
  const NO_WALLET_MSG =
    "No injected wallet found. Install MetaMask (or another Web3 extension) and reload Hex Clout.";
  const SUPPORTED_CHAIN_IDS = new Set([1, 369]);

  let account = null;
  const listeners = new Set();
  const networkListeners = new Set();
  let wired = false;

  function isAddress(a) {
    return typeof a === "string" && /^0x[a-fA-F0-9]{40}$/.test(a.trim());
  }

  function normalize(addr) {
    return addr.trim().toLowerCase();
  }

  function readStored() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw || !isAddress(raw)) return null;
      const addr = normalize(raw);
      if (!localStorage.getItem(STORAGE_KEY)) localStorage.setItem(STORAGE_KEY, addr);
      return addr;
    } catch {
      return null;
    }
  }

  function persist(addr) {
    try {
      if (addr) {
        localStorage.setItem(STORAGE_KEY, addr);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } else {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch {
      /* private mode */
    }
  }

  function getInjected() {
    const eth = window.ethereum;
    if (!eth || typeof eth.request !== "function") return null;
    return eth;
  }

  function emit(next) {
    account = next;
    persist(next);
    for (const cb of listeners) {
      try {
        cb(next);
      } catch {
        /* subscriber fault */
      }
    }
  }

  function wireProvider(eth) {
    if (!eth || wired) return;
    wired = true;
    eth.on?.("accountsChanged", (accounts) => {
      const next = accounts?.[0] && isAddress(accounts[0]) ? normalize(accounts[0]) : null;
      emit(next);
    });
    eth.on?.("chainChanged", () => {
      for (const cb of networkListeners) {
        try {
          cb();
        } catch {
          /* subscriber fault */
        }
      }
      for (const cb of listeners) {
        try {
          cb(account);
        } catch {
          /* subscriber fault */
        }
      }
    });
  }

  function rejectConnect(err) {
    if (err?.code === 4001) {
      return Promise.reject(new Error("Wallet connection cancelled."));
    }
    const msg = err?.message || String(err);
    return Promise.reject(new Error(msg || NO_WALLET_MSG));
  }

  account = readStored();

  window.PrimerWallet = window.HexCloutWallet = {
    /** @returns {string|null} Last connected 0x address (lowercase) or null. */
    getAccount() {
      return account;
    },

    /**
     * Request account access via eth_requestAccounts only (read-only posture).
     * @returns {Promise<string>}
     */
    async connect() {
      const eth = getInjected();
      if (!eth) throw new Error(NO_WALLET_MSG);
      wireProvider(eth);
      try {
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        const picked = accounts?.[0];
        if (!picked || !isAddress(picked)) {
          throw new Error("Wallet returned no account.");
        }
        const addr = normalize(picked);
        emit(addr);
        return addr;
      } catch (err) {
        return rejectConnect(err);
      }
    },

    /** Clear local session; does not revoke wallet site permissions. */
    disconnect() {
      emit(null);
    },

    /**
     * @param {(address: string|null) => void} cb
     * @returns {() => void} unsubscribe
     */
    onAccountChange(cb) {
      if (typeof cb !== "function") return () => {};
      listeners.add(cb);
      const eth = getInjected();
      if (eth) wireProvider(eth);
      return () => listeners.delete(cb);
    },

    /** @returns {Promise<number|null>} EIP-155 chain id or null if unavailable. */
    async getChainId() {
      const eth = getInjected();
      if (!eth) return null;
      try {
        const raw = await eth.request({ method: "eth_chainId" });
        return Number.parseInt(String(raw), 16);
      } catch {
        return null;
      }
    },

    /** @returns {Promise<{id:number|null, supported:boolean, label:string}>} */
    async getNetworkStatus() {
      const id = await this.getChainId();
      if (id == null) {
        return {
          id: null,
          supported: false,
          unknown: true,
          label:
            "Wallet network not verified — Read live still uses public Pulse + ETH RPC, not your extension chain.",
        };
      }
      const supported = SUPPORTED_CHAIN_IDS.has(id);
      let label = `Chain ${id}`;
      if (id === 1) label = "Ethereum mainnet — bag reads still include Pulse + ETH RPC";
      else if (id === 369) label = "PulseChain — bag reads still include Pulse + ETH RPC";
      else {
        label = `Unsupported wallet chain ${id} — switch to Ethereum or PulseChain for extension alignment; bag RPC is dual-chain either way`;
      }
      return { id, supported, unknown: false, label };
    },

    /**
     * @param {() => void} cb
     * @returns {() => void}
     */
    onNetworkChange(cb) {
      if (typeof cb !== "function") return () => {};
      networkListeners.add(cb);
      const eth = getInjected();
      if (eth) wireProvider(eth);
      return () => networkListeners.delete(cb);
    },

    SUPPORTED_CHAIN_IDS,
  };

  const eth = getInjected();
  if (eth) wireProvider(eth);
})();