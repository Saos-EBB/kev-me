#!/usr/bin/env bash
# Prints the CV (pages/cv, data/cv/lebenslauf(.en).json) per colorway and
# language into public/cv/: gift -> …-dark.pdf, paper -> …-light.pdf, German
# lebenslauf-kevin-schaberl-*, English cv-kevin-schaberl-* (the names /me's
# links use, pages/me/hero.ts). Needs `npm run dev` running.
# CHROME: any Chromium (default: the first of brave, chromium, google-chrome found).
set -euo pipefail
cd "$(dirname "$0")/.."
URL="${URL:-http://localhost:5173}"
CHROME="${CHROME:-$(command -v brave-browser || command -v brave || command -v chromium || command -v chromium-browser || command -v google-chrome)}"
for lang in de:lebenslauf en:cv; do
  for pair in gift:dark paper:light; do
    look="${pair%%:*}"; name="${lang##*:}-kevin-schaberl-${pair##*:}.pdf"
    "$CHROME" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
      --print-to-pdf="public/cv/$name" "$URL/lebenslauf?look=$look&lang=${lang%%:*}" 2>/dev/null
    echo "public/cv/$name ($look, ${lang%%:*})"
  done
done
