# Shared footer (hub)

One footer for every public face: **tip jar · Hub · Surveys · Chats · X**.

Full new-face paste (dark head · footer · visits) → [BOILERPLATE.md](./BOILERPLATE.md).

Hub always links back to https://ihelpmaybe.github.io/

## Hosted files

- https://ihelpmaybe.github.io/footer.js
- https://ihelpmaybe.github.io/footer.css
- https://ihelpmaybe.github.io/social.json
- https://ihelpmaybe.github.io/donate.json

## Drop-in

```html
<div id="ihmb-footer"></div>
<script src="https://ihelpmaybe.github.io/footer.js" defer></script>
```

Skip the tip jar on one page: put `data-ihmb-no-donate` on `#ihmb-footer` (or on `body`).

## Change once

| Want | Edit |
|------|------|
| Tip address | donate.json (sign + deploy) |
| Hub / X / Surveys / group chats | social.json |
| Look | footer.css |
| No tip on one face | `data-ihmb-no-donate` on the mount |
