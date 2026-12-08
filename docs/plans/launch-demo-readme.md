---
plan name: launch-demo-readme
plan description: Remake the launch film and professionalize the README
plan status: implemented
---

> **Status 2026-12-09:** **implemented** (Gate 1 approved, keyframes vision-gated, panel closed).
> Launch track (`A-pf-137`) after V7 closed (D-pf-287). No product code, schema, ranking, or release
> mutation. No push/tag.

## North-star alignment

Perfpal's face is the Atlas: one scan → a ranked answer to "where to look first" and "where time
plausibly goes", with static honesty. The launch film and README must show that real surface and
those real numbers — not a generic dev-tool montage — and must keep every claim narrower than the
product's evidence. This is a presentation change only; the audit composition and ranking are frozen.

## Objective

Replace the placeholder launch film and the low-fidelity 8-frame GIF with a **high-quality, silent,
deterministic 24-second film** made from the actual product, and rewrite `README.md` into a
professional project front page with a real film embed, accurate claims, and a clean docs path.

## Non-negotiables (founder direction)

- **Completely remade**, not re-cut: new storyboard, new captures, new encode, new poster, new GIF
  preview. Delete the old `docs/assets/perfpal-demo.gif`.
- **No stock music, no whooshes, no booms, no generic SFX, no TTS/voiceover.** Final film is
  **silent (no audio stream)**. This is deliberate: it reads premium under muted autoplay and removes
  the "cringe" layer entirely. If a bed is ever requested, it must be one original drone, not a stock
  cue — separate approval.
- **Real product only:** terminal output and Atlas/metrics captures from the shipped binary; no fake
  UI, no invented numbers, no fake typing, no private repo URL/name, no local paths, no founder
  identity.
- **One look:** Atlas warm paper (`#f4f1ea` paper, `#202b35` ink, `#7c2d12` accent, `#d6d0c4` rule),
  Cantarell for UI text, JetBrains Mono for code. No gradients/glass/glow/3D/particles/bounce.
- **Motion is restraint:** cuts, 1.0→1.05 slow pushes, 200–350 ms crossfades, no zoom punches, no
  shake, no glitch, no kinetic-type gimmicks. Burned-in captions; safe margins for X/LinkedIn crops.

## Film spec

| Property | Target |
|---|---|
| Duration | **24.0 s** (720 frames) |
| Master | 1920×1080, 30 fps, H.264 High, yuv420p, CRF 18, faststart |
| Audio | **none** (verify `ffprobe` shows no audio stream) |
| Size | ≤ 8 MiB (if over, CRF 20/720p delivery; master retained) |
| Poster | 1920×1080 JPG, ≤ 500 KB, chosen from the answer-strip frame |
| GIF preview | 1280×720, 12 fps, 6 s loop, ≤ 3 MiB, palette-optimized |
| Color | sRGB, Atlas palette, no oversaturation |

### Storyboard (5 scenes, 24.0 s)

| Time | Scene | Real material | Copy (burned in) |
|---|---|---|---|
| 0.0–3.2 | Cold open | Real `$ perfpal hyperfine` run: `scanned 53 files … 348 findings` | `One offline scan.` / `No build, no compile DB, no network.` |
| 3.2–7.2 | Three outputs | Typographic split: Atlas / `metrics.json` / `agent-report.md` | `A map. A schema. An agent brief.` / `Same deterministic scan.` |
| 7.2–14.8 | The Atlas answer | Real `report.html` answer strip, ENTRY/HOTTEST, story START (hyperfine) — slow push, highlight `src/output/report.rs:144` and `src/benchmark/mod.rs:333` | `Open first: src/output/report.rs:144` / `Static inference — profile to confirm.` |
| 14.8–19.8 | The machine layer | Tight real crop of `agent-actions.json` / `agent-report.md` ranked action + `metrics.json` schema line | `LLM-consumable, bounded, complete where it matters.` |
| 19.8–24.0 | End card | Atlas paper texture, wordmark, one line | `Perfpal` / `See where to look first.` / `perfpal .` |

No logo sting, no "launch" whoosh, no fake cursor. The only motion inside UI stills is a slow
push/crop; the story player is shown as a still, not autoplayed, to keep the film deterministic.

## Pipeline (reproducible, offline)

- `docs/evidence/launch/film/` — composition source:
  - `index.html` + `style.css` + `timeline.js`: a deterministic `renderFrame(t)` that sets all
    scene state from a single time value (no `Date`, no random, no CSS animation clock).
  - `capture.py` (Playwright, pinned Chromium 1243): loads the composition at 1920×1080, calls
    `renderFrame(frame/30)`, screenshots `frames/frame-0000.png … frame-0719.png` (2× device scale
    for UI crops where needed), writes `manifest.json` with SHA256s.
  - `render.sh`: `ffmpeg -framerate 30 -i frames/frame-%04d.png -c:v libx264 -preset slow -crf 18
    -pix_fmt yuv420p -movflags +faststart -an docs/assets/perfpal-launch.mp4`.
  - `poster.sh`: extract the chosen frame, encode JPG quality 90, write `perfpal-launch-poster.jpg`.
  - `gif.sh`: 6 s segment → palettegen/paletteuse → 1280×720/12 fps → `perfpal-demo.gif`.
