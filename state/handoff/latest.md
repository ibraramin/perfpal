# Handoff — launch-film GitHub embed (D-pf-290) (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (repo root; `main`)
**Session:** launch follow-ups (`A-pf-137`) — founder decisions + film embed, presentation/docs only
**Verdicts:** panel round 1 — R1 **APPROVED**, R2 **APPROVED**, Q1 **APPROVED**, Q2 **CHANGES_REQUESTED**
(evidence gaps G1–G4 only) → evidence fixes in `f0c2e52` → round 2: Q2 **APPROVED** + fresh R3 **APPROVED**

## Objective

Record the founder's 2026-12-09 decisions (D-pf-290), embed the launch film on GitHub via a
user-attachment upload (method delegated; chosen route executed), keep the compact CLI table, and
verify — without any push/tag/release mutation. The embed becomes visible only after the
founder-approved push.

## Phase / plan

- No new plan: `A-pf-137` remaining items (MP4 hosting decision + CLI-table decision). Both decided
  by the founder this session; the MP4 route was implemented, the CLI table kept unchanged.
- Starting HEAD: `5abcf4e` (49 commits ahead of the then-local `origin/main`; tags `v0.1.0`, `v0.5.1`,
  `perfpal-v0.5.0-structural`).

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Film uploaded exactly once; URL recorded | `POST uploads.github.com/user-attachments/assets?name=perfpal-launch.mp4&repository_id=1265726347` (token via `gh`, never recorded) | **HTTP 201**; `{"url":"https://github.com/user-attachments/assets/21b08792-54f8-48cd-9601-dee9512c9872"}` saved to `docs/evidence/launch/user-attachments-upload.json` + `video-asset.md`; pre-upload grep found no existing asset record (duplicate guard) | 0 |
| Film file integrity unchanged | `sha256sum docs/assets/perfpal-launch.mp4`; `ffprobe` | `8d2d5aaf55fab93838ca18dc5b38bcdfc2f3c8e994a4f65659158d4fef1a0f9b`; 2,735,933 B; h264 1920×1080 30/1 yuv420p, **24.000000 s**, one video stream, no audio | 0 |
| Bare asset URL renders a `<video>` player | `gh api -X POST /markdown` mode `gfm`, `context=ibraramin/perfpal` | `<video … perfpal-launch.mp4 … controls muted>` present (redacted transcript `video-asset-render.txt`); **without** `context` the same URL renders as a plain link (`video-asset-render-nocontext.txt`) | 0 |
| Whole README renders correctly post-edit | Markdown API on full `README.md` with repo context | video_tag / filename / asset UUID / poster+GIF+repo-MP4 fallbacks present; relative `<video>` absent (`video-asset-readme-render.txt`, JWTs redacted) | 0 |
| README links intact | `python3 docs/evidence/launch/check_links.py` | **37 targets, 0 missing** (39 − 2 rows from the removed relative `<video>`); regenerated `links.txt` | 0 |
| Product gate unchanged | `cargo fmt --all -- --check`; `cargo test --locked` (at `47411f0`) | fmt clean; **75 suites / 1147 passed / 0 failed** — identical to baseline | 0 |
| Diff hygiene | `git diff 5abcf4e..47411f0 --check`; secret-pattern grep over the range | clean; no `eyJ`/`ghp_`/`gho_`/`jwt=<value>` material in committed files (signed render URLs redacted) | 0 |
| CLI table + product untouched | `git diff 5abcf4e..47411f0` | README hunk is line 18 only; CLI flag/exit-code tables text-identical; no `src/`/schema/Cargo change | 0 |
| No push/tag/release mutation | reflog + tag list + rev-list; `docs/evidence/launch/no-push-tag.txt` | tags unchanged (3); **51 ahead** of local `origin/main` (`f016b7f`) at `f0c2e52`; no push reflog entry this session. Read-only `ls-remote` shows remote `main` at `227cbaa` ≠ stale local ref — see Observations | 0 |

Raw evidence: `docs/evidence/launch/` (`video-asset.md`, `user-attachments-upload.json`,
`video-asset-render.txt`, `video-asset-render-nocontext.txt`, `video-asset-readme-render.txt`,
`dpf290-gates.txt`, regenerated `links.txt`, `no-push-tag.txt`). Full gate transcript (HEAD-pinned at
`47411f0`): `dpf290-gates.txt` — top commits since are docs/evidence-only, so fmt/test results carry.

## Deliverables

- `docs/assets/perfpal-launch.mp4` — uploaded once to GitHub user-attachments (server-side asset;
  source file in-repo unchanged).
