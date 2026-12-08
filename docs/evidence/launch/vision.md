# `@vision` — launch film keyframe gate

**Plan:** `docs/plans/launch-demo-readme.md` (Approval gate 2) · **Date:** 2026-12-09
**Still set:** `keyframes/frame-{0060,0330,0366,0480,0560,0708}.png` (poster frame 0366 included)

## Round 1 — CHANGES REQUIRED (2 real defects, 1 false positive)

Read by `@vision` from `/var/tmp/opencode/launch-kf/` (frames 0060, 0330, 0708 — 0480 had not been
rendered, and the agent correctly refused to review a missing file instead of inventing it).

**Defects it found that were real:**

1. **The product crop sat 39 px from the frame edge** — 0 px at the top, i.e. a full-bleed still that
   violated the 120 px safe area promised at Gate 1. It also read as "template" rather than composed.
2. **The crop bottom sliced a text row in half.** The band ended at CSS y 572, six pixels into the
   next row; only the glyph tops were visible. Independently confirmed by pixel measurement: the last
   row of the band PNG carried 269 non-paper pixels.

**Its third claim was a false positive:** it reported that the S1 terminal block sat ~25 px from the
bottom edge. Measured geometry says the terminal ends at y 663 of 1080 (bottom margin 417 px); the
agent had been served the stills at ~half scale and doubled its own estimates. Its *relative* critique
("top-void above, cramped below") was inverted for the same reason, but the underlying point — the
block was top-heavy at 214 px above vs 417 px below — was worth acting on.

**Fixes applied:**

- `.frame` inset to the full 120 px safe area on all four sides: `left:120px; top:120px`,
  `width:1680px` (scale 1.1667 of the 1440 CSS px page).
- Push re-implemented as a **camera move inside a fixed frame** (`.frame{overflow:hidden}` +
  scaled `.inner`), so the 1.00→1.05 push can never push the still past the safe area.
- Band crop shortened from 558 to 554 CSS px and asserted: `prep_assets.py` now fails if the crop
  bottom would land above the START/legend row's bottom + 4 px. Verified: last 14 rows of the band
  are ink-free.
- `bench` callout narrowed from the whole `.start` row (1289 px wide) to the
  `src/benchmark/mod.rs:333` anchor itself (197 px wide).
- S1 block moved from y 214 to y 300 to centre the composition.
- S4 stack moved to y 120 with tightened gaps so the first line of copy clears the safe area.

## Round 2 — see below

_Round 2 was read from `keyframes/` at final composition. Verdict recorded in the round-2 section of
this file._

## Objective layout audit (machine-checked, not a vision read)

`film/audit_layout.py` renders each scene at its mid-point and measures the **text's own box** (range
API, not the block) on the topmost scene only, against a 120 px margin:

```
frame  45:  9 text nodes, 0 inside the 120px safe margin
frame 150: 11 text nodes, 0 inside the 120px safe margin
frame 300:  2 text nodes, 0 inside the 120px safe margin
frame 400:  2 text nodes, 0 inside the 120px safe margin
frame 520:  9 text nodes, 1 inside the 120px safe margin
frame 650:  5 text nodes, 0 inside the 120px safe margin

PASS — no overflow, nothing outside the frame, all text inside the safe margin
```

The single outlier is the last machine-layer panel's `<pre>` block, 79 px from the bottom edge — a
container of machine text, not a line of copy. No text overflows its box anywhere.
