// Section 2 "Das bin ich": scenes, hardly any text, laid out as one manga
// page: drawings and two looping drawn clips (tools/assets.sh), cut along
// diagonals with even gutters, some bleeding off the page edge, one inset
// overlapping the others. Each picture fills its panel completely (cropped
// like CSS cover, the cut hides the rest). My son is never recognizable:
// the 息子 seal sits over his face. The heading is static (index.html); the
// panels stay generated here: geometry, cuts and the hashed asset URLs are data.
import "./sections.css";
import "./scenes.css";
import type { Gsap } from "./fx";
// me throwing him up, drawn as a manga panel (his face under the seal, tools/assets.sh)
import wurfTone from "../../assets/styled/wurf-drawn-tone.webp";
// drawn by an image model from my photo (his face sent as a blank square, tools/assets.sh)
import drawnTone from "../../assets/styled/selfie-hund-tone.webp";
// cooking, drawn as a manga panel (only my hands in it, tools/assets.sh)
import kochenTone from "../../assets/styled/kochen-drawn-tone.webp";
// coding at my desk, first-person (only my hands in it, tools/assets.sh)
import codenTone from "../../assets/styled/coden-drawn-tone.webp";
// two skate tricks as drawn frame sequences, looping (GIF → video, tools/assets.sh)
import skate1Webm from "../../assets/styled/skate-1.webm";
import skate1Mp4 from "../../assets/styled/skate-1.mp4";
import skate1Poster from "../../assets/styled/skate-1-poster.webp";
import skate2Webm from "../../assets/styled/skate-2.webm";
import skate2Mp4 from "../../assets/styled/skate-2.mp4";
import skate2Poster from "../../assets/styled/skate-2-poster.webp";
import quatschWebm from "../../assets/styled/quatsch.webm";
import quatschMp4 from "../../assets/styled/quatsch.mp4";
import quatschPoster from "../../assets/styled/quatsch-poster.webp";
import { calm } from "./motion";
import { lite } from "./lite";
import { reveal } from "./reveal";
import { ENTER } from "./tempo";
import { tHtml, type Key } from "./i18n";
import { provAlt, provAttr, provMark } from "./prov";

// every size of every drawing (tools/assets.sh): <name>-<width>.{avif,webp} → URL
const SIZES = import.meta.glob<string>(["../../assets/styled/*-[0-9]*.avif", "../../assets/styled/*-[0-9]*.webp", "!**/great-wave-*"], { eager: true, query: "?url", import: "default" });

type Seal = { x: number; y: number; size: number };
// a finished drawing: grayscale, multiplied onto paper + an accent wash
// name: its files in assets/styled, one per width (SIZES); w × h: the largest
// prov: its row in src/provenance/inventory.ts (/herkunft#<prov>), which decides its [KI] mark
type Drawn = { prov: string; name: string; tone: string; w: number; h: number; label: Key; /** its width beside the others from 761 px, in vw (for sizes: the browser picks the smallest file that is still sharp) */ vw: number; seal?: Seal };
// a drawn frame sequence on a loop, multiplied onto paper like a drawing
// delay: ms before its first start, so the clips beside each other don't move in step
type Clip = { prov: string; webm: string; mp4: string; poster: string; w: number; h: number; label: Key; delay?: number };
type Pt = [number, number];
// Geometry in page units: the page is PAGE_W × PAGE_H, x/y may run past it
// (bleed). box = [x, y, w, h], cut = the panel's outline (absolute points
// inside the box), cap = top-left of the caption. Neighbouring cuts run
// parallel, GUTTER apart.
// focus: which part of the picture stays when it's cropped (0..1, default centre)
// stamp = bottom-right corner of my stamp (default: just inside the panel's
// bottom-right, never past the page edge); stampLow: on phones it stays at
// the bottom too (else top-right)
type Panel = { caption: Key; box: [number, number, number, number]; cut: Pt[]; cap: Pt; stamp?: Pt; stampLow?: boolean; focus?: Pt; inset?: boolean; drawn?: Drawn; clip?: Clip };

const PAGE_W = 1300;
const PAGE_H = 1750;

