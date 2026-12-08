# Active Context

## Current Task
**Launch-film GitHub embed (2026-12-09, D-pf-290) — presentation/docs only.** Founder decisions:
(1) embed the film via a GitHub user-attachment upload (method delegated) — uploaded
`docs/assets/perfpal-launch.mp4` (2,735,933 B, sha256 `8d2d5aaf…9b`) **once**, HTTP 201, asset
`https://github.com/user-attachments/assets/21b08792-54f8-48cd-9601-dee9512c9872` recorded in
`docs/evidence/launch/video-asset.md` (do not re-upload); README line 18's relative `<video>` replaced
with the bare asset URL on its own line, poster/GIF/repo-MP4 fallbacks kept. Markdown API (gfm,
`context=ibraramin/perfpal`) renders a `<video>` player (whole-README render verified; without context
it renders a plain link — recorded, JWT redacted). (2) compact CLI flag/exit-code table under
Quickstart kept unchanged. Evidence: `docs/evidence/launch/video-asset.md`,
`user-attachments-upload.json`, `video-asset-render.txt`. No push/tag/release mutation — the embed
becomes visible only after the founder-approved push. Prior task D-pf-289 (v0.5.1 18/18 verified,
Windows/Wine runbook green) stands as committed at `5abcf4e`.

## Recent Decisions
- **D-pf-290 (live, 2026-12-09):** founder decisions — film embedded via user-attachment asset (above);
  CLI flag/exit-code table kept unchanged.
- **D-pf-289 (live, 2026-12-09):** release-asset verification + Windows/Wine runbook pass.
- **D-pf-288 (live, 2026-12-09):** launch film + README shipped; Gate 1 approved with the founder's
  GIF-resolution raise (1920×1080, 3 MiB budget held by holding the camera); panel closed.
- **D-pf-287 (live, 2026-12-08):** V7 implemented — classifier fix, KV1 retained, Q3/entry/density/
  known-trip accepted, caption restored, A1b scoped.
- Earlier decisions are in `state/archive/ledger.jsonl`.

## In Progress
- D-pf-290 work committed locally (no push/tag). Gates: fmt clean; **75 suites / 1147 passed / 0 failed**
  (unchanged baseline); `git diff --check` clean; README links 37 targets / 0 missing; Markdown API
  renders the `<video>` player; film metadata unchanged (24.000000 s, no audio).

## Next
1. **A-pf-137 awaiting founder push go** (founder-driven): D-pf-290 decisions done (film embedded
   locally via user-attachment asset; CLI table kept); the embed becomes visible only after push.
   No push/tag or release mutation without explicit founder go.
2. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier goldens),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom) remain open as low risks.
