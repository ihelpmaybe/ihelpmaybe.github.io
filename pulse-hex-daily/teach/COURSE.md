# Pulse HEX Daily — course

Short class for reading HEX day history on Pulse and Ethereum.  
**Not financial advice.** No wallet. No send.

**Mascot:** none yet — listed on the board mascot **need** roster until art ships.

| Artifact | What |
|----------|------|
| [pulse-hex-daily.pptx](./pulse-hex-daily.pptx) | Slideshow (also opens in Google Slides) |
| [SPEECH.md](./SPEECH.md) | Spoken walkthrough — advance on each slide |
| [TEACH-OTHERS.md](./TEACH-OTHERS.md) | How to teach this class |
| [GOOGLE-SLIDES.md](./GOOGLE-SLIDES.md) | Import the deck into Google Slides |
| [../README.md](../README.md) | Product + local serve |
| [../DEPLOY.md](../DEPLOY.md) | Optional Worker you host |

## Class length

~15–25 minutes + optional local lab.

## Outcomes

Learner can:

1. Open the live face and switch Pulse / Ethereum.  
2. Chart a metric and explain what glow means.  
3. Name the feed model: public mirror · optional local JSON · optional self-hosted Worker.  
4. Say clearly: no always-on server we run for strangers; NFA.

## Session plan

| # | Block | Material |
|---|--------|----------|
| 1 | Brand + what it is | Slides 1–2 |
| 2 | Honesty — feed model | Slide 3 · live face |
| 3 | Use path · chart · glow | Slides 4–6 |
| 4 | Clone / teach rule | Slides 5 + 7 · [TEACH-OTHERS](./TEACH-OTHERS.md) |
| 5 | Lab (optional) | Clone · `npx serve .` · chart one card |

## Rebuild slides

From the vault `presentations/` folder:

```bash
python build_pulse_hex_daily_deck.py
```

Copies into `pulse-hex-daily/teach/`.
