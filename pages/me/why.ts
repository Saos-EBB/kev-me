// Section 5 "Warum ich baue": my draft from the handoff, word for word
// (markup in index.html). Here the entrance (GSAP on desktop: whyFx;
// reveal.ts + lite.css under LITE) and, on desktop only, the fall: a sentence
// that scrolls out above crumbles letter by letter, and the letters fall all
// the way down to the floor under the contact section (.why-floor), where
// they pile up. Scrolling back up puts each sentence together again.
//
// The idea is kev.dev's contact section (contact-physics.ts: gravity,
// circle against circle, walls, a floor), made calm:
//   - kev.dev pushes bodies apart by velocity impulses, and only pairs that
//     are already separating (`if (dot < 0) continue` skips the approaching
//     ones), so resting letters keep pulling each other back in. And even
//     done right, impulses in a pile only hand the gravity down and the floor
//     throws it back: no letter ever gets slow. Here it's Verlet instead:
//     only positions are pushed apart, the velocity is what a letter really
//     moved in a step, so a letter held up by others has none.
//   - a letter that has been slow for a few frames sleeps: it stops moving and
//     counts as solid ground for the others; only a fast one wakes it.
//   - no bounce, damped spin; the loop stops as soon as everything sleeps.
// Positions are offsets from each letter's place in the sentence; its place
// is read from offsetLeft/Top, which ignore the entrance's transforms. The
// floor is measured against the sentences' box (.why-lines) whenever a
// sentence falls or comes home, so whatever changed in between (resize, the
// contact section) is picked up.
// A letter that is out (falling, lying, on its way home) isn't its span any
// more: the span keeps its room in the sentence but is hidden, and the letter
// is painted on one canvas (.why-canvas) in the line's font and colour: 242
// moving spans cost style recalc and layerizing every frame, the canvas one
// bitmap. It is one screen big, not the whole way down: it lies in the page
// (scrolls along by itself between paints) at the screen's top, but never
// further down than the floor's bottom, so it can't make the page longer. It is painted on every step and when the page
// scrolls while letters are out; with nothing moving and no scroll no frame
// runs, and with no letter out it has no bitmap at all.
//
// Under LITE (phones, tablets) the same, cheaper: the page scrolls natively
// there (anything JS paints per frame would trail the finger) and every
// section is skipped off screen (content-visibility: nothing falls out of
// it). So a sentence crumbles in CSS: its letters tip away, turn and fade
// (a transition per letter, transform + opacity, the compositor's), and come
// back the same way. Meanwhile the same physics works out the pile unseen,
// in idle slices, the letters starting just above the floor instead of up at
// their sentence, and the pile is painted once onto a canvas in the floor
// (.why-pile), which scrolls with the page by itself and then costs nothing.
import "./sections.css";
import type { Gsap } from "./fx";
import { LANG_EVENT } from "./i18n";
import { lite } from "./lite";
import { calm } from "./motion";
import { reveal } from "./reveal";
import { ENTER, GSAP_EASE, STAGGER, ease } from "./tempo";

export function mountWhy(root: HTMLElement) {
  if (!lite) return; // desktop: whyFx
  reveal(root.querySelectorAll(".why-line"), { threshold: 0.2 });
  if (!calm) fall(root);
}

/** The sentences' entrance and fall on desktop (main.ts starts it with the GSAP of fx.ts; never under `calm` or LITE). */
export function whyFx(root: HTMLElement, gsap: Gsap) {
  // one sentence at a time, each one slams in bigger than the last fades
  gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".why-line")).forEach((el) =>
    gsap.from(el, { y: 60, opacity: 0, scale: 0.96, duration: ENTER, ease: GSAP_EASE, scrollTrigger: { trigger: el, start: "top 82%" } }),
  );
  fall(root);
}

// per step (1/60 s), in px
const GRAVITY = 0.45;
const AIR = 0.005; // velocity lost per step in the air
const FRICTION = 0.8; // sideways velocity kept per step on the floor or another letter
const SPIN = 0.8; // spin kept per step in contact
const PASSES = 3; // rounds of pushing overlaps apart per step (a pile needs a few)
const SLEEP_SPEED = 0.25; // slower than this ...
const SLEEP_FRAMES = 12; // ... for this many steps: asleep
const SETTLE = 180; // steps (3 s) in contact: asleep anyway. A letter wedged
                    // between sleeping ones has no place without overlap and
                    // would be pushed back and forth for ever (the shaking).
