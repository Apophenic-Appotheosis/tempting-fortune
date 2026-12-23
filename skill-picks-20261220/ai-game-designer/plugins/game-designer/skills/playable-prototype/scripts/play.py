#!/usr/bin/env python3
"""Play a browser prototype with real input in headless Chrome, and record what happened.

  python3 play.py game/index.html "wait 1; shot title; key Enter; wait 1; click 640 400; key Escape; shot pause"
  python3 play.py game/index.html steps.txt --out run/          # one step per line
  python3 play.py game/index.html "key Enter; frames 40 0.15 fly" --out run/   # frames for a GIF

Steps (separated by ';' or new lines):
  wait S            let the game run for S seconds of real time (requestAnimationFrame fires)
  click X Y         a real mouse press and release at stage pixels X, Y (window is 1280x720 by default)
  move X Y          move the mouse (hover)
  key NAME          press and release a key: Enter, Escape, Space, ArrowUp, a, 1 ... (hold with 'down'/'up')
  down NAME / up NAME   hold or release a key
  type TEXT         type characters
  shot NAME         save NAME.png
  frames N S NAME   save N screenshots S seconds apart as NAME-000.png ... (make a GIF with ffmpeg)
  expect JS         evaluate a JavaScript expression in the page; the run fails if it is falsy

After the steps it reports uncaught page errors (the error hook's <html data-error>, plus runtime
exceptions) and fails if there were any. This is the "play it through" step for agents that have no
interactive browser: it drives the real input handlers, not the game's functions. It uses Chrome's
DevTools protocol over a minimal WebSocket client: Python 3 standard library only, a throwaway
profile, and a loopback port that closes when the run ends.
"""
import argparse
import base64
import json
import os
import re
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import find_browser  # noqa: E402

KEYS = {"Enter": (13, "Enter", "\r"), "Escape": (27, "Escape", ""), "Space": (32, "Space", " "), " ": (32, "Space", " "),
        "Tab": (9, "Tab", ""), "Backspace": (8, "Backspace", ""),
        "ArrowLeft": (37, "ArrowLeft", ""), "ArrowUp": (38, "ArrowUp", ""), "ArrowRight": (39, "ArrowRight", ""), "ArrowDown": (40, "ArrowDown", "")}


class WS:
    """Just enough of RFC 6455 for one CDP connection: masked text frames out, text frames in."""

    def __init__(self, url):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", url)
        self.s = socket.create_connection((m.group(1), int(m.group(2))), timeout=30)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET {m.group(3)} HTTP/1.1\r\nHost: {m.group(1)}:{m.group(2)}\r\nUpgrade: websocket\r\n"
                        f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        head = b""
        while b"\r\n\r\n" not in head:
            head += self.s.recv(1)
        if b" 101 " not in head.split(b"\r\n")[0]:
            raise RuntimeError("WebSocket handshake failed: " + head.decode(errors="replace")[:200])
        self.buf, self.next_id, self.events = b"", 0, []

    def _read(self, n):
        while len(self.buf) < n:
            chunk = self.s.recv(1 << 16)
            if not chunk:
                raise RuntimeError("DevTools connection closed")
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def _recv_msg(self):
        data = b""
        while True:
            b0, b1 = self._read(2)
            n = b1 & 127
            if n == 126:
                n = struct.unpack(">H", self._read(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._read(8))[0]
            data += self._read(n)
            if b0 & 0x80:
                return json.loads(data)

    def send(self, method, **params):
        self.next_id += 1
        payload = json.dumps({"id": self.next_id, "method": method, "params": params}).encode()
        n, mask = len(payload), os.urandom(4)
        head = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0x80 | 126]) + struct.pack(">H", n) if n < 65536
                                 else bytes([0x80 | 127]) + struct.pack(">Q", n))
        self.s.sendall(head + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(payload)))
        while True:
            msg = self._recv_msg()
            if msg.get("id") == self.next_id:
                if "error" in msg:
                    raise RuntimeError(f"{method}: {msg['error']}")
                return msg.get("result", {})
            self.events.append(msg)


