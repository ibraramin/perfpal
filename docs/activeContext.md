# Active Context

## Current Task
**A-pf-136 complete and pushed (2026-12-09, D-pf-294/295; commits `459af7d`+`2c0026e`, pushed FF main only, no tag).**
`docs/schema/metrics-json-v1.md` §5 backfilled with the missing v1.3→v1.4 (eight OPTIONAL fields incl.
`cfg_gated` — precision fix 2026-10-16 within the minor; `stats.distributions[]` pre-existed in v1.3 and was
first populated by v1.4), v1.4→v1.5 (`entry_kind`/`entry_confidence`/`reachable_from_entry`), and
v1.5→v1.6 (`function_cost_v2`/`unknown_trip_loops`) entries, all derived from consecutive schema diffs.
`src/schema/mod.rs` `SCHEMA_VERSION` docstring corrected: v1.4 seven→eight fields, v1.8→v1.9 three→seven
named fields. Docs/docstring only; no schema/code/CLI change. Gates: fmt/clippy exit 0, cargo test
1147/0/2 ignored. Parallel panel R1/R2/Q1/Q2 + R2 delta + fresh confirmation all APPROVED
(R1's unverified-dates caveat closed by orchestrator git-log check: f899c11 10-15, fb8fe8d 10-16,
e758681 10-17, daffa62 10-21).

## Recent Decisions
- **D-pf-295 (live, 2026-12-09):** founder-approved push of D-pf-294 (FF `5c31b90..2c0026e`, main only, no tag).
- **D-pf-294 (live, 2026-12-09):** A-pf-136 metrics-doc backfill + schema docstring fix; pushed per D-pf-295.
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
- Nothing in flight. D-pf-294 pushed to origin main; no tag.

## Next
1. Deferred: A-pf-103 (semantic-tier goldens), A-pf-125 (F treemap, memchr fold, map follow-ups),
   A-pf-133 (Atlas Story `perfpal story` entry point). Optional founder calls: Plan B label declutter,
   bottom `mod.rs` card placement.

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom, 12,829 B) remain open as low risks.
