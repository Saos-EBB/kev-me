// Section 4 "Projekte", every project a manga panel (sections.css) with two
// layers (konzept-projekte.md 1d): the manga layer (title, what it is, scene
// or kanji, what annoyed me as a speech bubble, one teaser number) and the
// X-ray layer (system diagram, bullets, number bar), switched by xray.ts.
// The copy is in index.html (readable without JS); here only what is
// generated, the same way for every panel (no per-panel code):
// - the system diagrams (SVG nodes + paths, the connections light up while
//   you scroll, stroke-dashoffset): each <div data-dg="…"> gets DIAGRAMS[…]
// - the graphs of the big panels (konzept 7b): each <div data-graph="…">,
//   lazily, via graphs.ts + graph.ts (DIAGRAMS.baukasten/db/tschobbo/kevdev stay as data,
//   no longer drawn on the page); likewise each <div data-chart="…"> (the
//   Baukasten's bar chart, tenant matrix and security block) via charts.ts
// - per [data-panel]: scene frame or kanji (panels.ts), teaser and number
//   bar (numbers.ts, with its rules: live only "belegt", bar from 2 on)
import "./sections.css";
import type { Gsap } from "./fx";
import { relayout } from "./scroll";
import { reveal } from "./reveal";
import { t, tHtml, isKey, currentLang, LANG_EVENT, type Key } from "./i18n";
import { NUMBERS, teaserOf, barOf, barIsLive, isOpen, mangaBarsOf, barPair, type Amount, type NumberEntry } from "./numbers";
import { PANELS } from "./panels";
import { initXray } from "./xray";
import { countHtml, countIn } from "./count";
import { LEAD } from "./tempo";

/** `npm run dev`: open placeholders and missing numbers show up, marked (.is-dev) */
const DEV = import.meta.env.DEV;

// label/sub: a dictionary key (i18n/de.ts) or, for names and tech terms, the text itself
type Node = { id: string; label: string; sub?: string; x: number; y: number };
type Diagram = { nodes: Node[]; edges: [string, string][] };

