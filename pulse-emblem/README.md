# Pulse Emblem Editor

A layered emblem editor for PulseChain projects. Based on the [Black Ops 2 Emblem Editor](https://github.com/505e06b2/Black-Ops-2-Emblem-Editor) template (see `THIRD_PARTY_LICENSE.txt`).

## Features

- **Up to 32 layers** — start with Layer 1, add more with **+**
- **261 built-in shapes** across 5 categories (preloaded at boot)
- **Custom pattern catalog** — upload to **MY PATTERNS** tab (browser storage, up to 30)
- **Layer editor** — move, rotate, scale, flip, hue/saturation/brightness/opacity
- **Auto-save** — design persists on refresh (browser localStorage)
- **Save / Load** — inline on playercard + advanced modal
- **Export for Mint** — 512px PNG + metadata JSON
- **3 theme presets** (Pulse, Midnight, Ember)
- **Share links** — `?load=` URL (best for designs without large uploads)

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

> Must use a local server — opening `index.html` directly will break the canvas.

## Smoke test

```bash
node scripts/smoke-check.mjs
node scripts/smoke-test.mjs
```

## Customize branding

Edit [`js/config.js`](js/config.js) for name, colors, defaults, and `maxLayers`.

Edit [`js/themes.js`](js/themes.js) to add theme presets.

## Add emblem packs

Add PNG files to `emblems/` and register names in [`js/emblems.js`](js/emblems.js) (and optionally `emblems/manifest.json`).

## Re-optimize images

```bash
npm run optimize-images
```

## Project structure

```
├── index.html
├── css/              theme, editor, playercard
├── js/
│   ├── config.js     branding + limits
│   ├── themes.js     color presets
│   ├── editor.js     canvas + layers
│   ├── export.js     PNG/metadata export
│   ├── images.js     upload compression
│   └── emblems.js    shape manifest
├── emblems/          shape PNGs
└── scripts/          smoke tests, image optimization
```

## Not included yet

- Wallet connect / on-chain minting
- IPFS upload
- Smart contracts

Use **Export for Mint** to download files for manual or future automated minting.

## License

See `THIRD_PARTY_LICENSE.txt` for upstream BO2 editor terms.