- Real UI captures: start `perfpal` on `perfpal-test/hyperfine` (the V7 scan), serve the report
  locally, capture at 1440×900 DPR 2 with animations disabled: answer strip, story START, profile
  queue/agent report. Redact any absolute path/private URL; assert none in the composition text.
- No network, no new dependencies, no release upload. Files live under `docs/assets/` and
  `docs/evidence/launch/`.

## README rewrite

Target structure (tight, professional, no marketing bloat):

1. **Hero** — title, one-sentence value, badges, status/schema line, film poster + play link.
2. **The 24-second film** — `<video controls poster="docs/assets/perfpal-launch-poster.jpg">` with
   `docs/assets/perfpal-launch.mp4`, plus the GIF preview/link for clients that do not render video.
3. **What Perfpal does** — three outputs (Atlas, metrics, human/agent reports) in one table; one
   paragraph on static honesty.
4. **Quickstart** — install (release assets), one scan, output tree, first three files to open.
5. **How it works** — scan → analyze → aggregate → render → write; one line each.
6. **What it detects / does not do** — condensed heuristic family table + link to catalogs; explicit
   limits (static candidates, no runtime, no C++/cross-language, no telemetry).
7. **Determinism + output contract** — short, link the full contract.
8. **Docs / status / license** — links, pre-release terms, no "brag"/placeholder copy.

Rules:
- Remove the `BRAG VIDEO PLACEHOLDER` comment and "A short launch film will be embedded here."
- Delete the old GIF; replace with the new preview.
- No private repo URL in the film or README copy beyond the existing badge/links; no local paths.
- Every number matches the V7 tree: 78 heuristics, schema 1.9, v0.5.1, hyperfine 53 files/348
  findings, Atlas answer strip `src/output/report.rs:144`, START includes `src/benchmark/mod.rs:333`.
- Keep the existing “optimization candidate, profile to confirm” framing; do not claim runtime truth.
- No new features, no roadmap changes, no release notes rewrite.

## Approval gates (next session)

1. **Storyboard gate:** founder approves the 5-scene table, exact burned-in copy, silent-audio policy,
   and poster choice before any rendering. (This plan is the proposal.)
2. **Keyframe gate:** 3 stills (cold open, Atlas answer, end card) reviewed by `@vision` and the
   founder; fix typography/layout before the full render.
3. **Final gate:** video + GIF + README + evidence; full review panel (≥2 `@reviewer` + ≥2
   `@requirements-reviewer`) and a fresh R3 confirmation.

## Definition of Done (runnable)

```bash
# Film metadata / integrity
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate \
  -of json docs/assets/perfpal-launch.mp4   # 24.0 s, 1920x1080, 30/1, h264, NO audio stream
ffmpeg -v error -i docs/assets/perfpal-launch.mp4 -f null - && echo DECODE_OK
test $(stat -c%s docs/assets/perfpal-launch.mp4) -le 8388608
ffprobe -v error -show_entries stream=codec_type -of csv=p=0 docs/assets/perfpal-launch.mp4 | grep -v audio
# Poster/GIF
identify docs/assets/perfpal-launch-poster.jpg docs/assets/perfpal-demo.gif
test $(stat -c%s docs/assets/perfpal-demo.gif) -le 3145728
# README
cmark README.md > /tmp/perfpal-readme.html
grep -nE 'BRAG VIDEO PLACEHOLDER|will be embedded here|brag' README.md && exit 1 || true
python3 - <<'PY'
from pathlib import Path
import re
text = Path('README.md').read_text()
for target in re.findall(r'!\[[^\]]*\]\(([^)]+)\)', text):
    assert Path(target).exists(), target
print('README image links OK')
PY
# Evidence
ls docs/evidence/launch/{STORYBOARD.md,manifest.json,vision.md,gate.md}
git diff --check
cargo fmt --all -- --check   # README/film-only change must not disturb the product gate
```

- `ffprobe` proves duration/size/codec and **no audio stream**; decode is clean; poster/GIF dimensions
  and sizes hold.
- `@vision` reads poster + 3 keyframes: no typo, no clipping/overlap, no private path/URL/name, text
  legible at 1440; PASS or PASS-WITH-NITS (no blocking).
- README: `cmark` renders; every image/link target exists; no placeholder/brag wording; claims match
  the V7 evidence.
- Review panel: ≥2 `@reviewer` + ≥2 `@requirements-reviewer`, zero unresolved blocking; R3 fresh
  confirmation.
- No product code/schema/ranking change; `cargo test` remains green; no push/tag; handoff/EOL commit.

## Evidence

`docs/evidence/launch/`:

