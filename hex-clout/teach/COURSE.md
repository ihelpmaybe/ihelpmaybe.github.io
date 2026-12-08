# Hex Clout — course

Hex Clout is an unofficial, static HEX starter desk. It runs in the browser. It does not hold keys, broadcast transactions, or operate a shared server.

Not affiliated with HEX, PulseChain, or HEXscout. Not financial advice.

## Who this is for

Someone who can open the desk and tell a live chain read from a labeled demo. The in-app Learn articles cover HEX concepts. This course covers how to use the desk without misreading it.

## How to open the desk

Follow [README.md](../README.md). Local preview: repository root, `npx --yes serve -l 5179 --no-port-switching .`, then `http://127.0.0.1:5179/`.

Planned public URL: `https://ihelpmaybe.github.io/hex-clout/`. Until that address returns a page, teach from the local server. Do not send people to a missing host.

## Session order

| # | Slide title | On the desk | Script |
|---|-------------|-------------|--------|
| 1 | What Hex Clout is | Start | [SPEECH.md](SPEECH.md) §1 |
| 2 | Start, then choose a bag | Start → Portfolio chooser | §2 |
| 3 | Demo bag vs Read live | Portfolio | §3 |
| 4 | Prices are tagged | Market | §4 |
| 5 | Stake math does not write the chain | Stake (Pro: Ladder) | §5 |
| 6 | Lessons already on the desk | Learn | §6 |
| 7 | Privacy and Support | Support, Settings | §7 |
| 8 | Buy is a link, not a checkout | Buy (Pro only) | §8 |
| 9 | What this desk will not do | — | §9 |

One path: Start → explicit bag choice → Read live or demo → Market tags → Stake as math only. Do not open with Buy.

## Files

| File | Role |
|------|------|
| [SPEECH.md](SPEECH.md) | Spoken walkthrough, one section per slide |
| [TEACH-OTHERS.md](TEACH-OTHERS.md) | Instructor rules |
| [Hex-Clout-course.pptx](Hex-Clout-course.pptx) | Slide file for Google Slides or PowerPoint |
| [build_deck.py](build_deck.py) | Rebuilds the slide file from the same outline |

## Google Slides

1. Open [Google Slides](https://slides.google.com).
2. **Blank presentation**, or **File → Import slides → Upload** and choose `teach/Hex-Clout-course.pptx`.
3. If you upload the PPTX, speaker notes are the speech sections. Keep one section per slide.
4. If you build slides by hand, use the titles in the table above and paste the matching section from [SPEECH.md](SPEECH.md) into speaker notes.
5. Share or present from Slides. The desk itself stays the demo. Slides are not a second product.

## Product docs the class should match

- Run and publish steps: [README.md](../README.md)
- Data flows, RPC, footer, CSP: [SECURITY.md](../SECURITY.md)
- In-app lessons: Learn (What is HEX, staking, ladders, buying, custody, tax notes, PulseChain). Those articles are educational and already say they are not advice.

## Mascot

No mascot art ships with this course. Teach from the desk. Do not invent a character in the slides.

## Honesty checks before you present

- Demo net-worth appears only after the chooser picks the demo bag.
- Live rows name the RPC hosts and show truncation when a chain has more than 40 open stakes.
- Market tiles say live or sketch. Sketch is not a live quote.
- Wallet connect, when used, requests accounts only.
- Stake and Ladder do not send transactions.
