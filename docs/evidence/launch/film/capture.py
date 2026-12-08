#!/usr/bin/env python3
"""Capture the film frames from the deterministic composition.

Serves docs/evidence/launch/film/ over loopback (file:// blocks fetch + font metrics
in some Chromium builds), then calls renderFrame(frame/30) and screenshots the
1920x1080 stage. One page load, one screenshot per requested frame, no animation clock:
the pixels are a pure function of the frame index. The manifest is written only for a
complete 0..719 run, and records the fonts and the renderer (product, revision, user
agent, Playwright version, executable) that produced the pixels.

Usage:
  python3 docs/evidence/launch/film/capture.py                # all 720 frames
  python3 docs/evidence/launch/film/capture.py --list 96,270,708
  python3 docs/evidence/launch/film/capture.py --out /var/tmp/opencode/launch-frames
"""
from __future__ import annotations

import argparse
import functools
import hashlib
import http.server
import json
import pathlib
import socketserver
import sys
import threading

HERE = pathlib.Path(__file__).resolve().parent
PORT = 8791
W, H, FPS = 1920, 1080, 30


def serve(root: pathlib.Path) -> socketserver.ThreadingTCPServer:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def _cache_relative(path) -> str:
    """Record the browser build without leaking a home directory into a public repo."""
    parts = str(path).split("/ms-playwright/")
    return parts[-1] if len(parts) == 2 else pathlib.Path(path).name


def playwright_version() -> str:
    from importlib.metadata import version
    return version("playwright")


def sha256(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def platform_font(page, selector: str) -> list[str]:
    """The fonts Chromium actually used for a node (CDP), not the declared stack."""
    cdp = page.context.new_cdp_session(page)
    cdp.send("DOM.enable")
    cdp.send("CSS.enable")
    doc = cdp.send("DOM.getDocument", {"depth": -1})
    node = cdp.send("DOM.querySelector", {"nodeId": doc["root"]["nodeId"], "selector": selector})
    if not node.get("nodeId"):
        raise RuntimeError(f"no node for {selector}")
    res = cdp.send("CSS.getPlatformFontsForNode", {"nodeId": node["nodeId"]})
    return [f["familyName"] for f in res.get("fonts", [])]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", help="comma-separated frame indices")
    ap.add_argument("--range", help="A:B frame range (start inclusive, stop exclusive)")
    ap.add_argument("--push-delta", type=float, help="override the scene-3 push amount (0 = held)")
    ap.add_argument("--out", default=str(HERE / "frames"))
    ap.add_argument("--no-manifest", action="store_true")
    args = ap.parse_args()

    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    from playwright.sync_api import sync_playwright

    httpd = serve(HERE)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=[
                "--force-color-profile=srgb", "--disable-lcd-text",
                "--hide-scrollbars", "--disable-gpu",
            ])
            page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
            page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_function("() => window.__READY === true", timeout=30000)
            page.wait_for_timeout(200)

            cdp_browser = page.context.new_cdp_session(page)
            browser_ver = cdp_browser.send("Browser.getVersion")
            renderer = {
                "product": browser_ver.get("product"),
                "revision": browser_ver.get("revision"),
                "user_agent": browser_ver.get("userAgent"),
                "playwright": playwright_version(),
                "executable": _cache_relative(p.chromium.executable_path),
            }
            print(f"renderer: {renderer['product']} rev {renderer['revision']}")

            mono = platform_font(page, "#probe-mono")
            ui = platform_font(page, "#probe-cant")
            probe = page.evaluate("""() => {
              const w = (id) => document.getElementById(id).getBoundingClientRect().width;
              return {mono: w('probe-mono'), cant: w('probe-cant'), sans: w('probe-sans')};
            }""")
            print(f"font mono: {mono}  advance={probe['mono']:.1f}px (600 = 0.6em, exact)")
            print(f"font ui:   {ui}  width={probe['cant']:.1f} vs sans {probe['sans']:.1f}")
            if abs(probe["mono"] - 600.0) > 0.01:
                sys.exit(f"mono advance is not 0.6em: {probe['mono']} (layout math would drift)")
            if abs(probe["cant"] - probe["sans"]) < 0.5:
                sys.exit("UI font did not resolve to Cantarell (same metrics as sans-serif)")

            if args.push_delta is not None:
                page.evaluate("(d) => { window.__pushDelta = d; }", args.push_delta)

            total = round(page.evaluate("() => window.__DURATION") * FPS)
            if args.list:
                frames = [int(x) for x in args.list.split(",")]
            elif args.range:
                a, b = (int(x) for x in args.range.split(":"))
                frames = list(range(a, b))
            else:
                frames = list(range(total))
            manifest = {"fps": FPS, "width": W, "height": H, "frames": []}
            # A manifest is only meaningful for the complete, gap-free 0..719 render.
            write_manifest = not args.no_manifest and sorted(frames) == list(range(total))
            if not write_manifest and not args.no_manifest:
                print("subset run: manifest not written (the 720-frame manifest is the DoD artifact)")
            for i in frames:
                page.evaluate("(t) => window.renderFrame(t)", i / FPS)
                path = out / f"frame-{i:04d}.png"
                page.screenshot(path=str(path))
                if write_manifest:
                    manifest["frames"].append({"i": i, "t": round(i / FPS, 4), "sha256": sha256(path)})
                if i % 60 == 0 or i == frames[-1]:
                    print(f"  frame {i:04d} ({i/FPS:5.2f}s)")

            if write_manifest:
                digest = hashlib.sha256(
                    "".join(f["sha256"] for f in manifest["frames"]).encode()
                ).hexdigest()
                manifest["count"] = len(manifest["frames"])
                manifest["aggregate_sha256"] = digest
                manifest["fonts"] = {"mono": mono, "ui": ui, "mono_advance_px": probe["mono"]}
                manifest["renderer"] = renderer
                (HERE.parent / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
                print(f"manifest: {len(manifest['frames'])} frames, aggregate {digest[:16]}… -> {HERE.parent / 'manifest.json'}")
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
