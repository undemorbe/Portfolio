#!/bin/bash
# Turns the frames of .render/<scene>/ into the files the pages load from public/films/.
# Usage: scripts/render/encode.sh [scene ...]   (no arguments: everything)
# Needs ffmpeg and cwebp.
set -euo pipefail
cd "$(dirname "$0")/../.."

IN=.render
OUT=public/films
# The film sits on a page of exactly the same colour, so the RGB to YUV matrix has to be spelled out:
# players assume BT.709, while ffmpeg would silently pick BT.601.
YUV="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1"
H264=(-c:v libx264 -preset veryslow -profile:v high -movflags +faststart -an)

count() { find "$IN/$1" -name '*.png' | wc -l | tr -d ' '; }

complete() { # scene, frames
  [ "$(count "$1")" = "$2" ] || { echo "$1: $(count "$1") of $2 frames, render the rest first" >&2; return 1; }
}

film() { # scene, name of the result, fps, quality, extra filter
  local filter="${5:+$5,}$YUV"
  ffmpeg -v error -y -framerate "$3" -i "$IN/$1/%04d.png" -vf "$filter" -crf "$4" "${H264[@]}" "$OUT/$2.mp4"
}

still() { # scene, name of the result, extra cwebp options
  local from="$IN/$1/0000.png" to="$OUT/$2.webp"
  shift 2
  cwebp -quiet -q 84 -m 6 -sharp_yuv "$@" "$from" -o "$to"
}

frames() { # scene, folder of the result, width, quality
  mkdir -p "$OUT/$2"
  for f in "$IN/$1"/*.png; do
    cwebp -quiet -q "$4" -m 6 -sharp_yuv -resize "$3" 0 "$f" -o "$OUT/$2/$(basename "$f" .png).webp"
  done
}

encode() {
  case "$1" in
    cascade)
      complete cascade 150
      film cascade cascade 30 21
      still cascade cascade
      film cascade cascade-narrow 30 22 "crop=840:840:820:240,scale=720:720:flags=lanczos"
      still cascade cascade-narrow -crop 820 240 840 840 -resize 720 720
      ;;
    stack)
      complete stack 72
      frames stack stack 1100 76
      frames stack stack-narrow 640 74
      ;;
    mobile)
      complete mobile 240
      film mobile mobile 30 21
      still mobile mobile
      ;;
    *)
      complete "$1" 72
      mkdir -p "$OUT/shelf"
      film "$1" "shelf/$1" 24 21
      still "$1" "shelf/$1"
      ;;
  esac
  echo "$1: done"
}

mkdir -p "$OUT"
if [ $# = 0 ]; then
  set -- cascade stack mobile tg-mini-app milo xouston q-story korst pora wallpap budini-coffee ruai frontend-roadmap flower-cup dirigible arys hornet
fi
for scene in "$@"; do encode "$scene"; done
