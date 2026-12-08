/** Demo data only — fabricated for Hex Clout lab UI. Not live market truth. */
window.SAMPLE = {
  user: { wallet: "0xAB12…3F4D", ens: "moonbeam.pls" },
  prices: {
    hexUSD: 0.0093,
    hexUSDChange: 4.8,
    ehexUSD: 0.0051,
    ehexUSDChange: -2.38,
    plsUSD: 0.000061,
    plsUSDChange: 1.21,
    plsxUSD: 0.000035,
    plsxUSDChange: 0.84,
    incUSD: 18.42,
    incUSDChange: 3.1,
  },
  portfolio: {
    networthUSD: 1352640,
    networthDelta24h: 2.4,
    breakdown: [
      { name: "eHEX Stakes", color: "#ff4a2b", usd: 612000, pct: 45.3 },
      { name: "pHEX Stakes", color: "#d92cb0", usd: 421000, pct: 31.1 },
      { name: "PLSX", color: "#7a3bff", usd: 142800, pct: 10.6 },
      { name: "PLS", color: "#45a7ff", usd: 86200, pct: 6.4 },
      { name: "DECI", color: "#f48a1f", usd: 55400, pct: 4.1 },
      { name: "INC", color: "#1ed760", usd: 35240, pct: 2.6 },
    ],
    totals: { hex: 130106781, ehex: 78400000, phex: 51706781 },
    stakeYield24h: 972068,
  },
  assets: [
    { sym: "PLS", name: "Pulse", bal: 1480000000, usd: 90280 },
    { sym: "PLSX", name: "PulseX", bal: 5400000000, usd: 189000 },
    { sym: "INC", name: "Incentive", bal: 6.21, usd: 114.39 },
    { sym: "DECI", name: "DECI maxi HSI", bal: 14200, usd: 55400 },
  ],
  stakes: [
    {
      type: "Native HEX",
      chain: "PulseChain",
      principal: 12000000,
      tshares: 142.3,
      startDate: "24 Dec 2023",
      endDate: "23 Dec 2024",
      progress: 78,
      days: 365,
    },
    {
      type: "Native HEX",
      chain: "Ethereum",
      principal: 5400000,
      tshares: 61.7,
      startDate: "05 Nov 2023",
      endDate: "01 Jun 2025",
      progress: 42,
      days: 574,
    },
    {
      type: "HSI",
      chain: "PulseChain",
      principal: 28000000,
      tshares: 320.1,
      startDate: "12 Mar 2024",
      endDate: "21 Sep 2028",
      progress: 18,
      days: 1654,
    },
    {
      type: "Native HEX",
      chain: "PulseChain",
      principal: 3200000,
      tshares: 39.8,
      startDate: "02 Feb 2024",
      endDate: "10 Feb 2026",
      progress: 56,
      days: 740,
    },
  ],
  league: {
    yourTshares: 4710,
    tier: "Shark",
    tiers: [
      { name: "Turtles", icon: "🐢", min: 100215, count: 17, color: "#7a3bff" },
      { name: "Crabs", icon: "🦀", min: 10021, count: 82, color: "#f48a1f" },
      { name: "Sharks", icon: "🦈", min: 1002, count: 880, color: "#45a7ff" },
      { name: "Squids", icon: "🦑", min: 100, count: 4376, color: "#d92cb0" },
      { name: "Stars", icon: "⭐", min: 10, count: 16089, color: "#ffd23f" },
      { name: "Octos", icon: "🐙", min: 1, count: 38359, color: "#1ed760" },
      { name: "Shrimp", icon: "🦐", min: 0.1, count: 37591, color: "#ff4a2b" },
      { name: "Plankton", icon: "🟢", min: 0.01, count: 30690, color: "#5a8b5a" },
    ],
  },
  marketChart: (() => {
    const days = 180;
    const out = [];
    let p = 0.004;
    const now = Date.now();
    for (let i = 0; i < days; i++) {
      const noise = 1 + (Math.sin(i / 9) + Math.sin(i / 19) * 0.5) * 0.03 + (Math.random() - 0.5) * 0.04;
      p = Math.max(0.001, p * (1.004 * noise));
      if (i === 60) p *= 0.72;
      if (i === 120) p *= 1.18;
      out.push({ t: now - (days - i) * 86400000, p });
    }
    out[days - 1].p = 0.0093;
    return out;
  })(),
  ladder: [
    { y: 1, pct: 10, tshares: 4.2 },
    { y: 2, pct: 15, tshares: 13.1 },
    { y: 3, pct: 20, tshares: 26.8 },
    { y: 4, pct: 20, tshares: 38.4 },
    { y: 5, pct: 15, tshares: 36.9 },
    { y: 6, pct: 10, tshares: 29.7 },
    { y: 7, pct: 6, tshares: 21.0 },
    { y: 8, pct: 4, tshares: 16.8 },
  ],
  news: [
    { title: "PulseX V3 quietly ships concentrated liquidity", src: "PulseChain.com", ago: "2h", cat: "Ecosystem" },
    { title: "HEX endstaker incentive proposal hits 92% approval", src: "Hedron Forum", ago: "5h", cat: "Governance" },
    { title: "Validator count crosses 16,000 — fees keep falling", src: "DexBase", ago: "9h", cat: "Network" },
    { title: "Maxi token rotation: TRIO reaches midway redemption", src: "HexDailyStats", ago: "1d", cat: "Maxi" },
    { title: "Mining nodes return to >10k uptime after patch v1.3", src: "PulseTeam Blog", ago: "1d", cat: "Mining" },
    { title: "Community stake ladder playbook gains traction", src: "CommunityPodcast", ago: "2d", cat: "Culture" },
  ],
  ramps: [
    {
      name: "ChangeNOW",
      note: "No KYC up to €700, EUR/USD, SEPA",
      fee: "0.9%",
      est: "~5 min",
      url: "https://changenow.io/",
    },
    {
      name: "Transak",
      note: "KYC required, EUR/USD, card + bank",
      fee: "2.1%",
      est: "~3 min",
      url: "https://global.transak.com/",
    },
    {
      name: "Ramp Network",
      note: "EUR/USD/GBP, SEPA & open banking",
      fee: "1.8%",
      est: "~5 min",
      url: "https://ramp.network/",
    },
    {
      name: "LetsExchange",
      note: "Crypto → HEX swap, no KYC",
      fee: "0.5%",
      est: "~2 min",
      url: "https://letsexchange.io/",
    },
  ],
  whales: [
    { addr: "0x4fbB…D314", tshares: 12480.2, totalHEX: 920000000, lastMove: "2h" },
    { addr: "0x91Aa…12C0", tshares: 9801.4, totalHEX: 710000000, lastMove: "6h" },
    { addr: "0x22eF…88A1", tshares: 6402.0, totalHEX: 401000000, lastMove: "1d" },
    { addr: "0x77Cc…0912", tshares: 5104.8, totalHEX: 288000000, lastMove: "2d" },
  ],
  learn: [
    { id: "hex", title: "What is HEX?", mins: 8, blurb: "Certificate, supply schedule, and why stakes exist." },
    { id: "staking", title: "Staking basics", mins: 10, blurb: "Length, T-Shares, early end penalties — plain English." },
    { id: "ladder", title: "Stake ladders", mins: 7, blurb: "Split length risk across a schedule instead of one bet." },
    { id: "trade", title: "Buying safely", mins: 9, blurb: "Wallet setup, slip, and how not to get wrecked on day one." },
    { id: "storage", title: "Self-custody", mins: 6, blurb: "Hot vs cold, seed rules, and recovery drills." },
    { id: "tax", title: "Tax notes", mins: 5, blurb: "Not advice — what records people usually keep." },
  ],
  tour: [
    { title: "HEX", mins: "10 min", body: "HEX is an on-chain staking certificate. Hold it liquid or lock it into stakes for a chosen length." },
    { title: "Staking", mins: "10 min", body: "Longer stakes can earn more share weight. Ending early usually costs you. Read the stake before you act." },
    { title: "Buy", mins: "10-20 min", body: "Buying is its own path — wallet, ramp or swap, then HEX in the bag. Hex Clout shows the route; you stay in control." },
    { title: "Stake", mins: "5 min", body: "Pick amount and days. Track principal, T-Shares, and end date before you confirm anything on-chain." },
    { title: "Hex Clout", mins: "1 min", body: "Tour first, then portfolio and market. Unofficial starter desk — Hex Clout brand, fresh code, demo data in this lab." },
  ],
  support: [
    { q: "What is Hex Clout?", a: "An unofficial HEX starter desk: short tour, portfolio reads, and market/stake shells. Educational UI only." },
    { q: "Are these numbers live?", a: "Portfolio can Read live for Pulse + ETH HEX balances and stakes via public RPC. USD prices and other desks may still be demo." },
    { q: "Do you custody funds?", a: "No. Hex Clout does not hold keys or move assets." },
    { q: "Is this financial advice?", a: "No. Educational UI only." },
  ],
};
