# Active Context

## Current Task
**Release-asset verification + periodic Windows runbook (2026-12-09, D-pf-289) — verification/docs
only.** Verified the published **v0.5.1** set (18 assets, prerelease, tag `92552f3`, not Latest):
GitHub API digests 18/18, `SHA256SUMS` 6/6, per-file `.sha256` 6/6, legal bundle byte-identical to the
tag, SPDX 2.3 SBOM 57 packages with 0 unlicensed / 0 GPL/copyleft, Linux x86_64 assets run
`0.5.1 (metrics schema 1.9)` and the musl binary scans `examples-python` (20 files / 29 findings).
Re-ran `scripts/verify-windows-compat.sh` at `aa2b76a`: windows-gnu all-targets + release build,
Wine 11.23, `metrics.json` identical to Linux modulo provenance. Evidence:
`docs/evidence/release/v0.5.1/VERIFY.md`, `docs/evidence/cross-platform/2026-12-09-run.txt`. No
release mutation, no push/tag.

## Recent Decisions
- **D-pf-289 (live, 2026-12-09):** release-asset verification + Windows/Wine runbook pass.
- **D-pf-288 (live, 2026-12-09):** launch film + README shipped; Gate 1 approved with the founder's
  GIF-resolution raise (1920×1080, 3 MiB budget held by holding the camera); panel closed.
- **D-pf-287 (live, 2026-12-08):** V7 implemented — classifier fix, KV1 retained, Q3/entry/density/
  known-trip accepted, caption restored, A1b scoped.
- Earlier decisions are in `state/archive/ledger.jsonl`.

## In Progress
- Nothing uncommitted beyond this closeout. Gates: fmt clean; **75 suites / 1147 passed / 0 failed**;
  `git diff --check` clean; README links 39/0; film metadata/decode/audit green.

## Next
1. **A-pf-137 remaining** (founder-driven): optional decision on hosting the MP4 where GitHub's
   README sanitizer drops `<video>` — recommendation: keep the shipped poster + GIF + direct links
   for v0.5.1, optionally attach the MP4 to the next release for a stable download URL. No push/tag
   or release mutation without founder go.
2. Open founder decision from the launch session: keep or trim the compact CLI flag/exit-code table
   under Quickstart (recommendation: keep — it documents shipped behaviour).
3. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier goldens),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom) remain open as low risks.
