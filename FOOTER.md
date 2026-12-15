# Shared footer (hub)

One footer for every public face: **Hub · survey rail · Socials · X · Report a bug**, then a **flat wrap of app links** (no category headers) from `hub-nav.json`. Public tip jar retired.

**Report a bug** opens Telegram [@PulseBugReportbot](https://t.me/PulseBugReportbot) (URL in `social.json` → `bugReport`). Change once there — all faces that load hub `footer.js` pick it up.

Keep products current in `hub-nav.json` — do not hardcode a second list in `footer.js`.

**Layout law (host apps):** do **not** flex-shrink the product shell to fit the footer. Give the main desk `min-height: 100dvh`, put `#ihmb-footer` **after** it, let `body` scroll. Squishing `.shell` for footer chrome is forbidden.

Survey rail (per page):
- **`<Product> survey`** — that face’s feedback form (from `survey-by-site.json`)
- **All surveys** — full surveys hub list

Survey Telegram bot ([@PulseChainSurveyBot](https://t.me/PulseChainSurveyBot)) lives on the Surveys face + Pulse Me directory — not in the shared footer. The **bug report** bot is in the shared footer (separate from surveys).

Socials is a normal link to its own page (`/socials/`), not a popup.

Full new-face paste (dark head · footer · visits) → [BOILERPLATE.md](./BOILERPLATE.md).

Hub always links back to https://ihelpmaybe.github.io/

## Hosted files

- https://ihelpmaybe.github.io/footer.js
- https://ihelpmaybe.github.io/footer.css
- https://ihelpmaybe.github.io/survey-by-site.json
- https://ihelpmaybe.github.io/social.json
- https://ihelpmaybe.github.io/socials/

## Drop-in

```html
<div id="ihmb-footer" data-ihmb-site="perch"></div>
<link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css?v=29" />
<script src="https://ihelpmaybe.github.io/footer.js?v=29" defer></script>
```

Local **hub tree** preview only: put `data-ihmb-hub-preview` on `<html>` so JSON/CSS load same-origin. Product desks on `127.0.0.1` must **not** set that — they keep using the live hub assets.

## Hardening (one file, all faces)

Bug resistance lives in **hub `footer.js` / `footer.css`**, not in each app:

1. `hubBase()` follows the **script URL**, not the page host.
2. `assetBase()` refuses loopback product origins even if someone reverts `hubBase`.
3. File header **DO NOT TAMPER** block — agents must not “simplify” back to `location.origin`.
4. Console warn if override fires.
5. `footer.css` resets host `button { width: 100% }` / global `a` color so Copy + links stay a compact rail.

**Do not** audit fifty apps for this bug after a hub push — they already load the CDN script. Thin check only for **vendored** `footer.js` copies / SRI pins (e.g. hex-clout).

## Broken on a local product desk?

Usual cause (not CSS mystery): old `hubBase` treated every `localhost` **page** as the hub → `ensureCss` rewrote CSS to `http://127.0.0.1:<product-port>/footer.css` → **404**. Curl that URL before inventing layout fixes. See `.cursor/rules/footer-local-desk.mdc`.

Override this-page survey URL: `data-ihmb-survey="https://docs.google.com/forms/d/e/…/viewform"` on body or `#ihmb-footer`.

## Per-face surveys (activate once)

Each public face gets **its own** Google Form titled about itself (e.g. “PulseChain Garden survey”).

1. Run Apps Script `createAllFaceSurveys` in `surveys/builder-network/create-face-feedback-form.gs`
2. Paste Logger `sites` (and `more`) into hub `survey-by-site.json`
3. Push hub — footer shows **`<Product> survey`** · **All surveys**

Until those hrefs are pasted, the product link still appears but lands on the surveys hub with `?face=` / `?product=` as a temporary stand-in.

## Change once

| Want | Edit |
|------|------|
| Hub / X / socials page URL | social.json (`socials`) |
| This-page + Demand/Talent map | survey-by-site.json |
| X group join links on the socials page | social.json (`groupChats`) |
| Look | footer.css |
