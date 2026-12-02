// The new kev.dev: a one-page scroll about me: hero, scenes, journey,
// projects, why, contact; plus tokens, smooth scroll and the footer. The
// sections and all their texts are static in index.html (with the ids the
// header links to); the modules below only add behaviour and fill in what
// is generated.
import { calm } from "./motion"; // first: sets html.force-motion before anything checks it
import { lite } from "./lite";
import "./base.css";
import { initLookSwitch } from "./look";
import { applyLang, initLangSwitch } from "./i18n";
import { initBars } from "./bars";
import { fillHolos } from "./holo";
import { mountHero, heroFx } from "./hero";
import { mountScenes, scenesFx } from "./scenes";
import { mountJourney } from "./journey";
import { mountProjects, projectsFx } from "./projects";
import { mountGalleries } from "./gallery";
import { mountLightbox } from "./lightbox";
import { mountWhy, whyFx } from "./why";
import { mountContact } from "./contact";
import { initKanjiCards } from "./kanji";
import { protectMedia } from "./protect";
import "./lite.css"; // last: the LITE overrides come after the styles they override

const page = document.getElementById("me")!;
fillHolos(page); // first: the hero animates its hologram
mountHero(page);
mountScenes(page);
mountJourney(page);
mountProjects(page);
mountGalleries(page);
mountLightbox(page);
mountWhy(page);
mountContact(page);
// the stored or browser language over the static German texts, generated ones included
applyLang();
initLangSwitch(document.querySelector(".me-lang"));
initLookSwitch(document.querySelector(".me-looks"));
initBars();
initKanjiCards(); // after everything that renders kanji (holograms, the seal)
protectMedia();
// blocks sit on plates over the moving background
document.documentElement.classList.add("plates");
// the scroll effects (Lenis, GSAP + ScrollTrigger: fx.ts) as their own chunk,
// once the sections above are filled in. Not with reduced motion, and not
// under LITE (lite.ts): phones scroll natively, their entrances are CSS
// (reveal.ts, lite.css), so GSAP never even loads there.
if (!calm && !lite) {
  import("./fx").then(({ startFx }) => {
    const gsap = startFx();
    heroFx(page, gsap);
    scenesFx(gsap);
    projectsFx(page, gsap);
    whyFx(page, gsap);
  });
}
// the shader background (and three.js with it, ~145 KB gzip) as its own chunk:
// it loads beside the page instead of in front of it, so the text and the
// hero hologram don't wait for it. Under LITE it waits until the page has
// loaded and the phone has a quiet moment.
const smoke = () => import("./smoke").then((m) => m.mountSmoke());
if (document.documentElement.classList.contains("mock")) {
  // the mockup brings its own background
} else if (!lite) smoke();
else afterLoad(smoke);

/** runs `fn` once the page has loaded and the main thread is idle (or after 2 s at most) */
function afterLoad(fn: () => void) {
  const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => fn(), { timeout: 2000 }) : setTimeout(fn, 200));
  if (document.readyState === "complete") idle();
  else addEventListener("load", idle, { once: true });
}
