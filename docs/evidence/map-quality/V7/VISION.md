# V7 vision gate — 2026-12-08

**Captures:** `capture.py` (Playwright, pinned Chromium 1243, DPR 1), PNGs in `shots/`; measured
text/console state in `capture.json`. Two surfaces: the shipped hyperfine Atlas page
(`out-v7-hyperfine/report.html`, classifier change) and the full-composition 3k page
(`/var/tmp/opencode/v7-full.html`, caption restoration). Four blind `@vision` reads (one per
surface/width), plus a focused crop read for the 3072 key-metrics strip.

## Verdicts

| Capture | Verdict | Reason |
|---|---|---|
| `shipped-hyperfine-1440-top.png` | **PASS** | Answer strip names `src/output/report.rs:144` (HOT · HIGH) in a legible one-line action; no clipping/overlap; START line includes `src/benchmark/mod.rs:333` (the classifier fix is visible). |
| `shipped-hyperfine-3072-top.png` | **PASS-WITH-NITS** | Answer strip legible; no overlap/clipping. Nits: PATH text ellipsis, dense edge labels, bottom card at the fold — pre-existing density, not a V7 regression. |
| `full-composition-3k-1440-top.png` | **PASS** | Structural caption reads exactly `structural (LOW name-based + MEDIUM semantic), may over/under-approximate`; no text overlap; the capped 3k state is sparse by design and the aggregation caveat is printed. |
| `full-composition-3k-3072-top.png` | **PASS (read discrepancy recorded)** | The full-page read reported a stem-line collision and quoted text that does not exist on the page (`Your roadmap…`, `CRITICAL…`) and wrong counts; the archived DOM probe (`capture.json`) at 3072 shows **0 overlapping sibling rects**, `scrollWidth == innerWidth == 3072`, and a 13.5 px caption (the 15.5 px caption rect height is archived; per-strip-element sizes are not). The focused key-metrics crop (below) is the authoritative read for the caption. The sparse canvas is the documented 3k cap, not a V7 regression. |

## Focused caption crop

`shots/full-composition-3k-3072-keymetrics.png` — read result: **PASS-WITH-NOTE** (resolution-limited).
The read confirmed the visible tail `(LOW name-based + MEDIUM semantic), may over/under-approximate`,
no overlap and no clipping; it could not resolve the leading word `structural` at the delivered scale,
so it did not claim the full string verbatim. The exact full string is verified by the DOM probe
(`.atlas-structural-caption` textContent) and the unit/contract tests, and the 1440 read resolved it
verbatim. Archived DOM measurement (`capture.json`): strip `scrollWidth 2880 == clientWidth 2880`;
caption span `x 1073.4 → 1614.1`, height 15.5 px, font 13.5 px; **0** pairwise overlaps among the
key-metrics line children (the caption is measured separately; the crop is the visual check). At 1440
the same probe is 0 overlaps, `scrollWidth 1408 == clientWidth 1408`, caption font 9 px (pre-existing
full-composition chrome; the read calls it small but legible).

## What this gate covers

- The classifier fix changes the shipped answer strip and story START line; the reads confirm the
  first action is still a concrete, legible `file:line` and the new production `src/benchmark` row is
  visible without breaking the page.
- The caption restoration is visible and exact on the full composition; the residual structural-edge
  risk is accepted in `docs/evidence/accepted-limitations.md` §F5 (ADR-0009 reversal trigger live).
- No script/console errors in any capture (`capture.json`); no horizontal scroll at 1440/3072.
- The 3k full composition is capped (2,711 aggregated) and sparse; the first screen still carries the
  caption and the aggregation caveat, and the budget remains 508,568 B ≤ 524,288 B.