- `STORYBOARD.md` — approved scene/copy table + audio policy.
- `film/` — composition, capture script, frame manifest, render scripts (reproducible).
- `keyframes/` — 3 selected stills + `@vision` transcripts.
- `gate.md` — ffprobe/ffmpeg/identify/cmark outputs, sizes, hashes, no-audio proof.
- `poster.jpg`, `readme-before.md`, `readme-after.md`, `links.txt`.
- `no-push-tag.txt` at final HEAD.

## Risks

1. **Film feels generic anyway.** Mitigation: real product frames, exact copy, no stock motion/audio,
   slow pacing; the keyframe gate catches "template" feel early.
2. **Private surfaces leak.** Mitigation: scan every composition string/PNG for repo URL, `/home/`,
   usernames, emails; redact; @vision check.
3. **GitHub `<video>` rendering varies.** Mitigation: poster + GIF preview + direct MP4 link; no
   autoplay; test `cmark` output and a local HTML preview.
4. **README rewrite becomes a product-doc project.** Mitigation: freeze the structure above; condense
   heuristics to families, link catalogs; no schema/roadmap edits.
5. **Render time/size.** Mitigation: 720 frames at 1080p, CRF 18, no audio; measure; fall back to
   720p delivery only if >8 MiB.
6. **Claims drift.** Mitigation: every number come from `docs/evidence/map-quality/V7/RECALL.md` /
   `README` current tree; review lane checks verbatim.

## Weakest assumption + alternative

**Weakest assumption:** a silent, typography-led 24-second film built from real UI stills is the
"high quality" the founder wants, and no voice/music is preferable to any stock cue.

**Alternative:** a 30–40 s narrated founder cut with a restrained original score and live screen
recording (more production value, but introduces voice/rights/audio-mix risk and more review time).
If the founder wants motion-graphics b-roll (3D device, abstract particles), that is a different
production and should be scoped separately; it is not this plan.

## Out of scope

- Any product/schema/ranking/CLI change; release upload/push/tag; website; new languages; benchmark
  or audit composition changes; README changes that require new claims not already evidenced.

## Refinements (append-only)

- **2026-12-09 — Gate 1 approved with one founder change.** The 5-scene table, exact burned-in copy,
  silent-audio policy and answer-strip poster were approved before any rendering. The founder asked
  for a **higher-resolution GIF preview**: it ships at **1920×1080** (was 1280×720), still 12 fps,
  6 s, palette-optimised. The **≤ 3 MiB** budget is unchanged and remains binding; the master
  film spec (24.0 s, 1920×1080, 30 fps, H.264 High, yuv420p, **no audio stream**) is unchanged.
  Rationale: 1920 px is 2× pixel density at GitHub's ~880 px README column.
- **2026-12-09 — capture-pipeline note.** The plan named pinned Chromium 1243; the installed
  Playwright 1.64 build is Chromium **1248**, and `manifest.json` records the actual revision used.
  The composition renders with the installed Cantarell + JetBrains Mono (resolved and asserted via
  CDP `CSS.getPlatformFontsForNode`), so no font binaries are vendored into the repo.
- **2026-12-09 — capture-side font substitution.** The shipped `report.html` declares
  `ui-sans-serif, system-ui, …`; the still is captured with that stack rendered as Cantarell so it
  matches the Atlas type contract. DOM, layout and every string remain the shipped page's.
- **2026-12-09 — GIF camera held.** At 1920×1080 the scene-3 push costs 4.2–5.0 MiB at 12 fps even
  at 192 colours (every pixel shifts per frame); holding the camera costs 86 KiB. The 3 MiB budget
  stands, so the GIF holds the frame and animates only the two callouts. Master film unchanged.
- **2026-12-09 — safe area.** Vision round 1 flagged the product crop sitting 39 px from the frame
  edge. The crop is now inset to the full 120 px safe area on all four sides and ends on paper, not
  through a glyph row (the initial cut sliced the legend row).

- **2026-12-09 — closeout deltas from the review panel.**
  - README hero carries the poster + play link explicitly (structure item 1); GitHub strips `<video>`
    in READMEs, so the hero still is the primary visual and the embedded player is progressive.
  - The frame manifest lives at `docs/evidence/launch/manifest.json` (this plan's DoD `ls` path); the
    Pipeline section's "frame manifest" is that file, not a second copy under `film/`.
  - A compact CLI flag table and the exit-code contract are kept as a `###` inside Quickstart. Not
    listed in the structure above, but dropping the documented CLI/exit-code surface from the front
    page would be a user-facing regression; they document only shipped behaviour and add no claim.
  - CHANGELOG quotes exact byte sizes (158,522 B poster; 87,682 B GIF) rather than rounded KB.
- **2026-12-09 — DoD snippet caveat (run it with this in mind).** The `python3 - <<'PY'` block in
  "Definition of Done" asserts `Path(target).exists()` for every markdown image; the README carries
  four remote badge URLs, so that loop fails by construction. Run
  `python3 docs/evidence/launch/check_links.py` instead (39 targets, 0 missing) — it is a superset:
  images, badge link targets, `<video>` src, poster, and every repo-relative link.
