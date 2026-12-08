#!/usr/bin/env python3
"""Build the film's real material from the shipped binary. Offline, no network.

1. Runs `perfpal <fixtures>/hyperfine --story` with the release binary into a scratch dir
   (outside the repo).
2. Asserts the scan summary and the Atlas answer strip are exactly what the plan claims.
3. Captures the Atlas band (nav -> answer strip -> story head -> ENTRY/HOTTEST -> START)
   from the real report.html at 1440 CSS px, DPR 2, animations frozen.
4. Extracts verbatim excerpts from agent-actions.json / agent-report.md / metrics.json.
5. Writes assets/atlas-band.png + assets/data.json and prints provenance.

The scan is byte-deterministic apart from run provenance, and report.html carries no
timestamps, so the captured band is reproducible: re-running this script produces a
byte-identical PNG, whose sha256 is recorded in assets/provenance.json as `band_png_sha256`
(nothing asserts it automatically - compare it by hand or in `gate.md`).

Usage: python3 docs/evidence/launch/film/prep_assets.py
"""
from __future__ import annotations

import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
FIXTURES = pathlib.Path(os.environ.get("PERFPAL_FIXTURES") or pathlib.Path.home() / "Opencode/perfpal-test")
BIN = pathlib.Path(os.environ.get("PERFPAL_BIN", REPO / "target/release/perfpal"))
SCAN = pathlib.Path(os.environ.get("PERFPAL_LAUNCH_SCAN", "/var/tmp/opencode/pf-launch-scan"))

CROP = {"x": 0, "y": 14, "width": 1440, "height": 554}  # ends 6 px below the LAST row of text

FORBIDDEN = ["/home/", "perfpal-test", "opencode", "@", "http://", "https://"]


