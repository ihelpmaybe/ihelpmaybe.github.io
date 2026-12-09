/**
 * Paste into Apps Script bound to the dedicated VISITS spreadsheet
 * (1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ) — not the TV Guide sheet.
 *
 * Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * Public countUrl is write-only (pixel). Summary / seed need ?key=
 *
 * Set Script property VISITS_READ_KEY (or paste into READ_KEY below once).
 * Operator desk keeps the key in tts/secrets/ — never on the public hub.
 *
 * Session pixel: GET ?site=chart&ts=…&from=x&part=evening
 * Action hit:   GET ?site=hex-watch&event=lookup&ts=…
 * Private read: GET ?action=summary&key=…
 *
 * Tabs: Sheet1 · Events · Sources · Parts · Self (operator/Cursor — not real traffic)
 */
var VISITS_SHEET_ID = "1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ";
var VISITS_TAB = "Sheet1";
var EVENTS_TAB = "Events";
var SOURCES_TAB = "Sources";
var PARTS_TAB = "Parts";
var SELF_TAB = "Self";
/** Leave empty and set Script property VISITS_READ_KEY instead when possible. */
var READ_KEY = "";

function getSs() {
  // Standalone web apps have no "active" spreadsheet — open by id.
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active && active.getId() === VISITS_SHEET_ID) return active;
  } catch (e0) {}
  return SpreadsheetApp.openById(VISITS_SHEET_ID);
}

function expectedReadKey() {
  try {
    var fromProps = PropertiesService.getScriptProperties().getProperty(
      "VISITS_READ_KEY"
    );
    if (fromProps && String(fromProps).trim()) return String(fromProps).trim();
  } catch (e1) {}
  return String(READ_KEY || "").trim();
}

function allowPrivateRead(p) {
  var need = expectedReadKey();
  if (!need) return false;
  return String((p && p.key) || "").trim() === need;
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || "")
    .trim()
    .toLowerCase();

  if (action === "summary" || action === "stats" || action === "read") {
    if (!allowPrivateRead(p)) {
      return jsonOut({ ok: false, error: "private" });
    }
    return jsonOut(buildSummary());
  }
  if (action === "seed") {
    if (!allowPrivateRead(p)) {
      return jsonOut({ ok: false, error: "private" });
    }
    try {
      return jsonOut(seedRoster());
    } catch (seedErr) {
      return jsonOut({
        ok: false,
        error: String(seedErr && seedErr.message ? seedErr.message : seedErr),
      });
    }
  }

  var site = normalizeToken(p.site, 32);
  // Only treat as an action-hit when ?event= is actually present.
  // (normalizeToken("","") used to become "unknown" and steal every visit.)
  var eventRaw = p.event != null ? String(p.event).trim() : "";
  var eventName = eventRaw ? normalizeToken(eventRaw, 24) : "";
  var fromRaw = p.from != null ? String(p.from).trim() : "";
  var source = fromRaw ? normalizeToken(fromRaw, 40) : "";
  var partRaw = p.part != null ? String(p.part).trim() : "";
  var part = partRaw ? normalizeToken(partRaw, 16) : "";
  var selfFlag = String(p.self || "")
    .trim()
    .toLowerCase();
  var isSelf =
    selfFlag === "1" ||
    selfFlag === "true" ||
    selfFlag === "yes" ||
    source === "self";
  try {
    if (isSelf) {
      // Operator / Cursor flag: +1 Self only — never Sheet1 / Events / Sources / Parts.
      if (site && site !== "unknown") bumpSelf(site);
    } else if (eventName && eventName !== "unknown") {
      bumpEvent(site, eventName);
    } else if (site && site !== "unknown") {
      bumpVisit(site);
      // Source / day-part only on session opens (not action hits) so one session = one vote.
      if (source && source !== "unknown") bumpSource(site, source);
      if (part && part !== "unknown") bumpPart(part);
    }
  } catch (err) {
    // Still return ok so the image beacon does not error in the browser.
  }
  return ContentService.createTextOutput("ok").setMimeType(ContentService.MimeType.TEXT);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function addCount(days, sites, day, site, n) {
  if (!day || !site || site === "unknown" || !isFinite(n)) return;
  if (!days[day]) days[day] = { date: day, by: {} };
  days[day].by[site] = (days[day].by[site] || 0) + n;
  sites[site] = true;
}