const WAKE_SPEED = 3; // a letter at least this fast wakes a sleeping one it hits
const CRUMBLE = 0.6; // s: the letters of one sentence let go within this time
const rnd = (spread: number) => +((Math.random() - 0.5) * spread).toFixed(1);

type Body = {
  el: HTMLElement; id: number; ch: string; w: number; // its span, letter, width
  cx: number; cy: number; r: number; // place in the sentence (center, .why-lines space), radius
  ox: number; oy: number; rot: number; // offset from the place
  px: number; py: number; spin: number; // offset one step ago (velocity = o - p), spin per step
  speed: number; // how fast it moved this step before any push (what a hit is measured by)
  touch: boolean; // in contact this step
  contact: number; // steps in contact since it last slept
  minX: number; maxX: number; maxY: number; // walls and floor, offset space
  wait: number; // frames until it lets go
  still: number; sleep: boolean;
  home?: { t0: number; x: number; y: number; rot: number }; // on its way back
};
type Line = { el: HTMLElement; bodies: Body[]; down: boolean };

function fall(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>(".why-lines")!;
  const floor = root.querySelector<HTMLElement>(".why-floor")!;
  document.documentElement.classList.add("why-fall");
  const cv = document.createElement("canvas");
  cv.className = lite ? "why-pile" : "why-canvas";
  cv.setAttribute("aria-hidden", "true");
  cv.width = cv.height = 0;
  (lite ? floor : document.body).append(cv);
  const ctx = cv.getContext("2d")!;
  const lines: Line[] = [...box.querySelectorAll<HTMLElement>(".why-line")].map((el) => ({ el, bodies: [], down: false }));
  let sim: Body[] = []; // falling or lying
  let homing: Body[] = [];
  let raf = 0;
  let last = 0;
  let acc = 0; // ms not yet stepped
  const STEP_MS = 1000 / 60;
  let nextId = 0;

  // the sentence as letters (aria-hidden), the text itself stays for screen readers
  const split = (line: Line) => {
    const text = line.el.textContent ?? "";
    const sr = document.createElement("span");
    sr.className = "wl-sr";
    sr.textContent = text;
    const shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((word, i) => {
      if (i) shown.append(" ");
      const w = document.createElement("span");
      w.className = "wl-w";
      for (const ch of word) {
        const c = document.createElement("span");
        c.className = "wl-c";
        c.textContent = ch;
        // LITE: where it tips to when the sentence crumbles (sections.css)
        if (lite) c.style.cssText = `--wx:${rnd(40)}px;--wy:${(80 + Math.random() * 120).toFixed(0)}px;--wr:${rnd(180)}deg;--wd:${(Math.random() * CRUMBLE).toFixed(2)}s`;
        w.append(c);
      }
      shown.append(w);
    });
    line.el.replaceChildren(sr, shown);
    line.bodies = [...shown.querySelectorAll<HTMLElement>(".wl-c")].map((el) => ({
      el, id: nextId++, ch: el.textContent ?? "", w: 0, cx: 0, cy: 0, r: 0, ox: 0, oy: 0, rot: 0, px: 0, py: 0, spin: 0, speed: 0, touch: false, contact: 0, minX: 0, maxX: 0, maxY: 0, wait: 0, still: 0, sleep: false,
    }));
    line.down = false;
  };

  // places and walls of every letter that is down, against the floor as it is now
  const measure = () => {
    const b0 = box.getBoundingClientRect();
    const f = floor.getBoundingClientRect();
    const left = f.left - b0.left, right = f.right - b0.left, bottom = f.bottom - b0.top;
    for (const line of lines) {
      if (!line.down) continue;
      for (const b of line.bodies) {
        let x = 0, y = 0;
        for (let e: HTMLElement | null = b.el; e && e !== box; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
        const w = (b.w = b.el.offsetWidth), h = b.el.offsetHeight;
        b.r = h * 0.34; // a bit less than the glyph: letters in a pile overlap a little
        b.cx = x + w / 2;
        b.cy = y + h / 2;
        // walls and floor against the glyph's box, not the circle: nothing sticks out
        b.minX = left + w / 2 - b.cx;
        b.maxX = right - w / 2 - b.cx;
        b.maxY = bottom - h * 0.4 - b.cy; // the line box has room under the glyph
      }
    }
  };

  const wake = (b: Body) => { b.sleep = false; b.still = 0; b.contact = 0; };
  const wakeAll = () => sim.forEach(wake);

  const crumble = (line: Line) => {
    line.down = true;
    measure();
    if (lite) {
      line.el.classList.add("is-down");
      for (const b of line.bodies) {
        // starts a little above the floor, straight below its place: the pile
        // comes out the same, without hundreds of steps of falling through air
        b.ox = b.px = Math.min(b.maxX, Math.max(b.minX, rnd(6)));
        b.oy = b.py = b.maxY - 150 - Math.random() * 250;
        b.rot = rnd(30); b.spin = rnd(2);
        b.wait = 0; b.still = 0; b.sleep = false;
        sim.push(b);
      }
      wakeAll();
      settle();
      return;
    }
    for (const b of line.bodies) {
      if (b.home) { homing = homing.filter((h) => h !== b); b.home = undefined; } // caught on its way back: falls from there
      b.px = b.ox - (Math.random() - 0.5) * 3; // a small nudge sideways and down
      b.py = b.oy - Math.random();
      b.spin = (Math.random() - 0.5) * 4;
      b.wait = Math.round(Math.random() * CRUMBLE * 60);
      b.still = 0;
      b.sleep = false;
      b.el.style.visibility = "hidden"; // the canvas shows it now
      sim.push(b);
    }
    wakeAll();
    start();
  };

  const restore = (line: Line) => {
    line.down = false;
    const now = performance.now();
    sim = sim.filter((b) => !line.bodies.includes(b));
    if (lite) {
      line.el.classList.remove("is-down");
      for (const b of line.bodies) { b.ox = b.oy = b.rot = b.px = b.py = b.spin = 0; }
      measure();
      wakeAll(); // what lay on these letters falls into the gap
      settle();
      return;
    }
    for (const b of line.bodies) {
      b.home = { t0: now + Math.random() * STAGGER * 1000 * 4, x: b.ox, y: b.oy, rot: b.rot };
      homing.push(b);
    }
    measure();
    wakeAll(); // what lay on these letters falls into the gap
    start();
  };

  const start = () => {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };

  // LITE: the pile worked out in idle time, a few steps per slice, then
  // painted once; a new crumble or restore while it runs just carries on
  let settling = 0;
  const idle = (cb: (d?: IdleDeadline) => void) =>
    "requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 100 }) : setTimeout(cb, 16);
  const settle = () => {
    if (settling) return;
    const slice = (d?: IdleDeadline) => {
      const until = performance.now() + Math.max(4, Math.min(12, d?.timeRemaining() ?? 8));
      while (sim.some((b) => !b.sleep) && performance.now() < until) step();
      if (sim.some((b) => !b.sleep)) settling = idle(slice);
      else { settling = 0; paintPile(); }
    };
    settling = idle(slice);
  };

  const CELL = 40; // px, at least the widest pair of radii (2 × 0.34 × the 53 px line height)
  const cellOf = (x: number, y: number) => Math.floor(x / CELL) * 4096 + Math.floor(y / CELL);
  const grid = new Map<number, Body[]>();

  // `a` is awake; `b` may sleep (then it stays put and `a` takes the whole push)
  const collide = (a: Body, b: Body) => {
    const dx = b.cx + b.ox - (a.cx + a.ox), dy = b.cy + b.oy - (a.cy + a.oy);
    const min = a.r + b.r;
    if (dx * dx + dy * dy >= min * min) return;
    const d = Math.hypot(dx, dy) || 0.01, nx = dx / d, ny = dy / d, push = min - d;
    // a fast letter wakes it (its own speed, not a push). Not under LITE: the
    // pile is worked out unseen there, with every letter starting close to
    // the others; pushes out of those overlaps turn into speed (Verlet) and
    // would wake the pile again and again. A sleeping letter stays ground.
    if (b.sleep && !lite && a.speed > WAKE_SPEED) wake(b);
    if (b.sleep) { a.ox -= nx * push; a.oy -= ny * push; }
    else { a.ox -= nx * push / 2; a.oy -= ny * push / 2; b.ox += nx * push / 2; b.oy += ny * push / 2; }
    a.touch = b.touch = true;
  };

  const step = () => {
    for (const b of sim) {
      if (b.wait > 0) { b.wait--; continue; }
      if (b.sleep) continue;
      // at most a radius per step: a faster letter would sink deep into the
      // pile, and pushing it out again would throw it back up
      const vx = (b.ox - b.px) * (1 - AIR), vy = Math.min(b.r, (b.oy - b.py) * (1 - AIR) + GRAVITY);
      b.px = b.ox; b.py = b.oy;
      b.ox += vx; b.oy += vy; b.rot += b.spin;
      b.speed = Math.hypot(vx, vy);
      b.touch = false;
    }
    // push overlaps apart (positions only); a sleeping letter is ground: it
    // doesn't move. Only neighbours are compared: every letter that's out
    // goes into a grid of cells one letter wide, an awake one looks at the
    // 3 × 3 cells around it (a pair of awake letters once, by id).
    for (let pass = 0; pass < PASSES; pass++) {
      grid.clear(); // only this pass's cells (kept empty ones piled up along the whole fall)
      for (const b of sim) {
        if (b.wait > 0) continue;
        const k = cellOf(b.cx + b.ox, b.cy + b.oy);
        const cell = grid.get(k);
        if (cell) cell.push(b); else grid.set(k, [b]);
      }
      for (const a of sim) {
        if (a.wait > 0 || a.sleep) continue;
        const gx = Math.floor((a.cx + a.ox) / CELL), gy = Math.floor((a.cy + a.oy) / CELL);
        for (let x = gx - 1; x <= gx + 1; x++) for (let y = gy - 1; y <= gy + 1; y++) {
          const cell = grid.get(x * 4096 + y);
          if (cell) for (const b of cell) if (b.sleep || b.id > a.id) collide(a, b);
        }
      }
      for (const b of sim) {
        if (b.wait > 0 || b.sleep) continue;
        if (b.ox < b.minX) b.ox = b.minX;
        else if (b.ox > b.maxX) b.ox = b.maxX;
        if (b.oy > b.maxY) { b.oy = b.maxY; b.touch = true; }
      }
    }
    for (const b of sim) {
      if (b.wait > 0 || b.sleep) continue;
      // in contact: sideways friction, damped spin, and no way up (nothing bounces)
      if (b.touch) { b.px = b.ox - (b.ox - b.px) * FRICTION; b.py = Math.min(b.py, b.oy); b.spin *= SPIN; }
      if (b.touch) b.contact++;
      if (Math.hypot(b.ox - b.px, b.oy - b.py) < SLEEP_SPEED && Math.abs(b.spin) < SLEEP_SPEED) b.still++;
      else b.still = 0;
      if (b.still >= SLEEP_FRAMES || b.contact >= SETTLE) { b.sleep = true; b.still = 1; b.contact = 0; b.px = b.ox; b.py = b.oy; b.spin = 0; }
    }
  };

  // every letter that is out, onto the canvas: the part of the page the
  // screen shows, as it is now
  const EDGE = 60; // px: a letter this far off the canvas may still reach into it
  const paint = () => {
    if (!sim.length && !homing.length) { if (cv.width) cv.width = cv.height = 0; return; } // no bitmap
    const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    const dpr = devicePixelRatio || 1;
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; cv.style.width = `${W}px`; cv.style.height = `${H}px`; }
    else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, pw, ph); }
    const b0 = box.getBoundingClientRect();
    const bx = b0.left + box.clientLeft, by = b0.top + box.clientTop; // places count from inside its border
    const top = Math.min(0, floor.getBoundingClientRect().bottom - H); // the canvas' top, screen space
    cv.style.transform = `translate(${scrollX}px, ${scrollY + top}px)`;
    for (const line of lines) {
      let gy = NaN; // the baseline under a letter's center; NaN: line's style not read yet
      for (const b of line.bodies) {
        if (!line.down && !b.home) continue;
        const x = bx + b.cx + b.ox, y = by + b.cy + b.oy - top;
        if (y < -EDGE || y > H + EDGE || x < -EDGE || x > W + EDGE) continue;
        if (gy !== gy) {
          const cs = getComputedStyle(line.el);
          ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          ctx.fillStyle = cs.color;
          const m = ctx.measureText(b.ch);
          gy = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; // as CSS puts it in the line box
        }
        ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
        if (b.rot) ctx.rotate((b.rot * Math.PI) / 180);
        ctx.fillText(b.ch, -b.w / 2, gy);
      }
    }
  };

  // LITE: the lying letters onto the canvas in the floor, once. It reaches
  // above the floor (sections.css) for the mound that leans on the card.
  const paintPile = () => {
    const out = lines.filter((l) => l.down);
    if (!out.length) { cv.width = cv.height = 0; return; }
    const r = cv.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const b0 = box.getBoundingClientRect();
    const bx = b0.left + box.clientLeft - r.left, by = b0.top + box.clientTop - r.top;
    for (const line of out) {
      const cs = getComputedStyle(line.el);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fillStyle = cs.color;
      let gy = NaN;
      for (const b of line.bodies) {
        if (gy !== gy) { const m = ctx.measureText(b.ch); gy = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; }
        ctx.setTransform(dpr, 0, 0, dpr, (bx + b.cx + b.ox) * dpr, (by + b.cy + b.oy) * dpr);
        if (b.rot) ctx.rotate((b.rot * Math.PI) / 180);
        ctx.fillText(b.ch, -b.w / 2, gy);
      }
    }
  };

  // one frame: a step if anything is awake, the way home, the canvas. Also
  // started by a scroll alone (then it only paints)
  function tick(now: number) {
    // steps of 1/60 s, never more than one per frame: on a fast screen
    // (120 Hz) some frames skip, on a slow machine the fall gets slower
    // instead of every frame getting heavier with catch-up steps
    acc = Math.min(acc + now - last, 2 * STEP_MS);
    last = now;
    if (acc >= STEP_MS) { acc -= STEP_MS; if (sim.some((b) => !b.sleep)) step(); }
    homing = homing.filter((b) => {
      const h = b.home!;
      const p = Math.min(1, Math.max(0, (now - h.t0) / (ENTER * 1000)));
      const e = 1 - ease(p);
      b.ox = h.x * e; b.oy = h.y * e; b.rot = h.rot * e;
      if (p < 1) return true;
      b.home = undefined; b.ox = b.oy = b.rot = b.px = b.py = b.spin = 0;
      b.el.style.visibility = ""; // home: the span again
      return false;
    });
    paint();
    raf = homing.length || sim.some((b) => !b.sleep) ? requestAnimationFrame(tick) : 0;
  }

  // a sentence falls once all of it is above the screen's upper third, and
  // comes home as soon as any of it is below that line again. The observed
  // area is everything above the line (far up past the screen's top), so a
  // jump down (an anchor, a fast scroll) that never shows the sentence
  // still reports it as above.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const line = lines.find((l) => l.el === e.target)!;
      const above = e.intersectionRatio >= 0.99;
      if (above && !line.down) crumble(line);
      else if (!above && line.down) restore(line);
    }
  }, { rootMargin: "100000px 0px -67% 0px", threshold: [0, 0.99] });

  // the floor is as high as the pile will be, so the pile ends right under
  // the contact card and the page ends with the pile: every letter a circle
  // of 2r, rows of them across the floor's width, rows sit ~0.87 of a
  // diameter apart (they settle into the gaps of the row below), plus room
  // for the mound the falling sentences build on their side
  const sizeFloor = () => {
    const all = lines.flatMap((l) => l.bodies);
    const h = all[0]?.el.offsetHeight ?? 0;
    const d = h * 0.68;
    if (!d) return;
    const rows = Math.ceil(all.length / Math.max(1, Math.floor(floor.clientWidth / d)));
    // LITE works the pile out from letters spread evenly above the floor: no mound
    floor.style.height = `${Math.round((rows * 0.87 + (lite ? 1 : 3.2)) * d)}px`;
  };
  const reset = () => {
    cancelAnimationFrame(raf); raf = 0; sim = []; homing = [];
    lines.forEach((l) => { l.el.classList.remove("is-down"); io.unobserve(l.el); split(l); io.observe(l.el); });
    sizeFloor();
    if (lite) paintPile(); else paint(); // nothing out: the canvas lets its bitmap go
  };
  lines.forEach(split);
  sizeFloor();
  lines.forEach((l) => io.observe(l.el));
  // a language switch writes the sentences new (plain text): split again,
  // the observer tells again which ones are above
  document.addEventListener(LANG_EVENT, reset);
  // a new width moves every place, and the contact card growing (the commit
  // clock asking about YouTube) moves the floor: measure again, let the pile
  // settle anew
  let resizing = 0;
  const relayout = () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      sizeFloor();
      if (!sim.length) return;
      measure(); wakeAll();
      if (lite) settle(); else start();
    });
  };
  addEventListener("resize", relayout);
  new ResizeObserver(relayout).observe(floor.parentElement!);
  // the canvas shows one screen of the page: a scroll needs a new paint
  if (!lite) addEventListener("scroll", () => { if (sim.length || homing.length) start(); }, { passive: true });
}
