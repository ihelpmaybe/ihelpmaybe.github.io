/**
 * Dedicated VISITS spreadsheet — never the HEX TV Guide channel sheet.
 * Sheet: https://docs.google.com/spreadsheets/d/1I6rVpSgT9oKUyhotHKYEV4qkUnUrElaoY3MQuB-E7yg/
 * countUrl: deploy visits-counter.gs on THAT sheet, then paste the /exec web-app URL here.
 */
window.IHMB_VISITS = {
  sheetId: "1I6rVpSgT9oKUyhotHKYEV4qkUnUrElaoY3MQuB-E7yg",
  /** Tab name for daily counts (date · site · visits). */
  tab: "Sheet1",
  /** Apps Script /exec URL bound to sheetId above. Empty = pixel is a no-op. */
  countUrl: "",
};
