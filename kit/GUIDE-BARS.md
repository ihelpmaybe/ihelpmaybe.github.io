# Shared guide bars (hub kit)

One live · prices · news strip for every public face. Same idea as the shared footer: **host the kit once, mount with a short snippet.**

## Hosted files

- https://ihelpmaybe.github.io/kit/guide-bars.js
- https://ihelpmaybe.github.io/kit/guide-bars.css
- https://ihelpmaybe.github.io/hex-tv-guide/data/bars-config.json (speeds · symbols · toggles)
- https://ihelpmaybe.github.io/hex-tv-guide/data/paperboy.json (news)
- https://ihelpmaybe.github.io/hex-tv-guide/data/feed.js (live / soon)

Editor Save publishes config + news to the Guide data files only. Kit JS/CSS updates when the shared script changes.

## Drop-in

```html
<link rel="stylesheet" href="https://ihelpmaybe.github.io/kit/guide-bars.css?v=3" />
<header class="board-chrome" id="lt-guide-bars" aria-label="Live prices and news">
  <div class="ticker" id="lt-live-bar" hidden>
    <div class="ticker-track" id="lt-live-track"></div>
  </div>
  <div class="price-ticker">
    <div class="price-crawl" aria-label="PulseChain prices">
      <div class="ticker-track" id="lt-price-track"></div>
    </div>
  </div>
  <div class="news-ticker" id="lt-news-ticker">
    <div class="news-crawl" aria-label="News">
      <div class="ticker-track" id="lt-news-track" aria-live="polite"></div>
    </div>
  </div>
</header>
<script>
  window.IHMB_GUIDE_BARS = {
    /* optional: showPrices: false on chart faces */
  };
</script>
<script src="https://ihelpmaybe.github.io/kit/guide-bars.js?v=11" defer></script>
```

Defaults already point at the Guide feed, shared config, and Paperboy. Override only when a face must hide a bar (`showPrices: false`) or when HEX TV Guide paints live itself (`feedFromHost: true`).

## CSP

Allow `https://ihelpmaybe.github.io` in `script-src`, `style-src`, and `connect-src` (feed + config + Paperboy + DexScreener stays on `api.dexscreener.com`).
