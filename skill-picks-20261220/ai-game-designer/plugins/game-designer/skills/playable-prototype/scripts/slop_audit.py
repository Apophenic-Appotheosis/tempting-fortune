#!/usr/bin/env python3
"""Flag the tells that make a browser prototype read as "AI-generated" instead of as a game.

  python3 slop_audit.py games/                    # every <game>/index.html under games/
  python3 slop_audit.py my-game/index.html --json
  python3 slop_audit.py selftest

It reads the HTML statically (no browser) and looks for the patterns players and reviewers
name when they call a game "AI slop": a landing-page title screen, app chrome, designer notes
on screen, the default font and colour picks, and machine-written copy (middle-dot chains,
tricolon slogans, bilingual subtitles). Each flag says what to do instead. The checks are
heuristics: a clean report is necessary, not sufficient, so still look at every screenshot.
Rules and examples: references/anti-slop.md. Python 3 standard library only. Exit code 1 when
any FAIL flag is raised.
"""
import argparse
import json
import os
import re
import sys

# Fonts so common in generated pages that they read as "no decision was made".
OVERUSED_FONTS = {
    "inter", "fraunces", "space grotesk", "outfit", "poppins", "dm sans", "plus jakarta sans",
    "manrope", "sora", "syne", "ibm plex sans", "montserrat", "roboto", "open sans", "lato",
    "nunito", "playfair display", "cormorant garamond", "instrument serif", "geist",
}
DESIGNER_COPY = [
    (r"\bno ads\b|\bno paid\b|nothing here can be bought|pay[- ]to[- ]win|no daily chores", "a virtue statement about the design"),
    (r"\bdemo speed\b|\bdebug\b|\bplaceholder\b|^v\d+\.\d+(?:\.\d+)?$|\bbuild \d{2,}", "a developer control or note (or a version stamp)"),
    (r"showcase session|designed with|from the (?:design|one-page|economy|beat)|cost[- ]curve|greybox|\bv\d\b", "provenance meant for the designer"),
    (r"\d+(?:\.\d+)?\s*[×x*]\s*\d+(?:\.\d+)?\s*\^|\^\(", "a formula"),
    (r"\b(?:takes|lasts) \d+(?:\.\d+)? ?min of\b|at 1×", "a pacing number from the spreadsheet"),
]
# Characters that render as colour emoji by default (★ ◆ ✦ and other text dingbats are fine).
# Words and frames that measured studies and editors' guides find far more often in model text.
AI_PHRASES = re.compile(r"\b(?:testament to|tapestry|vibrant|nestled|seamless(?:ly)?|embark|delve|unleash|elevate|supercharge|"
                        r"world-class|next-generation|boasts|in the heart of|serves as|stands as|(?:journey|adventure) awaits|"
                        r"(?:is|are|isn't|aren't|not) just (?:a|an|the)?\s*\w+[,.;]? (?:but|it's|they're))\b", re.I)
EMOJI = re.compile("[\U0001F000-\U0001FAFF✨✅❌⭐⌚⌛⏩-⏺☔☕⚡⚽⛄⛔⛪⛲-⛽]")
CJK = re.compile("[぀-ヿ㐀-鿿가-힯]")
CREDITS = re.compile(r"\bcredits?\b|クレジット|만든 사람|制作信息|créditos", re.I)
LATIN_WORD = re.compile(r"[A-Za-z]{3,}")
TAG = re.compile(r"<[^>]+>")
BLOCK = re.compile(r"</?(?:p|div|h[1-6]|li|ul|ol|button|section|header|footer|nav|main|aside|br|tr|td|dialog)\b[^>]*>", re.I)
INTERP = re.compile(r"\$\{[^}]*\}")
CODEY = re.compile(r"=>|[;{}]|^\s*[#.]?[\w-]+\s*\(|\bpx\b|rgba?\(|https?://|^[\w.-]+$|^#[0-9a-f]{3,8}$", re.I)
TEST_LINE = re.compile(r"\bok\(|console\.|\bthrow\b|assert|selftest|SELFTEST")


