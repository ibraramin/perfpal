# Active Context

## Current Task
**Atlas label nits fixed and pushed (2026-12-09, D-pf-292/293; Plan A, panel APPROVED; pushed FF `33f1170..6736381`, main only, no tag).**
Founder judged the hyperfine Atlas report and flagged two genuine nits: PATH label truncation
(`3 steps · rep…`) and edge-label spill outside group bounds. Vision confirmed both on both
screenshots; root causes were the `#key-path` nowrap/ellipsis override in
`src/reporter/atlas_story_render.rs` and hull-blind edge scoring in `sim/sim.js`. Fix: PATH wraps
(inherits `.key-value`); `scoreLabel` now penalises hull-border-band + outside-bounds spill (×16,
`clean` requires spill 0), margin candidates gated by spill after the R1 round-1 payload fix.
Hyperfine DOM spill 29/49 → 0/49 (margin picks 0, dropped-payload 1 unchanged); vision FIXED both
shots in two rounds, answer-first intact; rescan identical (53 files / 348 findings). Gates:
cargo test 1147/0/2, fmt/clippy/node-check exit 0, sim verify 304/304, 3k budget 511,459 B
(headroom 12,829 B). Evidence logs in `/var/tmp/opencode/atlas-nits2-*.log` +
`atlas-nits-spill.log`; screenshots `/var/tmp/opencode/shots/perfpal-hyperfine-atlas-{top,full}-postfix2-20261209.png`.

## Recent Decisions
- **D-pf-293 (live, 2026-12-09):** founder-approved push of D-pf-292 (FF, main only, no tag).
- **D-pf-292 (live, 2026-12-09):** Atlas PATH-wrap + hull-contained edge labels (Plan A); pushed per D-pf-293.
- **D-pf-291 (live, 2026-12-09):** founder-approved push + remote reconcile; A-pf-137 complete.
- **D-pf-290 (live, 2026-12-09):** film embedded via user-attachment asset `21b08792…` (uploaded once,
  do not re-upload); CLI table kept unchanged. Now visible on github.com post-push.
- **D-pf-289 (live, 2026-12-09):** release-asset verification + Windows/Wine runbook pass.
- **D-pf-288 (live, 2026-12-09):** launch film + README shipped; Gate 1 approved with the founder's
  GIF-resolution raise (1920×1080, 3 MiB budget held by holding the camera); panel closed.
- **D-pf-287 (live, 2026-12-08):** V7 implemented — classifier fix, KV1 retained, Q3/entry/density/
  known-trip accepted, caption restored, A1b scoped.
- Earlier decisions are in `state/archive/ledger.jsonl`.

## In Progress
- Nothing in flight. D-pf-292 pushed to origin main; no tag.

## Next
1. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier goldens),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom, now 12,829 B) remain open as low risks.
