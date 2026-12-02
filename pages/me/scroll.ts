// Scrolling to an element from code, the way the page scrolls anyway: through
// Lenis when it runs (fx.ts registers it), else (calm = reduced motion, or
// LITE: no Lenis) homeTo(), which keeps aiming while it goes. The fixed bar
// at the top (--bar-h, base.css) stays out of the way, like scroll-margin-top
// does for the header's anchors (under LITE those home too: liteAnchors()).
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

/** Scrolls `el` to just below the top bar: glides with Lenis, else homeTo(). */
export function scrollToEl(el: HTMLElement) {
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 0;
  if (lenis) lenis.scrollTo(docTop(el) - bar - 8);
  else homeTo(el, bar + 8);
}

/** `el`'s top in the page. offsetTop, not getBoundingClientRect(): a panel
 * that hasn't come in yet is still shifted by its reveal translate, which
 * would aim too far */
function docTop(el: HTMLElement) {
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  return y;
}

// Homing: under LITE the sections below the hero aren't laid out until they
// come near the screen (content-visibility: auto, lite.css) and hold a
// placeholder height until then. Whatever lies below a section that gets
// laid out moves, so a scroll aimed once (a native anchor jump, a scrollTo)
// lands up to ~500 px off. homeTo() reads the target again every frame and
// glides towards where it is now (glide() re-aims without a jump), then
// holds on until the target has stayed put for a few frames.
const HOLD_FRAMES = 3;
const CAP_MS = 1200;
let homing: (() => void) | null = null;

/** Scrolls the window until `el`'s top sits `gap` px below the top of the
 * screen, aiming again every frame. A touch, the wheel or a key hands the
 * scroll back to the visitor. Under `calm`: a jump plus corrections. */
export function homeTo(el: HTMLElement, gap: number) {
  homing?.();
  const root = document.documentElement;
  const goal = () => Math.max(0, Math.min(root.scrollHeight - innerHeight, docTop(el) - gap));
  const get = () => scrollY;
  // "instant": html.lite has scroll-behavior: smooth, which would turn
  // every step into a smooth scroll of its own
  const set = (y: number) => scrollTo({ top: y, behavior: "instant" });
  const t0 = performance.now();
  let raf = 0;
  let timer = 0;
  let g: Glide | null = null;
  const stop = () => {
    g?.cancel();
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    removeEventListener("scrollend", late);
    for (const ev of ["touchstart", "wheel", "keydown"]) removeEventListener(ev, stop, true);
    if (homing === stop) homing = null;
  };
  for (const ev of ["touchstart", "wheel", "keydown"]) addEventListener(ev, stop, { capture: true, passive: true });
  homing = stop;

  // the fallback once the time is up and the page still moved: one more
  // glide when the scroll has come to rest (scrollend, or 200 ms without)
  let tries = 2;
  function late() {
    removeEventListener("scrollend", late);
    clearTimeout(timer);
    if (Math.abs(goal() - get()) <= 2 || tries-- <= 0) return stop();
    g = glide(get, goal, set, 300);
    g.done.then((arrived) => {
      if (!arrived || homing !== stop) return;
      addEventListener("scrollend", late);
      timer = window.setTimeout(late, 200);
    });
  }
  // arrived: follow the target (each correction before the frame is drawn,
  // so it stays put on screen) until it has kept still for a few frames
  const hold = (start: number) => {
    let still = 0;
    const check = () => {
      const d = goal() - get();
      if (Math.abs(d) < 1) {
        if (++still >= HOLD_FRAMES) return stop();
      } else {
        still = 0;
        set(get() + d);
      }
      if (performance.now() - t0 < CAP_MS || performance.now() - start < 200) raf = requestAnimationFrame(check);
      else late();
    };
    raf = requestAnimationFrame(check);
  };

  const dist = Math.abs(goal() - get());
  g = glide(get, goal, set, Math.min(900, 300 + dist * 0.06));
  g.done.then((arrived) => { if (arrived && homing === stop) hold(performance.now()); });
}

const section = (id: string) => {
  const el = id ? document.getElementById(id) : null;
  return el?.matches("#me > :is(.hero, .sec)") ? el : null;
};
const marginTop = (el: Element) => parseFloat(getComputedStyle(el).scrollMarginTop) || 0;

/** LITE: the page's own anchor links (the header's, the home link) home
 * instead of jumping natively (see homeTo). The URL gets the hash like a
 * native jump would (a history entry, so Back returns). A page opened with
 * a section's hash (/me#kontakt) homes in once it has loaded: the browser's
 * own jump went to the placeholder position. Not on reload or Back/Forward,
 * where the browser restores the old position. */
export function liteAnchors() {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (location.hash && (!nav || nav.type === "navigate")) {
    addEventListener("load", () => requestAnimationFrame(() => {
      const el = section(decodeURIComponent(location.hash.slice(1)));
      if (el) homeTo(el, marginTop(el));
    }), { once: true });
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    const href = a?.getAttribute("href");
    if (!href || href.length < 2) return;
    const el = section(decodeURIComponent(href.slice(1)));
    if (!el) return;
    e.preventDefault();
    if (location.hash === href) history.replaceState(history.state, "", href);
    else history.pushState(null, "", href);
    homeTo(el, marginTop(el));
    // from the keyboard (Enter: no click count) focus moves there too, as
    // with a native jump Tab would go on from there
    if (e.detail === 0) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  }, true);
}

export type Glide = {
  /** stops where it is (`done` then resolves false) */
  cancel: () => void;
  /** true once it arrived, false if cancelled */
  done: Promise<boolean>;
};

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;

/** Glides a value (a scroll position) to `to` in `ms` (easeOutCubic, one
 * step per frame): `get` reads where it is, `set` moves it. Our own glide
 * instead of scrollTo({ behavior: "smooth" }): that one depends on the
 * browser's smooth scrolling, and where that is off (Chromium's
 * --disable-smooth-scrolling, desktops with animations switched off) it
 * jumps. Under `calm` it sets `to` at once.
 * Each frame closes the same share of the distance that is left as the
 * easing curve does, measured from where the value is now: so `to` may be a
 * function, read every frame, and the end may move while it runs (a section
 * laid out on the way) or the value be shifted underneath (scroll anchoring),
 * without a jump. At the end it sits exactly on `to`. */
export function glide(get: () => number, to: number | (() => number), set: (v: number) => void, ms = 400): Glide {
  const aim = typeof to === "function" ? to : () => to;
  let raf = 0;
  let finish!: (arrived: boolean) => void;
  const done = new Promise<boolean>((r) => (finish = r));
  if (calm || ms <= 0) {
    set(aim());
    finish(true);
    return { cancel: () => {}, done };
  }
  let t0 = -1;
  let left = 1; // the share of the way still to go after the last frame
  const tick = (now: number) => {
    if (t0 < 0) t0 = now - 1000 / 60; // the first frame already moves
    const p = Math.min(1, (now - t0) / ms);
    const r = 1 - easeOutCubic(p);
    const end = aim();
    set(r <= 0 ? end : end - (end - get()) * (r / left));
    left = r;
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