def blocks(src, tag):
    return re.findall(rf"<{tag}\b[^>]*>(.*?)</{tag}>", src, re.S | re.I)


def strip_comments(js):
    js = re.sub(r"/\*.*?\*/", "", js, flags=re.S)
    return re.sub(r"(?m)(^|[^:\\])//.*$", r"\1", js)


def js_strings(js):
    """String and template literals (which may span lines), skipping self-test assertion lines."""
    kept = "\n".join(line for line in strip_comments(js).splitlines() if not TEST_LINE.search(line))
    rx = r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`"
    return [next(g for g in m.groups() if g is not None) for m in re.finditer(rx, kept)]


def visible_copy(src):
    """Text a player could read: HTML text nodes plus string literals that look like prose."""
    body = re.sub(r"<(script|style)\b.*?</\1>", " ", src, flags=re.S | re.I)
    body = BLOCK.sub("\n", body)
    texts = [re.sub(r"\s+", " ", t).strip() for t in TAG.sub(" ", body).splitlines()]
    for s in js_strings("\n".join(blocks(src, "script"))):
        for part in BLOCK.sub("\n", s).splitlines():
            part = re.sub(r"\s+", " ", INTERP.sub("0", TAG.sub(" ", part))).strip()
            if part and not CODEY.search(part) and (" " in part or CJK.search(part) or "·" in part):
                texts.append(part)
    return [t for t in texts if t and re.search(r"[^\W\d_]", t)]


def fonts(src):
    names = set()
    for fam in re.findall(r"family=([^&\"'>]+)", src):
        for part in fam.split("|"):
            names.add(part.split(":")[0].replace("+", " ").strip().lower())
    for decl in re.findall(r"font-family\s*:\s*([^;}\"]+)", src, re.I):
        for part in decl.split(","):
            names.add(part.strip().strip("'\"").lower())
    return names


def audit(src):
    css = "\n".join(blocks(src, "style")) + "\n" + " ".join(re.findall(r"style=\"([^\"]*)\"", src))
    copy = visible_copy(src)
    joined = "\n".join(copy)
    flags = []

    def flag(level, code, msg, hits=None):
        flags.append({"level": level, "code": code, "message": msg, "examples": (hits or [])[:4]})

    used = fonts(src)
    stock = sorted(used & OVERUSED_FONTS)
    if stock:
        flag("WARN", "stock-font", "Stock web font(s) " + ", ".join(stock) + ". Pick a face that belongs to this world "
             "(era, material, culture of the setting) and let the title be a drawn logotype.")
    pixel = re.search(r"image-rendering\s*:\s*(?:pixelated|crisp-edges)", css, re.I)   # bitmap text drawn on canvas
    if not pixel and not (used - {"system-ui", "-apple-system", "sans-serif", "serif", "monospace", "segoe ui", "inherit", "var(--ui)", ""}):
        flag("WARN", "browser-font", "Only system fonts. The game will look like a web form.")
    if re.search(r"background-clip\s*:\s*text", css, re.I):
        flag("FAIL", "gradient-text", "Gradient-filled text (background-clip: text). This is the landing-page headline "
             "look; colour the title with the world's light (outline, bevel, carved, painted) instead.")
    tracked = [m for m in re.finditer(r"\{[^}]*\}", css)
               if re.search(r"text-transform\s*:\s*uppercase", m.group(0), re.I)
               and re.search(r"letter-spacing\s*:\s*(?:0?\.(?:1[2-9]|[2-9])\d*|[1-9]\d*(?:\.\d+)?)em", m.group(0), re.I)]
    if len(tracked) >= 2:
        flag("WARN", "eyebrow-caps", f"{len(tracked)} widely tracked UPPERCASE styles. Kicker/eyebrow labels "
             "('A ROGUELIKE DECKBUILDER') are a marketing-page device. Cut them or use one, in the world's voice.")
    if re.search(r"backdrop-filter", css, re.I):
        flag("WARN", "glass-panels", "Frosted-glass panels (backdrop-filter). Use materials from the world: paper, "
             "wood, slate, metal, cloth.")
    dots = [t for t in copy if "·" in t]
    n_dots = sum(t.count("·") for t in copy)
    if n_dots > 6:
        flag("FAIL", "middot-chains", f"{n_dots} middle dots in on-screen copy. 'A · B · C' chains are the clearest "
             "machine-writing tell. Use layout (line breaks, columns, icons) or a real sentence.", dots)
    dashes = [t for t in copy if "—" in t]
    if len(dashes) > 5:
        flag("WARN", "em-dashes", f"{len(dashes)} strings with em dashes. Rewrite as two short sentences.", dashes)
    has_credits = any(CREDITS.fullmatch(TAG.sub("", t).strip()) for t in js_strings("\n".join(blocks(src, "script")))) \
        or bool(re.search(r">\s*(?:Credits|クレジット|만든 사람들|制作信息)\s*<", src))
    for i, (pattern, why) in enumerate(DESIGNER_COPY):
        if i == 2 and has_credits:
            continue    # provenance belongs on a credits screen, and this game has one
        hits = [t for t in copy if re.search(pattern, t, re.I)]
        if hits:
            flag("FAIL", "designer-copy", f"On-screen text is {why}. Keep it in the design doc, the README or a "
                 "credits screen; the player should read the world, not the spreadsheet.", hits)
    pct = [t for t in copy if re.search(r"\d+(?:\.\d+)?\s?%", t)]
    if len(pct) > 6:
        flag("WARN", "spreadsheet-numbers", f"{len(pct)} strings with percentages. Show one number where the decision "
             "is made and put the rest behind a Details/Rates screen.", pct)
    slogans = [t for t in copy if len(t) <= (60 if CJK.search(t) else 90) and not re.search(r"\d", t)
               and re.fullmatch(r"(?:[^.!?。]{2,40}[.。]\s*){3}", t)
               and all(len(s.split()) <= 7 for s in re.split(r"[.。]\s*", t) if s)]
    if slogans:
        flag("WARN", "tricolon-slogan", "Three-beat slogan ('Five planets. Exponential rigs. One signal.'). It reads "
             "as ad copy. Say one concrete thing the player will do, or show it.", slogans)
    body_text = TAG.sub(" ", re.sub(r"<(script|style)\b.*?</\1>", " ", src, flags=re.S | re.I))
    emoji = [t for t in copy if EMOJI.search(t)] + [m for m in EMOJI.findall(body_text)]
    if len(emoji) > 2:
        flag("WARN", "emoji-icons", f"{len(emoji)} strings use emoji as icons. Draw the icon in the game's style.", emoji)
    bilingual = [t for t in copy if CJK.search(t) and len(LATIN_WORD.findall(t)) >= 2 and re.search(r"[·/|]", t)]
    if len(bilingual) >= 2:
        flag("WARN", "bilingual-labels", "Labels that carry two languages at once. Show the active language only; "
             "the language switch is in the menu.", bilingual)
    static = re.sub(r"<script\b.*?</script>", " ", src, flags=re.S | re.I)
    # a row of 4+ icon-only buttons (empty, a glyph or an inline svg) is an app toolbar
    icon_btn = r"<button\b[^>]*>\s*(?:<svg\b.*?</svg>|[^<\w]{0,3}|\?)\s*</button>"
    rows = [len(re.findall(icon_btn, m.group(0), re.S)) for m in re.finditer(rf"(?:{icon_btn}\s*){{4,}}", static, re.S)
            if not re.search("[▲▼◀▶←↑→↓]", m.group(0))]   # a touch d-pad is a control, not a toolbar
    if rows:
        flag("WARN", "icon-row", f"A row of {max(rows)} icon-only buttons: an app toolbar. Put sound, language, speed and help "
             "in a pause menu behind one menu button plus Esc; keep only the control players use every minute.")
    kbd = max([len(re.findall(r"<kbd\b", static, re.I))]
              + [len(re.findall(r"<kbd\b", t, re.I)) for t in js_strings("\n".join(blocks(src, "script")))])
    if kbd >= 6:
        flag("WARN", "key-cheatsheet", f"{kbd} <kbd> chips on one screen. A keyboard table on the title screen reads as docs; "
             "teach controls in play, one at a time, and keep the full list in the pause menu.")
    vocab = [t for t in copy if AI_PHRASES.search(t)]
    if vocab:
        flag("WARN", "ai-phrasing", "Stock model phrasing (testament, tapestry, vibrant, 'not just X but Y', 'serves as'). "
             "Say the plain, specific thing in the world's voice.", vocab)
    arrows = [t for t in copy if len(t) <= 40 and re.search(r"[^\d\s]\s?→\s*$", t)]
    if arrows:
        flag("WARN", "cta-arrow", "Button labels ending in '→' ('Set out →') are a web call-to-action. A game menu item is "
             "just the verb; the cursor shows it can be chosen.", arrows)
    rules = re.findall(r"([^{}]+)\{([^{}]*)\}", css)
    grids = [sel.strip() for sel, body in rules if re.search(r"grid-template-columns\s*:\s*(?:repeat\(\s*[2-4]\s*,|1fr 1fr)", body)]
    carded = sorted({g for g in grids for sel, body in rules
                     if any(part.strip().startswith(g + " ") and not re.search(r"\s(?:b|kbd|span|i|em|small|strong|svg|img)$", part.strip())
                            for part in sel.split(","))
                     and "border-radius" in body and "background" in body})
    if carded:
        flag("WARN", "card-grid", "Grids of rounded, filled boxes (" + ", ".join(carded[:4]) + "): the feature-card row and "
             "stat-card row of generated landing pages. Use a ledger, a manual page, a manifest, or objects from the world.")
    stripes = [sel.strip() for sel, body in rules if "::" not in sel and re.search(r"border-(?:left|right)\s*:\s*[3-9]px solid", body) and "background" in body]
    if stripes:
        flag("WARN", "side-stripe", "A thick accent border on one side of a filled box (" + ", ".join(stripes[:3]) + ") is the "
             "callout of generated docs and dashboards. Mark importance with the world's own signs.")
    radii = re.findall(r"border-radius\s*:\s*(\d+)px", css)
    if len(radii) >= 10:
        top = max(set(radii), key=radii.count)
        if radii.count(top) / len(radii) >= .5:
            flag("WARN", "one-radius", f"{radii.count(top)} of {len(radii)} corner radii are {top}px. One radius on everything "
                 "reads as a component kit; let each material choose its corners (paper, wood, metal, glass).")
    glows = re.findall(r"box-shadow\s*:[^;}]*\b0 0 (?:[2-9]\d|\d{3})px\s+(?:#[0-9a-f]{3,8}|rgba?\((?!0\s*,\s*0\s*,\s*0)[^)]*\))", css, re.I)
    if len(glows) > 6:
        flag("WARN", "glow-everywhere", f"{len(glows)} coloured glow shadows. When everything glows nothing is important; "
             "keep glow for the one thing that is ready or dangerous.")
    bounce = [m for m in re.findall(r"cubic-bezier\(\s*[\d.]+\s*,\s*([\d.]+)\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)", css)
              if max(float(m[0]), float(m[1])) > 1.2]
    if len(bounce) >= 3:
        flag("WARN", "bouncy-easing", f"{len(bounce)} overshooting easings. Spring every panel and it reads as a UI kit demo; "
             "save overshoot for the moments that deserve it.")
    return {"flags": flags, "copy_strings": len(copy), "middots": n_dots,
            "fail": any(f["level"] == "FAIL" for f in flags)}


def collect(paths):
    found = []
    for p in paths:
        if os.path.isfile(p):
            found.append(p)
            continue
        for d in sorted(os.listdir(p)):
            f = os.path.join(p, d)
            if d.endswith(".html") and os.path.isfile(f):
                found.append(f)   # pages directly in the folder (index.html, templates)
            elif os.path.isfile(os.path.join(f, "index.html")):
                found.append(os.path.join(f, "index.html"))
    return found


def selftest():
    bad = """<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@700&family=Outfit">
<style>.k{text-transform:uppercase;letter-spacing:.2em}.t{background-clip:text}.e{text-transform:uppercase;letter-spacing:.3em}
.p{backdrop-filter:blur(8px)}</style><h1>Tidewalk</h1><p>Every card moves. Raise the tide. Drain it.</p>
<p>v0.1</p><div><button>⏸</button><button>⚙</button><button>🔊</button><button>?</button></div>
<style>.how{display:grid;grid-template-columns:1fr 1fr}.how div{border-radius:16px;background:#222}</style>
<script>const a = "Chapter 2 · Glass Dunes · 1 core · Output ×2 · 49 min · demo"; const b = `No ads, no paid speed-ups.`;
const d = "This island is a testament to wind and patience."; const e = "<button>Set out →</button>";
const c = "cost 200 × 1.18^(L-1) · from the economy design · v3 · x · y";</script>"""
    good = """<link href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch"><style>h1{font-family:'Grenze Gotisch'}</style>
<h1>Tidewalk</h1><script>const a = "The moon pulls harder tonight."; ok("fidelity: 1 · 2 · 3 · 4 · 5 · 6 · 7 · 8", true);</script>"""
    rb, rg = audit(bad), audit(good)
    codes = {f["code"] for f in rb["flags"]}
    checks = [
        ("bad page fails", rb["fail"]),
        ("finds stock fonts", "stock-font" in codes),
        ("finds gradient text", "gradient-text" in codes),
        ("finds eyebrow caps", "eyebrow-caps" in codes),
        ("finds glass", "glass-panels" in codes),
        ("finds middot chains", "middot-chains" in codes),
        ("finds designer copy", "designer-copy" in codes),
        ("finds tricolon slogan", "tricolon-slogan" in codes),
        ("finds stock AI phrasing", "ai-phrasing" in codes),
        ("finds a version stamp on screen", any("v0.1" in e for f in rb["flags"] for e in f["examples"])),
        ("finds call-to-action arrows", "cta-arrow" in codes),
        ("finds card grids", "card-grid" in codes),
        ("finds icon-button rows", "icon-row" in codes),
        ("good page passes", not rg["fail"] and not rg["flags"]),
        ("self-test lines are ignored", rg["middots"] == 0),
    ]
    for name, ok in checks:
        print(("PASS " if ok else "FAIL ") + name)
    return 0 if all(ok for _, ok in checks) else 1


def main():
    if sys.argv[1:2] == ["selftest"]:
        return selftest()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="+", help="prototype folders or HTML files (or 'selftest')")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    files = collect(a.paths)
    if not files:
        print("no index.html found", file=sys.stderr)
        return 2
    reports = {f: audit(open(f, encoding="utf-8").read()) for f in files}
    if a.json:
        print(json.dumps(reports, ensure_ascii=False, indent=1))
    else:
        for f, r in reports.items():
            fails = sum(x["level"] == "FAIL" for x in r["flags"])
            print(f"\n{f}: {'FAIL' if r['fail'] else 'ok'} ({fails} fail, {len(r['flags']) - fails} warn, {r['middots']} middots)")
            for x in r["flags"]:
                print(f"  {x['level']:4} {x['code']}: {x['message']}")
                for e in x["examples"]:
                    print(f"         e.g. {e[:110]!r}")
    return 1 if any(r["fail"] for r in reports.values()) else 0


if __name__ == "__main__":
    sys.exit(main())
