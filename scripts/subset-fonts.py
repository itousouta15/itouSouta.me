"""Regenerate the sliced LINE Seed TW webfont served to the site.

The full OTF is ~3.4 MB per weight; even the old "common characters" subset
was ~1.6 MB per weight, downloaded in full by every first-time visitor. This
script instead splits the glyph set into many small WOFF2 slices and emits an
@font-face per slice with a `unicode-range`, so the browser only downloads the
slices containing characters that actually appear on the page (the same
technique Google Fonts uses for CJK).

Slices are ordered by how many pages each character appears on, read from the
pages `next build` prerenders (.next/server/app/**/*.html): slice 0 holds
ASCII, punctuation and the characters shared by almost every page (header,
footer, navigation), so a typical page needs only a handful of slices. Next come
characters only seen in app/ and content/ sources (client-rendered text), then
the rest of Big5 level 1. Characters outside that set fall back to the system
font.

    pip install fonttools brotli
    npm run build                 # so the prerendered pages reflect current content
    python scripts/subset-fonts.py [--full | --append-missing | --check]
    npx prettier --write app/line-seed.generated.css app/line-seed.generated.ts

Modes:
  --home            group extra homepage glyphs into one file per weight after a build.
  --full            (default) rebuild every slice with the current usage ordering.
                    Every filename changes, so run it only occasionally (re-optimize).
  --append-missing  add only characters the site uses that no slice covers, as new
                    slices after the existing ones; existing files stay untouched.
                    .github/workflows/fonts.yml runs this on every push to main.
  --check           report missing characters without writing (CI annotation).

Filenames carry a content hash, so the service worker's stale-while-revalidate
cache never serves an outdated slice.
"""

import collections
import hashlib
import html
import io
import logging
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

logging.disable(logging.WARNING)  # fontTools: "meta NOT subset", fsSelection notes

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = ROOT / "scripts/font-sources"  # full originals, kept out of public/
OUT_DIR = ROOT / "public/assets/fonts/line-seed"
CSS_OUT = ROOT / "app/line-seed.generated.css"
TS_OUT = ROOT / "app/line-seed.generated.ts"  # slice-0 URLs, preloaded by RootDocument
URL_BASE = "/assets/fonts/line-seed"

PRERENDERED = ROOT / ".next/server/app"

WEIGHTS = {400: "Rg", 700: "Bd"}
# Sizes tuned by measuring the characters real pages render (both weights):
# ~400 KB per page on average versus 3.2 MB for the old unsliced subsets.
# LINE Seed glyphs are heavy (~400 B each), so small slices waste less on
# characters a page doesn't use; HTTP/2 makes the extra requests cheap.
FIRST_SLICE_EXTRA = 300  # most widely used non-ASCII characters bundled into slice 0
USED_SLICE_SIZE = 16  # characters per slice for the rest of the site's characters
REST_SLICE_SIZE = 50  # characters per slice for never-used (Big5) characters, e.g. guestbook text

# Always in slice 0: ASCII. Everything else (punctuation included) is placed by usage.
basic = {chr(i) for i in range(0x20, 0x7F)}
# Kept in the font (placed by usage): Latin-1, general/CJK punctuation, full-width forms.
EXTRA_RANGES = ((0xA0, 0x100), (0x2000, 0x2070), (0x3000, 0x3040), (0xFF00, 0xFFF0))

common = set(basic) | {chr(i) for start, end in EXTRA_RANGES for i in range(start, end)}
# Big5 level 1 (0xA440-0xC67E): ~5,400 most common Traditional Chinese chars.
for lead in range(0xA4, 0xC6 + 1):
    for trail in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
        try:
            c = bytes([lead, trail]).decode("big5")
        except UnicodeDecodeError:
            continue
        if len(c) == 1:
            common.add(c)

freq = collections.Counter()
for folder in ("app", "content"):
    for path in (ROOT / folder).rglob("*"):
        if path.is_file() and path.suffix in {".tsx", ".ts", ".md", ".json", ".mjs"}:
            try:
                freq.update(path.read_text(encoding="utf8"))
            except UnicodeDecodeError:
                pass

# How many prerendered pages each character's visible text appears on.
pages = collections.Counter()
page_files = list(PRERENDERED.rglob("*.html")) if PRERENDERED.exists() else []
for path in page_files:
    raw = path.read_text(encoding="utf8", errors="ignore")
    raw = re.sub(r"<(script|style|noscript)\b.*?</\1>", "", raw, flags=re.S)
    pages.update(set(html.unescape(re.sub(r"<[^>]+>", " ", raw))))
