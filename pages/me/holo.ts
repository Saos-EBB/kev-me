// A kanji as a hologram (holo.css): markup only (holo-markup.ts), the caller
// places it. The build already writes the holograms of index.html into the
// page (vite.config.ts, "holo-markup"); this fills whatever placeholder is left,
// and stops the holograms' loops while they're off screen.
import "./holo.css";
import { holoHtml } from "./holo-markup";

/** Swaps every <span data-holo="字" data-depth="n"> placeholder still in the page for its hologram. */
export function fillHolos(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-holo]").forEach((el) => {
    el.outerHTML = holoHtml(el.dataset.holo!, Number(el.dataset.depth ?? 0));
  });
  pauseOffscreen(root.querySelectorAll<HTMLElement>(".holo"));
}

// Each hologram loops forever (sway, flicker, the scanlines moving: holo.css),
// and the scanlines are a mask that is repainted every frame. Six of them on a
// page 16 screens long: only the one or two in view need to move. Off screen
// they get .holo-off, which pauses their animations where they are.
function pauseOffscreen(holos: Iterable<HTMLElement>) {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => { for (const e of entries) e.target.classList.toggle("holo-off", !e.isIntersecting); },
    { rootMargin: "100px 0px" },
  );
  for (const h of holos) io.observe(h);
}
