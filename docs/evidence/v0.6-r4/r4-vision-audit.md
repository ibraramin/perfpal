# v0.6 R4 — `@vision` audit record (2026-12-09)

Auditor: `@vision` (deep visual-model audit, plan §5) against `report-format.md` §13.
Screenshots: 20 PNGs in this directory (`SHA256SUMS` verified before each round;
5 baseline `r4base-*.png` + 15 final `r4-*.png`); fresh debug-binary scans at `f78fb1c`+
vision-fix rounds (`--story --story-html`): examples-python 20 files/29 findings;
examples (C) 13 files/83 findings. Playwright Chromium 1440×1000 (390×844 narrow),
`file://` pages, JS-off context for noscript shots, print emulation for print shot.

## Round 1 — CHANGES_REQUESTED

Confirmed correct: plain conversion complete in both corpora (banned tokens gone:
`depth 0 · ENTRY`, `UNREACHED`, `static cost units (v2)`, `× median function`,
`BFS-derived`, `scene (root)`, `confidence MEDIUM`, `CAPS`, `type-only…`, `0 calls in`);
JS-off paragraphs pass §13.5 exactly; key strip plain (`Files drawn`, `group top-level
directory`); narrow slider contained; inspector Why/Rank/Map badge plain; print forces
Plain with controls absent; answer strip remains the single primary.

Blocking (3):
1. Node stat lines outside/clipped: ratio line straddled the card bottom border and the
   `top N%` line sat below/outside the dark start card in near-invisible pale text —
   fixed baselines (+41/+56/+71) vs drawn box height `h=51` on these corpora (layout
   range 46–80). Fails §13.4 L1/L5 intent.
2. C edge labels detached: both brown `int` labels floated in left margin with no
   visible connecting edge.
3. Evidence gaps: §13.3 legend sentence + key definitions below the captured fold;
   mid-beat narration not in frame; inspector functions table below fold.

Nits: inspector finding rows lead with raw HOT/WARN/INFO chips (pre-existing §13.1
disposition — severity chips, decision recorded below); narrow "Static estimate, not
mea…" truncation; print blank band where controls were removed.

## Fix round (`2911f63`, `1fcffa5`)

- H-adaptive stat baselines in `sim/sim.js`: three stat lines only when `node.h ≥ 64`;
  shorter boxes draw name + cost + ratio inside the card, `top%` moves to the node title
  (inspector `Rank` row still shows it). Loop-beat `▶ fn · Lline` swap registers on the
  ratio line in short-box mode.
- Edge-leader lines: off-path (grid/margin) labels draw a leader back to their edge
  midpoint (1.2px first; strengthened to 2px solid `#6f675c` at opacity .95 after
  round 2 could not discern them). Placement scoring unchanged (D-pf-292 invariants).
- Evidence-complete re-captures: story full-page shots (legend sentence, key definitions,
  narration in frame), inspector panel element shot scrolled to functions/honesty,
  mid-beat full page, magnified label clip (`r4-c-labels-zoom.png`).

## Round 2 — CHANGES_REQUESTED

1. Node stat lines at h=51 — FIXED (all lines inside card borders in py+C, dimmed mid-beat
   state still readable, no spill onto next card).
2. C edge labels — STILL BLOCKING: leaders existed in the SVG (verified in DOM:
   2 leaders, x 697→889 / 698→802 across the inter-card gaps) but at 1.2px/75% opacity
   they were not discernible at capture scale.
3. Evidence gaps — FIXED (story-full legend/defs/narration, midbeat-full narration
   sentence plain, inspector-panel functions table + honesty last).

## Round 3 — APPROVED

Both `int` labels visibly joined to solid dark leaders lying in the inter-card gaps
(lower traceable across the gap to the dashed edge; upper traceable to the column edge);
leaders read as intentional connectors, no card text struck, no new defects. Rounds 1–2
fixes still hold in the re-shot C surfaces. Banned-token scan: none seen (`depth` only as
glossed inspector `Loop depth`; `confidence` only in the §13.2 footer phrases).

## Non-blocking dispositions carried forward

- Inspector finding rows keep severity chips (`HOT`/`WARN`/`INFO`) leading the row with
  the rule code secondary — pre-existing R2 P3 design (§13.1 leaves the inspector
  otherwise unchanged); vision nit, not an R4 change. Founder may revisit under §11.2.
- Narrow: "Static estimate, not mea…" truncation beside CASE; canvas is the accepted
  fixed-scale thumbnail (controls contained — the R4-relevant criterion).
- Print: blank band where toggle/transport were removed; bottom key-strip line cropped
  in the print capture.
- Badge line sits tight against bold filenames (fitted/truncated long names unchanged).
