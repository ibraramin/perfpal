# Handoff — launch film + README implemented (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `/home/shafin/Opencode/Perfpal`
**Session:** launch media — plan `launch-demo-readme` (`A-pf-137`)
**Verdicts:** founder Gate 1 **APPROVED** (with one change: raise the GIF resolution) · `@vision`
keyframe gate **PASS-WITH-NITS** (one FAIL claim disproved by measurement, see below) ·
panel R1 **CHANGES_REQUESTED → fixed** · R2 **CHANGES_REQUESTED → fixed** · Q1
**CHANGES_REQUESTED → fixed** · Q2 **CHANGES_REQUESTED → fixed**; confirmation lanes re-run.

## Objective
Replace the placeholder launch film and the old 8-frame GIF with a silent, deterministic 24-second
film made from the real product, and rewrite `README.md` into a professional front page — without
touching product code, schema, ranking or the release.

## Phase / plan
- Plan: `launch-demo-readme` · status: **implemented**
- Previous milestone: `f92c4b1` (V7 EOL + launch plan); this session's work: `33d1c09`.

## Verification (claim → evidence)
| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Film is 24.0 s, 1920×1080, 30 fps, h264, yuv420p | `ffprobe -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate` | `24.000000`, `1920×1080`, `30/1`, `h264`, `yuv420p` | 0 |
| **No audio stream at all** | same `ffprobe`; `-show_entries stream=codec_type -of csv=p=0` | one stream, `codec_type=video` | 0 |
| Decode is clean, size in budget | `ffmpeg -v error -i … -f null -`; `stat -c%s` | `DECODE_OK`; **2,735,933 B** ≤ 8,388,608 | 0 |
| Encode matches the audited frames | decode mp4 frames 0/719, diff vs captured PNG | mean abs diff 0.46–2.95 / 255 | 0 |
| Poster / GIF dimensions + budgets | `identify`; `stat -c%s` | poster 1920×1080 **158,522 B**; GIF 1920×1080 72 frames **87,682 B** | 0 |
| GIF really animates the callouts | decode GIF frames 0/25/55/71, count accent pixels | `1372 → 1646 → 1886 → 1886` | 0 |
| README renders, no placeholder | `cmark README.md`; grep for the brag strings | exit 0; no match | 0 |
| Every README target exists | `python3 docs/evidence/launch/check_links.py` | **39 targets, 0 missing** (7 remote, 1 anchor) | 0 |
| Safe area holds | `python3 docs/evidence/launch/film/audit_layout.py` | 6 frames, **0** outside the 120 px margin, 0 overflow | 0 |
| Frame manifest is real | recompute aggregate + spot-check 3 frames | indices 0..719 exact; aggregate `a7fa6c3b…` matches; 3/3 MATCH | 0 |
| Capture is deterministic | `prep_assets.py` re-run ×3 | band PNG sha256 `c5640923…` identical every time | 0 |
| Product gate untouched | `cargo fmt --all -- --check`; `cargo test --locked`; `git diff --check` | fmt 0; **75 suites / 1147 passed / 0 failed**; diff 0 | 0 |
| Presentation-only | `git show --name-only --format= 33d1c09` | 34 files, **none** under `src/`, `tests/`, `Cargo`, `deny`, `rust-toolchain`, `.github` | 0 |
| No push, no tag | `git log origin/main..main`; `git tag --list` | ahead of `origin/main` at the stamped HEAD, tags unchanged (`v0.1.0`, `v0.5.1`, `perfpal-v0.5.0-structural`) — see `docs/evidence/launch/no-push-tag.txt` | 0 |
| Vision keyframes | `@vision` 3 rounds + crop/pixel adjudication | 2 real defects found and fixed (crop at 39 px; push clipped the legend); 1 round-3 FAIL disproved by pixel measurement | n/a |

## Deliverables (changed / added)
- `docs/assets/perfpal-launch.mp4` — 24.0 s silent master (2,735,933 B).
- `docs/assets/perfpal-launch-poster.jpg` — 1920×1080 (158,522 B).
- `docs/assets/perfpal-demo.gif` — replaced: 1920×1080 / 12 fps / 6 s (87,682 B).
- `README.md` — rewritten: hero poster + play link, the film, three outputs, quickstart with the
  CLI/exit-code contract, condensed heuristic families with explicit limits, determinism + output
  contract, docs, status, license. Brag placeholder and "will be embedded here" removed.
- `docs/evidence/launch/` — `STORYBOARD.md` (approved), `gate.md`, `vision.md`, `manifest.json`
  (720 frames + sha256 + aggregate + fonts), `keyframes/`, `poster.jpg`, `readme-before.md`,
  `readme-after.md`, `links.txt`, `check_links.py`, `no-push-tag.txt`, and `film/` (composition,
  `prep_assets.py`, `capture.py`, `audit_layout.py`, `render.sh`, `poster.sh`, `gif.sh`, assets).
- `CHANGELOG.md` — one `[Unreleased] ### Changed` entry.
- `.gitignore` — the 720-frame cache and the GIF frame cache.
- `state/session-state.json`, `docs/activeContext.md`, this handoff.

