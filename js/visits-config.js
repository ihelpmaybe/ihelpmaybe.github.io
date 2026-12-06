/**
 * Dedicated VISITS spreadsheet — never the HEX TV Guide channel sheet.
 * Sheet: https://docs.google.com/spreadsheets/d/1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ/
 * countUrl: deploy visits-counter.gs on THAT sheet, then paste the /exec web-app URL here.
 *
 * Sheet1 = session visits (date · site · visits)
 * Events = action hits (date · site · event · count) via IHMB.hit(site, event)
 * Event allowlist: project-progress/ANALYTICS.md
 *
 * Dashboard + pixel both go through countUrl
 * (Apps Script web app: Execute as Me, Who has access Anyone).
 */
window.IHMB_VISITS = {
  sheetId: "1zCwCQ2R41s0C43ueAeOK0Hw2AZteanMYWlmZTMW8lIQ",
  /** Tab name for daily session counts. */
  tab: "Sheet1",
  /** Apps Script /exec URL bound to sheetId above. Empty = pixel is a no-op. */
  countUrl:
    "https://script.google.com/macros/s/AKfycbz9u_CWngJGMMiN-iZrjlhbu0h3QWaF_MgNSbo0QyME9EmrEFqwNgfG3nHPr7Spmm8x/exec",
};
