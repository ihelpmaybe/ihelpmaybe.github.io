"""Rebuild teach/Hex-Clout-course.pptx from the course outline.

Requires python-pptx. Run from the repository root:

    python teach/build_deck.py
"""

from pathlib import Path

from pptx import Presentation
from pptx.util import Inches, Pt

SLIDES = [
    (
        "Hex Clout",
        "Unofficial HEX starter desk.\nStatic page. Read-only. Not financial advice.",
        "Hex Clout is an unofficial starter desk for HEX. It is a static page. Your browser does the work. There is no Hex Clout server holding accounts. It is not the HEX project, not PulseChain, and not a custodian. Nothing on this desk can move funds.",
    ),
    (
        "Start, then choose a bag",
        "Finish Start.\nPick demo or live before any net-worth appears.",
        "Open the desk and stay on Start. The tour ends at a choice: look at a demo bag, or read a live address. Do not skip that choice.",
    ),
    (
        "Demo bag vs Read live",
        "Demo figures are layout data.\nRead live uses the RPC hosts shown on the page.",
        "If you pick the demo, say so. Those figures are not someone’s stake. Read live asks an injected wallet for accounts only, or uses an address you paste. PulseChain and Ethereum are separate bags. Lists stop at forty open stakes per chain and say when they are truncated.",
    ),
    (
        "Prices are tagged",
        "Live or sketch.\nQuote the tag with the number.",
        "Market can refresh DexScreener spots when the browser allows it. Sketch means the desk did not get a live spot. Dollar totals use those spots, so a sketch price makes a sketch total.",
    ),
    (
        "Stake math does not write the chain",
        "Calculator and ladder are illustrations.\nNo stake is opened from this desk.",
        "Stake and Ladder do not open, end, or edit a stake. A live bag can list open stakes. That list is still a read. Guide mode hides Buy and Ladder. Pro shows them. The mode switch is not a transaction.",
    ),
    (
        "Lessons on the desk",
        "Learn holds the HEX articles.\nThis course is about the desk.",
        "Use Learn for what HEX, staking, ladders, custody, and PulseChain are. Use this course for what Hex Clout will and will not do. The articles are not trading instructions.",
    ),
    (
        "Privacy and Support",
        "The watch address goes to your RPC.\nSaved addresses stay in this browser.",
        "Read live sends the watch address to the configured RPC. Market refresh may call a public price API. Fonts and the hub footer load when online. The footer may record an anonymous visit for hex-clout. Settings can clear saved addresses.",
    ),
    (
        "Buy is a link, not a checkout",
        "Pro only. New tab.\nStop before a real payment.",
        "Buy is hidden in Guide mode. In Pro it opens an outside on-ramp. Hex Clout does not take payment. Stop the demo on the link.",
    ),
    (
        "What this desk will not do",
        "No keys. No broadcast.\nNo demo dressed up as a portfolio.",
        "Hex Clout will not custody keys or broadcast a stake, swap, or transfer. Swap, News, and Leagues are not in the nav. Teach from a server you can open. Do not send the class to a public URL that is not published yet.",
    ),
]


def main() -> None:
    out = Path(__file__).resolve().parent / "Hex-Clout-course.pptx"
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    prs.core_properties.title = "Hex Clout"
    prs.core_properties.subject = "How to use the Hex Clout desk"
    layout = prs.slide_layouts[1]
    for title, body, notes in SLIDES:
        slide = prs.slides.add_slide(layout)
        slide.shapes.title.text = title
        frame = slide.placeholders[1].text_frame
        frame.clear()
        lines = body.split("\n")
        frame.text = lines[0]
        for line in lines[1:]:
            p = frame.add_paragraph()
            p.text = line
            p.level = 0
            p.font.size = Pt(24)
        slide.notes_slide.notes_text_frame.text = notes
    prs.save(out)
    print(out)


if __name__ == "__main__":
    main()
