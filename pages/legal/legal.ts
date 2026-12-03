// Impressum, Datenschutzerklärung and Herkunft as plain static pages. Both languages
// are already in the HTML (vite.config.ts, "legal-markup", from
// src/legal/legal-content.ts); this only shows the one chosen with the
// DE/EN switch (the same choice and storage key as /me) and fills the header
// and footer texts. ru/ja exist in legal-content.ts but /me has no such
// switch, so they are not shown here.
import "../me/base.css";
import "./legal.css";
import { applyLang, currentLang, initLangSwitch, LANG_EVENT } from "../me/i18n";
import { hasConsent, revokeConsent } from "../me/consent";

const TITLES: Record<string, Record<string, string>> = {
  IMPRESSUM: { de: "Impressum", en: "Legal notice" },
  DATENSCHUTZ: { de: "Datenschutzerklärung", en: "Privacy policy" },
  HERKUNFT: { de: "Herkunft", en: "How this was made" },
};

function show() {
  const lang = currentLang();
  document.querySelectorAll<HTMLElement>("[data-legal]").forEach((el) => {
    el.hidden = el.dataset.legal !== lang;
    // /herkunft: both languages carry the table, the ids (#coden, …) belong to the shown one
    el.querySelectorAll<HTMLElement>("[data-anchor]").forEach((row) => {
      if (el.hidden) row.removeAttribute("id");
      else row.id = row.dataset.anchor!;
    });
  });
  document.title = `${TITLES[document.body.dataset.doc!][lang]} | KevinSchaberl | SAØSGØNE`;
}

document.addEventListener(LANG_EVENT, show);
initLangSwitch(document.querySelector(".me-lang"));
applyLang();
// a link to a row (/herkunft#coden from a [KI] mark): the row may only have
// got its id just now (English), so the browser's own jump may have missed it
const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
target?.scrollIntoView({ block: "center" });

// /datenschutz: the YouTube consent's state in this browser, and its withdrawal
const STATE = { de: ["nicht erteilt", "erteilt"], en: ["not given", "given"] } as const;
const showConsent = () => document.querySelectorAll<HTMLElement>(".legal-consent").forEach((row) => {
  const on = hasConsent();
  row.querySelector("[data-consent-state]")!.textContent = STATE[row.closest<HTMLElement>("[data-legal]")!.dataset.legal as "de" | "en"][Number(on)];
  row.querySelector<HTMLButtonElement>("[data-consent-revoke]")!.disabled = !on;
});
document.addEventListener("click", (e) => {
  if (!(e.target as HTMLElement).closest("[data-consent-revoke]")) return;
  revokeConsent();
  showConsent();
});
showConsent();