// caption and label are keys into the dictionaries (i18n/de.ts)
// the drawings large (they have the resolution), the clips small (~550 px)
const PANELS: Panel[] = [
  {
    caption: "scenes.coden",
    box: [-60, 0, 840, 560],
    cut: [[-60, 0], [780, 0], [760, 540], [-60, 560]],
    cap: [16, 16],
    drawn: {
      prov: "coden", name: "coden-drawn", tone: codenTone, w: 1536, h: 1024, vw: 62,
      label: "scenes.coden.alt",
    },
  },
  {
    caption: "scenes.spielen",
    box: [757, -20, 603, 1120],
    cut: [[799, -20], [1360, -20], [1360, 1100], [757, 1100]],
    cap: [822, 8],
    stampLow: true, // on phones the top-right is his seal
    drawn: {
      prov: "spielen", name: "wurf-drawn", tone: wurfTone, w: 1024, h: 1956, vw: 47,
      label: "scenes.spielen.alt",
      seal: { x: 57.5, y: 5.05, size: 6.5 }, // just over his face, seen from the side
    },
  },
  {
    caption: "scenes.kochen",
    box: [-60, 558, 820, 567],
    cut: [[-60, 578], [760, 558], [739, 1105], [-60, 1125]],
    cap: [16, 1074],
    drawn: {
      prov: "kochen", name: "kochen-drawn", tone: kochenTone, w: 1536, h: 1024, vw: 63,
      label: "scenes.kochen.alt",
    },
  },
  {
    caption: "scenes.hund",
    box: [-60, 1130, 470, 610],
    cut: [[-60, 1143], [410, 1131], [392, 1740], [-60, 1740]],
    cap: [16, 1700],
    stamp: [370, 1680], // above the caption
    drawn: {
      prov: "hund", name: "selfie-hund", tone: drawnTone, w: 1086, h: 1448, vw: 36,
      label: "scenes.hund.alt",
      seal: { x: 71, y: 36, size: 47 }, // over the blank square where his face was
    },
  },
  {
    caption: "scenes.skate",
    box: [419, 1118, 541, 282],
    cut: [[428, 1130], [960, 1118], [960, 1400], [420, 1400]],
    cap: [444, 1140],
    focus: [0.5, 0],
    clip: { prov: "skate", webm: skate2Webm, mp4: skate2Mp4, poster: skate2Poster, w: 842, h: 464, label: "scenes.skate.alt" },
  },
  {
    caption: "scenes.quatsch",
    box: [410, 1418, 550, 322],
    cut: [[419, 1418], [960, 1418], [960, 1740], [410, 1740]],
    cap: [434, 1700],
    focus: [0.5, 0],
    clip: { prov: "quatsch", webm: quatschWebm, mp4: quatschMp4, poster: quatschPoster, w: 560, h: 320, label: "scenes.quatsch.alt" },
  },
  {
    caption: "scenes.noch",
    box: [930, 1190, 400, 364],
    cut: [[930, 1190], [1330, 1190], [1330, 1554], [930, 1554]],
    cap: [946, 1206],
    focus: [0.5, 0],
    inset: true, // laid over the corners of the others, tilted
    clip: { prov: "noch", webm: skate1Webm, mp4: skate1Mp4, poster: skate1Poster, w: 538, h: 488, label: "scenes.noch.alt", delay: 900 },
  },
];

const sealHtml = (s?: Seal) =>
  s ? `<div class="art-seal" style="left:${s.x}%;top:${s.y}%;width:${s.size}%;--seal:${s.size}" aria-hidden="true"><span lang="ja">息子</span></div>` : "";

// all widths of a drawing in one format, smallest first: 600 for small
// screens, 720/900 for 2x phones and 1x desktops, the large ones for 3x phones and wide screens
const sizesOf = (d: Drawn, f: "avif" | "webp") => Object.entries(SIZES)
  .map(([path, url]) => [Number(path.match(new RegExp(`/${d.name}-(\\d+)\\.${f}$`))?.[1]), url] as const)
  .filter(([w]) => w > 0).sort((a, b) => a[0] - b[0]);
const srcset = (d: Drawn, f: "avif" | "webp") => sizesOf(d, f).map(([w, url]) => `${url} ${w}w`).join(", ");
const drawnHtml = (d: Drawn) => `
  <div class="art art-drawn" style="--ar:${d.w}/${d.h};--m:url(${d.tone})">
    <picture>
      <source type="image/avif" srcset="${srcset(d, "avif")}" sizes="(max-width: 760px) 92vw, ${d.vw}vw">
      <img src="${sizesOf(d, "webp").at(-1)![1]}" srcset="${srcset(d, "webp")}" sizes="(max-width: 760px) 92vw, ${d.vw}vw"
        width="${d.w}" height="${d.h}" loading="lazy" decoding="async" alt="${provAlt(d.label, d.prov)}" data-i18n-attr="${provAttr("alt", d.label, d.prov)}">
    </picture>
    ${sealHtml(d.seal)}
  </div>`;

const clipHtml = (c: Clip) => `
  <div class="art art-clip" style="--ar:${c.w}/${c.h}">
    <video data-delay="${c.delay ?? 0}" muted loop playsinline disablepictureinpicture disableremoteplayback controlslist="nodownload nofullscreen noplaybackrate noremoteplayback" preload="none" data-poster="${c.poster}" width="${c.w}" height="${c.h}" aria-label="${provAlt(c.label, c.prov)}" data-i18n-attr="${provAttr("aria-label", c.label, c.prov)}">
      <source src="${c.webm}" type="video/webm">
      <source src="${c.mp4}" type="video/mp4">
    </video>
  </div>`;

// my stamp in the corner of every panel: whoever screenshots a picture takes it along
const stampHtml = (style: string, low?: boolean) => `<div class="wm${low ? " wm-low" : ""}" style="${style}" aria-hidden="true"><span class="wm-seal" lang="ja">我</span><span class="wm-name">© Kevin Schaberl</span></div>`;
const STAMP_IN = 30; // page units from the panel's edge