def sha256(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_scan() -> tuple[str, pathlib.Path]:
    if not BIN.exists():
        sys.exit(f"missing binary: {BIN}\nbuild it first: cargo build --release --locked")
    if not (FIXTURES / "hyperfine").is_dir():
        sys.exit(f"missing fixture: {FIXTURES / 'hyperfine'}")
    if SCAN.exists():
        shutil.rmtree(SCAN)
    SCAN.mkdir(parents=True)
    out = subprocess.run(
        [str(BIN), str(FIXTURES / "hyperfine"), "--story"],
        capture_output=True, text=True, check=True, cwd=SCAN,
    )
    return out.stdout, SCAN / "perfpal-report"


def capture_band(report: pathlib.Path) -> tuple[pathlib.Path, list[dict]]:
    from playwright.sync_api import sync_playwright

    png = HERE / "assets" / "atlas-band.png"
    if report.is_dir():
        report = report / "report.html"
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--force-color-profile=srgb", "--disable-lcd-text"])
        page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        page.goto(report.as_uri(), wait_until="load")
        page.add_style_tag(content="""
            html{scrollbar-width:none}
            ::-webkit-scrollbar{display:none}
            *,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}
            /* The shipped page's own stack is ui-sans-serif,system-ui,... ; the capture renders it
               with the installed Cantarell so the still matches the Atlas type contract. Layout,
               DOM and every string are the shipped page's. */
            body{font-family:Cantarell,"DejaVu Sans",sans-serif!important}
        """)
        fonts = page.evaluate("""() => {
          const w = (ff) => { const s = document.createElement('span');
            s.style.cssText = 'position:absolute;left:-9999px;font-size:100px';
            s.style.fontFamily = ff; s.textContent = 'Perfpal';
            document.body.appendChild(s); const v = s.getBoundingClientRect().width; s.remove(); return v; };
          return { cant: w('Cantarell'), sans: w('sans-serif') };
        }""")
        if abs(fonts["cant"] - fonts["sans"]) < 0.5:
            sys.exit("band capture: Cantarell did not resolve (would silently render DejaVu Sans)")
        print(f"  band font: Cantarell {fonts['cant']:.1f}px vs sans {fonts['sans']:.1f}px")

        # Poll with evaluate (a string wait_for_function can be starved by the player's own
        # animation loop); the story START row is populated synchronously at init.
        n = 0
        for _ in range(150):
            n = page.evaluate("() => { const s=document.getElementById('start-actions'); return s ? s.children.length : -1; }")
            if n == 3:
                break
            page.wait_for_timeout(100)
        if n != 3:
            sys.exit(f"report.html: story START row not populated (children={n}, url={page.url})")
        page.wait_for_timeout(400)

        geom = page.evaluate(
            """(crop) => {
              const rect = (el) => { const r = el.getBoundingClientRect();
                return {x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height}; };
              const strip = document.querySelector('.answer-strip code');
              const items = Array.from(document.querySelectorAll('#start-actions > *'));
              const bench = Array.from(document.querySelectorAll('#start-actions .start-anchor'))
                .find(e => e.textContent.trim() === 'src/benchmark/mod.rs:333');
              if (bench && bench.getBoundingClientRect().width > 400) return {tooWide: true};
              if (!strip || !bench) return null;
              const km = rect(document.querySelector('.key-row.key-mid'));
              return {
                strip: rect(strip),
                bench: rect(bench),
                answer: document.querySelector('.answer-strip').innerText,
                keyMidBottom: km.y + km.h,
                headerW: rect(document.querySelector('header')).w,
                docW: document.documentElement.clientWidth,
              };
            }""",
            CROP,
        )
        if geom is None:
            sys.exit("report.html: answer strip / START row not found")
        if geom.get("tooWide"):
            sys.exit("START anchor resolved to a whole row, not the file:line token")
        # The crop must end on paper, never through a glyph row (vision gate, round 1).
        limit = CROP["y"] + CROP["height"] - 4
        if geom["keyMidBottom"] > limit:
            sys.exit(f"crop would cut the START/legend row: bottom {geom['keyMidBottom']} > {limit}")
        page.screenshot(path=str(png), clip=CROP)
        browser.close()

    pad = 5.0
    hl = []
    for key, rid in (("strip", "report"), ("bench", "bench")):
        r = geom[key]
        hl.append({
            "id": rid,
            "x": round(r["x"] - CROP["x"] - pad, 2),
            "y": round(r["y"] - CROP["y"] - pad, 2),
            "w": round(r["w"] + 2 * pad, 2),
            "h": round(r["h"] + 2 * pad, 2),
        })
    print(f"  answer strip: {geom['answer'][:90]}...")
    print(f"  header width {geom['headerW']:.2f}px, doc client {geom['docW']}px (1440 expected)")
    return png, hl


def excerpts(scan: pathlib.Path) -> dict:
    # Raw source lines, not a re-serialisation: the panel must be a true crop of the file.
    src = (scan / "agent-actions.json").read_text().splitlines()
    first = next(i for i, l in enumerate(src) if "PERF-RS-ALLOC-001:src/output/report.rs:144:9" in l)
    action_lines = src[first:first + 10]
    crop = "\n".join(action_lines)
    assert '"action_id": "PERF-RS-ALLOC-001:src/output/report.rs:144:9",' in crop
    for probe in ('"rank": 1,', '"start_line": 144,', '"end_line": 192,'):
        assert probe in crop, probe

    report = (scan / "agent-report.md").read_text().splitlines()
    i = report.index("## Start here — ranked actions")
    report_lines = report[i:i + 7]

    metrics = (scan / "metrics.json").read_text().splitlines()[:5]

    return {"actions": action_lines, "report": report_lines, "metrics": metrics}


def main() -> None:
    print(f"binary  {BIN}")
    stdout, scan = run_scan()
    lines = [l for l in stdout.strip().splitlines() if l.strip()]
    if len(lines) != 2:
        sys.exit(f"unexpected stdout ({len(lines)} lines): {lines!r}")
    cmd, report_line = "perfpal hyperfine", lines[1]

    expected = (
        "scanned 53 files (53 ok, 0 partial, 0 failed) · "
        "348 findings (20 hot, 52 warn, 276 info)"
    )
    if lines[0] != expected:
        sys.exit(f"scan summary drifted:\n  got      {lines[0]!r}\n  expected {expected!r}")
    if report_line != "report: perfpal-report":
        sys.exit(f"report line drifted: {report_line!r}")

    html = (scan / "report.html").read_text()
    for needle in (
        'Open first: <a href="findings-detail.html#finding-PERF-RS-ALLOC-001-src-output-report-rs-144-9"><code>src/output/report.rs:144</code></a>',
        "Static inference, profile to confirm.",
        "src/benchmark/mod.rs:333",
    ):
        if needle not in html:
            sys.exit(f"report.html missing: {needle}")

    print("  stdout + answer strip: OK")
    png, hl = capture_band(scan)
    data = {
        "scan": {
            "cmd": cmd,
            "scan": lines[0],
            "report": report_line,
            "emphasis": "348 findings",
        },
        "atlas": {"src": "assets/atlas-band.png", "css_w": CROP["width"], "css_h": CROP["height"], "hl": hl},
        "excerpts": excerpts(scan),
    }

    blob = json.dumps(data, ensure_ascii=False)
    for bad in FORBIDDEN:
        if bad in blob:
            sys.exit(f"forbidden string in film data: {bad!r}")
    blob_png = png.read_bytes()
    if len(blob_png) < 100_000:
        sys.exit(f"captured band is suspiciously small: {len(blob_png)} bytes")
    # The PNG is raster: ASCII byte-scanning it is meaningless (0x40 occurs by chance). The text
    # that becomes those pixels is checked instead — the shipped report.html plus the film data.
    for bad in ("/home/", "perfpal-test", "opencode", "http://", "https://"):
        if bad in html:
            sys.exit(f"forbidden string in the captured report.html: {bad!r}")
    if re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", html, re.I):
        sys.exit("email address found in the captured report.html")

    (HERE / "assets" / "data.json").write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")

    try:
        bin_desc = str(BIN.relative_to(REPO))
    except ValueError:
        bin_desc = BIN.name
    prov = {
        "binary": bin_desc,
        "binary_sha256": sha256(BIN),
        "report_html_sha256": sha256(scan / "report.html"),
        "band_png_sha256": sha256(png),
        "metrics_json_sha256": sha256(scan / "metrics.json"),
        "agent_actions_sha256": sha256(scan / "agent-actions.json"),
    }
    (HERE / "assets" / "provenance.json").write_text(json.dumps(prov, indent=1) + "\n")
    print(json.dumps(prov, indent=1))


if __name__ == "__main__":
    main()
