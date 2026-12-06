# Chain Brief

**Live:** https://ihelpmaybe.github.io/chain-brief/

Public-chain report service. You send a chain, an address or contract, and a question. You receive a written report with sources. PulseChain and HEX are the deep work. Other public chains are quoted for the extra time.

Quote before any work. Sample pages on the site are labeled samples with made-up addresses. Not financial advice.

## Pages

| Path | What |
|------|------|
| [`/`](https://ihelpmaybe.github.io/chain-brief/) | Offer menu, sample report shape, how it goes |
| [`/terms.html`](https://ihelpmaybe.github.io/chain-brief/terms.html) | Fees, payment, scope, what we decline |

Fees and reply link live in `js/config.js` (textContent only). Edit that file to change the board.

## Host / ship

This face ships under the hub Pages repo: `ihelpmaybe/ihelpmaybe.github.io` → `/chain-brief/`.

1. Edit files under `chain-brief/` (workspace copy and hub mirror stay in sync).
2. Push the hub repo when the face should go live.
3. Confirm https://ihelpmaybe.github.io/chain-brief/ returns 200.

No build step. No wallet. No payment address on the site.

## Teach

Class kit: [`teach/COURSE.md`](./teach/COURSE.md).

## License

MIT — see [`LICENSE`](./LICENSE).