const DIAGRAMS: Record<string, Diagram> = {
  // YourBrand, big panel: one set of modules, per tenant its own config, database and branding
  baukasten: {
    nodes: [
      { id: "modules", label: "dg.modules", x: 110, y: 60 },
      { id: "config", label: "Config", sub: "dg.perTenant", x: 290, y: 60 },
      { id: "db", label: "dg.ownDb", sub: "dg.perTenant", x: 290, y: 180 },
      { id: "brand", label: "Branding", x: 110, y: 180 },
    ],
    edges: [["modules", "config"], ["config", "db"], ["db", "brand"]],
  },
  // YourBrand, medium panel
  db: {
    nodes: [
      { id: "backend", label: "Backend", x: 60, y: 120 },
      { id: "pool", label: "Pool (20)", x: 200, y: 120 },
      { id: "pg", label: "PostgreSQL", sub: "+ PostGIS", x: 340, y: 120 },
    ],
    edges: [["backend", "pool"], ["pool", "pg"]],
  },
  tschobbo: {
    nodes: [
      { id: "boards", label: "dg.boards", x: 60, y: 60 },
      { id: "scrape", label: "Scraper", sub: "Playwright", x: 200, y: 60 },
      { id: "filter", label: "dg.filter", sub: "Regex · JEV", x: 340, y: 60 },
      { id: "letter", label: "dg.letter", sub: "llama.cpp · Gemma 4", x: 340, y: 180 },
      { id: "review", label: "dg.review", sub: "dg.reviewSub", x: 200, y: 180 },
      { id: "gmail", label: "dg.gmail", x: 60, y: 180 },
    ],
    edges: [["boards", "scrape"], ["scrape", "filter"], ["filter", "letter"], ["letter", "review"], ["review", "gmail"]],
  },
  // YourBrand, small panel: the load generator
  loadtest: {
    nodes: [
      { id: "target", label: "dg.target", sub: "target.sh", x: 60, y: 60 },
      { id: "engine", label: "Engine", sub: "C++17 · epoll", x: 200, y: 60 },
      { id: "nginx", label: "nginx", x: 340, y: 60 },
      { id: "api", label: "YourBrand", sub: "Backend", x: 340, y: 180 },
      { id: "check", label: "check", sub: "5xx · p95", x: 200, y: 180 },
    ],
    edges: [["target", "engine"], ["engine", "nginx"], ["nginx", "api"], ["api", "check"], ["check", "engine"]],
  },
  // small panel: sessions in their own process, hooks report to the panel
  agenttile: {
    nodes: [
      { id: "cc", label: "Claude Code", sub: "dg.sessions", x: 60, y: 120 },
      { id: "pty", label: "ptyhost", sub: "Named Pipe", x: 200, y: 60 },
      { id: "term", label: "dg.terminals", sub: "xterm.js", x: 340, y: 60 },
      { id: "hooks", label: "Hooks", sub: "dg.hooksSub", x: 200, y: 180 },
      { id: "panel", label: "Panel", sub: "dg.panelSub", x: 340, y: 180 },
    ],
    edges: [["cc", "pty"], ["pty", "term"], ["cc", "hooks"], ["hooks", "panel"]],
  },
  // small panel: Joyn, RTL+ and YouTube each carry the same core, only the
  // SITE block differs (copied, not a shared module); AniScript is its own code
  userscripts: {
    nodes: [
      { id: "mgr", label: "ScriptCat", sub: "Manifest V3", x: 60, y: 60 },
      { id: "site", label: "SITE-Block", sub: "dg.siteSub", x: 200, y: 60 },
      { id: "core", label: "dg.core", sub: "dg.coreSub", x: 340, y: 60 },
      { id: "feat", label: "dg.features", sub: "dg.featuresSub", x: 340, y: 180 },
      { id: "ani", label: "AniScript", sub: "dg.aniSub", x: 60, y: 180 },
    ],
    edges: [["mgr", "site"], ["site", "core"], ["core", "feat"], ["mgr", "ani"]],
  },
  oskalizer: {
    nodes: [
      { id: "keys", label: "dg.keys", sub: "dg.keysSub", x: 60, y: 120 },
      { id: "app", label: "Oskalizer", sub: "Python · pygame", x: 200, y: 120 },
      { id: "screen", label: "dg.screen", sub: "dg.screenSub", x: 340, y: 50 },
      { id: "tts", label: "Piper TTS", sub: "dg.ttsSub", x: 340, y: 190 },
    ],
    edges: [["keys", "app"], ["app", "screen"], ["app", "tts"]],
  },
  // the last panel, this page: one Vite entry per page, /me is one of them
  // (step 4 replaces this with a graph)
  kevdev: {
    nodes: [
      { id: "vite", label: "vite.config", sub: "PAGES", x: 60, y: 60 },
      { id: "rollup", label: "Rollup", sub: "dg.perPage", x: 200, y: 60 },
      { id: "me", label: "/me", sub: "index.html", x: 340, y: 60 },
      { id: "main", label: "main.ts", sub: "Lenis · GSAP", x: 340, y: 180 },
      { id: "mods", label: "dg.modules", sub: "dg.perSection", x: 200, y: 180 },
      { id: "nums", label: "numbers.ts", sub: "dg.numbersSub", x: 60, y: 180 },
    ],
    edges: [["vite", "rollup"], ["rollup", "me"], ["me", "main"], ["main", "mods"], ["mods", "nums"]],
  },
};

const NODE_W = 118, NODE_H = 46;
const PAD = 16; // room above and below the nodes in the viewBox

// a node's text: translated (and marked for the switch) when it's a key
const text = (s: string) => (isKey(s) ? `<tspan data-i18n="${s}">${tHtml(s)}</tspan>` : s);

