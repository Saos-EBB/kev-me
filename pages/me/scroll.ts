// Scrolling to an element from code, the way the page scrolls anyway: through
// Lenis when it runs (fx.ts registers it), else (calm = reduced motion, or
// LITE: no Lenis) a plain jump. The fixed bar at the top (--bar-h, base.css)
// stays out of the way, like scroll-margin-top does for the header's anchors.
// Also the one place modules tell the scroll effects that the layout moved
// (relayout), so they don't import GSAP themselves, and the home of glide(),
// the page's own smooth scroll for scrolls started from code.
import type Lenis from "lenis";
import { calm } from "./motion";

let lenis: Lenis | null = null;
let refresh: (() => void) | null = null;

/** fx.ts hands over its Lenis instance and ScrollTrigger.refresh (neither under `calm` or LITE). */
export const useScrollFx = (l: Lenis, r: () => void) => {
  lenis = l;
  refresh = r;
};

/** The layout moved (panels got taller …): scroll effects measure again, if they run. */
export const relayout = () => refresh?.();

/** Scrolls `el` to just below the top bar: glides with Lenis, jumps without. */
export function scrollToEl(el: HTMLElement) {
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 0;
  // offsetTop, not getBoundingClientRect(): a panel that hasn't come in yet
  // is still shifted by its reveal translate, which would aim too far
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  const top = y - bar - 8;
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: "auto" });
}

export type Glide = {
  /** stops where it is (`done` then resolves false) */
  cancel: () => void;
  /** true once it arrived, false if cancelled */
  done: Promise<boolean>;
};

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;

/** Tweens a number from `from` to `to` (easeOutCubic, one step per frame) and
 * hands each value to `set`. Our own glide instead of scrollTo({ behavior:
 * "smooth" }): that one depends on the browser's smooth scrolling, and where
 * that is off (Chromium's --disable-smooth-scrolling, desktops with
 * animations switched off) it jumps. Under `calm` it sets `to` at once.
 * `to` may be a function: read every frame, so the end can move while it
 * runs (a section laid out on the way); it re-aims from where it is, without
 * a jump. */
export function glide(from: number, to: number | (() => number), set: (v: number) => void, ms = 400): Glide {
  const aim = typeof to === "function" ? to : () => to;
  let raf = 0;
  let finish!: (arrived: boolean) => void;
  const done = new Promise<boolean>((r) => (finish = r));
  if (calm || ms <= 0) {
    set(aim());
    finish(true);
    return { cancel: () => {}, done };
  }
  let start = from;
  let end = aim();
  let t0 = -1;
  const tick = (now: number) => {
    if (t0 < 0) t0 = now;
    const p = Math.min(1, (now - t0) / ms);
    const e = easeOutCubic(p);
    const next = aim();
    if (next !== end && p < 1) {
      // keep the current value: start so that start + (next - start) * e still is it
      const cur = start + (end - start) * e;
      start = e < 1 ? (cur - next * e) / (1 - e) : cur;
      end = next;
    } else end = next;
    set(p < 1 ? start + (end - start) * e : end);
    if (p < 1) raf = requestAnimationFrame(tick);
    else { raf = 0; finish(true); }
  };
  raf = requestAnimationFrame(tick);
  return {
    cancel: () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
      finish(false);
    },
    done,
  };
}
