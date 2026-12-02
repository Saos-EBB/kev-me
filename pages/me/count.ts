// Numbers that count and bars that grow once they scroll into view (the
// #projekte numbers and the Baukasten charts). Before → after counts from the
// "before" value to the "after" one, so an improvement upwards counts up and
// one downwards (34 MB → 11 KB) counts down; a single value counts up from 0.
//
// Markup (countHtml): the final value stays in the DOM as text (.cnt-end),
// so without JS, with `calm`, and for screen readers it is simply there. While
// counting it turns transparent and an aria-hidden copy on top (.cnt-live)
// shows the running value. Both share one grid cell, so the box keeps the
// final value's width and counting never moves the line; when the start value
// is wider (counting down) a hidden .cnt-size holds that width until the end.
//
// Bars: a host [data-grow] (a bar pair, a bar list) starts its numbers and
// its CSS animation (sections.css, transform: scaleX only, compositor) at
// once. Numbers outside a host are watched on their own.
//
// Cost: one IntersectionObserver for everything, one requestAnimationFrame
// loop that runs only while something counts and writes one text node per
// number and frame, no layout reads. A `data-cnt-key` remembers what already
// ran, so the numbers rebuilt on a language switch stand at their end value.
import { calm } from "./motion";
import { currentLang } from "./i18n";
import { COUNT, ease } from "./tempo";

const DUR = COUNT * 1000; // the page's tempo (tempo.ts), the same curve as the bars' CSS

const played = new Set<string>();

const fmts = new Map<string, Intl.NumberFormat>();
const format = (v: number, dec: number) => {
  const id = `${currentLang()}|${dec}`;
  let f = fmts.get(id);
  if (!f) fmts.set(id, (f = new Intl.NumberFormat(currentLang(), { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "min2" })));
  return f.format(v);
};

/** Decimals as written (57.84 → 2), so the running value keeps the final format. */
export const decimals = (v: number) => (String(v).split(".")[1] ?? "").length;

/**
 * A number that counts from `from` to `to`; `final` is the formatted end value
 * as the page writes it. `key`: stays at the end once it ran (rebuilt markup);
 * `delay` in ms after its host / itself comes into view.
 */
export function countHtml(final: string, to: number, from = 0, { key = "", delay = 0 } = {}) {
  const attrs = `data-cnt="${to}" data-from="${from}" data-dec="${decimals(to)}"${key ? ` data-cnt-key="${key}"` : ""}${delay ? ` data-delay="${delay}"` : ""}`;
  return `<span class="cnt" ${attrs}><span class="cnt-end">${final}</span><span class="cnt-live" aria-hidden="true"></span></span>`;
}

type Run = { el: HTMLElement; live: Text; from: number; to: number; dec: number; t0: number; last: string };
const runs: Run[] = [];
let raf = 0;

function finish(el: HTMLElement) {
  el.classList.remove("is-run");
  el.querySelector(".cnt-size")?.remove();
  const live = el.querySelector(".cnt-live");
  if (live) live.textContent = "";
}

function tick(now: number) {
  for (let i = runs.length; i--; ) {
    const r = runs[i];
    const p = (now - r.t0) / DUR;
    if (p >= 1 || !r.el.isConnected) {
      finish(r.el);
      runs.splice(i, 1);
      continue;
    }
    const txt = format(r.from + (r.to - r.from) * ease(Math.max(0, p)), r.dec);
    if (txt !== r.last) r.live.data = r.last = txt;
  }
  raf = runs.length ? requestAnimationFrame(tick) : 0;
}

const nums = (el: HTMLElement) => ({ to: +el.dataset.cnt!, from: +el.dataset.from!, dec: +el.dataset.dec! });

/** Start state: the running copy shows the start value, the end value turns transparent. */
function prep(el: HTMLElement) {
  const { to, from, dec } = nums(el);
  if (from === to) return;
  const start = format(from, dec);
  el.classList.add("is-run");
  el.querySelector(".cnt-live")!.textContent = start;
  // counting down: the start is the wider text, hold its width until the end
  if (Math.abs(from) > Math.abs(to)) el.insertAdjacentHTML("beforeend", `<span class="cnt-size" aria-hidden="true">${start}</span>`);
}

function run(el: HTMLElement) {
  if (!el.classList.contains("is-run")) return;
  const { to, from, dec } = nums(el);
  const live = el.querySelector(".cnt-live")!.firstChild as Text;
  runs.push({ el, live, from, to, dec, t0: performance.now() + +(el.dataset.delay ?? 0), last: "" });
  if (!raf) raf = requestAnimationFrame(tick);
}

let io: IntersectionObserver | undefined;

function trigger(target: HTMLElement) {
  io!.unobserve(target);
  if (target.dataset.cntKey) played.add(target.dataset.cntKey);
  if (target.hasAttribute("data-grow")) {
    target.dataset.grow = "run";
    target.querySelectorAll<HTMLElement>("[data-cnt]").forEach(run);
  } else run(target);
}

/** Wires every new [data-cnt] / [data-grow] inside `scope` (again after a rebuild). */
export function countIn(scope: ParentNode) {
  if (calm) return;
  document.documentElement.classList.add("cnt-on");
  io ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && trigger(e.target as HTMLElement)),
    { threshold: 0.5, rootMargin: "0px 0px -8% 0px" },
  );
  scope.querySelectorAll<HTMLElement>("[data-grow], [data-cnt]").forEach((el) => {
    if (el.dataset.cntWired) return;
    el.dataset.cntWired = "1";
    const host = el.hasAttribute("data-grow") ? el : el.parentElement?.closest<HTMLElement>("[data-grow]");
    const key = (host ?? el).dataset.cntKey;
    // already ran (rebuilt on a language switch): stand at the end, no animation
    if (key && played.has(key)) {
      if (el === host) el.dataset.grow = "done";
      return;
    }
    if (el.hasAttribute("data-cnt")) prep(el);
    if (!host || el === host) io!.observe(el);
  });
}
