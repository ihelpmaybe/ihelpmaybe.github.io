# Security — Hex Clout

Hex Clout is a **static, browser-only** desk. There is no app backend and no secrets in this repo.

## Data flows

- **Read-only chain calls** — The browser POSTs JSON-RPC to the configured Pulse and Ethereum endpoints to load HEX balances and stakes for an address you enter or copy from a connected wallet. No transactions are built or broadcast from this app.
- **Custom RPC** — Settings can override endpoints (HTTPS anywhere, or HTTP on `127.0.0.1` / `localhost`). Overrides live in `localStorage` key `hexclout.rpc`. A hostile or wrong RPC can show wrong balances; it still cannot spend funds here.
- **Stake import / export** — Portfolio can download or load a JSON snapshot (`format: hex-clout-stakes`). Import is painted as an **imported snapshot**, not a live read. Files are not wallet backups and contain no private keys.
- **Prices and charts** — Spot quotes and OHLC series may be fetched from public market APIs when the browser allows the request.
- **Wallet connect** — Uses the injected provider (`window.ethereum`) for account list and address prefills only (`eth_requestAccounts`). The app does not hold keys.

## Default third-party endpoints (read-only)

| Module | Host / URL | Purpose |
|--------|------------|---------|
| `js/chain.js` | `https://pulsechain.publicnode.com` | Default PulseChain JSON-RPC (overridable) |
| `js/chain.js` | `https://ethereum.publicnode.com` | Default Ethereum JSON-RPC (overridable) |
| `js/prices.js` | `https://api.dexscreener.com` | Live spot prices |
| `js/chartSeries.js` | `https://api.dexscreener.com` | Pair discovery for charts |
| `js/chartSeries.js` | `https://api.geckoterminal.com` | OHLCV candles |

Treat RPC and market data as **untrusted read input** — wrong, stale, or hostile responses cannot spend funds here because nothing is signed, but displayed balances could mislead. Verify important amounts on a block explorer.

## Local storage

Preferences and watch addresses may be stored in `localStorage` under `hexclout.addr`, `hexclout.wallet`, and `hexclout.rpc` (legacy `primer.*` keys are migrated on read). **Shared or borrowed devices:** use Settings → **Clear saved addresses** before you leave (also resets custom RPC), or clear site data in the browser. Hex Clout does not sync addresses to a server.

## Third-party scripts and privacy

When online, the page may load:

| Asset | Origin | Notes |
|-------|--------|--------|
| Google Fonts | `fonts.googleapis.com`, `fonts.gstatic.com` | Exo / Russo One webfonts (no SRI — Google serves rotating CSS; use system fonts or self-host if you need a pinned stylesheet) |
| Hub footer | `https://ihelpmaybe.github.io/footer.js` | Shared tip / links chrome (`#ihmb-footer`). **Only this file is SRI-pinned.** |
| Visit analytics | Hub `visits-config.js` + `visit-pixel.js` | Injected by `footer.js` **without** integrity attributes. Beacons via `img-src` to `https://script.google.com` (Apps Script). Meta CSP allows that host so the pixel is not silently blocked. |

**Offline / air-gapped:** serve this repository locally without network, or block the hosts above. Remove or comment out the footer `<script>` in `index.html` if you do not want hub script execution.

### Footer Subresource Integrity (SRI)

`index.html` pins **only** the bootstrap file `footer.js` with `integrity="sha384-…"` and `crossorigin="anonymous"`. That pin does **not** cover the scripts `footer.js` injects.

Accepted residual: the injected chain is not integrity-pinned.

- `footer.js` may `fetch` hub JSON and `document.createElement("script")` for `visits-config.js` and `visit-pixel.js` with **no** `integrity` attribute.
- A bad publish of those sibling files is full script execution on this origin even while the bootstrap hash still matches.
- `script-src` allows the whole `https://ihelpmaybe.github.io` origin, not a single path. Hub-origin compromise is the same class of risk.

When the hub updates, refresh the bootstrap hash **and** review the chained files (`visits-config.js`, `visit-pixel.js`, and any new script URLs the footer adds):

