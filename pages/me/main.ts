// The new kev.dev: a one-page scroll about me: hero, scenes, journey,
// projects, why, contact; plus tokens, smooth scroll and the footer. The
// sections and all their texts are static in index.html (with the ids the
// header links to); the modules below only add behaviour and fill in what
// is generated.
import { calm } from "./motion"; // first: sets html.force-motion before anything checks it
import "./tempo"; // the page's one tempo as CSS custom properties (--t-*, --ease*)
import { lite } from "./lite";
import "./base.css";
import { initLookSwitch } from "./look";
import { initMusic } from "./music";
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
import { initContextMenu } from "./ctxmenu";
import { devtoolsCard } from "./card";
import { liteAnchors } from "./scroll";
import "./lite.css"; // last: the LITE overrides come after the styles they override

const page = document.getElementById("me")!;
// What the first screen shows (header, hero) is set before the first paint:
// language, switches (the plates are a class on <html> in index.html). Everything below the hero (a full screen
// further down) is filled in right after that paint, so on a slow phone the
// hero doesn't wait for ~300 ms of building sections nobody sees yet.
fillHolos(page); // first: the hero animates its hologram
mountHero(page);
// the stored or browser language over the static German texts (the sections
// generated below are built in it already)
applyLang();
initLangSwitch(document.querySelector(".me-lang"));
initLookSwitch(document.querySelector(".me-looks"));
// no music on phones (LITE): the beats made the page hang there
if (!lite) initMusic(document.querySelector(".me-music"));
initBars();
// LITE: the anchors home in on sections that are laid out on the way (scroll.ts)
if (lite) liteAnchors();
afterPaint(() => {
  devtoolsCard();
  mountScenes(page);
  mountJourney(page);
  mountProjects(page);
  mountGalleries(page);
  mountLightbox(page);
  mountWhy(page);
  mountContact(page);
  initKanjiCards(); // after everything that renders kanji (holograms, the seal)
  protectMedia();
  // after protectMedia: on pictures its "no menu" wins (ctxmenu.ts)
  if (!lite) initContextMenu();
  // the scroll effects (Lenis, GSAP + ScrollTrigger: fx.ts) as their own chunk,
  // once the sections are filled in. Not with reduced motion, and not under
  // LITE (lite.ts): phones scroll natively, their entrances are CSS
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
});

/** runs `fn` once, in a task right after the next frame has been painted
 * (a tab opened in the background paints no frames: there after 1 s at the latest) */
function afterPaint(fn: () => void) {
  let done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  requestAnimationFrame(() => setTimeout(run, 0));
  setTimeout(run, 1000);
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
