// Section 6 "Contact": the calm end of the page. What I can build, mail, CV
// and GitHub are in index.html (the CV link follows the look via hero.ts);
// filled in here:
//   - the git log: this repo's real commits, read by vite.config.ts at build
//     time → virtual:git-log.
//   - the commit clock: all my own commits across my repos per hour of the
//     day (data/git/hours.json, written by hand with tools/commit-hours.mjs).
//     Its bars grow and the total counts in when it comes into view (count.ts).
//   - music by the hour: a bar's hour has up to three songs I listen to then
//     (data/music/hours.json). A click plays one of them at random from
//     YouTube, in a player kept off screen, but only after the visitor agreed
//     to YouTube here (asked once per visit, not stored). "Now playing" with a
//     stop button stays under the bars while it plays.
import "./sections.css";
import commits from "virtual:git-log";
import data from "../../data/git/hours.json";
import music from "../../data/music/hours.json";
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

  // a click only redraws what's under the bars and which bar is lit: a full
  // refill would grow all the bars again
  const update = () => {
    clock.querySelector(".ch-below")!.innerHTML = belowHtml();
    clock.querySelectorAll<HTMLButtonElement>("button.ch-bar").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.h) === playing?.h));
  };
  clock.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!el) return;
    const hour = asked ?? playing?.h; // where the focus goes back to
    if (el.dataset.h) {
      asked = Number(el.dataset.h);
      if (agreed) play(asked); // else the question shows under the bars
    } else if (el.dataset.yt === "yes") { agreed = true; play(asked!); }
    else if (el.dataset.yt === "no") asked = null;
    else if (el.dataset.yt === "stop") stop();
    update();
    // the answer buttons are gone after a click: the focus goes back to the hour
    if (!el.isConnected) clock.querySelector<HTMLButtonElement>(`button[data-h="${hour}"]`)?.focus();
  });

  function play(h: number) {
    const songs = music.hours[h];
    const song = songs[Math.floor(Math.random() * songs.length)];
    playing = { h, title: song.title };
    asked = null;
    stop(false);
    // off screen, but full size: browsers throttle tiny or hidden frames
    const yt = document.createElement("iframe");
    yt.className = "ch-yt";
    yt.src = `https://www.youtube-nocookie.com/embed/${song.id}?autoplay=1&playsinline=1`;
    yt.allow = "autoplay; encrypted-media";
    yt.title = song.title;
    yt.tabIndex = -1;
    yt.setAttribute("aria-hidden", "true");
    document.body.append(yt);
  }
  function stop(clear = true) {
    document.querySelector(".ch-yt")?.remove();
    if (clear) playing = null;
  }
}

// asked: the hour clicked while YouTube wasn't agreed to yet; agreed: this visit only
let asked: number | null = null;
let agreed = false;
let playing: { h: number; title: string } | null = null;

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
  // hours with music are buttons; the playing one stays lit
  const bars = hours.map((c, h) => `<li style="--h:${(c / max).toFixed(3)};--i:${h}">${music.hours[h].length
    ? `<button type="button" class="ch-bar${playing?.h === h ? " is-on" : ""}" data-h="${h}" aria-label="${tHtml("contact.music.bar").replace("{h}", String(h))}"></button>`
    : '<span class="ch-bar"></span>'}</li>`).join("");
  const ticks = [0, 6, 12, 18].map((h) => `<span style="--at:${h}">${h}</span>`).join("");
  return `<p class="gitlog-cmd">${tHtml("contact.hours.title")}</p>
    <p class="ch-music">${tHtml("contact.music.ask")}</p>
    <ol class="ch-bars">${bars}</ol>
    <div class="ch-ticks" aria-hidden="true">${ticks}</div>
    <div class="ch-below">${belowHtml()}</div>
    <figcaption class="ch-sum">${sum}</figcaption>`;
}

// under the bars: the YouTube question, or what is playing
function belowHtml() {
  return asked !== null
    ? `<div class="ch-ask" role="group"><p>${tHtml("contact.music.consent")}</p>
        <button type="button" data-yt="yes">${tHtml("contact.music.yes")}</button>
        <button type="button" data-yt="no">${tHtml("contact.music.no")}</button></div>`
    : playing
      ? `<p class="ch-now" aria-live="polite">♪ ${tHtml("contact.music.now")} <span>${playing.title.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`)}</span>
          <button type="button" data-yt="stop">${tHtml("contact.music.stop")}</button></p>`
      : "";
}
