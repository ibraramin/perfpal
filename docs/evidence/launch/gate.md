# Launch demo + README — gate transcript

**Plan:** `docs/plans/launch-demo-readme.md` · **Date:** 2026-12-09 · **Repo:** Perfpal
**Scope:** film + poster + GIF + README + evidence. No product code, schema, ranking, release or
push/tag change.

## 1. Film metadata / integrity (plan DoD, verbatim commands)

```
$ ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate \
    -of json docs/assets/perfpal-launch.mp4
streams: [ { codec_name: h264, codec_type: video, width: 1920, height: 1080,
             pix_fmt: yuv420p, r_frame_rate: 30/1 } ]
format:  { duration: 24.000000, size: 2735933 }
```
- duration **24.000000 s** ✅ · 1920×1080 ✅ · 30/1 ✅ · h264 ✅ · yuv420p ✅
- **exactly one stream, `codec_type=video` — no audio stream** ✅
- size **2,735,933 B** (2.61 MiB) ≤ 8,388,608 ✅

```
$ ffmpeg -v error -i docs/assets/perfpal-launch.mp4 -f null - && echo DECODE_OK
DECODE_OK
$ ffprobe -v error -show_entries stream=codec_type -of csv=p=0 docs/assets/perfpal-launch.mp4
video
$ test $(stat -c%s docs/assets/perfpal-launch.mp4) -le 8388608 ; echo $?
0
```

The shipped encode provably matches the audited frames — decode frames 0 and 719 out of the MP4 and
diff them against the captured PNGs:

```
frame   0: 1920x1080, mean abs diff per channel (0.46, 1.22, 1.94)
frame 719: 1920x1080, mean abs diff per channel (0.96, 1.92, 2.95)   # h264 is lossy; < 3/255
```

## 2. Poster / GIF

```
$ identify docs/assets/perfpal-launch-poster.jpg docs/assets/perfpal-demo.gif
perfpal-launch-poster.jpg 1920x1080 158522B
perfpal-demo.gif 1920x1080 87682B        (72 frames, 6.000 s sum of delays, loops)

$ ffprobe -show_entries stream=duration,nb_frames -of default=nw=1 docs/assets/perfpal-demo.gif
duration=6.000000
nb_frames=72
$ sum of per-frame GIF delays = 6000 ms
$ test $(stat -c%s docs/assets/perfpal-demo.gif) -le 3145728 ; echo $?
0
```
- Poster **1920×1080 JPG, 158,522 B** ≤ 512,000 ✅ (frame 366 = t 12.20 s, push 1.033)
- GIF **1920×1080, 87,682 B** ≤ 3,145,728 ✅ — 1920 px is 1.5× the plan's 1280×720, per the
  founder's Gate-1 change; the 3 MiB budget held, so the GIF camera is held (see `STORYBOARD.md`).
- GIF segment starts at **7.533 s**, after the scene-2 crossfade closes at 7.45 s, so the loop never
  shows a ghosted dissolve frame. Motion verified by decoding frames 0/25/55/71 and sampling accent
  pixels: **1372 → 1646 → 1886 → 1886** — callout 1 lands between 0 and 25, callout 2 between 25
  and 55, and the loop is intact.

## 3. README

```
$ cmark README.md > /tmp/perfpal-readme.html        # exit 0
$ grep -nE 'BRAG VIDEO PLACEHOLDER|will be embedded here|brag' README.md
(no match — exit 1)
$ python3 docs/evidence/launch/check_links.py
39 targets: 39 ok/remote/anchor, 0 missing, 7 remote, 1 anchors      # exit 0
```

`check_links.py` parses nested badges properly (`[![alt](IMAGE)](LINK)`), so `LICENSE` and
`rust-toolchain.toml` are checked as link targets rather than being mistaken for image URLs. Full
list: `links.txt`.

> DoD deviation, recorded: the plan's snippet asserts `Path(target).exists()` for **every** markdown
> image, which fails on the four remote badge URLs the README has always carried. The check is
> implemented as "every repo-relative target exists; remote targets are allowed" — the plan's stated
> intent ("every image/link target exists").

`cmark` here is 0.31.2, whose default mode is *safe*: it exits 0 and replaces raw HTML with
`<!-- raw HTML omitted -->`, so `<video>` parses but is not emitted. `cmark --unsafe` emits it
verbatim. GitHub may still drop `<video>` in a README; the plan's mitigation is in place — the
poster+GIF render regardless, and the MP4/poster/GIF are plain links.

