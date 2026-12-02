# Shared footer (hub)

One footer for every public face: **tip jar · Surveys · X**.

## Hosted files

- https://ihelpmaybe.github.io/kit/footer.js
- https://ihelpmaybe.github.io/kit/footer.css
- https://ihelpmaybe.github.io/social.json — X + Surveys URLs
- https://ihelpmaybe.github.io/donate.json — signed tip address

## Drop-in (static / Pages)

```html
<div id="ihmb-footer"></div>
<script src="https://ihelpmaybe.github.io/kit/footer.js" defer></script>
```

CSS loads itself. Or put `data-ihmb-footer` on `<body>` and skip the div — script appends one.

## Change once

| Want | Edit |
|------|------|
| Tip address | `donate.json` (sign + deploy) |
| X / Surveys links | `social.json` |
| Look | `footer.css` |

## React / Vite faces

Prefer the same script in `index.html`, **or** keep a thin `DonateFoot` that only mounts `#ihmb-footer` + loads this script. Do not fork tip/X copy per app.
