# Hex Clout

Unofficial HEX starter desk. Desktop-first. Static site — no bundler and no app server.

**Public name:** Hex Clout. This repository is the product. On some machines the folder is still named `primer/`. Some script globals are still named `Primer*`; `window.HexClout*` are the public aliases.

Not affiliated with HEX, PulseChain, or HEXscout. Not financial advice.

## Run locally

From the repository root:

```powershell
npx --yes serve -l 5179 --no-port-switching .
```

Open `http://127.0.0.1:5179/`.

The desk calls the network for RPC, optional price APIs, Google Fonts, and the shared hub footer. If those hosts are blocked, the local shell still opens. Live reads and the footer fail until the network is allowed.

## What works

| Area | Behavior |
|------|----------|
| **Start** | Short tour, then a Portfolio chooser (live vs demo) |
| **Portfolio → Read live** | PulseChain and Ethereum HEX balances and stakes via the configured RPC (defaults: publicnode) |
| **Market → Refresh prices** | DexScreener spots when the browser allows the request; tiles are tagged live or sketch |
| **Learn / Support** | Local articles and FAQ |
| **Settings → Connect** | Injected wallet accounts only (read-only); prefills the watch address |
| **Stake / Ladder** | Illustrative math helpers — no chain writes |
| **Guide / Pro** | Guide hides Buy and Ladder from the nav; Pro shows them |

## Honest slim starter

Primary nav: **Start · Portfolio · Market · Stake · Learn · Support**. Guide hides **Buy** and **Ladder**. **Swap · News · Leagues** are not in the nav. `#swap`, `#news`, and `#leagues` show a moved card.

**Buy** opens on-ramp links in a new tab. **Stake** is a calculator plus the live stake list when Portfolio has a live bag.

## Numbers

- **Live bag** = on-chain reads from the RPC hosts shown in the portfolio note (and on each chain row). Soft cap: **40 open stakes per chain**. Larger bags are truncated and labeled.
- **USD / donut** = spot prices × HEX amounts. Spots may be live (DexScreener) or sketch. Tiles are tagged.
- **Demo bag** = fabricated layout data. The chooser requires an explicit pick before demo net-worth is painted.

## Stack

- **Face:** `index.html`, `css/app.css`, `css/desktop.css`
- **Shell:** `js/app.js` and `js/views/*`
- **Modules:** `format.js`, `data.js`, `chain.js`, `stakeIo.js`, `prices.js`, `stakeMath.js`, `wallet.js`, `hexDays.js`, `chartSeries.js`, `learnContent.js`, `supportContent.js`
- **Storage:** `hexclout.addr`, `hexclout.wallet`, `hexclout.rpc`, plus the guide/pro mode key (legacy `primer.*` keys are migrated on read)

**Visit slug:** `hex-clout` on `body` (`data-ihmb-site="hex-clout"`), mount `#ihmb-footer`, load hub `footer.js`.

## Course

Instructor index: [teach/COURSE.md](teach/COURSE.md). Spoken script: [teach/SPEECH.md](teach/SPEECH.md). Instructor rules: [teach/TEACH-OTHERS.md](teach/TEACH-OTHERS.md). Rebuild the slide file with `python teach/build_deck.py` (needs `python-pptx`).

## License

MIT — see [LICENSE](LICENSE).

## Privacy

Read-only RPC and optional DexScreener calls leave the browser when you use **Read live** or refresh prices. Google Fonts and the hub footer script load when online. Preferences stay in `localStorage`. Details are in the Support FAQ and [SECURITY.md](SECURITY.md).

## Security

See [SECURITY.md](SECURITY.md) — read-only RPC, custom RPC rules, no server-side secrets, optional third-party footer script.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Pages publish toggle

Planned public URL: `https://ihelpmaybe.github.io/hex-clout/`

That URL is not the live site until the hub mirror is published. This repository stays out of search indexes. The sync script prepares the public copy.

| File | This repository | Hub copy after `scripts/sync-to-hub.ps1` |
|------|-----------------|------------------------------------------|
| `index.html` robots meta | `noindex, nofollow` | `index, follow` |
| `robots.txt` | `Disallow: /` | `Allow: /` |
| Canonical, Open Graph, Twitter, JSON-LD, `sitemap.xml` | `https://ihelpmaybe.github.io/hex-clout/` | Same absolute URL |
| `404.html` | `noindex, nofollow` (no scripts) | Unchanged |
| `remote-aware.json` `public` | `false` | Copied as `false` |
| `og.png` | 1200×630 | Copied |

Manual toggle, if you copy files without the script: in `index.html` set the robots meta to `index, follow`, and replace `robots.txt` with:

```
User-agent: *
Allow: /
```

Leave `404.html` on `noindex, nofollow`. Do not add a second analytics tracker.

After the mirror is pushed, confirm the host before calling it public:

```powershell
curl.exe -sS -o NUL -w "%{http_code}" https://ihelpmaybe.github.io/hex-clout/
curl.exe -sS -o NUL -w "%{http_code}" https://ihelpmaybe.github.io/hex-clout/og.png
curl.exe -sS -o NUL -w "%{http_code}" https://ihelpmaybe.github.io/hex-clout/robots.txt
```

Expect `200`. Then set `remote-aware.json` → `"public": true` in this repository and on the published copy. Visit analytics stay off in that file until a live page load actually records the `hex-clout` slug.

## Checks

From the repository root:

```powershell
node scripts/wallet-readonly-check.mjs
```

The script reads `js/` next to itself. It fails if a provider `.request(` sits outside `js/wallet.js`, or if the method is not exactly `eth_requestAccounts` or `eth_chainId`.

## Hosting and CSP

The meta Content-Security-Policy in `index.html` allows `connect-src` to any `https:` host (custom RPC and public market APIs) plus loopback `http://127.0.0.1:*` and `http://localhost:*`. That connect list stays broad so a custom HTTPS or loopback RPC still works.

`404.html` uses a separate meta policy with no scripts. Its home link points at `/hex-clout/`. On a local root server, use the site root you served instead of that path.

Only hub `footer.js` is pinned with subresource integrity. Scripts that `footer.js` injects are not pinned. Details: [SECURITY.md](SECURITY.md).

## Remote awareness

`remote-aware.json` is at the repository root. It lists `http://127.0.0.1:5179/` and the planned hub URL. `public` stays `false` until that hub URL returns 200. There is no health endpoint. There is no `package.json`, so Dependabot does not apply.

## Sync the hub mirror

From the repository root, point `-HubRoot` at a local checkout of the hub site (the folder that contains the other project directories, not a `hex-clout` folder):

```powershell
powershell -File scripts/sync-to-hub.ps1 -HubRoot <path-to-ihelpmaybe.github.io>
```

The script copies the static face into `<HubRoot>\hex-clout\`, applies the Pages robots toggle on that copy only, and does not commit or push.
