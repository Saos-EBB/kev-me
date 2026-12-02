// /herkunft ("How this was made"): intro, the categories, the table of every
// picture and clip (from inventory.ts) and a word on code and text. Built
// into the HTML at build time (vite.config.ts "legal-markup"), DE and EN.
import { CATS, ITEMS, type Cat } from "./inventory";

type Lang = "de" | "en";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const T = {
  de: {
    title: "Herkunft",
    stand: "Stand: Dezember 2026",
    intro: `<p>Meine Bilder sind nicht einfach Fotos. Manche habe ich selbst gemacht, manche nur durch einen Filter geschickt, und bei einigen hat ein KI-Bildmodell mitgezeichnet. Damit niemand raten muss, steht hier zu jedem Bild und Clip, wie es entstanden ist.</p>
      <p>Auf der Seite selbst trägt jedes KI-gestützte Bild ein kleines <span class="prov-mark prov-mark--demo">[KI]</span> in seiner Bildunterschrift, das hierher führt, und einen Hinweis im Alternativtext. Wasserzeichen auf den Bildern gibt es bewusst keine.</p>`,
    cats: "Die Kategorien",
    table: "Alle Bilder und Clips",
    cols: ["Was", "Wo", "Kategorie", "Wie entstanden"],
    open: "noch offen",
    prelim: "vorläufig",
    prelimNote: "„vorläufig“ heißt: aus meinen Build-Skripten und Commit-Nachrichten abgeleitet, von mir noch nicht Zeile für Zeile bestätigt.",
    code: "Code und Text",
    codeBody: `<p>Den Code dieser Seiten schreibe ich mit KI-Unterstützung, vor allem mit Claude (Anthropic). Was gebaut wird und wie es aussehen soll, entscheide ich, die KI schreibt viel davon mit. Commits, an denen sie mitgeschrieben hat, tragen ein „Co-Authored-By“, nachzulesen im öffentlichen Repo.</p>
      <p>Die Texte sind von mir, beim Formulieren hilft mir KI. Die englische Fassung ist zum Teil KI-übersetzt und von mir durchgesehen; die russische und japanische Fassung von /links ist maschinell übersetzt und dort gekennzeichnet.</p>
      <p>Die Hintergründe (Rauch-Shader, Siegel, Wellen) sind kein Bild, sondern Code und fallen damit unter den Absatz oben.</p>`,
  },
  en: {
    title: "How this was made",
    stand: "As of December 2026",
    intro: `<p>My pictures aren't just photos. Some I made myself, some only went through a filter, and for some an AI image model did part of the drawing. So nobody has to guess, this page says for every picture and clip how it was made.</p>
      <p>On the page itself every AI-assisted picture carries a small <span class="prov-mark prov-mark--demo">[AI]</span> in its caption that leads here, and a note in its alt text. There are no watermarks on the pictures, on purpose.</p>`,
    cats: "The categories",
    table: "Every picture and clip",
    cols: ["What", "Where", "Category", "How it was made"],
    open: "still open",
    prelim: "preliminary",
    prelimNote: "“preliminary” means: derived from my build scripts and commit messages, not yet confirmed by me row by row.",
    code: "Code and text",
    codeBody: `<p>I write the code of these pages with AI assistance, mostly Claude (Anthropic). I decide what gets built and how it should look; the AI writes a lot of it with me. Commits it co-wrote carry a “Co-Authored-By”, visible in the public repo.</p>
      <p>The texts are mine; AI helps me with the wording. The English version is partly AI-translated and checked by me; the Russian and Japanese versions of /links are machine-translated and say so there.</p>
      <p>The backgrounds (smoke shader, seal, waves) are not pictures but code, so the paragraph above covers them.</p>`,
  },
} as const;

const catName = (c: Cat, l: Lang) => (c === 0 ? T[l].open : `${c === "ext" ? "" : `${c} · `}${CATS[c].name[l]}`);

export function herkunftHtml(l: Lang): string {
  const t = T[l];
  const cats = ([1, 2, 3, 4, "ext"] as const)
    .map((c) => `<dt>${esc(catName(c, l))}</dt><dd>${esc(CATS[c].def[l])}</dd>`).join("");
  // both languages are in the HTML: the id sits on the German one (shown
  // without JS), pages/legal/legal.ts moves it to the shown one
  const rows = ITEMS.map((it) => `<tr data-anchor="${it.id}"${l === "de" ? ` id="${it.id}"` : ""}>
      <td>${esc(it.title[l])}</td>
      <td>${esc(it.where[l])}</td>
      <td><span class="prov-cat prov-cat--${it.cat}">${esc(catName(it.cat, l))}</span>${it.confirmed ? "" : ` <em class="prov-prelim">(${t.prelim})</em>`}</td>
      <td>${esc(it.how[l])}<br><code>${it.files.map(esc).join("<br>")}</code></td>
    </tr>`).join("");
  return `
    <h1 class="legal-title">${t.title}</h1>
    <p class="legal-note">${t.stand}</p>
    ${t.intro}
    <h2>${t.cats}</h2>
    <dl class="prov-cats">${cats}</dl>
    <h2>${t.table}</h2>
    <div class="prov-wrap"><table class="prov-table">
      <thead><tr>${t.cols.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    ${ITEMS.some((it) => !it.confirmed) ? `<p class="legal-note">${t.prelimNote}</p>` : ""}
    <h2>${t.code}</h2>
    ${t.codeBody}`;
}
