/** Support FAQ + disclaimer for Hex Clout desk. */
(() => {
  const DISCLAIMER =
    "Hex Clout is an unofficial educational HEX desk. Not financial advice. Not affiliated with HEX or PulseChain.";

  const FAQS = [
    {
      q: "What is Hex Clout?",
      a: "An unofficial starter desk for HEX: short onboarding tour, portfolio bag reads, and market/stake shells. Fresh code under the Hex Clout brand.",
    },
    {
      q: "Which numbers are live?",
      a: "Portfolio → Read live pulls PulseChain and Ethereum HEX balances and open stakes from your configured RPC (defaults: publicnode). Spot tiles are tagged live or sketch. Demo bag and Import are labeled and are not live chain reads. Market → Refresh prices uses DexScreener when CORS allows.",
    },
    {
      q: "Do you custody funds?",
      a: "No. Hex Clout never holds keys or moves assets. Wallet connect (if used) only requests account access for read-only bag views.",
    },
    {
      q: "Is this financial advice?",
      a: "No. Content is educational UI only. You are responsible for your own research and decisions.",
    },
    {
      q: "What RPC does Read live use?",
      a: "Defaults are pulsechain.publicnode.com and ethereum.publicnode.com. Settings → Custom RPC can override (HTTPS or loopback HTTP). Calls are view-only: balanceOf, stakeCount, stakeLists, currentDay, eth_getBalance.",
    },
    {
      q: "What does wallet connect do?",
      a: "It asks an injected wallet for accounts only. No transactions, no token approvals, no signing beyond eth_requestAccounts.",
    },
    {
      q: "How does Read live work?",
      a: "Paste a 0x address (or connect a wallet), then Read live. Hex Clout fetches HEX liquid balances and open stakes on Pulse and ETH, then paints the portfolio donut with pHEX/eHEX spots when priced.",
    },
    {
      q: "Privacy — what leaves my browser?",
      a: "Read live sends your watch address to the RPC hosts you configured (defaults: publicnode). Market refresh may call DexScreener. Google Fonts load from Google when online. The ihelpmaybe footer may record an anonymous visit when footer.js loads. Preferences use localStorage keys hexclout.addr, hexclout.wallet, and hexclout.rpc — no account server.",
    },
    {
      q: "Which RPC hosts are used?",
      a: "Defaults: pulsechain.publicnode.com and ethereum.publicnode.com. Override in Settings → Custom RPC. Active hosts appear in the Portfolio live note after a read. Third-party endpoints are not operated by Hex Clout.",
    },
    {
      q: "Can I import or export stakes?",
      a: "Yes. Portfolio → Export downloads a JSON snapshot of the current bag. Import loads that file (or a compatible stakes array) and labels the face as an imported snapshot — not a live RPC refresh. Not a wallet backup; no keys.",
    },
    {
      q: "Why do I see only some stakes?",
      a: "Each chain loads at most 40 open stakes per address for responsiveness. If you have more, the bag is marked truncated — use a block explorer for the full list.",
    },
  ];

  window.PrimerSupport = window.HexCloutSupport = {
    DISCLAIMER,
    listFaqs() {
      return FAQS.slice();
    },
    getDisclaimer() {
      return DISCLAIMER;
    },
  };
})();
