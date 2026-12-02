/**
 * Paste into Apps Script bound to the dedicated VISITS spreadsheet
 * (1I6rVpSgT9oKUyhotHKYEV4qkUnUrElaoY3MQuB-E7yg) — not the TV Guide sheet.
 *
 * Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * Copy the /exec URL into visits-config.js → countUrl
 *
 * Pixel: GET ?site=chart&ts=…  (image beacon)
 * Rows on Sheet1: date | site | visits
 */
var TAB = "Sheet1";

function doGet(e) {
  var site = normalizeSite(e && e.parameter && e.parameter.site);
  try {
    bump(site);
  } catch (err) {
    // Still return a 1x1 so the image beacon doesn't error in the browser.
  }
  return ContentService.createTextOutput("ok").setMimeType(ContentService.MimeType.TEXT);
}

function normalizeSite(raw) {
  var s = String(raw || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .slice(0, 32);
  return s || "unknown";
}

function todayStamp() {
  var tz = Session.getScriptTimeZone() || "America/Denver";
  return Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
}

function bump(site) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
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

function formatCellDay(v) {
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v)) {
    var tz = Session.getScriptTimeZone() || "America/Denver";
    return Utilities.formatDate(v, tz, "yyyy-MM-dd");
  }
  var s = String(v || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}
