#!/usr/bin/env python3
"""Run browser prototypes' self-tests and capture screenshots with headless Chrome.

  python3 check.py games/                     # every <game>/index.html under games/
  python3 check.py my-game/index.html --no-shot
  python3 check.py games/ --shots out/shots   # choose the screenshot folder
  python3 check.py games/ --title             # also save <name>-title.png from ?shot=title
  python3 check.py games/ --title --sheet     # plus sheet.png: every screenshot on one page

Contract (see ../references/testing-and-bots.md):
  ?test=1  the page writes {"game","pass","results":[...]} JSON into <pre id="selftest">
  ?shot=1  the page builds a deterministic, representative state for the screenshot
  errors   the page records uncaught errors as <html data-error="...">; any error while the
           screenshot state runs fails the check (a frame that throws every time leaves a blank
           or half-drawn screenshot behind)

After the checks it prints a one-line summary from slop_audit.py (the AI-look tells).

Chrome/Chromium/Edge is found automatically, or set CHROME=/path/to/browser. Each run uses a
throwaway profile, so it never touches your own browser data. Standard library only.
"""
import argparse
import html
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import zlib

CANDIDATES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def find_browser():
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "msedge", "chrome"):
        if shutil.which(name):
            return shutil.which(name)
    return next((p for p in CANDIDATES if os.path.exists(p)), None)


def run(browser, args, budget_ms, size="1280,720"):
    with tempfile.TemporaryDirectory() as profile:
        # SwiftShader flags let WebGL (3D prototypes) render in headless mode without a GPU.
        cmd = [browser, "--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--no-first-run",
               "--no-default-browser-check", f"--user-data-dir={profile}", f"--window-size={size}",
               f"--virtual-time-budget={budget_ms}", "--allow-file-access-from-files"] + args
        return subprocess.run(cmd, capture_output=True, text=True, timeout=180)


def collect(paths):
    """Return (name, html_path, default_shot_dir) for each prototype found."""
    found = []
    for p in paths:
        p = os.path.abspath(p)
        if os.path.isfile(p):
            folder = os.path.dirname(p)
            found.append((os.path.basename(folder) if os.path.basename(p) == "index.html" else os.path.splitext(os.path.basename(p))[0],
                          p, os.path.join(os.path.dirname(folder), "screenshots")))
        elif os.path.isfile(os.path.join(p, "index.html")) and not any(
                os.path.isfile(os.path.join(p, d, "index.html")) for d in os.listdir(p)):
            found.append((os.path.basename(p), os.path.join(p, "index.html"), os.path.join(os.path.dirname(p), "screenshots")))
        else:
            for d in sorted(os.listdir(p)):
                f = os.path.join(p, d, "index.html")
                if os.path.isfile(f):
                    found.append((d, f, os.path.join(p, "screenshots")))
    return found


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="+", help="prototype folders or HTML files")
    ap.add_argument("--shots", help="screenshot folder (default: <parent>/screenshots)")
    ap.add_argument("--no-shot", action="store_true", help="only run self-tests")
    ap.add_argument("--budget", type=int, default=8000, help="virtual time budget for tests (ms)")
    ap.add_argument("--size", default="1280,720", help="screenshot window size, WIDTH,HEIGHT (default 1280,720: a 16:9 stage)")
    ap.add_argument("--title", action="store_true", help="also save <name>-title.png from ?shot=title")
    ap.add_argument("--sheet", action="store_true", help="also write sheet.png: every screenshot, small, on one page")
    a = ap.parse_args()
    browser = find_browser()
    if not browser:
        print("error: no Chrome/Chromium/Edge found; set CHROME=/path/to/browser", file=sys.stderr)
        return 2
    games = collect(a.paths)
    if not games:
        print("error: no index.html prototypes found", file=sys.stderr)
        return 2
    failed, taken = False, []
    for name, page, shot_dir in games:
        url = "file://" + page
        res = run(browser, ["--dump-dom", url + "?test=1"], a.budget)
        m = re.search(r'<pre id="selftest"[^>]*>(.*?)</pre>', res.stdout, re.S)
        if not m or not m.group(1).strip():
            print(f"[FAIL] {name}: no self-test output (does the page implement ?test=1?)\n{res.stderr[-600:]}")
            failed = True
            continue
        data = json.loads(html.unescape(m.group(1)))
        bad = [r for r in data["results"] if not r["pass"]]
        print(f"[{'PASS' if data['pass'] else 'FAIL'}] {name}: {len(data['results']) - len(bad)}/{len(data['results'])} checks")
        for r in data["results"]:
            if not r["pass"] or r.get("info"):
                print(f"    {'✗' if not r['pass'] else '·'} {r['name']}{': ' + str(r['info']) if r.get('info') else ''}")
        failed |= not data["pass"]
        if not a.no_shot:
            out = os.path.abspath(a.shots) if a.shots else shot_dir
            os.makedirs(out, exist_ok=True)
            path = os.path.join(out, f"{name}.png")
            shots = [("1", path)] + ([("title", os.path.join(out, f"{name}-title.png"))] if a.title else [])
            for kind, file in shots:
                run(browser, [f"--screenshot={file}", f"{url}?shot={kind}"], 5000, a.size)
                print(f"    screenshot: {file} ({os.path.getsize(file) // 1024} KB)" if os.path.exists(file) else "    screenshot FAILED")
                if os.path.exists(file):
                    taken.append(file)
                    if kind == "title" and os.path.exists(path) and open(file, "rb").read() == open(path, "rb").read():
                        print("    ✗ ?shot=title shows the same image as ?shot=1: the page ignores ?shot=title")
                        failed = True
                err = runtime_error(browser, f"{url}?shot={kind}", a.size)
                if err:
                    print(f"    ✗ runtime error in ?shot={kind}: {err}")
                    failed = True
    if a.sheet and taken:
        sheet = os.path.join(os.path.dirname(taken[0]), "sheet.png")
        contact_sheet(taken, sheet)
        print(f"contact sheet: {sheet} (look at every tile before reporting)")
    slop_summary([page for _, page, _ in games])
    return 1 if failed else 0


