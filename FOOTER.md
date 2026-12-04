# Shared footer (hub)

One footer for every public face: **tip jar · Hub · Surveys · Chats · X**.

Chats is a normal link to its own page (`/chats/`), not a popup.

Full new-face paste (dark head · footer · visits) → [BOILERPLATE.md](./BOILERPLATE.md).

Hub always links back to https://ihelpmaybe.github.io/

## Hosted files

- https://ihelpmaybe.github.io/footer.js
- https://ihelpmaybe.github.io/footer.css
- https://ihelpmaybe.github.io/social.json
- https://ihelpmaybe.github.io/donate.json
- https://ihelpmaybe.github.io/chats/

## Drop-in

```html
<div id="ihmb-footer"></div>
<link rel="stylesheet" href="https://ihelpmaybe.github.io/footer.css?v=4" />
<script src="https://ihelpmaybe.github.io/footer.js?v=4" defer></script>
```

Skip the tip jar on one page: put `data-ihmb-no-donate` on `#ihmb-footer` (or on `body`).

## Change once

| Want | Edit |
|------|------|
| Tip address | donate.json (sign + deploy) |
| Hub / X / Surveys / chats page URL | social.json (`chats`) |
| X group join links on the chats page | social.json (`groupChats`) |
| Look | footer.css |
| No tip on one face | `data-ihmb-no-donate` on the mount |
