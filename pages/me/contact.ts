// Section 6 "Contact": the calm end of the page. What I can build, mail, CV
// and GitHub are in index.html (the CV link follows the look via hero.ts);
// filled in here:
//   - the git log: this repo's real commits, read by vite.config.ts at build
//     time → virtual:git-log.
//   - the commit clock: all my own commits across my repos per hour of the
//     day (data/git/hours.json, written by hand with tools/commit-hours.mjs).
//     Its bars grow and the total counts in when it comes into view (count.ts).
import "./sections.css";
import commits from "virtual:git-log";
import data from "../../data/git/hours.json";
import { countHtml, countIn } from "./count";
import { LANG_EVENT, currentLang, tHtml } from "./i18n";

export function mountContact(root: HTMLElement) {
  root.querySelector(".gitlog ol")!.innerHTML = commits
    .map((c) => `<li><span class="gl-hash">${c.hash}</span><span class="gl-date">${c.when}</span><span class="gl-subject">${c.subject}</span></li>`)
    .join("");
  const clock = root.querySelector<HTMLElement>(".chours")!;
  // countIn looks below its scope: the parent, so the figure itself (the [data-grow] host) is wired too
  const fill = () => { clock.innerHTML = clockHtml(); countIn(clock.parentElement!); };
  fill();
  document.addEventListener(LANG_EVENT, fill);
}

function clockHtml() {
  const { hours } = data;
  const max = Math.max(...hours);
  // the busiest three hours in a row (across midnight too)
  let a = 0, best = -1;
  for (let h = 0; h < 24; h++) {
    const sum = hours[h] + hours[(h + 1) % 24] + hours[(h + 2) % 24];
    if (sum > best) { best = sum; a = h; }
  }
  const lang = currentLang();
  const n = new Intl.NumberFormat(lang).format(data.commits);
  const d = new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(new Date(data.stand));
  const sum = tHtml("contact.hours.sum")
    .replace("{n}", countHtml(n, data.commits, 0, { key: "chours-n" }))
    .replace("{r}", String(data.repos))
    .replace("{a}", String(a))
    .replace("{b}", String((a + 3) % 24))
    .replace("{d}", d);
  const bars = hours.map((c, h) => `<li style="--h:${(c / max).toFixed(3)};--i:${h}"><span class="ch-bar"></span></li>`).join("");
  const ticks = [0, 6, 12, 18].map((h) => `<span style="--at:${h}">${h}</span>`).join("");
  return `<p class="gitlog-cmd">${tHtml("contact.hours.title")}</p>
    <ol class="ch-bars" aria-hidden="true">${bars}</ol>
    <div class="ch-ticks" aria-hidden="true">${ticks}</div>
    <figcaption class="ch-sum">${sum}</figcaption>`;
}