def parse_steps(text):
    return [s.strip() for s in re.split(r"[;\n]", text) if s.strip() and not s.strip().startswith("#")]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("page", help="the prototype's HTML file")
    ap.add_argument("steps", help="steps separated by ';', or a file with one step per line")
    ap.add_argument("--out", default=".", help="folder for screenshots (default: current folder)")
    ap.add_argument("--size", default="1280,720", help="window size WIDTH,HEIGHT (default 1280,720)")
    ap.add_argument("--query", default="", help="query string for the page, e.g. lang=ko")
    a = ap.parse_args()
    steps = parse_steps(open(a.steps, encoding="utf-8").read() if os.path.isfile(a.steps) else a.steps)
    browser = find_browser()
    if not browser:
        print("error: no Chrome/Chromium/Edge found; set CHROME=/path/to/browser", file=sys.stderr)
        return 2
    os.makedirs(a.out, exist_ok=True)
    w, h = (int(v) for v in a.size.split(","))
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    profile = tempfile.mkdtemp()
    proc = subprocess.Popen([browser, "--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars",
                             "--no-first-run", "--no-default-browser-check", f"--user-data-dir={profile}", f"--window-size={w},{h}",
                             f"--remote-debugging-port={port}", "--remote-debugging-address=127.0.0.1", "--allow-file-access-from-files",
                             "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    failed = False
    try:
        for _ in range(100):
            try:
                pages = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=1))
                target = next(p for p in pages if p.get("type") == "page")
                break
            except Exception:
                time.sleep(0.1)
        else:
            raise RuntimeError("Chrome did not open its DevTools port")
        ws = WS(target["webSocketDebuggerUrl"])
        ws.send("Page.enable")
        ws.send("Runtime.enable")
        ws.send("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=False)
        ws.send("Emulation.setFocusEmulationEnabled", enabled=True)   # a headless page is never focused; keys would be lost
        ws.send("Page.bringToFront")
        url = "file://" + os.path.abspath(a.page) + ("?" + a.query if a.query else "")
        ws.send("Page.navigate", url=url)
        for _ in range(150):   # wait for load (web fonts block scripts), so the first step meets a running game
            time.sleep(0.1)
            if ws.send("Runtime.evaluate", expression="document.readyState", returnByValue=True)["result"].get("value") == "complete":
                break
        time.sleep(0.3)
        mx = my = 0

        def shot(name):
            data = ws.send("Page.captureScreenshot", format="png")["data"]
            path = os.path.join(a.out, name if name.endswith(".png") else name + ".png")
            with open(path, "wb") as fh:
                fh.write(base64.b64decode(data))
            return path

        def key(kind, name):
            code, keyname, text = KEYS.get(name, (ord(name.upper()) if len(name) == 1 else 0, name, name if len(name) == 1 else ""))
            kcode = ("Key" + name.upper()) if len(name) == 1 and name.isalpha() else ("Digit" + name) if name.isdigit() else keyname
            params = dict(type="keyDown" if kind == "down" else "keyUp", key=" " if keyname == "Space" else keyname if len(name) > 1 else name,
                          code=kcode, windowsVirtualKeyCode=code, nativeVirtualKeyCode=code)
            if kind == "down" and text:
                params["text"] = text
            ws.send("Input.dispatchKeyEvent", **params)

        for step in steps:
            op, *args = step.split(" ", 1)
            arg = args[0].strip() if args else ""
            if op == "wait":
                time.sleep(float(arg))
            elif op in ("click", "move"):
                mx, my = (float(v) for v in arg.split())
                ws.send("Input.dispatchMouseEvent", type="mouseMoved", x=mx, y=my)
                if op == "click":
                    for t in ("mousePressed", "mouseReleased"):
                        ws.send("Input.dispatchMouseEvent", type=t, x=mx, y=my, button="left", clickCount=1)
                    time.sleep(0.15)
            elif op == "key":
                key("down", arg)
                key("up", arg)
                time.sleep(0.15)
            elif op in ("down", "up"):
                key(op, arg)
            elif op == "type":
                ws.send("Input.insertText", text=arg)
            elif op == "shot":
                print(f"  shot: {shot(arg)}")
            elif op == "frames":
                n, every, name = arg.split()
                for i in range(int(n)):
                    shot(f"{name}-{i:03d}")
                    time.sleep(float(every))
                print(f"  frames: {os.path.join(a.out, name)}-000.png ... ({n})")
            elif op == "expect":
                r = ws.send("Runtime.evaluate", expression=arg, returnByValue=True)
                val = r.get("result", {}).get("value")
                ok = bool(val) and "exceptionDetails" not in r
                why = r["exceptionDetails"].get("exception", {}).get("description", "threw") if "exceptionDetails" in r else repr(val)
                print(f"  {'✓' if ok else '✗'} expect {arg}" + (f"  (got {str(why)[:160]})" if not ok or isinstance(val, str) else ""))
                failed |= not ok
            else:
                raise SystemExit(f"unknown step: {step}")
            print(f"  · {step}") if op not in ("shot", "frames", "expect") else None
        err = ws.send("Runtime.evaluate", expression="document.documentElement.dataset.error || ''", returnByValue=True)["result"].get("value")
        thrown = [e["params"]["exceptionDetails"].get("exception", {}).get("description", e["params"]["exceptionDetails"].get("text", ""))
                  for e in ws.events if e.get("method") == "Runtime.exceptionThrown"]
        for msg in ([err] if err else []) + thrown:
            print(f"  ✗ page error: {str(msg)[:300]}")
            failed = True
        print(f"[{'FAIL' if failed else 'PASS'}] {os.path.basename(os.path.dirname(os.path.abspath(a.page)))}: {len(steps)} steps")
    finally:
        proc.terminate()
        try:
            proc.wait(5)
        except subprocess.TimeoutExpired:
            proc.kill()
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
