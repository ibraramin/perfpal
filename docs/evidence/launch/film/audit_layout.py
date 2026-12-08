#!/usr/bin/env python3
"""Objective layout audit: no overflow, no clipping, nothing outside the safe area.

Renders each scene at its mid-point and measures every visible text element. Complements the
@vision keyframe gate with numbers: a clipped line or an element past the margin fails here.

Usage: python3 docs/evidence/launch/film/audit_layout.py
"""
from __future__ import annotations

import functools
import http.server
import json
import pathlib
import socketserver
import sys
import threading

HERE = pathlib.Path(__file__).resolve().parent
PORT = 8792
W, H = 1920, 1080
SAFE = 120          # px, safe margin for platform crops
FRAMES = [45, 150, 300, 400, 520, 650]


def serve(root: pathlib.Path) -> socketserver.ThreadingTCPServer:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


AUDIT = """(safe) => {
  const out = [];
  const seen = new Set();
  const walk = (root) => {
    for (const el of root.querySelectorAll('*')) {
      if (el.closest('#probe')) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      if (el.children.length > 0 && !el.matches('.term-line,.code,.col-name,.cap-1,.cap-2,.sub,.h1,.s4-h1,.col-meta,.col-idx,.wordmark,.tagline,.chip,.panel-label')) continue;
      const txt = (el.textContent || '').trim();
      if (!txt) continue;
      // Measure the TEXT's own box (a centred block spans the frame even when its ink does not).
      const rg = document.createRange();
      rg.selectNodeContents(el);
      const r = rg.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const key = `${el.tagName}:${txt.slice(0, 24)}:${Math.round(r.top)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        sel: el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : el.tagName,
        text: txt.slice(0, 42),
        left: +r.left.toFixed(1), right: +r.right.toFixed(1),
        top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1),
        overflowX: el.scrollWidth - el.clientWidth,
        outside: r.left < 0 || r.top < 0 || r.right > 1920 || r.bottom > 1080,
        tightMargin: r.left < safe || r.top < safe || r.right > 1920 - safe || r.bottom > 1080 - safe,
      });
    }
  };
  // Only the topmost scene is on screen; lower scenes are occluded by its opaque paper.
  const scenes = Array.from(document.querySelectorAll('.scene'))
    .filter(s => parseFloat(getComputedStyle(s).opacity) > 0.001)
    .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0));
  if (scenes.length) walk(scenes[0]);
  const box = document.querySelector('.frame');
  if (box) { const r = box.getBoundingClientRect();
    if (r.left < safe || r.top < safe || r.right > 1920 - safe || r.bottom > 1080 - safe)
      out.push({sel:'.frame', text:'[screenshot]', left:+r.left.toFixed(1), right:+r.right.toFixed(1),
                top:+r.top.toFixed(1), bottom:+r.bottom.toFixed(1), overflowX:0, outside:false, tightMargin:true}); }
  walk(document.querySelector('.caption') || document.body);
  return out;
}"""


def main() -> None:
    from playwright.sync_api import sync_playwright

    httpd = serve(HERE)
    problems: list[str] = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--force-color-profile=srgb", "--disable-lcd-text", "--hide-scrollbars"])
            page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
            page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_function("() => window.__READY === true", timeout=30000)
            for f in FRAMES:
                page.evaluate("(t) => window.renderFrame(t)", f / 30)
                rows = page.evaluate(AUDIT, SAFE)
                for r in rows:
                    if r["overflowX"] > 1:
                        problems.append(f"frame {f}: overflow {r['overflowX']}px in {r['sel']} — {r['text']!r}")
                    if r["outside"]:
                        problems.append(f"frame {f}: outside frame {r['sel']} — {r['text']!r}")
                    if r["tightMargin"]:
                        problems.append(
                            f"frame {f}: {r['sel']} breaks the {SAFE}px safe margin "
                            f"(l={r['left']} t={r['top']} r={r['right']} b={r['bottom']}) — {r['text']!r}")
                print(f"frame {f:3d}: {len(rows):2d} text nodes, "
                      f"{sum(1 for r in rows if r['tightMargin'])} breaching the {SAFE}px safe margin")
                if f == 300:
                    print(json.dumps(rows, indent=1))
            browser.close()
    finally:
        httpd.shutdown()

    if problems:
        print("\nFAIL")
        for p_ in problems:
            print("  " + p_)
        sys.exit(1)
    print("\nPASS — no overflow, nothing outside the frame, all text inside the safe margin")


if __name__ == "__main__":
    main()