// `key`: the diagram's name in DIAGRAMS, also its dictionary key (dg.<key>) for the aria-label
function diagram(key: string, p: Diagram) {
  const at = Object.fromEntries(p.nodes.map((n) => [n.id, n]));
  const paths = p.edges.map(([a, b]) => {
    const A = at[a], B = at[b];
    // leave/enter at the box edges, an elbow when they're not in line
    const horizontal = Math.abs(A.y - B.y) < 1;
    const vertical = Math.abs(A.x - B.x) < 1;
    const sx = A.x + (horizontal ? Math.sign(B.x - A.x) * NODE_W / 2 : vertical ? 0 : NODE_W / 2);
    const sy = A.y + (vertical ? Math.sign(B.y - A.y) * NODE_H / 2 : 0);
    const ex = B.x - (horizontal ? Math.sign(B.x - A.x) * NODE_W / 2 : vertical ? 0 : NODE_W / 2);
    const ey = B.y - (vertical ? Math.sign(B.y - A.y) * NODE_H / 2 : 0);
    const d = horizontal || vertical ? `M${sx},${sy} L${ex},${ey}` : `M${sx},${sy} H${(sx + ex) / 2} V${ey} H${ex}`;
    return `<path class="dg-edge" d="${d}" pathLength="1"/>`;
  });
  const nodes = p.nodes.map(
    (n) => `<g class="dg-node" transform="translate(${n.x - NODE_W / 2},${n.y - NODE_H / 2})">
      <rect width="${NODE_W}" height="${NODE_H}"/>
      <text x="${NODE_W / 2}" y="${n.sub ? 19 : 28}" class="dg-label">${text(n.label)}</text>
      ${n.sub ? `<text x="${NODE_W / 2}" y="35" class="dg-sub">${text(n.sub)}</text>` : ""}
    </g>`,
  );
  // as tall as its nodes (a one-row diagram stays a strip), 400 wide like the grid
  const ys = p.nodes.map((n) => n.y);
  const top = Math.min(...ys) - NODE_H / 2 - PAD, height = Math.max(...ys) - Math.min(...ys) + NODE_H + 2 * PAD;
  return `<svg class="dg" viewBox="0 ${top} 400 ${height}" role="img" aria-label="${tHtml(`dg.${key}` as Key)}" data-i18n-attr="aria-label:dg.${key}">
    <defs><marker id="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
    ${paths.join("")}${nodes.join("")}
  </svg>`;
}

// --- numbers (numbers.ts) ---

// a number as written, only formatted for the language (57.84 → 57,84 in
// German); grouping only from 5 digits on (1400 stays 1400). Never rounded.
const fmt = (a: Amount) =>
  typeof a === "number"
    ? new Intl.NumberFormat(currentLang(), { maximumFractionDigits: 20, useGrouping: "min2" }).format(a)
    : a;

const unit = (u?: string) => (u ? `<small class="num-unit">${u}</small>` : "");

/**
 * Where the "after" value starts counting (count.ts), in its own unit: the
 * "before" value (34 MB → counts down from 34000 KB to 11 KB), or 0 for a
 * single value or a pair that can't be compared (ms vs req/s).
 */
function countFrom(n: NumberEntry) {
  const pair = barPair(n);
  return pair && pair.to !== 0 && typeof n.value === "number" ? (pair.from / pair.to) * n.value : 0;
}

/** The "after" value: counting when it's a plain number, else as written ("~75", "3–4 min"). */
const valueHtml = (n: NumberEntry, key: string, delay = 0) =>
  typeof n.value === "number" ? countHtml(fmt(n.value), n.value, countFrom(n), { key: `${n.id}:${key}`, delay }) : fmt(n.value!);