```powershell
curl.exe -sS -o "$env:TEMP\footer.js" "https://ihelpmaybe.github.io/footer.js"
$bytes = [System.IO.File]::ReadAllBytes("$env:TEMP\footer.js")
$b64 = [Convert]::ToBase64String([System.Security.Cryptography.SHA384]::Create().ComputeHash($bytes))
"sha384-$b64"
```

Until the `footer.js` hash is updated, browsers refuse that file — that is intentional. Vendoring the footer set under `js/` and loading it same-origin is an alternative. Document that update cadence in the README if you switch to vendored files. Do not claim SRI on files that are not pinned.

## Content-Security-Policy

A meta CSP in `index.html` limits script, font, style, and image sources for static hosting.

`connect-src` stays broad on purpose: `'self'`, any `https:` (custom HTTPS RPC and public market APIs), and loopback `http://127.0.0.1:*` / `http://localhost:*`. Do not narrow `connect-src` to a host list — Settings custom RPC would break.

Other directives, and why they are not tighter:

| Directive | Choice | Why |
|-----------|--------|-----|
| `script-src` | `'self'` + `https://ihelpmaybe.github.io` | Local modules plus the hub footer. Whole-origin allowance is an accepted residual (see SRI section). |
| `style-src` | `'self' 'unsafe-inline'` + Google Fonts + hub | View templates and the 404 page use inline styles. |
| `img-src` | `'self' data:` + hub + `https://script.google.com` | Visit pixel is an image beacon. Without that host the pixel is blocked while the UI still says analytics can run. |
| `frame-ancestors` | Not relied on in meta | Browsers ignore `frame-ancestors` in a `<meta>` policy. GitHub Pages does not emit it unless a host in front of Pages adds response headers. Recommended header when a host supports it: `frame-ancestors 'none'` (and the same policy as the meta tag). |

`404.html` has its own meta policy: no scripts (`script-src 'none'`), inline styles only, images limited to `'self'` and `data:`. It does not load the footer, fonts, or RPC.

## XSS posture

Dynamic text that reaches `innerHTML` goes through `escapeHtml` (`js/format.js`). If that script fails to load, each view uses the same encoder locally and does not fall back to a raw string. Price tiles (market board and portfolio strip) coerce values with `Number` and encode the result before interpolation. Stake progress widths are clamped numbers. This is defense in depth for displayed data, not a license to treat RPC or market JSON as trusted.

## Wallet regression check

The injected provider is read-only. `js/wallet.js` may call only:

- `eth_requestAccounts`
- `eth_chainId`

No other file may use `window.ethereum` or `.request(`. From the repository root, before a release, run:

```powershell
node scripts/wallet-readonly-check.mjs
```

The script fails if a `.request(` method is missing, dynamic, or outside that allowlist, if a forbidden write/sign/switch literal appears, or if a provider call sits outside `wallet.js`. It also checks those failures against in-memory fixtures so the allowlist cannot silently rot. Do not add signing, sending, chain-switch, or `wallet_sendCalls` to make a test pass.

## Residual risks (accepted)

- **Malicious browser extension** — Connect exposes your account to the extension; trust your wallet software.
- **Public RPC / API integrity** — See endpoints table above; no signing surface.
- **Stake list soft cap** — At most **40** open stakes per chain are loaded (`STAKE_SOFT_CEILING` in `js/chain.js`). When a chain is capped, Portfolio shows a status notice above Active stakes (`#stakes-cap`). The stake calculator shows the same cap above its open-stakes list, and also says when it is showing 8 of a longer loaded list. The UI is not the full bag — use a block explorer.
- **Per-chain partial errors** — Pulse and Ethereum RPC reads are independent; one chain can fail while the other succeeds, with errors in the portfolio live note.
- **Open redirect** — Hash routing is limited to an internal view id whitelist in `js/app.js`.

## Reporting

For vulnerabilities in this product tree, contact the repository maintainer through your usual ihelpmaybe channel. Do not open public issues with exploit details before coordination.