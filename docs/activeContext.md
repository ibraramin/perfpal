# Active Context

## Current Task
**Launch film + README implemented (2026-12-09, D-pf-288) — presentation only.** Replaced the
placeholder launch video and the old 8-frame GIF with a **silent, deterministic 24.0 s film**
(1920×1080 / 30 fps / H.264 High / yuv420p / **no audio stream**), a 1920×1080 poster and a
1920×1080 12 fps 6 s GIF, all built from real material: a live `perfpal hyperfine` summary (53 files
/ 348 findings), the shipped Atlas answer strip (`Open first: src/output/report.rs:144`), the story
START row (`src/benchmark/mod.rs:333`) and verbatim `agent-actions.json` / `agent-report.md` /
`metrics.json` crops. `README.md` is restructured around the film. Composition, frame capture, layout
audit and render scripts are reproducible offline under `docs/evidence/launch/film/` with a
720-frame sha256 manifest; the gate transcript is `docs/evidence/launch/gate.md`. No schema, ranking,
CLI or product change; no push/tag.

## Recent Decisions
- **D-pf-288 (live, 2026-12-09):** launch film + README shipped; Gate 1 approved with the founder's
  GIF-resolution raise (1920×1080, 3 MiB budget held by holding the camera); all panel blocking
  findings fixed.
- **D-pf-287 (live, 2026-12-08):** V7 implemented — classifier fix, KV1 retained, Q3/entry/density/
  known-trip accepted, caption restored, A1b scoped.
- **D-pf-285 (live, 2026-12-08):** H5 finalized the polish program (docs-only; schema 1.9 doc, ADR index).
- Earlier decisions are in `state/archive/ledger.jsonl`.

## In Progress
- Launch media is committed (`33d1c09`) and gated: film metadata + decode + no-audio + size,
  poster/GIF dimensions and budgets, `cmark` render, 39 README targets checked (0 missing), 120 px
  safe-area audit (now a check that can fail), byte-stable band capture, 75 test suites / 1147 tests
  green, fmt clean.

## Next
1. **Launch/release follow-ups** (A-pf-137, founder-driven): release-asset verification, the periodic
   cross-platform runbook, and an optional decision on hosting the MP4 where GitHub's README
   sanitizer drops `<video>` (the poster + GIF already cover that case). No push/tag or release
   mutation without founder go.
2. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier golden coverage),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom) remain open as low risks.
