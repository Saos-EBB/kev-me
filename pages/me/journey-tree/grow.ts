// Journey tree, step 6 (concept #17/#18): the tree moves when it changes.
//
// 1. Growing once, at first sight: pure CSS (journey-tree.css, "grows once"),
//    started by reveal.ts's `is-in` on .jtree. Every edge, tag and node carries
//    its own delay (--jt-in) and the edge its length in time (--jt-len), written
//    by render.ts from growTiming() below. After that nothing switches any more.
//
// 2. +/- and stufe 3 (switch()): the Web Animations API, from the old picture
//    into the new one. render.ts redraws the SVG from scratch (innerHTML);
//    before that it keeps a Frame of the old drawing, afterwards switch()
//    plays in two beats:
//    a) the glide (DUR, FLIP, transform only): a node in both glides from its
//       old place to its new one; an edge (and its branch tag) whose parent
//       and child moved by the same amount (the usual case: a whole subtree
//       shifts) glides along with them.
//    b) the draw-in, the first growth's language once more: when the glide is
//       nearly done (DRAW_AT; at once when nothing moved), every new edge
//       grows from its parent, now in its final place, down to the new node
//       (stroke-dashoffset over pathLength 1, as in the CSS; these strokes
//       scale with the SVG, so the dash is in path units, unlike the X-ray
//       graphs' non-scaling strokes, graph.ts), and the node pops
//       (scale + fade, the same overshoot) the moment its edge arrives; its
//       label and branch tag fade in as the line reaches them. The order is
//       growTiming() again, over the new nodes and their parents only and
//       squeezed into DRAW_SPAN, so a new branch grows row by row (desktop:
//       depth; mobile: top to bottom); a new node under a new parent waits
//       for that parent's pop. The whole click is done in TREE (tempo.ts,
//       2.5 s), like the first growth.
//       A re-routed edge (both ends were there but moved by different
//       amounts; on desktop +/- re-centres the tree, so that's most of them)
//       can't glide as one piece: drawn as it is now it would hang between
//       nodes still flying, grown from nothing after the glide the whole
//       tree would stand there without lines for a moment. So it bends: its
//       path (CSS `d`) goes from its old route, in the new drawing's units,
//       to the new one with the glide's duration and easing, so its ends stay
//       on the gliding nodes. Where that can't work (no CSS `d` animation,
//       i.e. Safari; the mobile drop turned from straight to curved, so the
//       paths don't match point for point; an old node under a new parent)
//       it's drawn like a new edge once its nodes have landed (REDRAW).
//    What's gone (−, folding commits): stays as it was, short on purpose. The
//    old node is kept as a "ghost" (no button, no focus, no events,
//    aria-hidden), runs back into its nearest remaining ancestor and fades,
//    and only then leaves the DOM; its edge shrinks into that ancestor with it
//    (the same `d` bend, without it it fades where it was). No reverse draw:
//    retracting row by row would make − wait for a sequence before the tree
//    settles, and closing should feel instant (everything is done in DUR).
//    Delayed animations fill backwards (hidden until their turn), nothing
//    fills forwards (except the ghosts, which leave the DOM with theirs), so
//    finished animations are dropped and document.getAnimations() is empty
//    again for the tree. A click during a switch cancels the running one
//    (its elements are gone anyway) and starts from what is drawn.
//
// No scroll listener, no rAF loop: the only work is per click.
// Reduced motion (motion.ts `calm`): render.ts never calls switch(), and
// reveal() doesn't set html.reveal-on, so the CSS start state never applies.

import { EASE, FADE, POP as T_POP, POP_EASE, TREE } from "../tempo";

/** a node's centre and radius in the SVG's user units, and its parent's id */
export interface Pos {
  x: number;
  y: number;
  r: number;
  parent: string | null;
}

/** One drawing: the SVG element, where it sits on screen, and its nodes' positions. */
export interface Frame {
  svg: SVGSVGElement;
  left: number;
  top: number;
  /** screen px per user unit (the SVG scales down when the container is narrower) */
  k: number;
  pos: Map<string, Pos>;
}

