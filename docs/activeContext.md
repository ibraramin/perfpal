# Active Context

## Current Task
**A-pf-103 complete locally (2026-12-09, D-pf-296; commit `4719bc9`, not pushed).**
New `semantic_topology_projection_is_pinned` test (tests/resolver_health.rs, +255) locks semantic-build
chart/report topology for `e2e`+`e2e-mixed` as a pinned projection (ARCH-003 tuples, call edges, C resolver
states, component finding_counts, graph.dot edges, page set) instead of byte-exact golden files — byte
goldens are brittle across libclang versions (documented 22.1→23.1 drift; comparator remains
default-build-only). Gated by existing `semantic_ready()` (feature + `PERFPAL_SEMANTIC_TESTS=1` + loadable
libclang; skips, never fails). Real run on libclang 23.1.5: default 1147/0/2, feature 1150/0/2,
fmt/clippy (both builds) exit 0, determinism rerun + orchestrator `--nocapture` run ok (no skip note).
Panel R1/R2/Q1/Q2 all APPROVED. R-pf-103 closed; projection rationale recorded in D-pf-296.

## Recent Decisions
- **D-pf-296 (live, 2026-12-09):** A-pf-103 semantic topology lock (projection over byte goldens); local `4719bc9`, no push/tag.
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
- Nothing in flight. D-pf-296 committed locally (`4719bc9` + this state closeout); **not pushed** — awaits founder go.

## Next
1. Deferred: A-pf-125 (F treemap, memchr fold, map follow-ups — needs scoping decision gate),
   A-pf-133 (Atlas Story `perfpal story` entry point). Optional founder calls: Plan B label declutter,
   bottom `mod.rs` card placement.

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom, 12,829 B) remain open as low risks.
  R-pf-103 closed by D-pf-296.