## Decisions (live)
- `D-pf-288` — launch film + README implemented; Gate 1 approved with the founder's GIF-resolution
  raise (1920×1080, 3 MiB held by holding the camera); all panel blocking findings fixed.
  (Full text: cold ledger.)

## Two recorded deviations
1. **GIF camera held.** At 1920×1080 the scene-3 push costs 4.2–5.0 MiB at 12 fps even at 192
   colours, because every pixel shifts each frame. The 3 MiB budget is binding, so the loop holds the
   frame and animates the two callouts (86 KiB). The master keeps the full 1.00→1.05 push.
2. **Image-link DoD.** The plan's snippet asserts `Path(target).exists()` for every markdown image,
   which cannot pass with the four remote badges the README has always carried. Replaced by
   `check_links.py` (a superset: images, badge link targets, video src, poster, relative links), with
   the deviation recorded in `gate.md`.

## Risks (open)
- `R-pf-109` (low) — H3 visual nits; no functional impact.
- `R-pf-110` (low) — 3k full-composition `report.html` 508,568 B; 15,720 B headroom.
- New (low) — GitHub's README sanitizer may drop `<video>`; the poster + GIF + direct links already
  cover that case. An optional hosting decision is tracked in `A-pf-137`.

## Blockers
- n/a

## Next actions
1. `A-pf-137` — remaining launch/release follow-ups: release-asset verification, periodic
   cross-platform runbook, optional video-hosting decision. No push/tag or release mutation without
   founder go.
2. Deferred: `A-pf-136`, `A-pf-103`, `A-pf-125`, `A-pf-133`.

## Panel trail
- **Round 1 (2 reviewer + 2 requirements lanes, parallel):** R1 blocking — the safe-margin gate could
  not fail, and the PNG leak check was inverted. R2 blocking — README overstated the 2 MiB scan cap as
  global (it is JS/TS-only). Q1 blocking — `vision.md` missing while `gate.md` claimed it; README hero
  lacked the poster + play link. Q2 blocking — the plan's image assertion cannot pass with badges;
  `vision.md` absent; `no-push-tag.txt` stamped at a pre-work HEAD.
- **All fixed:** margin check now fails on a breach; the leak check now scans the text that becomes
  pixels and the data blob (raster byte-scanning removed as meaningless); the 2 MiB wording narrowed;
  the hero carries the poster + play link; `vision.md` written; link checker rewritten (39 targets);
  the action panel is now a true raw-line crop; manifest moved to the plan's DoD path; provenance
  path made repo-relative; CHANGELOG/STORYBOARD/plan byte sizes reconciled to the artifacts.
- **Round 2 (confirmation):** Q2 re-run returned one real contradiction (docs quoting pre-final-encode
  sizes — fixed) and one unfalsifiable claim (`gate.md` asserted manifest verification without
  printing it — now prints the recompute and three frame hashes). The fresh R3 lane found a latent
  data-loss path (`capture.py --list` rewrote the DoD manifest with count 0) and a docstring that
  claimed a hash assertion that did not exist; both fixed in `7b68803`, and a negative control now
  proves `audit_layout.py` exits 1 on a breach.
- **Final:** the complete plan DoD block was re-run at `007c0f5` and pasted verbatim into `gate.md`
  §6b (every command exit 0; 42 commits ahead; tags unchanged).
- **R confirmation (round 3):** found that the plan and `gate.md` claimed a recorded browser revision
  the manifest never carried, and that the negative-control transcript had been recorded with a
  command that cannot work (`/tmp` copy cannot serve `index.html`). Both fixed: the manifest now
  records `renderer.{product,revision,user_agent,playwright,executable}` (cache-relative, no home
  path), the negative control is re-run in place and pasted with its real exit code, and the subset
  guard now requires the exact 0..719 set rather than a frame count. A final confirmation lane then
  returned **APPROVED**, with three wording/robustness nits folded in: the audit transcript in
  `gate.md`/`vision.md` now matches the script's actual wording ("0 breaching"), `gate.md` no longer
  calls the browser "pinned" (it is the Playwright-bundled build, recorded in the manifest), and the
  executable path falls back to a bare filename so a distro Chromium cannot leak a home directory.

## Commits (this session)
- `33d1c09` — docs(launch): remake the 24 s silent film and rewrite the README
- `6c231a1` — docs(state): launch media handoff, gate transcript and vision adjudication
- `f08683d` — docs(state): demote D-pf-288 to the cold ledger
- `7b68803` — fix(launch): subset capture must never write the frame manifest
- `007c0f5` — docs(evidence): record the GIF's exact 6.000 s loop timing
- `fb9ea01` — docs(evidence/state): final DoD run, no-push stamp at final HEAD, handoff
- `6b46c83` — fix(launch): record the renderer, and make the negative control reproducible
- `d700e4a` — docs(evidence): make the audit transcript and renderer wording exact
- `a9778c9` — docs(evidence): re-stamp no-push/no-tag at final HEAD
- EOL commit — docs(state): handoff closeout

**Resume in a fresh session:** plan `launch-demo-readme` (implemented), next task launch/release
follow-ups (`A-pf-137`), last commit on `main`; no push/tag.