/** Sheet1 opens, plus Events rows whose event is blank or "unknown". Real actions stay separate. */
function readCountTab(sh, days, sites, actions) {
  if (!sh || sh.getLastRow() < 2) return;
  var data = sh.getDataRange().getValues();
  var header = data[0] || [];
  var dateI = 0;
  var siteI = 1;
  var eventI = -1;
  var countI = 2;
  for (var h = 0; h < header.length; h++) {
    var name = String(header[h] || "")
      .trim()
      .toLowerCase();
    if (name === "date") dateI = h;
    else if (name === "site") siteI = h;
    else if (name === "event") eventI = h;
    else if (name === "count" || name === "visits") countI = h;
  }
  for (var i = 1; i < data.length; i++) {
    var day = formatCellDay(data[i][dateI]);
    var site = normalizeToken(data[i][siteI], 32);
    var n = Number(data[i][countI]);
    if (!day || !site || !isFinite(n)) continue;
    var eventName = eventI >= 0 ? normalizeToken(data[i][eventI], 24) : "";
    if (actions && eventName && eventName !== "unknown") {
      var key = day + "\t" + site + "\t" + eventName;
      actions[key] = (actions[key] || 0) + n;
      continue;
    }
    addCount(days, sites, day, site, n);
  }
}

function buildSummary() {
  var ss = getSs();
  var days = {};
  var sites = {};
  var actions = {};
  readCountTab(ss.getSheetByName(VISITS_TAB), days, sites, null);
  readCountTab(ss.getSheetByName(EVENTS_TAB), days, sites, actions);
  var siteList = Object.keys(sites).sort();
  var rows = Object.keys(days)
    .sort()
    .reverse()
    .map(function (d) {
      return days[d];
    });
  var actionRows = Object.keys(actions)
    .sort()
    .map(function (key) {
      var bits = key.split("\t");
      return {
        date: bits[0],
        site: bits[1],
        event: bits[2],
        count: actions[key],
      };
    });
  return {
    rows: rows,
    siteList: siteList,
    actions: actionRows,
    sources: readSourcesTab(ss.getSheetByName(SOURCES_TAB)),
    parts: readPartsTab(ss.getSheetByName(PARTS_TAB)),
    self: readSelfTab(ss.getSheetByName(SELF_TAB)),
  };
}

function readSelfTab(sh) {
  var out = [];
  if (!sh || sh.getLastRow() < 2) return out;
  var data = sh.getDataRange().getValues();
  var header = data[0] || [];
  var dateI = 0;
  var siteI = 1;
  var countI = 2;
  for (var h = 0; h < header.length; h++) {
    var name = String(header[h] || "")
      .trim()
      .toLowerCase();
    if (name === "date") dateI = h;
    else if (name === "site") siteI = h;
    else if (name === "count" || name === "visits") countI = h;
  }
  for (var i = 1; i < data.length; i++) {
    var day = formatCellDay(data[i][dateI]);
    var site = normalizeToken(data[i][siteI], 32);
    var n = Number(data[i][countI]);
    if (!day || !site || site === "unknown" || !isFinite(n)) continue;
    out.push({ date: day, site: site, count: n });
  }
  return out;
}

