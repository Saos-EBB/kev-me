// Scrolling to an element from code, the way the page scrolls anyway: through
// Lenis when it runs (fx.ts registers it), else (calm = reduced motion, or
// LITE: no Lenis) a plain jump. The fixed bar at the top (--bar-h, base.css)
// stays out of the way, like scroll-margin-top does for the header's anchors.
// Also the one place modules tell the scroll effects that the layout moved
// (relayout), so they don't import GSAP themselves.
import type Lenis from "lenis";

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