// "500 → 1400 req/s", "34 MB → 11 KB", "39 von 71", "92 %"; `key` tells the
// places apart for count.ts (the teaser and the X-ray bar show the same number)
function amount(n: NumberEntry, key: string) {
  const before = n.from === undefined ? "" : `${fmt(n.from)}${unit(n.fromUnit)} <span class="num-arrow">→</span> `;
  const value = n.value === null ? "–" : valueHtml(n, key);
  const of = n.of === undefined ? "" : ` <small class="num-unit">${tHtml("num.of")} ${fmt(n.of)}</small>`;
  return `<span class="num-value">${before}${value}${of}${unit(n.unit)}</span>`;
}

// dev only: what isn't live yet, marked with the reason
const devMark = (html: string, why: string) => `<mark class="is-dev" title="${why}">${html}</mark>`;

// date + environment under a number; open placeholders only in dev
function meta(n: NumberEntry) {
  const parts = [n.date, t(n.env)]
    .map((p) => (isOpen(p) ? (DEV ? devMark(p, "offen") : "") : p))
    .filter(Boolean);
  return parts.length ? `<small class="num-meta">${parts.join(" · ")}</small>` : "";
}

/** The teaser (manga layer): the first "belegt" number, else the SFX word, else (dev only) a placeholder. */
function teaserHtml(panel: string) {
  const n = teaserOf(panel);
  if (n) return `<p class="proj-teaser">${amount(n, "t")}<small class="num-label">${tHtml(n.labelKey)}</small></p>`;
  const sfx = PANELS[panel]?.sfx;
  if (sfx) return `<p class="proj-teaser proj-teaser--sfx">${tHtml(sfx)}</p>`;
  return DEV ? `<p class="proj-teaser is-dev" title="kein belegter Wert, kein SFX-Wort (panels.ts)">[KEVIN: SFX]</p>` : "";
}

/** One side of a bar pair: the value as amount() writes it (formatted, unit, "of 71"); `value` already formatted. */
const sideValue = (value: string, u: string | undefined, n: NumberEntry) =>
  `${value}${n.of === undefined ? "" : ` <small class="num-unit">${tHtml("num.of")} ${fmt(n.of)}</small>`}${unit(u)}`;

/** A bar's width: linear against the bigger side; anything above 0 stays visible (2px), 0 is an empty track. */
const barWidth = (v: number, max: number) => (v <= 0 || max <= 0 ? "0px" : `max(2px, ${(v / max) * 100}%)`);

/**
 * The bar pairs under the teaser (manga layer, `mangaBar` in numbers.ts):
 * per number its label, then "before" muted and "after" in the accent, each a
 * track plus the value as written. The bars are decoration (aria-hidden); the
 * visible values carry the content, with a hidden "before/after" word for
 * screen readers. Works without JS the same way as the teaser (rendered here).
 */
function mangaBarsHtml(panel: string) {
  const entries = mangaBarsOf(panel);
  if (!entries.length) return "";
  const items = entries.map((n) => {
    const { from, to } = barPair(n)!; // mangaBarsOf only lets comparable pairs through
    const max = Math.max(from, to);
    // the after bar starts at the before's length: its share of the after bar
    const s0 = to > 0 ? from / to : 1;
    const row = (side: "before" | "after", w: string, value: string) =>
      `<span class="mbar-row mbar-row--${side}">
        <span class="mbar-track" aria-hidden="true"><span class="mbar-fill" style="--w: ${w}${side === "after" ? `; --s0: ${s0}` : ""}"></span></span>
        <span class="mbar-val"><span class="mbar-sr">${tHtml(`num.${side}`)} </span>${value}</span>
      </span>`;
    // the after number counts while its bar moves on from the before's length (after LEAD, sections.css)
    return `<li class="mbar" data-grow="" data-cnt-key="${n.id}:m">
      <span class="mbar-label">${tHtml(n.labelKey)}</span>
      ${row("before", barWidth(from, max), sideValue(fmt(n.from!), n.fromUnit ?? n.unit, n))}
      ${row("after", barWidth(to, max), sideValue(valueHtml(n, "m", LEAD * 1000), n.unit, n))}
    </li>`;
  });
  return `<ul class="mbars" aria-label="${tHtml("num.more")}">${items.join("")}</ul>`;
}