if not page_files:
    print("warning: no prerendered pages (run `npm run build` first); ordering by source frequency only")

fonts = {w: (SOURCES / f"LINESeedTW_OTF_{name}.woff2").read_bytes() for w, name in WEIGHTS.items()}
available = set.intersection(
    *({chr(cp) for cp in TTFont(io.BytesIO(data)).getBestCmap()} for data in fonts.values())
)
chars = {
    c for c in (common | set(freq) | set(pages)) if ord(c) >= 0x20 and c != "\x7f" and c in available
}

# Order: basics + characters on the most pages, then characters seen only in
# sources (by frequency), then never-used characters by code point.
used = sorted(
    (c for c in chars if c not in basic and (pages[c] or freq[c])),
    key=lambda c: (-pages[c], -freq[c], ord(c)),
)
unused = sorted((c for c in chars if c not in basic and not (pages[c] or freq[c])), key=ord)
slices = [sorted(c for c in chars if c in basic) + used[:FIRST_SLICE_EXTRA]]
rest_used = used[FIRST_SLICE_EXTRA:]
slices += [rest_used[i : i + USED_SLICE_SIZE] for i in range(0, len(rest_used), USED_SLICE_SIZE)]
slices += [unused[i : i + REST_SLICE_SIZE] for i in range(0, len(unused), REST_SLICE_SIZE)]


def unicode_range(group):
    """Compress code points into CSS unicode-range syntax (U+4E00-4E05, ...)."""
    cps = sorted(ord(c) for c in group)
    parts, start = [], cps[0]
    for prev, cp in zip(cps, cps[1:] + [None]):
        if cp != prev + 1:
            parts.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
            start = cp
    return ", ".join(parts)


def build_slice(weight, index, group, *, home=False):
    """Subset one slice to WOFF2, write it, and return (url, css block, size)."""
    font = TTFont(io.BytesIO(fonts[weight]))
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.notdef_outline = True
    options.name_IDs = ["*"]
    options.hinting = False  # ~12% smaller; CFF hints barely matter on modern screens
    options.desubroutinize = True  # ~20% smaller: shared subroutines don't survive slicing
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[ord(c) for c in group])
    subsetter.subset(font)
    buffer = io.BytesIO()
    font.flavor = "woff2"
    font.save(buffer)
    blob = buffer.getvalue()
    digest = hashlib.sha1(blob).hexdigest()[:8]
    name = f"{WEIGHTS[weight].lower()}-{index:02d}.{digest}.woff2"
    family = "LINE Seed TW"
    if home:
        family = "LINE Seed Home"
        name = f"home-{WEIGHTS[weight].lower()}.{digest}.woff2"
        (OUT_DIR.parent / name).write_bytes(blob)
        url = f"/assets/fonts/{name}"
    else:
        (OUT_DIR / name).write_bytes(blob)
        url = f"{URL_BASE}/{name}"
    block = [
        "@font-face {",
        f'  font-family: "{family}";',
        "  font-style: normal;",
        f"  font-weight: {weight};",
        "  font-display: swap;",
        f'  src: url("{url}") format("woff2");',
        f"  unicode-range: {unicode_range(group)};",
        "}",
    ]
    return url, block, len(blob)


def covered_by_css():
    """Characters (per weight) already covered by the committed slices, and the next free index."""
    covered = {w: set() for w in WEIGHTS}
    next_index = 0
    text = CSS_OUT.read_text(encoding="utf8") if CSS_OUT.exists() else ""
    for block in re.findall(r"@font-face\s*{(.*?)}", text, flags=re.S):
        weight = int(re.search(r"font-weight:\s*(\d+)", block).group(1))
        index = int(re.search(r"/[a-z]+-(\d+)\.[0-9a-f]+\.woff2", block).group(1))
        next_index = max(next_index, index + 1)
        for lo, hi in re.findall(r"U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?", re.search(r"unicode-range:([^;]+);", block, re.S).group(1)):
            covered[weight].update(chr(cp) for cp in range(int(lo, 16), int(hi or lo, 16) + 1))
    return covered, next_index


