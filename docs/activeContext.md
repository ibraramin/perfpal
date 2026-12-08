# Active Context

## Current Task
**A-pf-137 founder-approved push complete (2026-12-09, D-pf-291).** Fetch showed remote `main`
(`227cbaa`, 3 founder commits from 2026-11-28 adding the `brag.*` placeholder film + README tweaks on
base `f016b7f`) diverged from local (52 commits). Founder chose merge favouring local film: merge
`7228a5f` (parents `37ea8f8` + `227cbaa`) resolves README to the local D-pf-288/290 film section
(asset `21b08792…`), drops `brag.*`, and its tree is identical to panel-closed `37ea8f8`. Pushed FF
`227cbaa..7228a5f` (main only, tags unchanged). github.com README eyeballed: exactly one
`<video controls muted>` player for asset `21b08792…` (signed URLs redacted). Evidence:
`docs/evidence/launch/push-verification.txt`. No tag/release mutation.

## Recent Decisions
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
- Nothing in flight. A-pf-137 done and pushed; D-pf-290 content live on github.com.
  Pre-push gate carried by tree equality with panel-closed `37ea8f8`; links 37/0 verified this session.

## Next
1. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier goldens),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom) remain open as low risks.