Claims re-verified against the tree: 78 heuristics (23 C + 22 Rust + 22 Python + 11 JS/TS), schema
`1.9`, version `0.5.1`, 18 release assets, hyperfine **53 files / 348 findings (20 hot, 52 warn,
276 info)**, Atlas answer strip `src/output/report.rs:144`, story START includes
`src/benchmark/mod.rs:333`, exit codes 0/1/2/3, Rust floor 1.92.0. The 2 MiB scan cap is stated as
**JS/TS-only**, which is what `src/scanner/mod.rs` implements.

## 4. Product gate untouched

```
$ cargo fmt --all -- --check          -> exit 0
$ cargo test --locked                 -> 75 suites, 1147 passed, 0 failed
$ git diff --check                    -> exit 0
```

Presentation-only proof — no product path appears in the commit:

```
$ git show --name-only --format= 33d1c09 | grep -E '^src/|^tests/|^Cargo|^deny|^rust-toolchain|^.github'
(no output)
$ git show --name-only --format= 33d1c09 | wc -l
34
```

## 5. Reproducibility

- `film/prep_assets.py` re-run three times across the session: `atlas-band.png` sha256 identical
  every time (`c56409232b2629b935d44c317d35f6962b1092f0a372a9add27687390eea7579`). The capture is a
  pure function of the shipped binary + the pinned browser; `provenance.json` records the hashes.
  `metrics_json_sha256` differs run to run **by design** — `metrics.json` carries `started_at` and
  `duration_ms`, the two values the determinism contract excludes.
- `film/capture.py` writes `docs/evidence/launch/manifest.json`: 720 frames, per-frame sha256, an
  aggregate digest over the concatenated digests, and the fonts Chromium actually used. A subset run
  (`--list`, `--range`) does **not** write the manifest at all — verified by running
  `capture.py --list 96` and re-reading the file (`count` stayed 720). Verification transcript, run against the shipped frames:

```
indices 0..719 exact: True
recomputed aggregate: a7fa6c3b07222f6e1b70c0e60655e334758f53825020eebc13657cd89668ef63
recorded aggregate:   a7fa6c3b07222f6e1b70c0e60655e334758f53825020eebc13657cd89668ef63
aggregate matches:    True
frame 0000: MATCH a1f5373e5aa1b20d…
frame 0366: MATCH 5834dd397befa538…
frame 0719: MATCH 742aa3b5df1d227c…
```
  The 720 frames are gitignored (they are 144 MB of PNG), so a clean clone can check the manifest's
  structure but not its content; the content check is re-running `capture.py`, which is deterministic.
- `renderFrame(t)` is a pure function of `t` (no `Date`, no random, no rAF, no CSS transition); the
  layout audit renders six frames and measures the text's own box on the topmost scene only.
- The renderer that produced the pixels is recorded, not assumed: `manifest.json` carries
  `renderer.product` (`HeadlessChrome/156.0.8078.4`), `.revision`
  (`@f842f52ef39fd97b449eb27cff414bf05a98ddce`), `.user_agent`, `.playwright` (`1.64.0`) and
  `.executable` (`chromium-1248/chrome-linux64/chrome`, cache-relative — no home path). A re-run on a
  different browser build is therefore detectable instead of producing unexplainable frame deltas.
- Fonts are asserted twice: in `capture.py` (composition probes) and in `prep_assets.py` (the band
  capture), both via measured widths + CDP `CSS.getPlatformFontsForNode` → `JetBrainsMono NF`
  (advance exactly `600.0 px` at 100 px = 0.6 em) and `Cantarell`.

## 6. Layout proof (objective, machine-checked)

```
$ python3 docs/evidence/launch/film/audit_layout.py
frame  45:  9 text nodes, 0 breaching the 120px safe margin
frame 150: 11 text nodes, 0 breaching the 120px safe margin
frame 300:  2 text nodes, 0 breaching the 120px safe margin
frame 400:  2 text nodes, 0 breaching the 120px safe margin
frame 520:  9 text nodes, 0 breaching the 120px safe margin
frame 650:  5 text nodes, 0 breaching the 120px safe margin

PASS — no overflow, nothing outside the frame, all text inside the safe margin     # exit 0
```
The check now **fails** on a safe-margin breach (round-1 finding) and covers the product screenshot's
own box, which at the maximum 1.05 push still sits at x 120.25–1789.75 and y 144–789.

Negative control — the same script with `SAFE` raised to 600 must fail. It must be run **in place**
(the script resolves `HERE = __file__.parent` and serves `index.html` from there, so a copy in `/tmp`
serves nothing):

