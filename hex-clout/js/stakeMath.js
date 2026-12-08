/**
 * Primer stake desk math — vanilla sketch only.
 * NOT on-chain or consensus truth. Confirm stakes via contract / official tools before acting.
 */
(() => {
  const MAX_STAKE_DAYS = 5555;
  const HEARTS_PER_HEX = 1e8;
  /** Typical ballpark for global shareRate; override when live globalInfo is wired */
  const DEFAULT_SHARE_RATE = 567_000;
  /** Calibrates sketch so ~10k HEX @ max days lands near demo desk scale (~1 T-Share) */
  const TSHARE_CALIBRATION = 497.35;

  /** Community ladder playbook weights (sum 100) — years 1…8 */
  const DEFAULT_LADDER_PCTS = [10, 15, 20, 20, 15, 10, 6, 4];

  const APPROXIMATE_NOTICE =
    "Approximate desk sketch — LPB curve and share rate are simplified. Not a substitute for on-chain stake quotes.";

  function clampDays(days) {
    const n = Math.floor(Number(days) || 0);
    if (n < 1) return 1;
    if (n > MAX_STAKE_DAYS) return MAX_STAKE_DAYS;
    return n;
  }

  /** Longer-pays-better bonus in basis points (HEX-shaped ramp, not the contract lookup table). */
  function lpbSketchBips(days) {
    const d = clampDays(days);
    const maxBips = 18_200;
    return Math.round((d / MAX_STAKE_DAYS) * maxBips);
  }

  /**
   * Sketch T-Share weight from HEX amount, stake length, and optional share rate.
   * @param {{ hexAmount: number, days: number, shareRate?: number }} opts
   * @returns {{ tshares: number, hexAmount: number, days: number, shareRate: number, lpbBips: number, approximate: true, notice: string }}
   */
  function estimateTShares({ hexAmount, days, shareRate }) {
    const hex = Math.max(0, Number(hexAmount) || 0);
    const d = clampDays(days);
    const rate =
      shareRate != null && Number(shareRate) > 0 ? Number(shareRate) : DEFAULT_SHARE_RATE;
    const lpb = lpbSketchBips(d);
    const numerator = hex * (10_000 + lpb);
    const denominator = rate * TSHARE_CALIBRATION;
    const tshares = denominator > 0 ? numerator / denominator : 0;

    return {
      tshares,
      hexAmount: hex,
      days: d,
      shareRate: rate,
      lpbBips: lpb,
      approximate: true,
      notice: APPROXIMATE_NOTICE,
    };
  }

  /**
   * Calendar maturity from today + stake days (UTC calendar add).
   * @param {number} days
   * @returns {string} ISO 8601 date (YYYY-MM-DD)
   */
  function estimateMaturityDate(days) {
    const d = Math.max(0, Math.floor(Number(days) || 0));
    const end = new Date();
    end.setUTCDate(end.getUTCDate() + d);
    return end.toISOString().slice(0, 10);
  }

  /**
   * Demo APY curve used on the stake desk (illustrative, not protocol yield).
   * @param {number} days
   * @returns {number} percent, one decimal
   */
  function estimateSketchApy(days) {
    const d = clampDays(days);
    return Math.round((8 + (d / MAX_STAKE_DAYS) * 12) * 10) / 10;
  }

  function normalizeLadderPcts(rungs) {
    const n = Math.max(1, Math.min(20, Math.floor(Number(rungs) || 1)));
    let slice;
    if (n <= DEFAULT_LADDER_PCTS.length) {
      slice = DEFAULT_LADDER_PCTS.slice(0, n);
    } else {
      slice = DEFAULT_LADDER_PCTS.concat(
        Array.from({ length: n - DEFAULT_LADDER_PCTS.length }, () => 0)
      );
    }
    const sum = slice.reduce((a, b) => a + b, 0) || 1;
    return slice.map((p) => (p / sum) * 100);
  }

  /**
   * Split a HEX bag across ladder rungs; each rung uses stake length = year × 365 days (sketch).
   * @param {{ totalHex: number, rungs: number, shareRate?: number }} opts
   * @returns {Array<{ year: number, pct: number, hex: number, tshares: number }>}
   */
  function ladderSplit({ totalHex, rungs, shareRate }) {
    const total = Math.max(0, Number(totalHex) || 0);
    const pcts = normalizeLadderPcts(rungs);
    return pcts.map((pct, i) => {
      const year = i + 1;
      const hex = (total * pct) / 100;
      const stakeDays = Math.min(MAX_STAKE_DAYS, year * 365);
      const { tshares } = estimateTShares({ hexAmount: hex, days: stakeDays, shareRate });
      return {
        year,
        pct: Math.round(pct * 10) / 10,
        hex: Math.round(hex * 100) / 100,
        tshares: Math.round(tshares * 100) / 100,
      };
    });
  }

  function formatTShares(value, decimals = 2) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function formatHex(value, decimals = 0) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function formatPct(value, decimals = 1) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return `${n.toFixed(decimals)}%`;
  }

  /** @deprecated alias — hearts per HEX constant for callers that convert units */
  function hexToHearts(hex) {
    return Math.max(0, Number(hex) || 0) * HEARTS_PER_HEX;
  }

  window.PrimerStakeMath = window.HexCloutStakeMath = {
    APPROXIMATE_NOTICE,
    MAX_STAKE_DAYS,
    DEFAULT_SHARE_RATE,
    DEFAULT_LADDER_PCTS,
    HEARTS_PER_HEX,
    estimateTShares,
    estimateMaturityDate,
    estimateSketchApy,
    ladderSplit,
    lpbSketchBips,
    clampDays,
    hexToHearts,
    formatTShares,
    formatHex,
    formatPct,
  };
})();