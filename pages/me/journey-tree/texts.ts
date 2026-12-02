// Journey tree (#weg), step 5: which i18n texts a node's info card shows.
// The old manga panels' texts (what + why, pages/me/i18n journey.*) moved onto
// the nodes they're about; a few keys hold the sentences still missing
// ("[KEVIN: …]", live invisible, see card.ts). The texts live in i18n (de +
// en), not in history.json: the data stays research, the page's words stay
// translatable in one place.
//   satz: the card's sentence; without one the card falls back to the node's
//         `satz` from history.json (today all placeholders → live nothing)
//   why:  the card's WARUM; without one the slot stays empty
// Node-safe like data.ts (no DOM, no import.meta), card.ts reads it.
import type { Key } from "../i18n/de";
import { tr, type Lang } from "./data";

interface NodeTexts {
  satz?: Key;
  why?: Key;
}

const TEXTS: Record<string, NodeTexts> = {
  // the panel "Okt 2025, Bootcamp": its why asks for the first Hello World
  // *and* why he started; it stays with the bootcamp it was written for
  "bootcamp-start": { satz: "journey.bootcamp.what", why: "journey.bootcamp.why" },
  // the panel "first projects" named PW-Cracker, Tamagotchi app and Unity in
  // one sentence; that sentence fits no single node and isn't split up. Only
  // its open why goes to the first of them in the tree.
  "pw-cracker": { why: "journey.first.why" },
  "p-yourbrand": { satz: "journey.yourbrand.what", why: "journey.yourbrand.why" },
  // the panel's sentence was the title itself ("Zertifikat Junior Developer."):
  // only its why moves
  zertifikat: { why: "journey.cert.why" },
  "p-loadtest": { satz: "journey.loadtest.what", why: "journey.loadtest.why" },
  // includes "Dazu der Oskalizer für meinen Sohn" as it was written
  "kevdev-01": { satz: "journey.kevdev.what", why: "journey.kevdev.why" },
  // "heute": /me is the newest node, this page itself
  me: { satz: "journey.today.what", why: "journey.today.why" },
  // still missing: one sentence per phase and per node before Git
  webstuff: { satz: "journey.webstuff.what" },
  db: { satz: "journey.db.what" },
  "coffee-db": { satz: "journey.coffeeDb.what" },
  unity: { satz: "journey.unity.what" },
  "browser-game": { satz: "journey.browserGame.what" },
  // one sentence per node (i18n jnode.*); kevdev-01, p-yourbrand and p-loadtest
  // keep theirs above, p-xxx-frontend and p-kevdev-engineering have none ("–")
  "hello-world": { satz: "jnode.hello-world" },
  "mastermind": { satz: "jnode.mastermind" },
  "minesweeper": { satz: "jnode.minesweeper" },
  "pokemon": { satz: "jnode.pokemon" },
  "todo-liste": { satz: "jnode.todo-liste" },
  "yourbrand-db": { satz: "jnode.yourbrand-db" },
  "tschobbo": { satz: "jnode.tschobbo" },
  "saos-me": { satz: "jnode.saos-me" },
  "yourbrand-b2b": { satz: "jnode.yourbrand-b2b" },
  "b2b-cv": { satz: "jnode.b2b-cv" },
  "kevdev-02": { satz: "jnode.kevdev-02" },
  "fuer-mich": { satz: "jnode.fuer-mich" },
  "ausbildung-uebungen": { satz: "jnode.ausbildung-uebungen" },
  "p-java-learning": { satz: "jnode.p-java-learning" },
  "game-of-life": { satz: "jnode.game-of-life" },
  "custom-datastructures": { satz: "jnode.custom-datastructures" },
  "personal-management": { satz: "jnode.personal-management" },
  "p-rpn-calculator": { satz: "jnode.p-rpn-calculator" },
  "p-learn-cpp": { satz: "jnode.p-learn-cpp" },
  "p-python-uebung": { satz: "jnode.p-python-uebung" },
  "anlaeufe-vor-git": { satz: "jnode.anlaeufe-vor-git" },
  "p-agent-tile": { satz: "jnode.p-agent-tile" },
  "p-local-tile": { satz: "jnode.p-local-tile" },
  "p-saos-desktop": { satz: "jnode.p-saos-desktop" },
  "p-hyperland-tiles": { satz: "jnode.p-hyperland-tiles" },
  "p-oskalizer": { satz: "jnode.p-oskalizer" },
  "p-releasewatcher": { satz: "jnode.p-releasewatcher" },
  "p-aniscript": { satz: "jnode.p-aniscript" },
  "p-achievement-farm": { satz: "jnode.p-achievement-farm" },
  "p-shop": { satz: "jnode.p-shop" },
  "p-yourbrand.0.1": { satz: "jnode.p-yourbrand.0.1" },
  "p-stufftoresuse": { satz: "jnode.p-stufftoresuse" },
  "p-myweblib": { satz: "jnode.p-myweblib", why: "journey.myweblib.why" },
  "p-jobbot": { satz: "jnode.p-jobbot" },
  "p-instantjobbot": { satz: "jnode.p-instantjobbot" },
  "p-horror": { satz: "jnode.p-horror" },
  "p-frost-grind": { satz: "jnode.p-frost-grind" },
  "p-game03": { satz: "jnode.p-game03" },
  "p-renderder": { satz: "jnode.p-renderder" },
  "p-kevdev-casual": { satz: "jnode.p-kevdev-casual" },
  "adhd-active": { satz: "jnode.adhd-active" },
  "less-adhd": { satz: "jnode.less-adhd" },
};

/** The card's sentence from i18n, or undefined: then the data's own `satz` counts. */
export const satzKeyText = (id: string, lang: Lang): string | undefined => {
  const k = TEXTS[id]?.satz;
  return k ? tr(lang, k) : undefined;
};

/** The card's WARUM text, or null (no slot). */
export const whyText = (id: string, lang: Lang): string | null => {
  const k = TEXTS[id]?.why;
  return k ? tr(lang, k) : null;
};