function readSourcesTab(sh) {
  var out = [];
  if (!sh || sh.getLastRow() < 2) return out;
  var data = sh.getDataRange().getValues();
  var header = data[0] || [];
  var dateI = 0;
  var siteI = 1;
  var sourceI = 2;
  var countI = 3;
  for (var h = 0; h < header.length; h++) {
    var name = String(header[h] || "")
      .trim()
      .toLowerCase();
    if (name === "date") dateI = h;
    else if (name === "site") siteI = h;
    else if (name === "source" || name === "from") sourceI = h;
    else if (name === "count") countI = h;
  }
  for (var i = 1; i < data.length; i++) {
    var day = formatCellDay(data[i][dateI]);
    var site = normalizeToken(data[i][siteI], 32);
    var source = normalizeToken(data[i][sourceI], 40);
    var n = Number(data[i][countI]);
    if (!day || !site || site === "unknown" || !source || source === "unknown" || !isFinite(n)) {
      continue;
    }
    out.push({ date: day, site: site, source: source, count: n });
  }
  return out;
}

function readPartsTab(sh) {
  var out = [];
  if (!sh || sh.getLastRow() < 2) return out;
  var data = sh.getDataRange().getValues();
  var header = data[0] || [];
  var dateI = 0;
  var partI = 1;
  var countI = 2;
  for (var h = 0; h < header.length; h++) {
    var name = String(header[h] || "")
      .trim()
      .toLowerCase();
    if (name === "date") dateI = h;
    else if (name === "part") partI = h;
    else if (name === "count") countI = h;
  }
  for (var i = 1; i < data.length; i++) {
    var day = formatCellDay(data[i][dateI]);
    var part = normalizeToken(data[i][partI], 16);
    var n = Number(data[i][countI]);
    if (!day || !part || part === "unknown" || !isFinite(n)) continue;
    out.push({ date: day, part: part, count: n });
  }
  return out;
}

function normalizeToken(raw, max) {
  var s = String(raw || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .slice(0, max || 32);
  return s || "unknown";
}

function todayStamp() {
  var tz = Session.getScriptTimeZone() || "UTC";
  return Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
}

function bumpVisit(site) {
  var ss = getSs();
  var sh = ss.getSheetByName(VISITS_TAB) || ss.insertSheet(VISITS_TAB);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "site", "visits"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowSite = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowSite === site) {
      var n = Number(data[i][2]) || 0;
      sh.getRange(i + 1, 3).setValue(n + 1);
      return;
    }
  }
  sh.appendRow([day, site, 1]);
}

function bumpEvent(site, eventName) {
  if (!site || site === "unknown") return;
  var ss = getSs();
  var sh = ss.getSheetByName(EVENTS_TAB);
  if (!sh) {
    sh = ss.insertSheet(EVENTS_TAB);
    sh.appendRow(["date", "site", "event", "count"]);
  } else if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "site", "event", "count"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowSite = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    var rowEvent = String(data[i][2] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowSite === site && rowEvent === eventName) {
      var n = Number(data[i][3]) || 0;
      sh.getRange(i + 1, 4).setValue(n + 1);
      return;
    }
  }
  sh.appendRow([day, site, eventName, 1]);
}

function bumpSource(site, source) {
  if (!site || site === "unknown" || !source || source === "unknown") return;
  var ss = getSs();
  var sh = ss.getSheetByName(SOURCES_TAB);
  if (!sh) {
    sh = ss.insertSheet(SOURCES_TAB);
    sh.appendRow(["date", "site", "source", "count"]);
  } else if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "site", "source", "count"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowSite = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    var rowSource = String(data[i][2] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowSite === site && rowSource === source) {
      var n = Number(data[i][3]) || 0;
      sh.getRange(i + 1, 4).setValue(n + 1);
      return;
    }
  }
  sh.appendRow([day, site, source, 1]);
}

function bumpPart(part) {
  if (!part || part === "unknown") return;
  var ss = getSs();
  var sh = ss.getSheetByName(PARTS_TAB);
  if (!sh) {
    sh = ss.insertSheet(PARTS_TAB);
    sh.appendRow(["date", "part", "count"]);
  } else if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "part", "count"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowPart = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowPart === part) {
      var n = Number(data[i][2]) || 0;
      sh.getRange(i + 1, 3).setValue(n + 1);
      return;
    }
  }
  sh.appendRow([day, part, 1]);
}

