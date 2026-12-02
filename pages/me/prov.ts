// The small note next to a picture that isn't just my photo: a link in its
// caption ("[Filter]", "[KI-angepasst]", "[KI]") to its card on /herkunft,
// plus the same in its alt text. Which pictures and how much AI:
// src/provenance/inventory.ts (one list with /herkunft). No overlay on the
// picture: the note sits in the caption's text flow and is part of the
// markup from the start (no shift).
import marks from "virtual:provenance";
import { tHtml, type Key } from "./i18n";

const KEYS = {
  filter: { mark: "prov.mark.filter", label: "prov.mark.filter.label", alt: "prov.alt.filter" },
  partial: { mark: "prov.mark.partial", label: "prov.mark.partial.label", alt: "prov.alt.partial" },
  full: { mark: "prov.mark.full", label: "prov.mark.full.label", alt: "prov.alt.full" },
} as const satisfies Record<string, Record<string, Key>>;

const keys = (id?: string) => (id && marks[id] ? KEYS[marks[id]] : undefined);

/** `data-i18n-attr` value for alt/aria-label `attr` of a picture: its own key, plus the note (i18n joins "a+b") */
export const provAttr = (attr: string, key: Key, id?: string) => {
  const k = keys(id);
  return `${attr}:${key}${k ? `+${k.alt}` : ""}`;
};

/** the alt text now (escaped): the picture's own text plus the note */
export const provAlt = (key: Key, id?: string) => {
  const k = keys(id);
  return `${tHtml(key)}${k ? ` ${tHtml(k.alt)}` : ""}`;
};

/** the note itself (a link), or "" for pictures without one */
export const provMark = (id?: string) => {
  const k = keys(id);
  if (!k) return "";
  return `<a class="prov-mark" href="/herkunft#${id}" aria-label="${tHtml(k.label)}" data-i18n="${k.mark}" data-i18n-attr="aria-label:${k.label}">${tHtml(k.mark)}</a>`;
};
