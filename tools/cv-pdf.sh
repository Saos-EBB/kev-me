#!/usr/bin/env bash
# Prints the CV (pages/cv, data/cv/lebenslauf.json) as one A4 PDF per colorway
# into public/cv/: gift -> lebenslauf-kevin-schaberl-dark.pdf, paper -> -light.pdf
# (the names /me's links use, pages/me/hero.ts). Needs `npm run dev` running.
# CHROME: any Chromium (default: the first of brave, chromium, google-chrome found).
set -euo pipefail
cd "$(dirname "$0")/.."
URL="${URL:-http://localhost:5173}"
CHROME="${CHROME:-$(command -v brave-browser || command -v brave || command -v chromium || command -v chromium-browser || command -v google-chrome)}"
for pair in gift:dark paper:light; do
  look="${pair%%:*}"; name="${pair##*:}"
  "$CHROME" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
    --print-to-pdf="public/cv/lebenslauf-kevin-schaberl-$name.pdf" "$URL/lebenslauf?look=$look" 2>/dev/null
  echo "public/cv/lebenslauf-kevin-schaberl-$name.pdf ($look)"
done
