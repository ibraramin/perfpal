#!/usr/bin/env python3
"""V7 visual capture: shipped Atlas page (classifier change) + full-composition
structural caption (R-pf-108 restoration).

Run after `PERFPAL_FULLCOMP_OUT=/var/tmp/opencode/v7-full.html cargo test
--locked --offline --test full_composition_budget -- --ignored --nocapture`.
Screenshots land in `docs/evidence/map-quality/V7/shots/`; the measured text
and console state in `capture.json`.
"""

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

PINNED_CHROME = Path("/home/shafin/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome")
ROOT = Path(__file__).resolve().parents[4]
SHIPPED = Path("/home/shafin/Opencode/perfpal-test/out-v7-hyperfine/report.html")
FULL = Path("/var/tmp/opencode/v7-full.html")
OUT = Path(__file__).resolve().parent / "shots"
OUT.mkdir(parents=True, exist_ok=True)

PAGES = {
    "shipped-hyperfine": SHIPPED,
    "full-composition-3k": FULL,
}
WIDTHS = [(1440, 900), (3072, 1920)]

report = {}
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=str(PINNED_CHROME) if PINNED_CHROME.exists() else None,
        args=["--no-sandbox"],
    )
    for name, page_path in PAGES.items():
        report[name] = {}
        for width, height in WIDTHS:
            ctx = browser.new_context(
                viewport={"width": width, "height": height}, device_scale_factor=1
            )
            page = ctx.new_page()
            errors = []
            page.on(
                "console",
                lambda m, errors=errors: errors.append(f"{m.type}: {m.text}")
                if m.type == "error"
                else None,
            )
            page.on("pageerror", lambda e, errors=errors: errors.append(f"pageerror: {e}"))
            page.goto(f"file://{page_path}", wait_until="networkidle")
            page.wait_for_timeout(900)
            metrics = page.evaluate(
                """() => {
                  const caption = document.querySelector('.atlas-structural-caption');
                  const strip = document.querySelector('.atlas-keymetrics');
                  const rects = [];
                  for (const line of strip ? strip.querySelectorAll('.atlas-keymetrics-line') : []) {
                    for (const el of line.children) {
                      const r = el.getBoundingClientRect();
                      if (r.width > 0 && r.height > 0) {
                        rects.push({text: (el.textContent || '').trim().slice(0, 60), x: r.x, y: r.y, w: r.width, h: r.height});
                      }
                    }
                  }
                  const overlaps = [];
                  for (let i = 0; i < rects.length; i += 1) {
                    for (let j = i + 1; j < rects.length; j += 1) {
                      const a = rects[i];
                      const b = rects[j];
                      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
                      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
                      if (ox > 1 && oy > 1) overlaps.push({a: a.text, b: b.text, ox, oy});
                    }
                  }
                  const cr = caption ? caption.getBoundingClientRect() : null;
                  return {
                    title: document.title,
                    h1: document.querySelector('h1')?.textContent,
                    answer: document.querySelector('.answer-strip')?.innerText,
                    caption: caption?.textContent,
                    captionRect: cr ? {x: cr.x, y: cr.y, w: cr.width, h: cr.height} : null,
                    captionFont: caption ? getComputedStyle(caption).fontSize : null,
                    caveat: document.querySelector('.atlas-caveat')?.textContent,
                    keymetrics: strip?.innerText,
                    stripScrollWidth: strip ? strip.scrollWidth : null,
                    stripClientWidth: strip ? strip.clientWidth : null,
                    stripOverlaps: overlaps,
                    bodyFont: getComputedStyle(document.body).fontSize,
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                  };
                }"""
            )
            shot = OUT / f"{name}-{width}-top.png"
            page.screenshot(path=str(shot), full_page=False)
            report[name][width] = {
                "shot": str(shot.relative_to(Path(__file__).resolve().parent)),
                "metrics": metrics,
                "console": errors,
            }
            ctx.close()
    browser.close()

(Path(__file__).resolve().parent / "capture.json").write_text(
    json.dumps(report, indent=2, sort_keys=True) + "\n", encoding="utf-8"
)
print(json.dumps(report, indent=2, sort_keys=True))
