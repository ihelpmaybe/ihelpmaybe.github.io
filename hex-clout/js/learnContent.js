/** Learn wiki pack for Hex Clout desk. Educational only — not financial advice. */
(() => {
  const NFA =
    "Not financial, tax, or legal advice. Do your own research before you act.";

  const ARTICLES = {
    hex: {
      id: "hex",
      title: "What is HEX?",
      mins: 8,
      sections: [
        {
          h: "Certificate, not a mystery coin",
          body: "HEX is an on-chain staking certificate. You can hold it liquid in a wallet or lock it into stakes for a chosen length.\n\nThe contract keeps the rules in code: how stakes open, how share weight is assigned, and what early end costs look like.",
        },
        {
          h: "Why people care about stakes",
          body: "Staking is the main verb. Longer locks can earn more share weight than short ones, all else equal.\n\nLiquid HEX can move. Staked HEX sits until maturity or an early end you choose to take.",
        },
        {
          h: "Two networks, one contract address",
          body: "The same HEX contract address appears on Ethereum and on PulseChain. Balances and stakes do not magically sync across chains — each chain is its own bag.\n\nHex Clout’s Read live path checks both when you ask.",
        },
      ],
    },
    staking: {
      id: "staking",
      title: "Staking basics",
      mins: 10,
      sections: [
        {
          h: "Amount and days",
          body: "A stake needs a HEX amount and a length in days. Those two inputs drive principal and the share math the contract uses.\n\nRead principal, T-Shares, lock day, and end day before you confirm anything on-chain.",
        },
        {
          h: "Early end is a real trade",
          body: "Ending early is allowed, but it usually costs you versus waiting for maturity.\n\nTreat “I might need the coins sooner” as a first-class risk, not a footnote.",
        },
        {
          h: "Progress is calendar math",
          body: "HEX days are UTC calendar slices from a fixed launch anchor. Progress bars are just elapsed days over stake length.\n\nStatus labels like active, mature, or ended help you sort — they are not a green light to act.",
        },
      ],
    },
    ladder: {
      id: "ladder",
      title: "Stake ladders",
      mins: 7,
      sections: [
        {
          h: "One length is a single bet",
          body: "A single max-length stake concentrates timing risk. If you need liquidity mid-way, early end is the expensive door.",
        },
        {
          h: "Split across years",
          body: "A ladder splits one bag across several end dates so some stakes mature sooner while others stay long.\n\nPercentages and rung counts are planning tools — the chain only sees the stakes you actually open.",
        },
        {
          h: "Keep the sheet honest",
          body: "Sketch APYs and T-Share estimators in Hex Clout are approximate. Live share rate and contract state win when they disagree.",
        },
      ],
    },
    trade: {
      id: "trade",
      title: "Buying safely",
      mins: 9,
      sections: [
        {
          h: "Wallet first",
          body: "You need a wallet you control before any buy path matters. Seed phrases stay offline and private.\n\nHex Clout does not custody keys and does not run checkout for you.",
        },
        {
          h: "Ramp vs swap",
          body: "Card/bank ramps and crypto swaps are different doors with different fees, KYC, and failure modes.\n\nAlways finish on the official provider page. Treat in-app menus as a map, not a payment rail.",
        },
        {
          h: "Slippage and spoof UIs",
          body: "Check pair, chain, and token address before you sign. Impersonation sites and wrong-chain sends are common failure modes.\n\n" + NFA,
        },
      ],
    },
    storage: {
      id: "storage",
      title: "Self-custody",
      mins: 6,
      sections: [
        {
          h: "Hot vs cold",
          body: "Hot wallets are convenient and more exposed. Cold or hardware setups reduce online attack surface if you use them correctly.\n\nPick a model you can actually operate under stress.",
        },
        {
          h: "Recovery drills",
          body: "A backup you have never restored is unverified. Practice recovery on a throwaway wallet before you trust a setup with size.",
        },
      ],
    },
    tax: {
      id: "tax",
      title: "Tax notes",
      mins: 5,
      sections: [
        {
          h: "Keep records",
          body: "People usually keep dates, amounts, chain, tx hashes, and fair-value notes when they move or stake.\n\nRules vary by country. This is not tax advice.",
        },
        {
          h: "Ask a professional",
          body: "If stakes, bridges, or large moves matter for your filing, talk to a qualified advisor in your jurisdiction.\n\n" + NFA,
        },
      ],
    },
    trust: {
      id: "trust",
      title: "Time and trust",
      mins: 6,
      sections: [
        {
          h: "Long locks need boring habits",
          body: "Multi-year stakes punish impatience and reward operational hygiene: backups, clear notes, and no drama signing.",
        },
        {
          h: "Verify the contract",
          body: "Trust the address and explorers you already use, not a random UI label. Hex Clout is a desk, not an authority.",
        },
      ],
    },
    pulse: {
      id: "pulse",
      title: "PulseChain context",
      mins: 7,
      sections: [
        {
          h: "Separate bag",
          body: "PulseChain is its own network. HEX there is not the same balance as Ethereum HEX even when the contract address matches.",
        },
        {
          h: "Fees and tooling",
          body: "Fees, explorers, and bridges differ from Ethereum mainnet. Confirm chain ID before you send or stake.\n\n" + NFA,
        },
      ],
    },
    selfcustody: {
      id: "selfcustody",
      title: "Advanced custody",
      mins: 8,
      sections: [
        {
          h: "Split risk",
          body: "Some operators split hot spending wallets from cold long-term stakes. Others use multisig for shared control.\n\nComplexity only helps if you can run it when things go wrong.",
        },
        {
          h: "No silent upgrades",
          body: "Prefer tools that do not silently change under you. Review updates before you accept them on machines that hold keys.",
        },
      ],
    },
  };

  const ORDER = [
    "hex",
    "staking",
    "ladder",
    "trade",
    "storage",
    "tax",
    "trust",
    "pulse",
    "selfcustody",
  ];

  window.PrimerLearn = window.HexCloutLearn = {
    NFA,
    getArticle(id) {
      return ARTICLES[id] || null;
    },
    listArticles() {
      return ORDER.map((id) => {
        const a = ARTICLES[id];
        return { id: a.id, title: a.title, mins: a.mins };
      });
    },
  };
})();
