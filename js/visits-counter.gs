/**
 * Paste into Apps Script bound to the dedicated VISITS spreadsheet
 * (1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ) — not the TV Guide sheet.
 *
 * Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * Copy the /exec URL into visits-config.js → countUrl
 *
 * Session pixel: GET ?site=chart&ts=…
 *   Sheet1: date | site | visits
 * Action hit:   GET ?site=hex-watch&event=lookup&ts=…
 *   Events:  date | site | event | count
 * Dashboard:    GET ?action=summary
 *   JSON { rows: [{ date, by: { site: n } }], siteList: [...] }
 */
var VISITS_SHEET_ID = "1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ";
var VISITS_TAB = "Sheet1";
var EVENTS_TAB = "Events";

function getSs() {
  // Standalone web apps have no "active" spreadsheet — open by id.
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active && active.getId() === VISITS_SHEET_ID) return active;
  } catch (e0) {}
  return SpreadsheetApp.openById(VISITS_SHEET_ID);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || "")
    .trim()
    .toLowerCase();

  if (action === "summary" || action === "stats" || action === "read") {
    return jsonOut(buildSummary());
  }
  if (action === "seed") {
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
  try {
    if (eventName && eventName !== "unknown") {
      bumpEvent(site, eventName);
    } else if (site && site !== "unknown") {
      bumpVisit(site);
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

function buildSummary() {
  var ss = getSs();
  var sh = ss.getSheetByName(VISITS_TAB);
  var days = {};
  var sites = {};
  if (!sh || sh.getLastRow() < 2) {
    return { rows: [], siteList: [] };
  }
  var data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var day = formatCellDay(data[i][0]);
    var site = String(data[i][1] || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .slice(0, 32);
    var n = Number(data[i][2]);
    if (!day || !site || !isFinite(n)) continue;
    if (!days[day]) days[day] = { date: day, by: {} };
    days[day].by[site] = (days[day].by[site] || 0) + n;
    sites[site] = true;
  }
  var siteList = Object.keys(sites).sort();
  var rows = Object.keys(days)
    .sort()
    .reverse()
    .map(function (d) {
      return days[d];
    });
  return { rows: rows, siteList: siteList };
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
    ["pulsetext", "PulseText"],
    ["hex-sim", "HEX Stake Sim"],
    ["pulse-hexmob", "Pulse HEX Mob"],
    ["pls-eth-viz", "PLS-ETH Viz"],
    ["questionnaires", "Questionnaires"],
    ["policy", "Policy"],
    ["about-crypto", "About crypto"],
    ["chats", "Chats"],
    ["lovense-emu", "Lovense emu"],
    ["perch", "Pulse Perch"],
    ["pulse-heartbeat", "Pulse Heartbeat"],
    ["pulse-eth-heartbeat", "Pulse ETH Heartbeat"],
    ["pulse-bridge-heartbeat", "Pulse Bridge Heartbeat"],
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
