// Section 3 "Journey": from the first Hello World to today. The head (kicker,
// title, lead) and the "Bruch" into manga style are markup in index.html
// (styles in sections.css); the path itself is the journey tree
// (journey-tree/, docs/konzept-journey.md). Its info cards carry the texts
// the old manga panels had (step 5, journey-tree/texts.ts).
// The thread: I learn, I build to understand, I build because I love it.
import "./sections.css";
import { mountJourneyTree } from "./journey-tree/render";
import { lite } from "./lite";

export function mountJourney(root: HTMLElement) {
  const tree = root.querySelector<HTMLElement>(".jtree");
  if (!tree) return;
  if (!lite) return mountJourneyTree(tree);
  // LITE: the section isn't laid out while it's off-screen (lite.css,
  // content-visibility), and drawing the tree measures it, which would lay
  // out the whole list behind it during the page load. So the tree is drawn
  // when the section comes near the screen (the same margin the browser uses
  // to lay it out); until then the list from index.html stands in for it.
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    mountJourneyTree(tree);
  }, { rootMargin: "50% 0px" });
  io.observe(tree.closest("section") ?? tree);
}
