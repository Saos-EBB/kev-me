// /herkunft ("How this was made"): why the pictures look the way they do, the
// "how much AI" scale, one card per picture and clip (from inventory.ts) with
// a small meter, and a word on code and text. Built into the HTML at build
// time (vite.config.ts "legal-markup"), DE and EN.
// Whether a row is confirmed (inventory.ts) is deliberately not shown.
import { ITEMS, LEVELS, LEVEL_TEXT, type Item, type Level } from "./inventory";

type Lang = "de" | "en";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const T = {
  de: {
    title: "Herkunft",
    stand: "Stand: Dezember 2026",
    whyTitle: "Warum so?",
    whyBody: `<p>Ich will mich hier zeigen, aber nicht meine Fotos 1:1 online stellen, und meinen Sohn schon gar nicht. Deshalb ist jedes Bild anders bearbeitet, und zwar bewusst: manche nur mit einem Filter, manche hat ein KI-Bildmodell nach meinem Foto angepasst, eines ist komplett KI.</p>
      <p>KI ist für mich ein Werkzeug, das ich gezielt einsetze, wo es passt, nicht die Abkürzung für alles. Wie viel davon in welchem Bild steckt und warum, steht unten.</p>`,
    scale: "Wie viel KI",
    marks: `<p>Auf /me steht in der Bildunterschrift jedes bearbeiteten Bildes ein kleiner Hinweis, der hierher führt: [Filter], [KI-angepasst] oder [KI]. Im Alternativtext steht dasselbe. Wasserzeichen auf den Bildern gibt es bewusst keine.</p>`,
    items: "Alle Bilder und Clips",
    where: "Wo",
    what: "Was gemacht wurde",
    why: "Warum",
    files: "Dateien",
    pct: { none: "0 % KI", filter: "0 % KI · nur Filter", partial: "teilweise KI", full: "100 % KI" },
    meter: "KI-Anteil",
    ext: "Nicht von mir",
    code: "Code und Text",
    codeBody: `<p>Den Code dieser Seiten schreibe ich mit KI-Unterstützung (Claude, von Anthropic). Commits, an denen Claude mitgeschrieben hat, tragen eine Zeile „Co-Authored-By“, nachzulesen im öffentlichen Repo.</p>
      <p>Die englischen Texte sind teils mit KI übersetzt. Die russische und die japanische Fassung von /links (sie erscheinen je nach Sprache Ihres Browsers) sind mit KI übersetzt.</p>
      <p>Die Hintergründe (Rauch-Shader, Siegel, Wellen) sind kein Bild, sondern Code, und fallen damit unter den ersten Absatz.</p>`,
  },
  en: {
    title: "How this was made",
    stand: "As of December 2026",
    whyTitle: "Why like this?",
    whyBody: `<p>I want to show myself here, but not put my photos online 1:1, and my son not at all. So every picture is treated differently, and on purpose: some only with a filter, some an AI image model adjusted from my photo, one is fully AI.</p>
      <p>To me AI is a tool I use deliberately where it fits, not a shortcut for everything. How much of it is in which picture, and why, is below.</p>`,
    scale: "How much AI",
    marks: `<p>On /me the caption of every edited picture carries a small note that leads here: [Filter], [AI-adjusted] or [AI]. The alt text says the same. There are no watermarks on the pictures, on purpose.</p>`,
    items: "Every picture and clip",
    where: "Where",
    what: "What was done",
    why: "Why",
    files: "Files",
    pct: { none: "0 % AI", filter: "0 % AI · filter only", partial: "partly AI", full: "100 % AI" },
    meter: "AI share",
    ext: "Not mine",
    code: "Code and text",
    codeBody: `<p>I write the code of these pages with AI assistance (Claude, by Anthropic). Commits Claude co-wrote carry a “Co-Authored-By” line, visible in the public repo.</p>
      <p>The English texts are partly translated with AI. The Russian and Japanese versions of /links (shown depending on your browser's language) are AI-translated.</p>
      <p>The backgrounds (smoke shader, seal, waves) are not pictures but code, so the first paragraph covers them.</p>`,
  },
} as const;

type Scaled = Exclude<Level, "open">;

/** "0 % KI", "teilweise KI" or, once Kevin gave a number for a partial one, "≈ 30 % KI" */
const pctText = (it: { ai: Scaled; aiPercent?: number }, l: Lang) =>
  it.ai === "partial" && it.aiPercent != null ? `≈ ${it.aiPercent} % ${l === "de" ? "KI" : "AI"}` : T[l].pct[it.ai];

/** four steps (none, filter, partial, full), filled up to the level; the AI steps in the accent */
function meter(ai: Scaled, label: string, l: Lang) {
  const n = LEVELS.indexOf(ai);
  const cells = LEVELS.map((s, i) => `<span class="prov-step prov-step--${s}${i <= n ? " is-on" : ""}"></span>`).join("");
  return `<span class="prov-meter" role="img" aria-label="${esc(`${T[l].meter}: ${label}`)}">${cells}</span>`;
}

function badge(it: Item, l: Lang) {
  if (it.ai === "open") return `<span class="prov-level prov-level--open">${esc(LEVEL_TEXT.open.name[l])}</span>`;
  if (it.ext) return `<span class="prov-level prov-level--ext">${esc(T[l].ext)}</span>`;
  const label = `${LEVEL_TEXT[it.ai].name[l]} · ${pctText({ ai: it.ai, aiPercent: it.aiPercent }, l)}`;
  return `${meter(it.ai, label, l)}<span class="prov-level prov-level--${it.ai}">${esc(label)}</span>`;
}

export function herkunftHtml(l: Lang): string {
  const t = T[l];
  const scale = LEVELS.map((s) => `<li>${meter(s, LEVEL_TEXT[s].name[l], l)}<strong>${esc(LEVEL_TEXT[s].name[l])}</strong> · ${esc(t.pct[s])}<br>${esc(LEVEL_TEXT[s].def[l])}</li>`).join("")
    + (ITEMS.some((it) => it.ai === "open") ? `<li><strong>${esc(LEVEL_TEXT.open.name[l])}</strong><br>${esc(LEVEL_TEXT.open.def[l])}</li>` : "");
  // both languages are in the HTML: the id sits on the German one (shown
  // without JS), pages/legal/legal.ts moves it to the shown one
  const cards = ITEMS.map((it) => `<article class="prov-item prov-item--${it.ai}" data-anchor="${it.id}"${l === "de" ? ` id="${it.id}"` : ""}>
      <h3>${esc(it.title[l])}</h3>
      <p class="prov-badge">${badge(it, l)}</p>
      <dl>
        <dt>${t.where}</dt><dd>${esc(it.where[l])}</dd>
        <dt>${t.what}</dt><dd>${esc(it.what[l])}</dd>
        ${it.why ? `<dt>${t.why}</dt><dd>${esc(it.why[l])}</dd>` : ""}
        <dt>${t.files}</dt><dd><code>${it.files.map(esc).join("<br>")}</code></dd>
      </dl>
    </article>`).join("");
  return `
    <h1 class="legal-title">${t.title}</h1>
    <p class="legal-note">${t.stand}</p>
    <h2>${t.whyTitle}</h2>
    ${t.whyBody}
    <h2>${t.scale}</h2>
    <ul class="prov-scale">${scale}</ul>
    ${t.marks}
    <h2>${t.items}</h2>
    <div class="prov-items">${cards}</div>
    <h2>${t.code}</h2>
    ${t.codeBody}`;
}
