// The CV in /me's colorways (gift, paper): one A4 page from
// data/cv/lebenslauf.json (a copy of instantJobbot's config/lebenslauf.json,
// the CV's source of truth). Printed to public/cv/ by tools/cv-pdf.sh.
import "../me/tokens.css";
import "./cv.css";
import cv from "../../data/cv/lebenslauf.json";

type Entry = { titel: string; zeit: string; ort: string; punkte?: string[] };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (items: string[] = []) => (items.length ? `<ul>${items.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : "");
const entry = (e: Entry) => `<article class="cv-entry">
  <p class="cv-when">${esc(e.zeit)}</p>
  <div><h3>${esc(e.titel)}</h3><p class="cv-where">${esc(e.ort)}</p>${list(e.punkte)}</div>
</article>`;
const head = (t: string) => `<h2><span>${t}</span></h2>`;

// two fixed A4 sheets (a page break inside the flow would leave the page
// margins white and cut headings): projects first, then the path
document.querySelector<HTMLElement>(".cv")!.innerHTML = `
<div class="cv-sheet">
  <header class="cv-head">
    <div>
      <h1>${esc(cv.name)}</h1>
      <p class="cv-title">${esc(cv.titel)}</p>
    </div>
    <span class="cv-seal" aria-hidden="true">我</span>
  </header>
  <aside class="cv-side">
    <section>${head("Kontakt")}<dl>${Object.entries(cv.kontakt).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>
    <section>${head("Kenntnisse")}${Object.entries(cv.kenntnisse).map(([k, v]) => `<h3>${esc(k)}</h3><p>${v.map(esc).join(" · ")}</p>`).join("")}</section>
  </aside>
  <div class="cv-main">
    <section>${head("Profil")}<p class="cv-profile">${esc(cv.kurzprofil)}</p></section>
    <section>${head("Projekte")}${cv.projekte.map((p) => `<article class="cv-project">
      <h3>${esc(p.name)}${"untertitel" in p && p.untertitel ? ` <span>${esc(p.untertitel)}</span>` : ""}</h3>
      ${"kontext" in p && p.kontext ? `<p class="cv-where">${esc(p.kontext)}</p>` : ""}${list(p.punkte)}
      <p class="cv-tech">${p.tech.map(esc).join(" · ")}</p>
    </article>`).join("")}</section>
  </div>
</div>
<div class="cv-sheet">
  <header class="cv-head cv-head--small"><p>${esc(cv.name)} · ${esc(cv.titel)}</p><span class="cv-seal" aria-hidden="true">我</span></header>
  <aside class="cv-side">
    <section>${head("Sprachen")}${list(cv.sprachkenntnisse)}</section>
    <section>${head("Zertifikate")}${list(cv.zertifikate)}</section>
  </aside>
  <div class="cv-main">
    <section>${head("Ausbildung")}${cv.ausbildung.map(entry).join("")}</section>
    <section>${head("Berufserfahrung")}${cv.berufserfahrung.map(entry).join("")}</section>
  </div>
</div>`;