// Times come from the page's tempo (tempo.ts): a tree takes TREE in all,
// first growth and every click alike; pop, fade and the ease are shared too.
// Only the glide stays short: it answers a click.
const DUR = 340; // ms, the glide of every +/- and stufe-3 switch
/** the draw-in starts this far into the glide (ms): the ease-out has the nodes ~97 % there */
const DRAW_AT = DUR * 0.75;
/** the draw-in's wave, first new row to last new row (s): glide + wave + the last pop = TREE per click */
const DRAW_SPAN = TREE - DRAW_AT / 1000 - T_POP;
/** a re-routed edge redraws in this long (ms) */
const REDRAW = FADE * 1000;
/** the pop, as in journey-tree.css's first growth */
const POP = { duration: T_POP * 1000, easing: POP_EASE };
/** CSS `d` can be animated (Chrome, Firefox; not Safari): re-routed edges bend instead of redrawing */
const MORPH = typeof CSS !== "undefined" && CSS.supports("d", 'path("M0 0")');
/** first sight: the last node starts popping after this many seconds (top to bottom); + its pop = TREE */
const SPAN = TREE - T_POP;

/** Measures an SVG that is in the document. */
export function frameOf(svg: SVGSVGElement, pos: Map<string, Pos>): Frame {
  const r = svg.getBoundingClientRect();
  const vbw = svg.viewBox.baseVal.width || r.width;
  return { svg, left: r.left, top: r.top, k: r.width / vbw, pos };
}

/**
 * A drawing just written, before the browser has laid it out: where it will
 * sit, worked out from its container's box (measured before the write) rather
 * than measured, which would force a layout inside the click. The SVG is
 * `width: 100%; max-width: <its width>px` (journey-tree.css), centred on
 * desktop, at the left on mobile.
 */
export function frameIn(svg: SVGSVGElement, box: DOMRect, centred: boolean, width: number, pos: Map<string, Pos>): Frame {
  const w = Math.min(box.width, width);
  return { svg, left: box.left + (centred ? (box.width - w) / 2 : 0), top: box.top, k: w / width, pos };
}

/** a node's shape on screen in a frame (its fill box, as getBoundingClientRect would give it once it has landed) */
export function boxIn(f: Frame, id: string) {
  const p = f.pos.get(id)!;
  const x = f.left + f.k * p.x, y = f.top + f.k * p.y, r = f.k * p.r;
  return { left: x - r, right: x + r, top: y - r, bottom: y + r, width: 2 * r, height: 2 * r };
}

/**
 * First-sight delays, top to bottom by the node's y. On desktop y is the row
 * (= data-depth), so this is the stagger by depth; on mobile (git-log, one
 * node per row, depth first) depth would jump up and down, y keeps it a
 * straight top-to-bottom wave. Seconds.
 */
export function growTiming(ys: number[], span = SPAN) {
  const min = Math.min(...ys);
  const range = Math.max(1, Math.max(...ys) - min);
  const at = (y: number) => ((y - min) / range) * span;
  return {
    /** a node pops when the wave reaches its row */
    node: (y: number) => at(y),
    /** an edge grows from its parent's row to its child's (at least 0.18 s) */
    edge: (fromY: number, toY: number) => ({ delay: at(fromY), len: Math.max(0.18, at(toY) - at(fromY)) }),
  };
}

/** the running switch, so a quick second click can cut it short */
let running: Animation[] = [];
let ghosts: SVGGElement | null = null;

