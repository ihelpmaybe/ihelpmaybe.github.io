/**
 * HEX day calendar helpers (UTC).
 * Day 0 = 2019-12-03 UTC midnight — community / protocol anchor.
 */
(() => {
  const HEX_DAY_ZERO_DATE = "2019-12-03";
  const HEX_LAUNCH_UTC_MS = Date.UTC(2019, 11, 3);
  const MS_PER_HEX_DAY = 86_400_000;

  function toDayIndex(day) {
    const n = Number(day);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.floor(n);
  }

  function dayToDate(day) {
    const d = toDayIndex(day);
    if (d == null) return null;
    const ms = HEX_LAUNCH_UTC_MS + d * MS_PER_HEX_DAY;
    return new Date(ms).toISOString().slice(0, 10);
  }

  function dateToDay(date) {
    let ms;
    if (date instanceof Date) ms = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    else if (typeof date === "string") {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date.trim());
      if (!m) return null;
      ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    } else return null;
    return Math.floor((ms - HEX_LAUNCH_UTC_MS) / MS_PER_HEX_DAY);
  }

  function stakeWindow({ lockedDay, stakedDays, currentDay }) {
    const locked = toDayIndex(lockedDay);
    const length = toDayIndex(stakedDays);
    const cur = toDayIndex(currentDay);
    if (locked == null || length == null || length <= 0) {
      return {
        startISO: null,
        endISO: null,
        progressPct: 0,
        daysLeft: null,
        status: "active",
      };
    }
    const endDay = locked + length;
    const startISO = dayToDate(locked);
    const endISO = dayToDate(endDay);
    if (cur == null) {
      return { startISO, endISO, progressPct: 0, daysLeft: length, status: "active" };
    }
    const elapsed = Math.max(0, cur - locked);
    const progressPct = Math.min(100, Math.round((elapsed / length) * 100));
    const daysLeft = Math.max(0, endDay - cur);
    let status = "active";
    if (cur > endDay) status = "ended";
    else if (cur === endDay) status = "mature";
    return { startISO, endISO, progressPct, daysLeft, status };
  }

  window.PrimerHexDays = window.HexCloutHexDays = {
    HEX_DAY_ZERO_DATE,
    HEX_LAUNCH_UTC_MS,
    MS_PER_HEX_DAY,
    dayToDate,
    dateToDay,
    stakeWindow,
  };
})();
