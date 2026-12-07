# New face boilerplate (hub kit)

Paste these three blocks on every public Pages face. Change tip / X / Surveys / visits sheet **once** on the hub — not per product.

Skip wallet, PWA, and product UI. Those stay local.

## 1. Dark head + SEO / share

Fill `TITLE`, `DESC`, `PATH` (trailing slash), and `ICON` (`hub-icons/<product>.svg`). Put this **before** any app script so the first paint is black.

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#000000" />
<style>html,body{background:#000;color:#e8e8e8;margin:0}</style>

<title>TITLE — PulseChain · ihelpmaybe</title>
<meta name="description" content="DESC" />
<link rel="canonical" href="https://ihelpmaybe.github.io/PATH/" />

<meta property="og:type" content="website" />
<meta property="og:url" content="https://ihelpmaybe.github.io/PATH/" />
<meta property="og:title" content="TITLE — PulseChain · ihelpmaybe" />
<meta property="og:description" content="DESC" />
<meta property="og:image" content="https://ihelpmaybe.github.io/hub-icons/ICON.svg" />

<meta name="twitter:card" content="summary" />
<meta name="twitter:title" content="TITLE — PulseChain · ihelpmaybe" />
<meta name="twitter:description" content="DESC" />
<meta name="twitter:image" content="https://ihelpmaybe.github.io/hub-icons/ICON.svg" />
```

Also: one clear `<h1>`, add the URL to hub `sitemap.xml` + `llms.txt`, hub tile with that icon. Full SEO list → `project-progress/SEO-PLAYBOOK.md`.

## 2. Shared footer

```html
<div id="ihmb-footer"></div>
<link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css?v=4" />
<script src="https://ihelpmaybe.github.io/footer.js?v=4" defer></script>
```

Tip → `donate.json` (sign + deploy). Hub / Surveys / X → `social.json`. Details → [FOOTER.md](./FOOTER.md).

## 3. Visit pixel (write-only · private board)

Pick a short `site=` slug (letters, digits, `-` / `_`). Register it in `project-progress/ANALYTICS.md` before lighting the board chip.

Anonymous hits still write to the private visits sheet. **Do not** link a public analytics page — the operator desk owns the chart.

```html
<script src="https://ihelpmaybe.github.io/js/visits-config.js"></script>
<script
  src="https://ihelpmaybe.github.io/js/visit-pixel.js"
  data-site="SLUG"
  defer
></script>
```

Optional action hit (allowlisted names only — see ANALYTICS.md):

```js
IHMB.hit("SLUG", "lookup"); // or connect | quote | tip | share | update
```

Omit this browser: open once with `?ihmb_omit=1`, or `IHMB.omit(true)`.

Public `js/visits-config.js` is write-only (`countUrl`). Sheet id + read key stay in `tts/secrets/visits.json`.

## Ship checklist

1. Head block (dark + SEO/OG)  
2. Footer mount  
3. Visit pixel + slug row in ANALYTICS.md  
4. `hub-icons/<product>.svg` + hub tile  
5. `sitemap.xml` + `llms.txt`  
6. Flip board marks after verify (footer · SEO · analytics · share · tile · dark)

## Change once (hub)

| Want | Edit |
|------|------|
| Tip address | `donate.json` (sign + deploy) |
| Hub / X / Surveys | `social.json` |
| Footer look | `footer.css` |
| Visits sheet / counter | `js/visits-config.js` |
