# Shared chrome (Browse + bar)

Injectable kit so public faces feel like one **ihelpmaybe** software family. Catalog source is `homepage/src/data/hubTiles.ts` → `hub-nav.json`.

## Mount (marketing / tip faces)

```html
<div id="ihmb-chrome" data-native-nav></div>
<div id="ihmb-footer" data-ihmb-site="SLUG"></div>
<link rel="stylesheet" href="https://ihelpmaybe.github.io/chrome.css?v=1" />
<link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css?v=29" />
<script src="https://ihelpmaybe.github.io/chrome.js?v=1" defer></script>
<script src="https://ihelpmaybe.github.io/footer.js?v=29" defer></script>
```

`SLUG` = visit slug from analytics (e.g. `tip`, `chain-brief`), not always the tile id.

## Flags

| Flag | Effect |
|------|--------|
| `data-ihmb-no-chrome` | Hide slim bar (Browse API may still load) |
| `data-ihmb-no-donate` | Footer without tip row |
| `data-ihmb-footer` on `body` | Auto-append `#ihmb-footer` if missing |

## Default policy

- **Hub `/`:** Next Nav only — bar off
- **Marketing / tip:** bar on
- **Immersive desks** (sandbox, SellHEX, HEX Watch, …): `data-ihmb-no-chrome`

## API

`window.IHMB_CHROME.openBrowse(sectionId?)` · `closeBrowse()`

Shortcuts: `/` or `Ctrl+K` when focus is not in an input.

## Local ship (no push)

From `homepage/`:

```powershell
npm run ship:local
```

Author chrome/footer under `homepage/public/`; twin root + `kit/` stay mirrored.
