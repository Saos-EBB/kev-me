// Section 5 "Warum ich baue": my draft from the handoff, word for word
// (markup in index.html). Here only the entrance: GSAP on desktop (whyFx),
// reveal.ts + lite.css under LITE.
import "./sections.css";
import type { Gsap } from "./fx";
import { lite } from "./lite";
import { reveal } from "./reveal";
import { ENTER, GSAP_EASE } from "./tempo";

export function mountWhy(root: HTMLElement) {
  if (lite) reveal(root.querySelectorAll(".why-line"), { threshold: 0.2 });
}

/** The sentences' entrance (main.ts starts it with the GSAP of fx.ts; never under `calm` or LITE). */
export function whyFx(root: HTMLElement, gsap: Gsap) {
  // one sentence at a time, each one slams in bigger than the last fades
  gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".why-line")).forEach((el) =>
    gsap.from(el, { y: 60, opacity: 0, scale: 0.96, duration: ENTER, ease: GSAP_EASE, scrollTrigger: { trigger: el, start: "top 82%" } }),
  );
}
