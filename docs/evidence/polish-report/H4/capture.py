import json
from pathlib import Path

from playwright.sync_api import sync_playwright

PINNED_CHROME = Path("/home/shafin/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome")
ROOT = Path("/var/tmp/opencode/h4-report-b")
OUT = Path("/var/tmp/opencode/h4-shots")
OUT.mkdir(parents=True, exist_ok=True)

report = {}
WIDTHS = [(1280, 900), (1440, 900), (3072, 1920)]

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=str(PINNED_CHROME) if PINNED_CHROME.exists() else None,
        args=["--no-sandbox"],
    )
    for width, height in WIDTHS:
        ctx = browser.new_context(
            viewport={"width": width, "height": height}, device_scale_factor=1
        )
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(f"{m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.goto(f"file://{ROOT}/report.html", wait_until="networkidle")
        page.wait_for_timeout(900)
        metrics = page.evaluate(
            """() => ({
              title: document.title,
              h1: document.querySelector('h1')?.textContent,
              bodyFont: getComputedStyle(document.body).fontSize,
              storySub: getComputedStyle(document.querySelector('.story-sub')).fontSize,
              transport: getComputedStyle(document.querySelector('.transport-btn')).fontSize,
              keyLabel: getComputedStyle(document.querySelector('.key-label')).fontSize,
              keyValue: getComputedStyle(document.querySelector('.key-value')).fontSize,
              narrationTitle: getComputedStyle(document.querySelector('.narration-title')).fontSize,
              narrationBody: getComputedStyle(document.querySelector('.narration-body')).fontSize,
              footer: getComputedStyle(document.querySelector('.canvas-footer')).fontSize,
              innerWidth: window.innerWidth,
              scrollWidth: document.documentElement.scrollWidth,
              storyHeight: document.querySelector('#atlas-story')?.getBoundingClientRect().height,
            })"""
        )
        page.screenshot(path=str(OUT / f"report-{width}-top.png"))
        page.locator("#atlas-story").screenshot(path=str(OUT / f"report-{width}-story.png"))
        report[f"report-{width}"] = {"metrics": metrics, "console": errors}
        ctx.close()

    for name in ["atlas-weight.html", "atlas-q2.html", "findings-detail.html", "profile-queue.html"]:
        per_width = {}
        for width, height in WIDTHS:
            ctx = browser.new_context(
                viewport={"width": width, "height": height}, device_scale_factor=1
            )
            page = ctx.new_page()
            errors = []
            page.on("console", lambda m, errors=errors: errors.append(f"{m.type}: {m.text}") if m.type == "error" else None)
            page.on("pageerror", lambda e, errors=errors: errors.append(f"pageerror: {e}"))
            page.goto(f"file://{ROOT}/{name}", wait_until="networkidle")
            page.wait_for_timeout(200)
            metrics = page.evaluate(
                """() => ({
                  title: document.title,
                  h1: document.querySelector('h1')?.textContent,
                  bodyFont: getComputedStyle(document.body).fontSize,
                  firstTableFont: document.querySelector('table td') ? getComputedStyle(document.querySelector('table td')).fontSize : null,
                  crumbLeft: document.querySelector('.atlas-breadcrumb')?.getBoundingClientRect().left,
                  headerLeft: document.querySelector('.atlas-drill-header')?.getBoundingClientRect().left,
                  innerWidth: window.innerWidth,
                  scrollWidth: document.documentElement.scrollWidth,
                })"""
            )
            if width == 1440:
                page.screenshot(path=str(OUT / f"{name.replace('.html', '')}-1440-top.png"))
            per_width[width] = {"metrics": metrics, "console": errors}
            ctx.close()
        report[name] = per_width

    browser.close()

print(json.dumps(report, indent=2))
