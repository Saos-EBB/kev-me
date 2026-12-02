// The small mark next to a picture an AI image model helped with: a link in
// its caption ("[KI]" / "[AI]") to its row on /herkunft, plus a sentence in
// its alt text. Which pictures and how: src/provenance/inventory.ts (one list
// with /herkunft's table). No overlay on the picture: the mark sits in the
// caption's text flow and is part of the markup from the start (no shift).
import marks from "virtual:provenance";
import { tHtml, type Key } from "./i18n";

const cat = (id?: string) => (id ? marks[id] : undefined);

/** the dictionary key of the alt-text sentence for `id`, or none */
export const provAltKey = (id?: string): Key | undefined =>
  cat(id) === 4 ? "prov.alt.gen" : cat(id) === 3 ? "prov.alt.ai" : undefined;

/** `data-i18n-attr` value for alt/aria-label `attr` of a picture: its own key, plus the mark's sentence (i18n joins "a+b") */
export const provAttr = (attr: string, key: Key, id?: string) => {
  const extra = provAltKey(id);
  return `${attr}:${key}${extra ? `+${extra}` : ""}`;
};

/** the alt text now (escaped): the picture's own text plus the mark's sentence */
export const provAlt = (key: Key, id?: string) => {
  const extra = provAltKey(id);
  return `${tHtml(key)}${extra ? ` ${tHtml(extra)}` : ""}`;
};

/** the mark itself (a link), or "" for pictures without one */
export const provMark = (id?: string) => {
  const c = cat(id);
  if (c !== 3 && c !== 4) return "";
  const k: Key = c === 4 ? "prov.mark.gen" : "prov.mark.ai";
  const label: Key = c === 4 ? "prov.mark.gen.label" : "prov.mark.ai.label";
  return `<a class="prov-mark" href="/herkunft#${id}" aria-label="${tHtml(label)}" data-i18n="${k}" data-i18n-attr="aria-label:${label}">${tHtml(k)}</a>`;
};
