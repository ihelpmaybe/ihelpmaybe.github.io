# Pulse HEX Daily

**Live:** https://ihelpmaybe.github.io/pulse-hex-daily/

Pulse / Ethereum HEX day history · charts · glow on outsized moves.  
Read-only. **Not financial advice.**

## Run locally

```bash
git clone https://github.com/ihelpmaybe/pulse-hex-daily.git
cd pulse-hex-daily
npx --yes serve .
```

Open the URL `serve` prints (usually `http://127.0.0.1:3000`).  
**Reload feed** hits the public mirror. Optional multi‑MB offline JSON under `data/` is local-only (gitignored) for **Load local snapshot**.

## What this is

| Piece | Role |
|-------|------|
| `index.html` + `app.js` + `styles.css` | Static viewer (GitHub Pages) |
| Public mirror | Default live feed (`hexstats.chingching.xyz`) |
| `worker-src/` | Optional Cloudflare Worker you can deploy yourself — see `DEPLOY.md` |

There is **no** always-on server we run for strangers. Pages serves the static face; the feed is a public mirror (or your own Worker if you deploy one).

## Teach

Course, slides, speech: [`teach/COURSE.md`](./teach/COURSE.md).

## Hub

[ihelpmaybe.github.io](https://ihelpmaybe.github.io/)

License: MIT (`LICENSE`).
