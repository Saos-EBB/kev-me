// The scroll machinery of /me on desktop, as its own chunk: GSAP +
// ScrollTrigger and Lenis load here, after the page is up, and only where
// they run (main.ts: not under `calm`, not under LITE). The effects stay with
// their sections (heroFx, scenesFx, …); main.ts hands them this GSAP.
//
// Lenis drives the scroll, ScrollTrigger listens to it (one clock: GSAP's
// ticker), so there are never two competing rAF loops.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScrollFx } from "./scroll";

export type Gsap = typeof gsap;

/** Starts Lenis + ScrollTrigger and returns the GSAP the sections animate with. */
export function startFx(): Gsap {
  gsap.registerPlugin(ScrollTrigger);
  // anchors: the header's links glide too (they stop below the header via
  // scroll-margin-top in base.css, which Lenis respects)
  // respectReducedMotion: off, Lenis reads the OS setting itself (default
  // true) and drops the smoothing; motion.ts already decided (`calm`)
  const lenis = new Lenis({ anchors: true, respectReducedMotion: false });
  useScrollFx(lenis, () => ScrollTrigger.refresh()); // for scrolls started from code, and relayouts (scroll.ts)
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return gsap;
}
