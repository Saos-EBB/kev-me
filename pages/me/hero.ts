// Section 1: me, bold. Name, role and CV on one side (markup in index.html);
// on the other the kanji 我 ("I") as a big extruded hologram, pure CSS 3D
// (holo.css). It leans gently toward the pointer; scrolling turns it away.
// The motion is `heroFx`, started with fx.ts (desktop); under LITE the scroll
// turn is a CSS scroll-driven animation (lite.css) and there's no lean.
import "./hero.css";
import type { Gsap } from "./fx";
import { currentLang, LANG_EVENT } from "./i18n";

const CV = (look: string) => `/cv/${currentLang() === "en" ? "cv" : "lebenslauf"}-kevin-schaberl-${look === "paper" ? "light" : "dark"}.pdf`;

export function mountHero(root: HTMLElement) {
  // the CV links (here and in the contact section) match the colorway
  // (light PDF on paper, dark PDF on the dark looks) and the language
  const cvs = root.querySelectorAll<HTMLAnchorElement>(".hero-cv");
  const setCv = () => cvs.forEach((a) => (a.href = CV(document.documentElement.dataset.look ?? "gift")));
  setCv();
  document.addEventListener(LANG_EVENT, setCv);
  new MutationObserver(setCv).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-look"],
  });
}

/** The hero's motion (main.ts starts it with the GSAP of fx.ts; never under `calm` or LITE). */
export function heroFx(root: HTMLElement, gsap: Gsap) {
  const hero = root.querySelector<HTMLElement>(".hero")!;
  // lean toward the pointer, slow and eased (only with a real pointer)
  if (matchMedia("(hover: hover)").matches) {
    const look = hero.querySelector(".holo-look")!;
    const ry = gsap.quickTo(look, "rotationY", { duration: 1.6, ease: "power3.out" });
    const rx = gsap.quickTo(look, "rotationX", { duration: 1.6, ease: "power3.out" });
    addEventListener("pointermove", (e) => {
      ry((e.clientX / innerWidth - 0.5) * 22);
      rx((e.clientY / innerHeight - 0.5) * -14);
    }, { passive: true });
  }
  // leaving the hero: hologram turns away and rises, the panel sinks back
  const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  tl.to(hero.querySelector(".holo"), { rotateY: 40, rotateX: 18, y: -120, ease: "none" }, 0)
    .to(hero.querySelector(".hero-text"), { y: -60, opacity: 0, ease: "none" }, 0);
}
