# `@vision` — launch film keyframe gate

**Plan:** `docs/plans/launch-demo-readme.md` (Approval gate 2) · **Date:** 2026-12-09
**Still set (final):** `keyframes/frame-{0060,0330,0366,0708}.png` — the plan's three gate frames
(cold open / Atlas answer / end card) plus the poster frame.

## Round 1 — 2 real defects, 1 false positive

Read from `/var/tmp/opencode/launch-kf/` (frames 0060, 0330, 0708; 0480 had not been rendered and the
agent correctly refused to review a missing file instead of inventing one).

**Real:**

1. **The product crop sat 39 px from the frame edge** — 0 px at the top, a full-bleed still that
   violated the 120 px safe area promised at Gate 1.
2. **The crop bottom sliced a text row in half.** The band ended at CSS y 572, six pixels into the
   next row. Independently confirmed by pixel measurement: the last row of the band PNG carried 269
   non-paper pixels.

**False:** it reported the S1 terminal block sitting ~25 px from the bottom edge. Measured geometry
puts the terminal at y 663 of 1080 (bottom margin 417 px); the agent had been served the stills at
~half scale and doubled its own estimates. Its *inverted* relative critique ("top-void above, cramped
below") was still worth acting on — the block was top-heavy at 214 px above vs 417 px below.

**Fixes:** frame inset to 120 px; push re-implemented as a camera move inside a fixed frame; band crop
shortened and asserted (`prep_assets.py` fails if the crop would cut the START/legend row); `bench`
callout narrowed from the whole 1289 px `.start` row to the 197 px anchor; S1 moved to y 300.

## Round 2 — 1 real defect, 1 expected-by-design, 1 objectively false

Read from `/var/tmp/opencode/kf-final/` (6 stills).

**Real — the push clipped the band's bottom.** At scale 1.026 the scaled image exceeded the fixed
window by ~11 px; the band only has ~6 px of blank paper at the bottom, so the legend row lost its
descenders. Visible in frames 330 and 366. This is the same visual defect round 1 saw, correctly
diagnosed this time.

**Expected by design — frames 480 and 560 were pixel-identical.** Both are the scene-4 hold; every
panel finishes revealing at 15.45 s and the scene has no motion after that, so 16.0 s and 18.67 s are
the same image (`md5 a870c268f6f4a2ed07cbb8944ffc6e6c` for both). Supplying two stills of a static
scene was a mistake in the still set, not a film defect; the final set no longer includes them.

**Objectively false — "frame 708 is not the end card".** Pixel evidence contradicts it: frame 708
carries the accent rule (`#7c2d12`, 176 px inside x 910–1010 × y 318–328, against 0 for the scene-4
neighbour) and 6,726 dark pixels in the wordmark band, and its md5 differs from frame 560 across the
whole frame. The agent mislabelled an image it had read.

**Real (second) — the scene-4 stack broke the safe margin.** Bottom edge at 1025 px, i.e. 55 px from
the frame edge.

**Fixes:** the push now scales the *whole frame* (border included) from a base size that fits the
120 px margin at the maximum 1.05 scale, so nothing is ever clipped — the frame reaches exactly
x 120.25–1789.75 / y 144–789 at full push. The scene-4 stack was compacted (frame-actions panel cut to
10 verbatim lines, tighter gaps) and now ends at y 946 < 960. All 140 px of slack restored.

## Round 3 — final read

Read from `keyframes/` at the final composition (0060, 0330, 0366, 0708). The agent's own caveat: its
viewer downscales to ~1600×900 and all its coordinates carry ±4 px.

| Frame | Its verdict | Notes it raised |
|---|---|---|
| 0060 cold open | **PASS-WITH-NITS** | `$` prompt reads as a light accent tint; subhead grey "not one of the five swatches" |
| 0330 Atlas answer | **PASS-WITH-NITS** | copy verbatim, margins 144/146/154 px, bottom ends on clean paper; legend descenders ~5–10 px above the card border |
| 0366 poster | **FAIL** | claims the contracted headline block is absent and the lower third is empty |
| 0708 end card | **PASS** | all three strings verbatim, accent rule + wordmark + tagline + chip present, ~316 px bottom margin |

### The round-3 FAIL is objectively false, and here is the measurement

The poster carries the caption. Measured on both artifacts:

```
poster.jpg      dark px in the caption band (y 840-960, x 190-1500) = 2814
frame-0366.png  dark px in the same band                            = 2798   (identical to frame-0330)
frame-0330.png  dark px in the same band                            = 2798
px(220,870) in poster.jpg = (29,39,48) = ink          px(1800,1000) = (242,242,232) = paper
```

Rows 860–950 across x 200–1200 carry ink in the JPEG, and frame 366's caption band is statistically
identical to frame 330's, which the same agent read correctly as having the headline. The agent also
answered its own Q2 correctly ("ends on clean paper — no row is sliced") and its Q3 correctly
("all four edges inside 120 px"), so this is a single misread of one frame, not a systematic result.

**Recorded as a disagreement, not averaged:** `@vision` says FAIL on frame 366; the pixels say the
contracted copy is present. The film is not changed on the strength of a claim that measurement
contradicts. This is the third false claim across three rounds (round 2: "708 is not the end card";
round 1: "the S1 terminal sits 25 px from the bottom edge"), each disproved by measurement.

### Nits accepted, with reasons

- **`$` prompt tint.** `#e7b9a3` is `#7c2d12` tinted toward paper so it stays legible on the ink card;
  it is a palette-derived tint, not a new hue. The pure accent appears in scenes 3 and 5 as contracted.
- **Subhead grey "off-palette".** `#6f6a61` is the shipped `report.html` `--muted` token and is part of
  the Atlas palette; the agent's list of five swatches simply omitted it.
- **`3 steps · rep…` and colon-less `HOTTEST`.** Both are inside the shipped product UI, not the film.
  Changing them would be a product change, which this plan forbids.
- **Legend descenders 5–10 px above the card border.** Measured directly: the band's last 14 rows are
  ink-free (see round 2), and the crop is asserted never to cut a glyph row.
- **Scene 4 "stacked cards" read.** Accepted as a matter of taste; the scene is the machine layer and
  the panels are verbatim artifact crops.

### Adjudicated verdict

**PASS-WITH-NITS** — no blocking defect survives measurement. The one FAIL is disproven above; the
remaining items are product-internal or palette-correct.

## Objective layout audit (machine-checked)

`film/audit_layout.py` renders each scene at its mid-point and measures the **text's own box** (range
API, not the block) on the topmost scene only, against the 120 px margin. It fails on overflow,
outside-frame **and** safe-margin breaches — round 1 found it only enforced the first two, which made
it a check that could not fail.

```
frame  45:  9 text nodes, 0 breaching the 120px safe margin
frame 150: 11 text nodes, 0 breaching the 120px safe margin
frame 300:  2 text nodes, 0 breaching the 120px safe margin
frame 400:  2 text nodes, 0 breaching the 120px safe margin
frame 520:  9 text nodes, 0 breaching the 120px safe margin
frame 650:  5 text nodes, 0 breaching the 120px safe margin

PASS — no overflow, nothing outside the frame, all text inside the safe margin
```
