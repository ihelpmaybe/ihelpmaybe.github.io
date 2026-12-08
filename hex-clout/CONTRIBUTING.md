# Contributing — Hex Clout

Hex Clout is a static site. There is no build step and no package manifest.

## Setup

Clone this repository and serve the root as described in [README.md](README.md). Use port `5179` so local notes match `remote-aware.json`.

## Checks

From the repository root:

```powershell
node scripts/wallet-readonly-check.mjs
```

## Scope

- Keep chain and market calls read-only. Do not add transaction signing, token approvals, or chain-switching requests.
- Public name: Hex Clout. Visit slug: `hex-clout`.
- Public pages keep `#ihmb-footer` and the hub `footer.js` include. Do not add another analytics stack.
- User-facing copy stays in plain product language and includes the existing not-financial-advice line where money is discussed.

## Security

See [SECURITY.md](SECURITY.md). Do not commit secrets, wallet seeds, or `.env` files. This repository does not use them.

## Publish

Do not flip `index.html` to `index, follow` in this repository as the default. `scripts/sync-to-hub.ps1` does that on the hub copy. See the Pages publish toggle in [README.md](README.md).
