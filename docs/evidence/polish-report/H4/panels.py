from pathlib import Path
from playwright.sync_api import sync_playwright
PIN = Path("/home/shafin/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome")
OUT = Path("/var/tmp/opencode/h4-shots")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(PIN) if PIN.exists() else None, args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto("file:///var/tmp/opencode/h4-report-c/report.html", wait_until="networkidle")
    pg.wait_for_timeout(1200)
    # Open the inspector from the first node in the stage.
    nodes = pg.locator("#story-stage-host .node")
    print("nodes", nodes.count())
    if nodes.count() > 0:
        nodes.first.click(force=True)
        pg.wait_for_timeout(400)
        print("inspector hidden?", pg.evaluate("() => document.querySelector('#inspector').hidden"))
        pg.locator("#inspector").screenshot(path=str(OUT / "report-1440-inspector.png"))
    # Open the whole-repo detail panel.
    pg.locator("summary.s4-summary").click()
    pg.wait_for_timeout(400)
    pg.locator("#s4-detail").screenshot(path=str(OUT / "report-1440-s4-panel.png"))
    print("fonts", pg.evaluate("""() => {
      const pick = (sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).fontSize : null; };
      return {
        inspTable: pick('.insp-table'), inspTh: pick('.insp-table th'), inspPath: pick('.insp-path'),
        s4SceneMeta: pick('.s4-scene-meta'), s4Queue: pick('.s4-queue-row'), s4Caveat: pick('.s4-caveat'),
        inspHidden: document.querySelector('#inspector').hidden,
      };
    }"""))
    b.close()