// The ink line around a panel (and the inset's paper margin + accent shadow),
// drawn once as SVG polygons behind the cut picture. It used to be a stack of
// drop-shadow filters on the panel, which the browser redraws whenever
// anything inside changes (every frame of a looping clip, every scroll step
// of the entrance): scrolling past the clips got heavy.
const lineSvg = (cls: string, pts: string) =>
  `<svg class="panel-line ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${pts}" vector-effect="non-scaling-stroke"/></svg>`;
const lineHtml = (pts: string, inset?: boolean) =>
  (inset ? lineSvg("panel-line--shadow", pts) + lineSvg("panel-line--paper", pts) : "") + lineSvg("panel-line--ink", pts);

const pct = (v: number, of: number) => `${+((v / of) * 100).toFixed(3)}%`;

function panelHtml(p: Panel) {
  const [x, y, w, h] = p.box;
  const media = p.clip ?? p.drawn!;
  const place = `left:${pct(x, PAGE_W)};top:${pct(y, PAGE_H)};width:${pct(w, PAGE_W)};height:${pct(h, PAGE_H)}`;
  const cut = p.cut.map(([px, py]) => `${pct(px - x, w)} ${pct(py - y, h)}`).join(",");
  // the same outline in 0..100 units for the drawn ink line (lineHtml)
  const pts = p.cut.map(([px, py]) => `${+(((px - x) / w) * 100).toFixed(3)},${+(((py - y) / h) * 100).toFixed(3)}`).join(" ");
  const cap = `left:${pct(p.cap[0] - x, w)};top:${pct(p.cap[1] - y, h)}`;
  const [fx, fy] = p.focus ?? [0.5, 0.5];
  const [sx, sy] = p.stamp ?? [Math.min(x + w, PAGE_W) - STAMP_IN, y + h - STAMP_IN];
  const stamp = stampHtml(`right:${pct(x + w - sx, w)};bottom:${pct(y + h - sy, h)}`, p.stampLow);
  return `<figure class="panel${p.inset ? " panel-inset" : ""}" style="${place};--ar:${media.w}/${media.h}">
    ${lineHtml(pts, p.inset)}
    <div class="panel-in" style="--cut:polygon(${cut});--fx:${fx};--fy:${fy}">${p.clip ? clipHtml(p.clip) : drawnHtml(p.drawn!)}${stamp}</div>
    <figcaption style="${cap}"><span data-i18n="${p.caption}">${tHtml(p.caption)}</span>${provMark(media.prov) && ` ${provMark(media.prov)}`}</figcaption>
  </figure>`;
}

export function mountScenes(root: HTMLElement) {
  // the heading is in index.html; the panels are laid out from the geometry above
  const page = root.querySelector<HTMLElement>(".scenes-page")!;
  page.style.setProperty("--page-ar", `${PAGE_W}/${PAGE_H}`);
  page.innerHTML = PANELS.map(panelHtml).join("");
  lazyPosters(root);
  playClips(root);
  // LITE: the panels come in through reveal.ts (lite.css), no GSAP
  if (lite) reveal(page.querySelectorAll(".panel"), { threshold: 0.12 });
}

/** The panels' entrance (main.ts starts it with the GSAP of fx.ts; never under `calm` or LITE). */
export function scenesFx(gsap: Gsap) {
  // panels slam in one after another, like turning to the page
  gsap.utils.toArray<HTMLElement>(".scenes .panel").forEach((el, i) => {
    gsap.from(el, {
      y: 80, rotate: i % 2 ? 3 : -3, opacity: 0, duration: ENTER, ease: "back.out(1.6)",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });
}

// a <video poster> downloads with the page, even far below the screen (unlike
// a lazy <img>): the first frames (~125 KB) get their poster once the panel
// comes within reach, like the browser does for lazy images
function lazyPosters(root: HTMLElement) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const v = e.target as HTMLVideoElement;
      v.poster = v.dataset.poster!;
      io.unobserve(v);
    }
  }, { rootMargin: "1250px 0px" });
  root.querySelectorAll<HTMLVideoElement>(".art-clip video[data-poster]").forEach((v) => io.observe(v));
}

// the clips loop only while on screen (and load only then). Never a player
// UI (no controls, nothing to download from): with calm motion, or if the
// browser blocks autoplay, they stay on their first frame and a tap on the
// panel starts or stops them.
function playClips(root: HTMLElement) {
  const clips = [...root.querySelectorAll<HTMLVideoElement>(".art-clip video")];
  for (const v of clips) {
    v.closest<HTMLElement>(".art-clip")!.addEventListener("click", () => (v.paused ? v.play().catch(() => {}) : v.pause()));
  }
  if (calm) return;
  const waiting = new Map<HTMLVideoElement, number>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      clearTimeout(waiting.get(v));
      if (!e.isIntersecting) { v.pause(); continue; }
      // the first start waits its delay; later ones (scrolled back) go at once
      const delay = v.played.length ? 0 : Number(v.dataset.delay);
      waiting.set(v, setTimeout(() => v.play().catch(() => {}), delay)); // autoplay blocked: the tap above starts it
    }
  }, { rootMargin: "100px" });
  for (const v of clips) io.observe(v);
}