/** Operator / Cursor walkthroughs — audit only, never real opens. */
function bumpSelf(site) {
  if (!site || site === "unknown") return;
  var ss = getSs();
  var sh = ss.getSheetByName(SELF_TAB);
  if (!sh) {
    sh = ss.insertSheet(SELF_TAB);
    sh.appendRow(["date", "site", "count"]);
  } else if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "site", "count"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowSite = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowSite === site) {
      var n = Number(data[i][2]) || 0;
      sh.getRange(i + 1, 3).setValue(n + 1);
      return;
    }
  }
  sh.appendRow([day, site, 1]);
}

/** Full face roster — slug + human label (every hub page / tile, wired or not). */
function siteRoster() {
  return [
    ["hub", "Hub"],
    ["guide", "HEX TV Guide"],
    ["chart", "From The Bottom"],
    ["garden", "PulseChain Garden"],
    ["hearts", "Heart's Archive"],
    ["sellhex", "SellHEX"],
    ["hex-watch", "HEX Watch"],
    ["hsi-watch", "HSI Watch"],
    ["chain-brief", "Chain Brief"],
    ["tip", "Tip wallet"],
    ["sandbox", "Pulse Sandbox"],
    ["pulse-alerts", "Pulse Alerts"],
    ["hex-channels", "HEX Channels"],
    ["pulse-hex-daily", "Pulse HEX Daily"],
    ["delta", "Delta Discounts"],
    ["free-super-chat", "Free Super Chat"],
    ["just-the-tip", "Just The Tip"],
    ["pulsetape", "PulseTape"],
    ["surveys", "Surveys"],
    ["socials", "PulseChain Socials"],
    ["hex-sim", "HEX Stake Sim"],
    ["questionnaires", "Questionnaires"],
    ["policy", "Policy"],
    ["about-crypto", "About crypto"],
    ["perch", "Pulse Perch"],
    ["pulse-heartbeat", "Pulse Heartbeat"],
    ["pulse-portfolio", "Pulse Portfolio"],
    ["kit-decks", "Kit decks"],
    ["kit-washer", "Kit washer jig"],
    ["kit-pulse-parts", "Kit Pulse parts"],
    ["analytics", "Visits board"],
  ];
}

/** Write Sites tab (slug|label) + ensure today's Sheet1 rows exist at 0. */
function seedRoster() {
  var ss = getSs();
  var roster = siteRoster();
  var sitesSh = ss.getSheetByName("Sites");
  if (!sitesSh) sitesSh = ss.insertSheet("Sites");
  sitesSh.clear();
  sitesSh.getRange(1, 1, 1, 2).setValues([["slug", "label"]]);
  sitesSh.getRange(2, 1, roster.length + 1, 2).setValues(roster);

  var sh = ss.getSheetByName(VISITS_TAB) || ss.insertSheet(VISITS_TAB);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["date", "site", "visits"]);
  }
  var day = todayStamp();
  var data = sh.getDataRange().getValues();
  var have = {};
  for (var i = 1; i < data.length; i++) {
    var rowDay = formatCellDay(data[i][0]);
    var rowSite = String(data[i][1] || "")
      .trim()
      .toLowerCase();
    if (rowDay === day && rowSite) have[rowSite] = true;
  }
  var added = 0;
  for (var r = 0; r < roster.length; r++) {
    var slug = roster[r][0];
    if (have[slug]) continue;
    sh.appendRow([day, slug, 0]);
    added++;
  }
  return { ok: true, sites: roster.length, added: added, day: day };
}

function formatCellDay(v) {
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v)) {
    var tz = Session.getScriptTimeZone() || "UTC";
    return Utilities.formatDate(v, tz, "yyyy-MM-dd");
  }
  var s = String(v || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}
