// Screen galleries ([data-gallery], index.html): views behind tabs, each a
// row of screens that snaps (scroll-snap: swipe on phones), plus prev/next
// buttons and a "3 / 9" counter. The markup is static, so without JS the
// first view shows and scrolls sideways; this only adds the tabs, the
// buttons and the counter. Images of a view that isn't open carry data-src
// and load when it opens (no ~25 screens at once).
//
// Markup: .gal > .gal-tabs[role=tablist] > button[role=tab][aria-controls]
//         .gal > .gal-view[role=tabpanel] > ul.gal-track > li.gal-slide > figure
//         .gal > .gal-nav > .gal-prev, .gal-count, .gal-next

// The arrows glide with glide() (scroll.ts), not scrollTo({ behavior:
// "smooth" }), which jumps wherever the browser's own smooth scrolling is
// off. It follows motion.ts's switch (`calm`) like everything else: reading
// the OS setting here made the arrows jump for visitors whose OS reduces
// motion, although FORCE_MOTION promises them the motion.
import { glide, type Glide } from "./scroll";

export function mountGalleries(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-gallery]").forEach(mountGallery);
}

function mountGallery(gal: HTMLElement) {
  const tabs = [...gal.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const views = [...gal.querySelectorAll<HTMLElement>(".gal-view")];
  const nav = gal.querySelector<HTMLElement>(".gal-nav");
  const prev = gal.querySelector<HTMLButtonElement>(".gal-prev");
  const next = gal.querySelector<HTMLButtonElement>(".gal-next");
  const count = gal.querySelector<HTMLElement>(".gal-count");
  let view = views.find((v) => !v.hidden) ?? views[0];
  if (!view) return;

  const track = () => view.querySelector<HTMLElement>(".gal-track")!;
  const slides = () => [...track().children] as HTMLElement[];

  // the slide whose left edge is nearest the track's; at the very end the last one
  const current = () => {
    const t = track();
    const all = slides();
    if (t.scrollLeft >= t.scrollWidth - t.clientWidth - 2) return all.length - 1;
    let best = 0;
    all.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - t.scrollLeft) < Math.abs(all[best].offsetLeft - t.scrollLeft)) best = i;
    });
    return best;
  };

  const update = (i = current()) => {
    const n = slides().length;
    if (count) count.textContent = `${i + 1} / ${n}`;
    if (prev) prev.disabled = i <= 0;
    if (next) next.disabled = i >= n - 1;
  };

  // where a glide is heading: a second press while it runs steps on from there
  let target = -1;
  // the running glide (scroll.ts) and its track: scroll-snap is off while it
  // runs (mandatory snapping would pull every step of it back to a slide) and
  // comes back at its end, where it sits on a snap point anyway
  let run: { g: Glide; t: HTMLElement } | null = null;
  const stop = () => {
    if (!run) return;
    run.g.cancel();
    run.t.style.scrollSnapType = "";
    run = null;
    target = -1;
  };
  const go = (i: number) => {
    const all = slides();
    const to = Math.max(0, Math.min(all.length - 1, i));
    stop();
    target = to;
    const t = track();
    t.style.scrollSnapType = "none";
    const g = glide(() => t.scrollLeft, all[to].offsetLeft, (v) => { t.scrollLeft = v; });
    run = { g, t };
    g.done.then(() => { if (run?.g === g) stop(); });
  };
  const step = (d: number) => go((target >= 0 ? target : current()) + d);

  // offsetLeft of the slides is measured from the track (position: relative)
  let raf = 0;
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
  };
  views.forEach((v) => {
    const t = v.querySelector<HTMLElement>(".gal-track")!;
    t.addEventListener("scroll", onScroll, { passive: true });
    // a hand on the track takes over from a glide (swiping stays native)
    for (const ev of ["wheel", "touchstart", "pointerdown"]) t.addEventListener(ev, stop, { passive: true });
    // arrows step one screen (instead of the browser's few pixels)
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    });
  });
  prev?.addEventListener("click", () => step(-1));
  next?.addEventListener("click", () => step(1));

  const open = (i: number, focus = false) => {
    tabs.forEach((tab, j) => {
      const on = j === i;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls")!);
      if (!panel) return;
      panel.hidden = !on;
      if (on) {
        stop();
        view = panel;
        target = -1;
        panel.querySelectorAll<HTMLImageElement>("img[data-src]").forEach((img) => {
          // the smaller copies first (vite.config.ts "img-srcset"), so only the fitting one loads
          if (img.dataset.srcset) img.srcset = img.dataset.srcset;
          img.removeAttribute("data-srcset");
          img.src = img.dataset.src!;
          img.removeAttribute("data-src");
        });
      }
    });
    if (focus) tabs[i].focus();
    update();
  };

  tabs.forEach((tab, i) => tab.addEventListener("click", () => open(i)));
  gal.querySelector('[role="tablist"]')?.addEventListener("keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const to = k === "ArrowRight" ? (i + 1) % tabs.length
      : k === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length
      : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    open(to, true);
  });

  gal.querySelector<HTMLElement>(".gal-tabs")?.removeAttribute("hidden");
  nav?.removeAttribute("hidden");
  gal.classList.add("has-js");
  // the counter starts at the first screen without measuring (that would force
  // a layout of the page while it's being built); the real position is read
  // once the gallery comes near the screen, when its layout is there anyway
  update(0);
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); update(); }
  }, { rootMargin: "200px" });
  io.observe(gal);
}