- `docs/evidence/launch/video-asset.md` (+ raw upload JSON, both render transcripts, gates transcript,
  regenerated `links.txt`, re-stamped `no-push-tag.txt`).
- `README.md` — line 18 bare asset URL; poster/GIF/repo-MP4 fallbacks kept.
- `state/session-state.json` (D-pf-290 + `A-pf-137` narrowed), `docs/activeContext.md`, `CHANGELOG.md`,
  this handoff.

## Decisions (live)

- `D-pf-290` — FOUNDER DECISIONS + LAUNCH-FILM EMBED 2026-12-09: (1) embed via user-attachment upload
  (executed once, HTTP 201, asset recorded — do not re-upload); (2) compact CLI flag/exit-code table
  kept unchanged. No push/tag/release mutation; embed visible only after founder-approved push.
  (Full text: hot state.)

## Observations (non-blocking)

1. **Remote-main divergence (founder to reconcile at push time).** Read-only `git ls-remote` shows
   `origin/main` at `227cbaa7…`, which is not a local object and differs from the stale local
   `origin/main` ref (`f016b7f…`, 51 ahead) and from `.git/FETCH_HEAD` (`2f32378…`). This session
   performed no fetch and no push (local push reflog unchanged); the remote apparently advanced
   elsewhere. Fetch first and reconcile before any push.
2. **Render context caveat.** The bare asset URL becomes a `<video>` player only in a repo-context
   render (`context=ibraramin/perfpal`, as GitHub's own README rendering uses); context-free renders
   show a plain link. Both cases are transcripted. Signed per-render URLs expire — committed
   transcripts are redacted; the durable identifier is the bare asset URL in the README.
3. **Exactly-one-upload is repo-scoped.** The record proves one POST in this session and exactly one
   asset UUID referenced in-repo; a hypothetical orphaned duplicate upload would not be visible from
   the repo by construction (noted by R1).

## Risks (open)

- `R-pf-109` (low) — H3 visual nits; no functional impact.
- `R-pf-110` (low) — 3k full-composition `report.html` 508,568 B; 15,720 B headroom.

## Blockers

- n/a (push itself waits on explicit founder go, by design)

## Next actions

1. `A-pf-137` — awaiting founder push go: fetch/reconcile the remote-main divergence first (see
   Observations 1), then push; after push, eyeball the rendered README on github.com to confirm the
   film player shows. No tag/release mutation without founder go.
2. Deferred: `A-pf-136`, `A-pf-103`, `A-pf-125`, `A-pf-133`.

## Panel trail

- **Round 1 (2 `@reviewer` + 2 `@requirements-reviewer`, parallel):** R1 **APPROVED** — URL/hash/size
  claims cross-consistent, 39→37 re-derived; suggestions: save negative render + whole-README artifact.
  R2 **APPROVED** — no secrets committed, holds honored, README diff line-18-only; nitpick: soften the
  `Bearer …` descriptor; question: `FETCH_HEAD` anomaly → resolved read-only via `ls-remote` (remote
  main `227cbaa` ≠ stale local ref; recorded, not fetched). Q1 **APPROVED** — every item present, no
  scope creep. Q2 **CHANGES_REQUESTED** — G1 no independent in-lane re-run (parent transcript required),
  G2 stale `links.txt`, G3 whole-README render assertion-only, G4 gate not HEAD-pinned. No acceptance
  item demonstrably failed.
- **Fixes (`f0c2e52`, docs/evidence only):** regenerated `links.txt` (37/0); added no-context negative
  render + whole-README render assertions (JWTs redacted); added HEAD-pinned `dpf290-gates.txt`
  (fmt/test/check_links/diff-check/sha256/ffprobe at `47411f0`); `video-asset.md` cites all + descriptor
  softened.
- **Round 2:** Q2 (affected lane) **APPROVED** — G1–G4 closed; fresh R3 **APPROVED** — scope exactly the
  5 evidence files, no JWT material, artifacts consistent (its caller commands were then run by the
  parent: name-status exact, diff-check 0, links 37/0, rev-list 50@`47411f0`). R3's one wording nitpick
  (negative-transcript line 4 "below" vs line 3) left as-is: approved artifacts are not edited
  post-approval for nits.

## Commits (this session)

- `47411f0` — docs(launch): embed the launch film via GitHub user-attachment (D-pf-290)
- `f0c2e52` — docs(launch): add D-pf-290 panel-round-1 evidence artifacts
- EOL commit — docs(state): D-pf-290 handoff closeout (this file + `no-push-tag.txt` re-stamp)

**Resume in a fresh session:** `A-pf-137` awaiting founder push go (fetch/reconcile remote-main first),
then confirm the rendered player on github.com post-push; no push/tag by agents without founder go.
