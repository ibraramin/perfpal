#!/usr/bin/env bash
# Encode the master film from captured frames. Deterministic given frames/ + ffmpeg.
# 24.0 s, 1920x1080, 30 fps, H.264 High, yuv420p, CRF 18, faststart, NO audio stream.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FILM="$ROOT/docs/evidence/launch/film"
OUT="$ROOT/docs/assets/perfpal-launch.mp4"

[[ -d "$FILM/frames" ]] || { echo "no frames dir: $FILM/frames" >&2; exit 1; }
COUNT=$(ls "$FILM"/frames/frame-*.png 2>/dev/null | wc -l)
if [[ "$COUNT" -ne 720 ]]; then
  echo "need 720 frames in $FILM/frames (found $COUNT); run capture.py first" >&2
  exit 1
fi
for i in 0000 0719; do
  [[ -f "$FILM/frames/frame-$i.png" ]] || { echo "missing frame $i" >&2; exit 1; }
done

mkdir -p "$ROOT/docs/assets"
ffmpeg -y -v error -framerate 30 -i "$FILM/frames/frame-%04d.png" \
  -c:v libx264 -profile:v high -preset slow -crf 18 -pix_fmt yuv420p \
  -movflags +faststart -an "$OUT"

echo "wrote $OUT ($(stat -c%s "$OUT") bytes)"
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt \
  -show_entries format=duration,size -of default=noprint_wrappers=1 "$OUT"
