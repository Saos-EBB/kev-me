// One tempo for the whole page: every entrance, every draw-in, every count
// takes its time from here, so the page moves at one speed. TS reads the
// constants; the CSS reads the same values as custom properties on :root
// (written below when this module first loads, before any reveal can start).
// Without JS nothing animates anyway (the start states live under
// html.reveal-on / html.cnt-on), so the CSS needs no copies of the numbers.
// One exception: the hero's 我 drawing itself starts with the first paint,
// before this runs, so hero.css carries TREE / FADE / ENTER / EASE as fallbacks.
//
// Change the tempo here, nowhere else.

/** s: a tree or graph, from its first line to its last node's pop (journey tree, X-ray graphs) */
export const TREE = 2.5;
/** s: a node pops (scale + fade, with POP_EASE's overshoot) */
export const POP = 0.4;
/** s: a label, tag or legend fades in */
export const FADE = 0.4;
/** s: a section's block comes in (panels, the journey tree box, the why lines) */
export const ENTER = 0.8;
/** s: a number counts / a bar grows to its length */
export const COUNT = 1.3;
/** s: a before → after pair: both bars grow to the "before" length first, then the "after" one moves on (COUNT) */
export const LEAD = 0.6;
/** s: between two rows that come in one after another (bar lists) */
export const STAGGER = 0.08;

/** the one ease-out (easeOutCubic): entrances, counts, bars */
export const EASE = "cubic-bezier(0.33, 1, 0.68, 1)";
/** the same curve as a function, for counting in JS */
export const ease = (t: number) => 1 - (1 - t) ** 3;
/** the same curve in GSAP's names */
export const GSAP_EASE = "power3.out";
/** the pop's overshoot (nodes, the manga panels' slam) */
export const POP_EASE = "cubic-bezier(0.34, 1.56, 0.64, 1)";

const s = (v: number) => `${v}s`;
const root = document.documentElement.style;
for (const [name, value] of Object.entries({
  "--t-tree": s(TREE),
  "--t-pop": s(POP),
  "--t-fade": s(FADE),
  "--t-enter": s(ENTER),
  "--t-count": s(COUNT),
  "--t-lead": s(LEAD),
  "--t-stagger": s(STAGGER),
  "--ease": EASE,
  "--ease-pop": POP_EASE,
})) root.setProperty(name, value);
