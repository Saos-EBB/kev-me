// Impressum and Datenschutzerklärung as plain static pages. Both languages
// are already in the HTML (vite.config.ts, "legal-markup", from
// src/legal/legal-content.ts); this only shows the one chosen with the
// DE/EN switch (the same choice and storage key as /me) and fills the header
// and footer texts. ru/ja exist in legal-content.ts but /me has no such
// switch, so they are not shown here.
import "../me/base.css";
import "./legal.css";
import { applyLang, currentLang, initLangSwitch, LANG_EVENT } from "../me/i18n";

const TITLES: Record<string, Record<string, string>> = {
  IMPRESSUM: { de: "Impressum", en: "Legal notice" },
  DATENSCHUTZ: { de: "Datenschutzerklärung", en: "Privacy policy" },
};

function show() {
  const lang = currentLang();
  document.querySelectorAll<HTMLElement>("[data-legal]").forEach((el) => { el.hidden = el.dataset.legal !== lang; });
  document.title = `${TITLES[document.body.dataset.doc!][lang]} — Kevin Schaberl`;
}

document.addEventListener(LANG_EVENT, show);
initLangSwitch(document.querySelector(".me-lang"));
applyLang();
