# Third-party notices

kev-me itself is "All rights reserved" (see `LICENSE`). The parts below are
**not mine**. Each one stays under its own license.

## Libraries (npm, bundled into the site)

| Package | License |
|---|---|
| `gsap` | GSAP Standard "No Charge" License, © GreenSock / Webflow |
| `lenis` | MIT |
| `@fontsource-variable/jetbrains-mono` | OFL-1.1 (font) / MIT (package) |
| `@fontsource/dela-gothic-one` | OFL-1.1 (font) / MIT (package) |
| `@fontsource/noto-sans-jp` | OFL-1.1 (font) / MIT (package) |

Full license texts ship with each package in `node_modules/<package>/`.

## Fonts

| File | Font | License |
|---|---|---|
| `public/fonts/urban-sign.woff2` | Urban Sign (Anggi Hermawan / Forberas Type Foundry), converted from OTF to WOFF2 | Free for personal use (commercial license at creativemarket.com/forberas); used non-commercially on this personal portfolio, not redistributed for other use |
| `public/favicon.svg`, `public/apple-touch-icon.png` | "kev" glyph outlines from Don Graffiti (Juan Miguel Castillo / Don Marciano), converted to SVG paths | Freeware — designer: "If the License is 'Free' do what ever you want with it, even for commercial use" (fontspace.com/don-graffiti-font-f31465) |

## Images and sounds

| File | License |
|---|---|
| `assets/styled/great-wave-*.webp` | Katsushika Hokusai, "Under the Wave off Kanagawa" (ca. 1830–32), The Metropolitan Museum of Art, H. O. Havemeyer Collection, public domain (Met Open Access, CC0), https://www.metmuseum.org/art/collection/search/45434. Sky cut away by `tools/great-wave.py`. |

## Made with an AI image model

Not third-party works, but not drawn by hand either: the drawings and clips
of "Das bin ich" (`assets/styled/{coden,wurf,kochen}-drawn-*`,
`selfie-hund-*`, `skate-1.*`, `skate-2.*`, `quatsch.*`) were drawn by an
image model (`tools/assets.sh` names ChatGPT for the selfie) from my own
photos and videos,
then reworked by my scripts. Each picture's origin is listed on `/herkunft`
(`src/provenance/inventory.ts`).