/** The number bar (X-ray layer): only from 2 "belegt" values on; in dev everything, marked. */
function barHtml(panel: string) {
  const live = barIsLive(panel);
  const entries = barOf(panel, DEV);
  if (!entries.length || (!live && !DEV)) return "";
  const items = entries.map((n) => {
    const off = n.status !== "belegt";
    return `<li class="num${off ? " is-dev" : ""}"${DEV ? ` title="${n.status} · ${n.source}"` : ""}${off ? ` data-status="${n.status}"` : ""}>
      ${amount(n, "n")}<span class="num-label">${tHtml(n.labelKey)}</span>${meta(n)}
    </li>`;
  });
  const note = live ? "" : ` is-dev" title="live ausgeblendet: weniger als 2 belegte Werte`;
  return `<ul class="proj-nums${note}">${items.join("")}</ul>`;
}

// the panel's direct layers (a group's nested panels have their own)
const layer = (el: Element, name: string) => el.querySelector<HTMLElement>(`:scope > .proj-${name}`);

/** Teaser (+ its bar pairs) at the end of the manga layer, bar at the end of the X-ray layer; again on every language switch. */
function fillNumbers(el: HTMLElement) {
  const panel = el.dataset.panel!;
  el.querySelectorAll(`:scope > * > [data-gen="num"]`).forEach((g) => g.remove());
  const add = (target: HTMLElement | null, html: string) => {
    if (!target || !html) return;
    target.insertAdjacentHTML("beforeend", html);
    target.lastElementChild!.setAttribute("data-gen", "num");
    countIn(target.lastElementChild!); // counts / grows once it scrolls into view (count.ts)
  };
  add(layer(el, "manga"), teaserHtml(panel));
  add(layer(el, "manga"), mangaBarsHtml(panel));
  add(layer(el, "xray"), barHtml(panel));
}

/** Scene frame or kanji (panels.ts), in the manga layer before the bubble. */
function fillArt(el: HTMLElement) {
  const art = PANELS[el.dataset.panel!]?.art;
  const manga = layer(el, "manga");
  if (!art || !manga) return;
  let html = "";
  // a scene: an empty frame (speedlines on screentone) until it gets its picture
  if ("scene" in art) html = `<div class="proj-art proj-scene" aria-hidden="true"></div>`;
  // the scene filled: the picture on the same speedlines, sized up front (no layout shift)
  else if ("shot" in art) {
    const s = art.shot;
    // its smaller copies (tools/img-variants.sh) for the panel, the original for the viewer (lightbox.ts)
    const set = s.widths?.length ? ` srcset="${[...s.widths.map((w) => `${s.src.replace(/(\.\w+)$/, `-${w}w$1`)} ${w}w`), `${s.src} ${s.w}w`].join(", ")}" sizes="auto, (max-width: 1099px) 80vw, 48vw"` : "";
    html = `<figure class="proj-art proj-scene proj-scene--shot"><img src="${s.src}"${set} width="${s.w}" height="${s.h}" loading="lazy" decoding="async" alt="${tHtml(s.alt)}" data-i18n-attr="alt:${s.alt}"></figure>`;
  }
  else if (art.kanji) html = `<p class="proj-art proj-kanji" lang="ja">${art.kanji}</p>`;
  else if (DEV) html = `<p class="proj-art proj-kanji is-dev" title="Kanji fehlt (panels.ts)">[KEVIN: Kanji]</p>`;
  if (!html) return;
  const bubble = manga.querySelector(":scope > .bubble");
  if (bubble) bubble.insertAdjacentHTML("beforebegin", html);
  else manga.insertAdjacentHTML("beforeend", html);
}

