#!/usr/bin/env bash
# README GIF preview: the Atlas-answer scene, 6 s loop, 1920x1080 (founder directive: raise the
# plan's 1280x720), 12 fps, palette-optimised, <= 3 MiB.
#
# Starts at 7.533 s: the scene-2 -> scene-3 crossfade ends at 7.45 s, so the loop never
# shows a ghosted dissolve frame.
# The camera is HELD for the GIF: at 1920x1080 a moving image costs ~4-5 MiB even at 192 colours,
# because every pixel shifts each frame. Holding the push keeps the preview crisp and inside the
# 3 MiB budget; the motion in the loop is the two callouts appearing on the real answer strip.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FILM="$ROOT/docs/evidence/launch/film"
OUT="$ROOT/docs/assets/perfpal-demo.gif"
FRAMES="$FILM/frames-gif"

python3 "$FILM/capture.py" --range 226:406 --push-delta 0 --out "$FRAMES" --no-manifest

ffmpeg -y -v error -framerate 30 -start_number 226 -i "$FRAMES/frame-%04d.png" \
  -vf "fps=12,scale=1920:1080:flags=lanczos,palettegen=max_colors=192:stats_mode=full" \
  -frames:v 1 -update 1 "$FILM/assets/palette.png"

ffmpeg -y -v error -framerate 30 -start_number 226 -i "$FRAMES/frame-%04d.png" \
  -i "$FILM/assets/palette.png" \
  -filter_complex "[0:v]fps=12,scale=1920:1080:flags=lanczos[x];[x][1:v]paletteuse=dither=none" \
  -t 6 -loop 0 "$OUT"

SIZE=$(stat -c%s "$OUT")
echo "wrote $OUT ($SIZE bytes)"
identify "$OUT" | head -1
[[ "$SIZE" -le 3145728 ]] || { echo "GIF exceeds 3 MiB ($SIZE)" >&2; exit 1; }
