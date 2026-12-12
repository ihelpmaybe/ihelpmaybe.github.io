# Shared footer (hub)

One footer for every public face: **tip jar · Hub · survey rail · Socials · X**.

Survey rail (per page):
- **`<Product> survey`** — that face’s feedback form (from `survey-by-site.json`)
- **All surveys** — full surveys hub list
- **Telegram bot** — [@PulseChainSurveyBot](https://t.me/PulseChainSurveyBot) (from `social.json` → `surveyBot`)

Socials is a normal link to its own page (`/socials/`), not a popup.

Full new-face paste (dark head · footer · visits) → [BOILERPLATE.md](./BOILERPLATE.md).

Hub always links back to https://ihelpmaybe.github.io/

## Hosted files

- https://ihelpmaybe.github.io/footer.js
- https://ihelpmaybe.github.io/footer.css
- https://ihelpmaybe.github.io/survey-by-site.json
- https://ihelpmaybe.github.io/social.json
- https://ihelpmaybe.github.io/donate.json
- https://ihelpmaybe.github.io/socials/

## Drop-in

```html
<div id="ihmb-footer" data-ihmb-site="perch"></div>
<link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css?v=14" />
<script src="https://ihelpmaybe.github.io/footer.js" defer></script>
```

Skip the tip jar on one page: put `data-ihmb-no-donate` on `#ihmb-footer` (or on `body`).

Override this-page survey URL: `data-ihmb-survey="https://docs.google.com/forms/d/e/…/viewform"` on body or `#ihmb-footer`.

## Per-face surveys (activate once)

Each public face gets **its own** Google Form titled about itself (e.g. “PulseChain Garden survey”).

1. Run Apps Script `createAllFaceSurveys` in `surveys/builder-network/create-face-feedback-form.gs`
2. Paste Logger `sites` (and `more`) into hub `survey-by-site.json`
3. Push hub — footer shows **`<Product> survey`** · **All surveys** · **Telegram bot**

Until those hrefs are pasted, the product link still appears but lands on the surveys hub with `?face=` / `?product=` as a temporary stand-in.

## Change once

| Want | Edit |
|------|------|
| Tip address | donate.json (sign + deploy) |
| Hub / X / socials page URL | social.json (`socials`) |
| Survey Telegram bot | social.json (`surveyBot`) |
| This-page + Demand/Talent map | survey-by-site.json |
| X group join links on the socials page | social.json (`groupChats`) |
| Look | footer.css |
| No tip on one face | `data-ihmb-no-donate` on the mount |