# ---- contact sheet: a tiny standard-library PNG reader and writer ----------------------------------
def _png_rows(path):
    """Decode an 8-bit RGB/RGBA, non-interlaced PNG (what Chrome writes) into RGB rows."""
    data, pos, idat = open(path, "rb").read(), 8, []
    while pos < len(data):
        ln, typ = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, _, ct, _, _, _ = struct.unpack(">IIBBBBB", body)
        elif typ == b"IDAT":
            idat.append(body)
    bpp = {2: 3, 6: 4}[ct]
    stride, raw, prev, i, rows = w * bpp, zlib.decompress(b"".join(idat)), bytearray(w * bpp), 0, []
    for _ in range(h):
        f, line = raw[i], bytearray(raw[i + 1:i + 1 + stride])
        i += 1 + stride
        if f == 1:
            for x in range(bpp, stride):
                line[x] = (line[x] + line[x - bpp]) & 255
        elif f == 2:
            line = bytearray((u + v) & 255 for u, v in zip(line, prev))
        elif f == 3:
            for x in range(stride):
                line[x] = (line[x] + (((line[x - bpp] if x >= bpp else 0) + prev[x]) >> 1)) & 255
        elif f == 4:
            for x in range(stride):
                a_, b_, c_ = (line[x - bpp] if x >= bpp else 0), prev[x], (prev[x - bpp] if x >= bpp else 0)
                p = a_ + b_ - c_
                pa, pb, pc = abs(p - a_), abs(p - b_), abs(p - c_)
                line[x] = (line[x] + (a_ if pa <= pb and pa <= pc else b_ if pb <= pc else c_)) & 255
        rows.append(bytes(line) if bpp == 3 else bytes(b for k, b in enumerate(line) if k % 4 != 3))
        prev = line
    return w, h, rows


def contact_sheet(files, out, cols=2, tw=480):
    """Nearest-neighbour thumbnails in a grid, labelled by order; good enough to spot a broken screen."""
    tiles = []
    for f in files:
        w, h, rows = _png_rows(f)
        th, step = int(tw * h / w), w / tw
        tiles.append([b"".join(rows[int(y * step)][int(x * step) * 3:int(x * step) * 3 + 3] for x in range(tw)) for y in range(th)])
    th = max(len(t) for t in tiles)
    nrows = (len(tiles) + cols - 1) // cols
    gap = 8
    W, H = cols * tw + (cols + 1) * gap, nrows * th + (nrows + 1) * gap
    canvas = [bytearray(b"\x12\x12\x16" * W) for _ in range(H)]
    for k, t in enumerate(tiles):
        ox, oy = gap + (k % cols) * (tw + gap), gap + (k // cols) * (th + gap)
        for y, line in enumerate(t):
            canvas[oy + y][ox * 3:ox * 3 + len(line)] = line
    raw = b"".join(b"\x00" + bytes(r) for r in canvas)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    with open(out, "wb") as fh:
        fh.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))


def runtime_error(browser, url, size):
    """The error a page recorded in <html data-error> while its screenshot state ran, if any."""
    res = run(browser, ["--dump-dom", url], 5000, size)
    m = re.search(r'<html[^>]*\sdata-error="([^"]*)"', res.stdout)
    return html.unescape(m.group(1))[:300] if m else ""


def slop_summary(pages):
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from slop_audit import audit
    except ImportError:
        return
    for page in pages:
        r = audit(open(page, encoding="utf-8").read())
        fails = [f["code"] for f in r["flags"] if f["level"] == "FAIL"]
        warns = [f["code"] for f in r["flags"] if f["level"] == "WARN"]
        if fails or warns:
            rel = os.path.relpath(page)
            print(f"[slop] {page if rel.startswith('..') else rel}: {len(fails)} fail {sorted(set(fails))}, {len(warns)} warn (run slop_audit.py for fixes)")


if __name__ == "__main__":
    sys.exit(main())