```
$ cd docs/evidence/launch/film
$ sed 's/^SAFE = 120/SAFE = 600/' audit_layout.py > audit_breach_tmp.py
$ python3 audit_breach_tmp.py > /tmp/negctl.log 2>&1 ; echo $?
1
$ tail -5 /tmp/negctl.log
  frame 650: .tagline breaks the 600px safe margin (l=729.2 t=566 r=1190.8 b=621) — 'See where to look first.'
  frame 650: .chip breaks the 600px safe margin (l=883.1 t=713 r=1036.9 b=750) — 'perfpal .'
  frame 650: .frame breaks the 600px safe margin (l=120.3 t=144.7 r=1789.8 b=788.3) — '[screenshot]'
  frame 650: .cap-1 breaks the 600px safe margin (l=200 t=849 r=1134.6 b=907) — 'Open first: src/output/report.rs:144'
  frame 650: .cap-2 breaks the 600px safe margin (l=200 t=917.8 r=688.7 b=953.8) — 'Static inference — profile to confirm.'
$ python3 audit_layout.py ; echo $?
0
```
That is the proof the gate can fail, not just report.

## 6b. Full DoD block, final run at `007c0f5`

```
### run at 2026-12-09T01:27:21+06:00 · HEAD 007c0f5

$ ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate -of json docs/assets/perfpal-launch.mp4
{
    "streams": [
        {
            "codec_name": "h264",
            "codec_type": "video",
            "width": 1920,
            "height": 1080,
            "r_frame_rate": "30/1"
        }
    ],
    "format": {
        "duration": "24.000000",
        "size": "2735933"
    }
}
exit=0

$ ffmpeg -v error -i docs/assets/perfpal-launch.mp4 -f null - && echo DECODE_OK
DECODE_OK
exit=0

$ test $(stat -c%s docs/assets/perfpal-launch.mp4) -le 8388608 && echo IN_BUDGET
IN_BUDGET
exit=0

$ ffprobe -show_entries stream=codec_type -of csv=p=0 docs/assets/perfpal-launch.mp4
video
exit=0

$ identify docs/assets/perfpal-launch-poster.jpg docs/assets/perfpal-demo.gif
docs/assets/perfpal-launch-poster.jpg JPEG 1920x1080
docs/assets/perfpal-demo.gif[0] GIF 1920x1080
exit=0

$ test $(stat -c%s docs/assets/perfpal-demo.gif) -le 3145728 && echo IN_BUDGET
IN_BUDGET
exit=0

$ cmark README.md > /tmp/perfpal-readme.html
exit=0 bytes=16880

$ grep -nE "BRAG VIDEO PLACEHOLDER|will be embedded here|brag" README.md
exit=1 (1 = clean)

$ python3 docs/evidence/launch/check_links.py
39 targets: 39 ok/remote/anchor, 0 missing, 7 remote, 1 anchor(s)
exit=0

$ ls docs/evidence/launch/{STORYBOARD.md,manifest.json,vision.md,gate.md}
docs/evidence/launch/gate.md
docs/evidence/launch/manifest.json
docs/evidence/launch/STORYBOARD.md
docs/evidence/launch/vision.md
exit=0

$ git diff --check
exit=0

$ cargo fmt --all -- --check
exit=0

$ git show --name-only --format= f92c4b1..HEAD | grep -E "^src/|^tests/|^Cargo|^deny|^rust-toolchain|^.github"
exit=1 (1 = no product paths)

$ git rev-list --count origin/main..main ; git tag --list
42
perfpal-v0.5.0-structural
v0.1.0
v0.5.1
```

## 7. Evidence inventory

```
docs/evidence/launch/STORYBOARD.md      approved scene/copy table + audio policy + founder change
docs/evidence/launch/manifest.json      720 frames + sha256 + aggregate digest + fonts (plan DoD path)
docs/evidence/launch/vision.md          @vision transcripts, verdicts and the objectively false claims
docs/evidence/launch/gate.md            this file
docs/evidence/launch/keyframes/         frames 0060 / 0330 / 0366 / 0708 — the three gate stills plus
                                        the poster frame; the @vision transcripts live in vision.md
docs/evidence/launch/film/              composition, capture, prep, audit, render/poster/gif scripts,
                                        assets/{data.json,atlas-band.png,provenance.json,palette.png}
docs/evidence/launch/poster.jpg         1920x1080 poster copy
docs/evidence/launch/readme-before.md   README as it was
docs/evidence/launch/readme-after.md    README as shipped
docs/evidence/launch/links.txt          every README target, checked (39, 0 missing)
docs/evidence/launch/check_links.py     the checker itself (re-runnable)
docs/evidence/launch/no-push-tag.txt    git log / tag state at final HEAD
```
