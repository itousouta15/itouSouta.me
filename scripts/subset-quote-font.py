"""Regenerate the LXGW Heart Serif subset used by the homepage quote.

The quote (.quote-text in app/views/HomeView.tsx) is the only text set in
LXGW Heart Serif, so instead of loading the full ~10 MB font from a webfont
service, this keeps just the characters in that quote (plus common CJK
punctuation) in a tiny self-hosted WOFF2. Anything else falls back to
LINE Seed TW through the CSS font stack.

    pip install fonttools brotli
    python scripts/subset-quote-font.py

Re-run after changing the quote. The full TTF is downloaded from the official
release on first run and cached in scripts/font-sources/ (git-ignored).

License: IPA Font License 1.0 (see public/assets/fonts/LXGWHeartSerif-LICENSE.txt).
Derived fonts must keep that license and must not contain "IPA" in their name.
"""

import pathlib
import re
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / "scripts/font-sources/LXGWHeartSerif.ttf"
TARGET = ROOT / "public/assets/fonts/LXGWHeartSerif-quote.woff2"
SOURCE_URL = (
    "https://github.com/lxgw/LxgwHeartSerif/releases/download/v1.011/LXGWHeartSerif.ttf"
)

home = (ROOT / "app/views/HomeView.tsx").read_text(encoding="utf8")
match = re.search(r'className="quote-text">(.*?)</div>', home, re.S)
if not match:
    raise SystemExit("找不到 HomeView.tsx 裡的 .quote-text，腳本需要跟著更新")
quote = re.sub(r"<[^>]+>|\s", "", match.group(1))

chars = set(quote) | set(" 、。，！？「」『』…—・ー")

if not SOURCE.exists():
    SOURCE.parent.mkdir(parents=True, exist_ok=True)
    print(f"downloading {SOURCE_URL}")
    urllib.request.urlretrieve(SOURCE_URL, SOURCE)

font = TTFont(SOURCE)
available = font.getBestCmap().keys()
missing = sorted(c for c in set(quote) if ord(c) not in available)
if missing:
    raise SystemExit(f"字體裡沒有這些字：{''.join(missing)}")

options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["*"]
options.notdef_outline = True
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=sorted(ord(c) for c in chars if ord(c) in available))
subsetter.subset(font)
font.flavor = "woff2"
font.save(TARGET)
print(f"quote: {quote}")
print(f"{TARGET.name}: {TARGET.stat().st_size / 1024:.1f} KB")
