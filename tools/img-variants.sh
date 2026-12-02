#!/usr/bin/env bash
# Smaller copies of the screenshots in public/projects and public/lab, next to
# each original as <name>-<width>w.webp. The pages' HTML gets a srcset over
# them at build time (vite.config.ts "img-srcset"); the originals stay as they
# are, for the image viewer (lightbox.ts) and as the largest step.
#
# Widths: a landscape screen 480/720/960/1440 (only those below its own width):
# ~300 css px on a 3x phone needs ~960, a desktop panel ~600-900 at 1x. A
# portrait phone screen (shown ~110-300 css px) gets one copy at 390.
# A copy is (re)made when it's missing or older than its original.
#
# usage: tools/img-variants.sh            needs: ImageMagick (with WebP)
set -euo pipefail
cd "$(dirname "$0")/.."

find public/projects public/lab -name '*.webp' ! -regex '.*-[0-9]+w\.webp' | sort | while read -r src; do
  read -r w h < <(magick identify -format '%w %h\n' "$src" | head -1)
  if [ "$h" -gt "$w" ]; then widths=(390); else widths=(480 720 960 1440); fi
  for vw in "${widths[@]}"; do
    [ "$vw" -lt "$w" ] || continue
    out="${src%.webp}-${vw}w.webp"
    [ "$out" -nt "$src" ] && continue
    magick "$src" -filter Lanczos -resize "${vw}x" -quality 82 -define webp:method=6 "$out"
    echo "$out $(stat -c %s "$out")"
  done
done
