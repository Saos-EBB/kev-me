// Right click on /me: a small menu of my own with the header's switches
// (colorway, language, music). Each item clicks the header's own button, so
// the switches keep one implementation. The browser's menu stays where it is
// needed: on links, form fields and selected text, with Shift/Ctrl/Alt/Meta
// held, and on pictures (protect.ts already turns the menu off there). Not
// under LITE: phones have no right click, the header covers everything.
import { tHtml } from "./i18n";

const NATIVE = "a, input, textarea, select, [contenteditable]";

export function initContextMenu() {
  const menu = document.createElement("div");
  menu.className = "me-ctx";
  menu.popover = "auto"; // light dismiss and Escape come with it
  menu.setAttribute("role", "menu");
  document.body.append(menu);

  // [label, the header button it presses]
  const items = () => [
    [tHtml("bar.looks"), [...document.querySelectorAll<HTMLButtonElement>(".me-looks button")]],
    [tHtml("bar.lang"), [...document.querySelectorAll<HTMLButtonElement>(".me-lang button")]],
    [tHtml("bar.music"), [...document.querySelectorAll<HTMLButtonElement>(".me-music-box button")]],
  ] as const;
  let targets: HTMLButtonElement[] = [];
  const fill = () => {
    targets = [];
    menu.innerHTML = items().map(([label, buttons]) => `<p>${label}</p><div>${buttons.map((b) => {
      targets.push(b);
      return `<button type="button" role="menuitemradio" aria-checked="${b.getAttribute("aria-pressed") === "true"}" data-i="${targets.length - 1}">${b.textContent}</button>`;
    }).join("")}</div>`).join("");
  };

  document.addEventListener("contextmenu", (e) => {
    const t = e.target as Element;
    if (e.defaultPrevented || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || t.closest?.(NATIVE) || String(getSelection()).trim()) return;
    e.preventDefault();
    fill();
    menu.showPopover();
    // the Menu key or Shift+F10 fire it with no pointer position: open by the focused element
    const at = e.button === -1 || (!e.clientX && !e.clientY) ? (document.activeElement ?? document.body).getBoundingClientRect() : null;
    const x = at ? at.left : e.clientX, y = at ? at.bottom : e.clientY;
    menu.style.left = `${Math.min(x, innerWidth - menu.offsetWidth - 8)}px`;
    menu.style.top = `${Math.min(y, innerHeight - menu.offsetHeight - 8)}px`;
    menu.querySelector("button")?.focus();
  });
  menu.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-i]");
    if (!b) return;
    targets[Number(b.dataset.i)].click();
    menu.hidePopover();
  });
  // up/down through the items
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = [...menu.querySelectorAll("button")];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus();
  });
  addEventListener("scroll", () => menu.matches(":popover-open") && menu.hidePopover(), { passive: true });
}