/** Plays the switch from `old` (the drawing just replaced) to `now` (just drawn). */
export function switchTree(old: Frame, now: Frame) {
  // a switch during a switch: the old one stops where it is (its elements are gone anyway)
  for (const a of running) a.cancel();
  running = [];
  ghosts?.remove();
  ghosts = null;

  // screen point of a user-space point in a frame, and the offset (in `now`'s
  // user units) that shows something drawn at `u` in `now` at screen point `s`
  const screen = (f: Frame, p: { x: number; y: number }) => ({ x: f.left + f.k * p.x, y: f.top + f.k * p.y });
  const offset = (s: { x: number; y: number }, u: { x: number; y: number }) => {
    const at = screen(now, u);
    return { x: (s.x - at.x) / now.k, y: (s.y - at.y) / now.k };
  };
  const tr = (d: { x: number; y: number }, scale = 1) =>
    `translate(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px)${scale !== 1 ? ` scale(${scale})` : ""}`;
  const still = (d: { x: number; y: number }) => Math.abs(d.x) < 0.5 && Math.abs(d.y) < 0.5;
  /** the nearest ancestor of `id` (walking `from`'s parents) that `in` has */
  const ancestor = (id: string, from: Frame, inF: Frame) => {
    let p = from.pos.get(id)?.parent ?? null;
    while (p && !inF.pos.has(p)) p = from.pos.get(p)?.parent ?? null;
    return p;
  };
  const play = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions = {}) =>
    running.push(el.animate(frames, { duration: DUR, easing: EASE, ...opts }));
  /** an edge (pathLength 1) drawn from its parent's end, hidden until `delay` */
  const drawEdge = (el: Element, delay: number, duration: number) =>
    play(el, [
      { strokeDasharray: "1 1", strokeDashoffset: 1 },
      { strokeDasharray: "1 1", strokeDashoffset: 0 },
    ], { delay, duration, easing: "linear", fill: "backwards" });
  const fadeIn = (el: Element, delay: number, duration = FADE * 1000) =>
    play(el, [{ opacity: 0 }, { opacity: 1 }], { delay: Math.max(0, delay), duration, easing: "ease-out", fill: "backwards" });

  // the ghosts' layer, under the real nodes (made when something leaves)
  let layer: SVGGElement | null = null;
  const ghostLayer = () => {
    if (layer) return layer;
    layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
    layer.setAttribute("class", "jt-ghosts");
    layer.setAttribute("aria-hidden", "true");
    now.svg.querySelector(".jt-nodes")?.before(layer);
    return (ghosts = layer);
  };
  const fading: Animation[] = [];
  /** a path's `d` (M/V/H/C, as render.ts and layout-mobile.ts write them) with every point mapped by `f`, and its shape (commands + arity) */
  const mapPath = (d: string, f: (x: number, y: number) => { x: number; y: number }) => {
    const out: string[] = [];
    let sig = "";
    let cmd = "";
    let x = 0, y = 0, i = 0; // the current point (V/H keep the other coordinate); i: index within the command
    for (const t of d.match(/[MVHC]|-?[\d.]+(?:e-?\d+)?/g) ?? []) {
      if (/[MVHC]/.test(t)) {
        cmd = t;
        i = 0;
        out.push(t);
        sig += t;
        continue;
      }
      const v = +t;
      sig += ".";
      if (cmd === "V") out.push(f(x, (y = v)).y.toFixed(1));
      else if (cmd === "H") out.push(f((x = v), y).x.toFixed(1));
      else if (i++ % 2 === 0) x = v; // M, C: x then y
      else {
        const q = f(x, (y = v));
        out.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
      }
    }
    return { d: out.join(" ").replace(/ ?([MVHC]) /g, "$1"), sig };
  };
  /** a point of `f`'s drawing in `now`'s user units (where it was on screen) */
  const inNow = (f: Frame) => (x: number, y: number) => ({ x: (f.left + f.k * x - now.left) / now.k, y: (f.top + f.k * y - now.top) / now.k });
  // the old drawing's edges and tags by their child, read once
  const oldEdges = new Map<string, SVGPathElement>();
  const oldTags = new Map<string, SVGGElement>();
  for (const e of old.svg.querySelectorAll<SVGPathElement>(".jt-edges .jt-edge")) oldEdges.set(e.dataset.to!, e);
  for (const e of old.svg.querySelectorAll<SVGGElement>(".jt-tags .jt-tag")) oldTags.set(e.dataset.to!, e);
  const oldEdge = (id: string) => oldEdges.get(id);
  const oldTag = (id: string) => oldTags.get(id);
  /** a tag's anchor (its rect's corner) */
  const tagAt = (g: Element) => {
    const r = g.querySelector("rect");
    return { x: +(r?.getAttribute("x") ?? 0), y: +(r?.getAttribute("y") ?? 0) };
  };

  // --- a) the glide: nodes in both drawings --------------------------------
  /** how far each old node starts away from its place (for the edges below) */
  const start = new Map<string, { x: number; y: number }>();
  const fresh: SVGGElement[] = [];
  let moved = false;
  for (const g of now.svg.querySelectorAll<SVGGElement>(".jt-node")) {
    const id = g.dataset.id!;
    const was = old.pos.get(id);
    if (!was) {
      fresh.push(g);
      continue;
    }
    const d = offset(screen(old, was), now.pos.get(id)!);
    start.set(id, d);
    if (!still(d)) {
      moved = true;
      play(g, [{ transform: tr(d) }, { transform: "none" }]);
    }
  }
  const gone = [...old.pos.keys()].filter((id) => !now.pos.has(id));
  if (gone.length) moved = true;

  // --- b) the draw-in: when each new node pops (ms after the click) --------
  const t0 = moved ? DRAW_AT : 0;
  const ys = fresh.flatMap((g) => {
    const p = now.pos.get(g.dataset.id!)!;
    return p.parent ? [p.y, now.pos.get(p.parent)!.y] : [p.y];
  });
  const time = growTiming(ys.length ? ys : [0], DRAW_SPAN);
  // a new node's edge starts at its parent's row in the wave, or when its
  // parent (new too) has popped, whichever is later; the node pops when the
  // edge arrives (so a short, clamped edge never lets the node or a child's
  // edge go first)
  const plan = new Map<string, { start: number; len: number }>(); // new node -> its edge's draw (ms)
  const planOf = (id: string): { start: number; len: number } => {
    let q = plan.get(id);
    if (q) return q;
    const p = now.pos.get(id)!;
    if (!p.parent) q = { start: t0, len: 0 };
    else {
      const { delay, len } = time.edge(now.pos.get(p.parent)!.y, p.y);
      const after = plan.has(p.parent) || !old.pos.has(p.parent) ? planOf(p.parent) : null;
      q = { start: Math.max(t0 + 1000 * delay, after ? after.start + after.len : 0), len: 1000 * len };
    }
    plan.set(id, q);
    return q;
  };
  const pop = new Map<string, number>(); // new node -> its pop (ms)
  for (const g of fresh) {
    const q = planOf(g.dataset.id!);
    pop.set(g.dataset.id!, q.start + q.len);
  }
  for (const g of fresh) {
    const at = pop.get(g.dataset.id!)!;
    const shape = g.querySelector(".jt-shape");
    const label = g.querySelector(".jt-label");
    // transform-box/origin of the shape: journey-tree.css (the first growth's pop)
    if (shape) play(shape, [{ transform: "scale(0.2)", opacity: 0 }, { transform: "none", opacity: 1 }], { ...POP, delay: at, fill: "backwards" });
    if (label) fadeIn(label, at, FADE * 1000);
  }

  /** re-routed edge or tag `el` to old node `id`: from where it was into its place; false: can't */
  const bend = (el: Element, id: string, edge: boolean) => {
    if (!edge) {
      const t = oldTag(id);
      if (!t) return false;
      const d = offset(screen(old, tagAt(t)), tagAt(el));
      if (!still(d)) play(el, [{ transform: tr(d) }, { transform: "none" }]);
      return true;
    }
    const was = oldEdge(id)?.getAttribute("d");
    const is = el.getAttribute("d");
    if (!was || !is) return false;
    const from = mapPath(was, inNow(old));
    const to = mapPath(is, (x, y) => ({ x, y }));
    if (from.sig !== to.sig) return false;
    play(el, [{ d: `path("${from.d}")` }, { d: `path("${to.d}")` }]);
    return true;
  };

  // --- edges and their tags: glide along, draw in, bend or redraw --------
  for (const el of now.svg.querySelectorAll<SVGElement>(".jt-edges .jt-edge, .jt-tags .jt-tag")) {
    const id = el.dataset.to!;
    const p = now.pos.get(id)!;
    const parent = p.parent!;
    const edge = el.classList.contains("jt-edge");
    const dc = start.get(id);
    const dp = start.get(parent);
    if (dc && dp && Math.abs(dc.x - dp.x) < 0.5 && Math.abs(dc.y - dp.y) < 0.5) {
      // both ends there and moved alike: along with them
      if (!still(dc)) play(el, [{ transform: tr(dc) }, { transform: "none" }]);
    } else if (pop.has(id)) {
      // a new node: its edge grows from the parent down to it, the tag (on
      // the drop into the node) shows as the line reaches it
      const q = plan.get(id)!;
      if (edge) drawEdge(el, q.start, q.len);
      else fadeIn(el, q.start + 0.6 * q.len);
    } else if (MORPH && old.pos.get(id)?.parent === parent && bend(el, id, edge)) {
      // re-routed, same shape: bends from its old route into the new one
      // while its nodes glide, same timing, so its ends stay on them
    } else {
      // can't bend (another parent, the drop turned straight/curved, or no
      // CSS `d` animation, Safari): drawn once its nodes have landed, from
      // its parent's pop if the parent is new
      const at = Math.max(t0, pop.get(parent) ?? 0);
      if (edge) drawEdge(el, at, REDRAW);
      else fadeIn(el, at + REDRAW - 100);
    }
  }

  // --- what's gone: ghosts run back into the ancestor that stays ----------
  for (const id of gone) {
    const sel = CSS.escape(id);
    const g = old.svg.querySelector<SVGGElement>(`.jt-node[data-id="${sel}"]`);
    if (!g) continue;
    const u = old.pos.get(id)!;
    const d0 = offset(screen(old, u), u); // where it was on screen
    const anc = ancestor(id, old, now);
    const d1 = anc ? offset(screen(now, now.pos.get(anc)!), u) : d0;
    // not a button any more: no focus, no name, not found by render.ts's nodeEl()
    g.setAttribute("class", g.getAttribute("class")!.replace(/\bjt-node\b/, "jt-ghost"));
    for (const a of ["tabindex", "role", "aria-label", "aria-expanded", "aria-describedby", "data-id"]) g.removeAttribute(a);
    g.style.transformOrigin = `${u.x}px ${u.y}px`;
    ghostLayer().append(g);
    fading.push(g.animate([{ transform: tr(d0) }, { transform: tr(d1, 0.3), opacity: 0 }], { duration: DUR, easing: EASE, fill: "forwards" }));
    // its edge shrinks into that ancestor with it (fading); its tag fades where it was
    const e = oldEdge(id);
    const t = oldTag(id);
    const d = e?.getAttribute("d");
    if (e && d) {
      ghostLayer().prepend(e);
      const from = mapPath(d, inNow(old));
      const a = anc ? now.pos.get(anc)! : null;
      if (MORPH && a) {
        const into = mapPath(d, () => ({ x: a.x, y: a.y })).d;
        fading.push(e.animate([{ d: `path("${from.d}")` }, { d: `path("${into}")`, opacity: 0 }], { duration: DUR, easing: EASE, fill: "forwards" }));
      } else fading.push(e.animate([{ transform: tr(d0) }, { transform: tr(d0), opacity: 0 }], { duration: DUR * 0.5, fill: "forwards" }));
    }
    if (t) {
      ghostLayer().prepend(t);
      fading.push(t.animate([{ transform: tr(d0) }, { transform: tr(d0), opacity: 0 }], { duration: DUR * 0.4, fill: "forwards" }));
    }
  }
  if (!layer) return;
  running.push(...fading);
  // only now out of the DOM (fill forwards above: no flash of the ghost before
  // it's removed; removing it drops those animations too)
  const done = layer as SVGGElement;
  Promise.all(fading.map((a) => a.finished)).then(
    () => {
      done.remove();
      if (ghosts === done) ghosts = null;
    },
    () => {}, // cancelled by the next switch, which removed the layer already
  );
}
