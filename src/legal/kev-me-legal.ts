// What the kev-me pages show of the privacy policy. legal-content.ts keeps the
// complete texts (it came along with the History); kev-me has no music player,
// no Java runner, no face tool and no consent store, so those sections, the
// sentence announcing "three features load third-party content" and the
// storage list are adjusted here, at build time. Only DE and EN are shown.
import { DATENSCHUTZ, IMPRESSUM, type LegalText } from "./legal-content";

// sections (h2) that only exist on the other kev.dev pages: third-party
// services with their TKG consents, and the consent withdrawal
const HIDDEN = [
  /^Musikplayer/, /^Java-Programme/, /^Gesicht-Tool/, /^Einwilligungen widerrufen/,
  /^Music player/, /^Java programs/, /^Face tool/, /^Withdraw consent/,
];

const THIRD_PARTY = /\s*Drei Funktionen laden[\s\S]*?\)\.|\s*Three features load[\s\S]*?\)\./;
const STORAGE: Record<"de" | "en", [RegExp, string]> = {
  de: [
    /Einstellungen ab \(Sprache, Hell\/Dunkel-Modus\), ob das Intro in\s+dieser Sitzung schon lief, und — falls erteilt — Ihre\s+Einwilligungen\./,
    "Einstellungen ab (Sprache: kev-me-lang, Farbwelt: kev-look, Röntgen-Schalter: kev-me-xray). Auf der Seite /links kommen kev-lang und xxx-language sowie im Sitzungsspeicher kev-soft-reload dazu.",
  ],
  en: [
    /settings \(language, light\/dark mode\), whether the intro already\s+ran in this session, and — if given — your consents\./,
    "settings (language: kev-me-lang, colorway: kev-look, X-ray switch: kev-me-xray). On the /links page kev-lang and xxx-language are added, and kev-soft-reload in session storage.",
  ],
};

function datenschutz(lang: "de" | "en", t: LegalText): string {
  const [head, ...sections] = t.html.split("<h2>");
  const kept = sections.filter((s) => !HIDDEN.some((re) => re.test(s)));
  let html = [head, ...kept].join("<h2>");
  const [from, to] = STORAGE[lang];
  const n = html.length;
  html = html.replace(THIRD_PARTY, "").replace(from, to);
  if (html.length === n || !html.includes(to)) throw new Error(`legal: expected text not found (${lang})`);
  return html;
}

export const kevMeTexts = (doc: "IMPRESSUM" | "DATENSCHUTZ", lang: "de" | "en"): string =>
  doc === "IMPRESSUM" ? IMPRESSUM[lang].html : datenschutz(lang, DATENSCHUTZ[lang]);
