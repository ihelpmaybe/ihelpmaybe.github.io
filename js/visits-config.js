/**
 * Public write-only visit pixel config.
 * Sheet id and read keys stay OFF this public file — operator desk only.
 *
 * Sheet1 = sessions · Events = IHMB.hit · Sources = from · Parts = day-part
 * Policy: project-progress/ANALYTICS.md
 */
window.IHMB_VISITS = {
  /** Empty on purpose — public pages must not gviz-read the sheet. */
  sheetId: "",
  tab: "Sheet1",
  /** Apps Script /exec — write beacon only. Summary reads need a private key. */
  countUrl:
    "https://script.google.com/macros/s/AKfycbz9u_CWngJGMMiN-iZrjlhbu0h3QWaF_MgNSbo0QyME9EmrEFqwNgfG3nHPr7Spmm8x/exec",
};