MODE = sys.argv[1] if len(sys.argv) > 1 else "--full"
if MODE == "--home":
    # Slice zero is already preloaded. Other pages keep their original unicode ranges.
    home_chars = set()
    for filename in ("index.html", "en.html"):
        raw = (PRERENDERED / filename).read_text(encoding="utf8")
        raw = re.sub(r"<(script|style|noscript)\b.*?</\1>", "", raw, flags=re.S)
        home_chars.update(html.unescape(re.sub(r"<[^>]+>", " ", raw)))
    first = TTFont(next(OUT_DIR.glob("rg-00.*.woff2")))
    extra = sorted((home_chars & chars) - {chr(cp) for cp in first.getBestCmap()})
    css = ["/* Generated by python scripts/subset-fonts.py --home */"]
    for weight in fonts:
        css += build_slice(weight, 0, extra, home=True)[1]
    (ROOT / "app/home-fonts.generated.css").write_text("\n".join(css) + "\n", encoding="utf8")
    sys.exit(0)
if MODE not in {"--full", "--append-missing", "--check"}:
    raise SystemExit(f"unknown mode {MODE}; use --full (default), --append-missing or --check")
OUT_DIR.mkdir(parents=True, exist_ok=True)

if MODE in {"--append-missing", "--check"}:
    # Characters the site actually uses that the committed slices don't cover.
    # Only those are added, in new slices appended after the existing ones, so
    # existing files keep their names (no churn in git, no cache invalidation).
    covered, next_index = covered_by_css()
    wanted = {c for c in (set(freq) | set(pages)) if ord(c) >= 0x20 and c != "\x7f" and c in available}
    missing = sorted(
        wanted - set.intersection(*covered.values()), key=lambda c: (-pages[c], -freq[c], ord(c))
    )
    print(f"{len(page_files)} prerendered pages scanned; {len(missing)} used characters not in the font slices")
    if missing:
        print("  missing: " + "".join(missing[:80]) + (" ..." if len(missing) > 80 else ""))
    if MODE == "--check":
        # GitHub Actions shows this as an annotation; CI stays green (fonts.yml fixes it on main).
        if missing:
            print(f"::warning title=LINE Seed slices::{len(missing)} characters fall back to the system font; "
                  "merge to main and fonts.yml appends them (or run scripts/subset-fonts.py --append-missing)")
        sys.exit(0)
    if not missing:
        sys.exit(0)
    css = [CSS_OUT.read_text(encoding="utf8").rstrip("\n")]
    groups = [missing[i : i + USED_SLICE_SIZE] for i in range(0, len(missing), USED_SLICE_SIZE)]
    for weight in fonts:
        for offset, group in enumerate(groups):
            css += build_slice(weight, next_index + offset, group)[1]
    CSS_OUT.write_text("\n".join(css) + "\n", encoding="utf8")
    print(f"appended {len(groups)} slices x {len(fonts)} weights")
    sys.exit(0)

# --full: rebuild every slice from scratch with the current usage ordering.
for old in OUT_DIR.glob("*.woff2"):
    old.unlink()
css = [
    "/* 自動產生，請勿手動修改：python scripts/subset-fonts.py",
    "   LINE Seed TW 依 unicode-range 切片，瀏覽器只下載頁面用到的字所在的切片。 */",
]
total = collections.Counter()
first_slices = []
for weight in fonts:
    for index, group in enumerate(slices):
        url, block, size = build_slice(weight, index, group)
        css += block
        total[weight] += size
        if index == 0:
            first_slices.append(url)

CSS_OUT.write_text("\n".join(css) + "\n", encoding="utf8")
TS_OUT.write_text(
    "// 自動產生，請勿手動修改：python scripts/subset-fonts.py\n"
    "// LINE Seed TW 第 0 片（ASCII 與全站最常用的字），每頁都會用到，由 RootDocument 預載。\n"
    "export const LINE_SEED_PRELOAD = [\n"
    + "".join(f'  "{url}",\n' for url in first_slices)
    + "];\n",
    encoding="utf8",
)
print(f"{len(page_files)} prerendered pages scanned")
print(f"{len(slices)} slices x {len(fonts)} weights, {len(chars)} characters")
for weight in fonts:
    print(f"  {weight}: {total[weight] // 1024} KB total")
print(f"  slice 0 ({len(slices[0])} chars): see {OUT_DIR.relative_to(ROOT)}")