// --- graphs (graph.ts, graphs.ts; konzept 7) ---
// The big panels show a graph instead of the diagram. Renderer, adapters and
// JSON are lazy chunks: nothing of it loads for the manga view at the top.

/**
 * Draws the graphs (data-graph, graphs.ts) and charts (data-chart, charts.ts)
 * into `hosts` (each once; both modules skip what's done). Each module loads
 * only when one of its hosts is asked for.
 */
function loadGraphs(hosts: HTMLElement[]) {
  const graphs = hosts.filter((h) => h.dataset.graph);
  const charts = hosts.filter((h) => h.dataset.chart);
  if (!graphs.length && !charts.length) return;
  Promise.all([
    graphs.length && import("./graphs").then(({ loadGraph }) => Promise.all(graphs.map(loadGraph))),
    charts.length && import("./charts").then(({ loadChart }) => Promise.all(charts.map(loadChart))),
  ]).then(() => {
    // the panels got taller (when the X-ray is on): everything below moved
    requestAnimationFrame(relayout);
  });
}

/** Loads a panel's graphs/charts once the panel is within a screen height of the view. */
function watchGraphs(hosts: HTMLElement[]) {
  // a panel can hold several hosts (the Baukasten: graph + three charts)
  const hostsOf = new Map<Element, HTMLElement[]>();
  for (const h of hosts) {
    const panel = h.closest(".proj") ?? h;
    hostsOf.set(panel, [...(hostsOf.get(panel) ?? []), h]);
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        loadGraphs(hostsOf.get(e.target)!);
      }
    },
    { rootMargin: "100% 0px" },
  );
  hostsOf.forEach((_, panel) => io.observe(panel));
}

export function mountProjects(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>(".projects");
  if (!section) return;
  // only ids that numbers.ts knows but the page doesn't (yet): say so in dev
  if (DEV) {
    const missing = [...new Set(NUMBERS.map((n) => n.panel))].filter((p) => !section.querySelector(`[data-panel="${p}"]`));
    if (missing.length) console.info(`[numbers] no panel yet for: ${missing.join(", ")}`);
  }
  const graphHosts = [...section.querySelectorAll<HTMLElement>(".proj-graph[data-graph], .proj-chart[data-chart]")];
  const panels = section.querySelectorAll<HTMLElement>("[data-panel]");
  panels.forEach((el) => { fillArt(el); fillNumbers(el); });
  document.addEventListener(LANG_EVENT, () => panels.forEach(fillNumbers));
  initXray(section, (on) => { if (on) loadGraphs(graphHosts); });
  // a graph panel coming near loads its graph already (hidden while the
  // X-ray is off, so the switch finds it drawn and only flips the class)
  watchGraphs(graphHosts);

  // every panel rises in once it is reached (the start state is in sections.css);
  // panels are tall, so 10 % on screen is enough
  reveal(root.querySelectorAll(".proj"), { threshold: 0.1 });
  // draw each diagram into its placeholder (replaces the noscript fallback)
  root.querySelectorAll<HTMLElement>(".proj-dg[data-dg]").forEach((el) => {
    el.innerHTML = diagram(el.dataset.dg!, DIAGRAMS[el.dataset.dg!]);
  });
}

/** The diagrams' scroll timelines (main.ts starts them with the GSAP of fx.ts; with `calm` or LITE they stand drawn complete). */
export function projectsFx(root: HTMLElement, gsap: Gsap) {
  // connections light up one after another while the diagram scrolls through
  root.querySelectorAll<SVGSVGElement>(".projects .dg").forEach((svg) => {
    const edges = svg.querySelectorAll(".dg-edge");
    const nodes = svg.querySelectorAll(".dg-node");
    const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 75%", end: "bottom 45%", scrub: true } });
    tl.from(nodes, { opacity: 0.25, stagger: 0.1, duration: 0.2 }, 0);
    edges.forEach((e, i) => tl.fromTo(e, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, ease: "none" }, 0.1 + i * 0.25));
  });
}
