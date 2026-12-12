# Shared face theme (hub kit)

Black + cyan PulseChain hero (HEX toggle on the mark). Same idea as footer + guide bars: **host once, mount with a short snippet.**

Used by Surveys, Socials, and Pulse Me. Product grids/cards stay local.

## Hosted files

- https://ihelpmaybe.github.io/kit/face-theme.css
- https://ihelpmaybe.github.io/kit/face-theme.js
- https://ihelpmaybe.github.io/kit/assets/pulsechain.png
- https://ihelpmaybe.github.io/kit/assets/hex-mark.png

## Drop-in

```html
<link rel="stylesheet" href="https://ihelpmaybe.github.io/kit/face-theme.css?v=1" />

<body class="ihmb-face" data-ihmb-site="SLUG" style="background:#000;color:#e8e8e8;margin:0">
  <!-- optional: guide bars first — see kit/GUIDE-BARS.md -->

  <header class="hero">
    <div class="hero-inner">
      <button type="button" class="hero-mark-btn" id="theme-toggle" aria-pressed="false" aria-label="Switch to HEX theme" title="Switch theme">
        <img class="hero-mark" id="theme-mark" src="https://ihelpmaybe.github.io/kit/assets/pulsechain.png" width="64" height="64" alt="" />
      </button>
      <div class="hero-copy">
        <p class="eyebrow" id="theme-eyebrow">PulseChain</p>
        <p class="brand">TITLE</p>
        <p class="lede">One short line. Not financial advice.</p>
      </div>
    </div>
  </header>

  <main class="wall">
    <!-- product content -->
  </main>

  <footer class="foot">…</footer>
  <!-- footer mount + visit pixel — see BOILERPLATE.md -->

  <script>
    window.IHMB_FACE_THEME = { storageKey: "SLUG-theme" };
  </script>
  <script src="https://ihelpmaybe.github.io/kit/face-theme.js?v=1" defer></script>
</body>
```

## Config

| Key | Default | Purpose |
|-----|---------|---------|
| `storageKey` | `ihmb-face-theme` | Per-face localStorage key so toggles do not clash |
| `assetBase` | hub `kit/assets` | Override mark URLs (local / mirror) |

## Keep local

- Directory / card / chat grids
- Product-only accents that are not Pulse↔HEX
- SEO / OG / sitemap (still BOILERPLATE §1)

## Survey Telegram bot

Public bot: [@PulseChainSurveyBot](https://t.me/PulseChainSurveyBot)  
Canonical URL lives in hub `social.json` → `surveyBot`. The shared footer mounts a **Telegram bot** link on every face automatically.

Optional hero CTA (product HTML):

```html
<p class="lede">… Or take any survey in Telegram.</p>
<p class="hero-actions">
  <a class="hero-cta" href="https://t.me/PulseChainSurveyBot" target="_blank" rel="noopener noreferrer">Telegram surveys</a>
</p>
```

## Pair with

[BOILERPLATE.md](../BOILERPLATE.md) · [GUIDE-BARS.md](./GUIDE-BARS.md) · [FOOTER.md](../FOOTER.md)
