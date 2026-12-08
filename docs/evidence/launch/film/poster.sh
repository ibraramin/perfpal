#!/usr/bin/env bash
# Poster: one frame of the Atlas-answer scene, 1920x1080 JPG q90, <= 500 KB.
# Frame 366 = 12.20 s: both callouts up, push at 1.033 (1 + 0.05 * (12.2-7.2)/7.6).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
FILM="$ROOT/docs/evidence/launch/film"
FRAME="${FRAME:-366}"
SRC="$FILM/frames/frame-$(printf '%04d' "$FRAME").png"
OUT="$ROOT/docs/assets/perfpal-launch-poster.jpg"
EVID="$ROOT/docs/evidence/launch/poster.jpg"

[[ -f "$SRC" ]] || { echo "missing $SRC; run capture.py first" >&2; exit 1; }

ffmpeg -y -v error -i "$SRC" -vf "scale=1920:1080:flags=lanczos" -q:v 2 -pix_fmt yuvj420p "$OUT"
cp "$OUT" "$EVID"

SIZE=$(stat -c%s "$OUT")
echo "wrote $OUT ($SIZE bytes, frame $FRAME)"
[[ "$SIZE" -le 512000 ]] || { echo "poster exceeds 500 KB" >&2; exit 1; }
identify "$OUT"
