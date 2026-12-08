# Launch film — approved storyboard (Gate 1)

**Plan:** `docs/plans/launch-demo-readme.md` · **Track:** `A-pf-137` · **Date:** 2026-12-09
**Status:** **approved by the founder** (Gate 1, before any rendering).

## Founder approval record

- Approved: the 5-scene table, the exact burned-in copy, the silent-audio policy, and the
  answer-strip poster choice, as presented in Gate 1.
- One change requested: **raise the GIF preview resolution above 1280×720**. Delivered at
  **1920×1080** (12 fps, 6 s, palette-optimised) inside the unchanged ≤ 3 MiB budget; that also
  gives 2× pixel density at GitHub's ~880 px README column.
- Unchanged: 24.0 s master, 1920×1080, 30 fps, H.264, yuv420p, **no audio stream at all**.

## Audio policy (locked)

The master film has **no audio stream** — not silent-tracked, absent. `ffprobe` must show video
only. No music, no SFX, no whooshes, no TTS, no voiceover, no stock cue of any kind. This is
deliberate: the film reads premium under muted autoplay and carries no rights or mix risk.
Any future audio bed would need a separate approval and must be one original drone, never stock.

## Scenes

| # | Time | Scene | Real material | Burned-in copy |
|---|---|---|---|---|
| 1 | 0.0–3.2 | Cold open | Real `$ perfpal hyperfine` stdout from the shipped release binary: `scanned 53 files (53 ok, 0 partial, 0 failed) · 348 findings (20 hot, 52 warn, 276 info)` and `report: perfpal-report` | `One offline scan.` / `No build, no compile DB, no network.` |
| 2 | 3.2–7.2 | Three outputs | Typographic split; the three labels are the real artifacts, each with its real identity (`report.html`, `schema 1.9`, `contract 1`) | `A map. A schema. An agent brief.` / `Same deterministic scan.` |
| 3 | 7.2–14.8 | The Atlas answer | Real `report.html` band (nav → answer strip → story head → ENTRY/HOTTEST → story START), slow push 1.00→1.05, two callout boxes on `src/output/report.rs:144` and `src/benchmark/mod.rs:333` | `Open first: src/output/report.rs:144` / `Static inference — profile to confirm.` |
| 4 | 14.8–19.8 | The machine layer | Verbatim crops of `agent-actions.json` (rank-1 action), `agent-report.md` (`## Start here — ranked actions`) and `metrics.json` (`"schema_version": "1.9"`) | `LLM-consumable, bounded, complete where it matters.` |
| 5 | 19.8–24.0 | End card | Atlas paper, hairline accent rule, wordmark | `Perfpal` / `See where to look first.` / `perfpal .` |

Motion is restraint only: hard cuts with a 250 ms crossfade at each boundary, one slow push inside
scene 3, opacity reveals for the two callouts and the three scene-4 panels. No zoom punches, no
shake, no glitch, no fake cursor, no fake typing, no kinetic type, no bounce.

## Poster

Frame **366** (t = 12.20 s): the Atlas answer scene with both callouts up and the push at 1.033.
1920×1080 JPG q90, ≤ 500 KB, shipped as `docs/assets/perfpal-launch-poster.jpg` and used as the
`<video>` poster.

## GIF preview

Segment **7.53–13.53 s** (starts after the scene-2 crossfade ends at 7.45 s) (scene 3 only — the answer strip is the point), 1920×1080, 12 fps, 6 s loop,
≤ 3 MiB, global palette (192 colours), no dither. Replaces `docs/assets/perfpal-demo.gif`.

**The camera is held in the GIF.** Measured: at 1920×1080 the 1.00→1.05 push costs 4.2–5.0 MiB at
12 fps even with a 192-colour palette, because every pixel shifts each frame; a held camera costs
**197 KiB**. The 3 MiB budget is binding and GIF judder would look worse than no push, so the loop
holds the frame and the motion is the two callouts appearing on the real answer strip (9.2 s and
11.8 s in film time, both inside the loop). The master film keeps its full push.

## Palette and type

`#f4f1ea` paper · `#202b35` ink · `#6f6a61` muted · `#7c2d12` accent · `#d6d0c4` rule ·
`#fffdf8` card — the exact `:root` contract of the shipped `report.html`, so the real product
screenshot bleeds into the film frame without a seam. Cantarell for UI text, JetBrains Mono for
code. No gradients, glass, glow, 3D, particles or shadows.

## Honesty rules

- Every number is produced by the shipped release binary at capture time; `prep_assets.py`
  fails loudly if the summary, the answer strip or the START row changes.
- The only capture-side substitution is the page's own `system-ui` stack rendering as Cantarell
  (documented in `prep_assets.py`); DOM, layout and every string are the shipped page's.
- No private repo URL, no `/home/` path, no username, no email, no local scan root anywhere in the
  composition or the frames. `prep_assets.py` asserts the film data is free of them.
