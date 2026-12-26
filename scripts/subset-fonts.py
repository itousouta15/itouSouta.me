"""Regenerate the LINE Seed TW subsets served by globals.css.

The full OTF (~3.4 MB per weight) is far larger than the site needs. This keeps
ASCII, punctuation, Big5 level-1 (common) Traditional Chinese and every
character that appears in app/ or content/. Rare glyphs fall back to the system
font through the CSS font stack.

    pip install fonttools brotli
    python scripts/subset-fonts.py

Re-run after adding content that uses characters outside the common set.
"""

import pathlib
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "public/assets/fonts"  # served subsets
SOURCES = ROOT / "scripts/font-sources"  # full originals, kept out of public/

chars = set()
# Big5 level 1 (0xA440-0xC67E): ~5,400 most common Traditional Chinese chars.
for lead in range(0xA4, 0xC6 + 1):
    for trail in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
        try:
            c = bytes([lead, trail]).decode("big5")
        except UnicodeDecodeError:
            continue
        if len(c) == 1:
            chars.add(c)
for start, end in ((0x20, 0x7F), (0xA0, 0x100), (0x2000, 0x2070), (0x3000, 0x3040), (0xFF00, 0xFFF0)):
    chars.update(chr(i) for i in range(start, end))
for folder in ("app", "content"):
    for path in (ROOT / folder).rglob("*"):
        if path.is_file() and path.suffix in {".tsx", ".ts", ".css", ".md", ".json", ".mjs"}:
            try:
                chars.update(path.read_text(encoding="utf8"))
            except UnicodeDecodeError:
                pass
chars = {c for c in chars if ord(c) >= 0x20 and c != "\x7f"}

for weight in ("Rg", "Bd"):
    source = SOURCES / f"LINESeedTW_OTF_{weight}.woff2"
    target = FONTS / f"LINESeedTW_OTF_{weight}.common.woff2"
    font = TTFont(source)
    available = font.getBestCmap().keys()
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.notdef_outline = True
    options.name_IDs = ["*"]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=sorted(ord(c) for c in chars if ord(c) in available))
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(target)
    print(f"{target.name}: {target.stat().st_size // 1024} KB")
