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
//     to YouTube in a small notice by the bar (stored in this browser,
//     withdrawn on /datenschutz: consent.ts). While it plays, the lit bar shows
//     the song with a link to it on YouTube on hover, and "now playing" with a
//     stop button stays under the bars.
import "./sections.css";
import commits from "virtual:git-log";
import data from "../../data/git/hours.json";
import music from "../../data/music/hours.json";
import { hasConsent, grantConsent } from "./consent";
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
    clock.querySelector(".ch-info")?.remove();
    if (playing) clock.querySelector(`button[data-h="${playing.h}"]`)!.insertAdjacentHTML("afterend", infoHtml());
  };
  clock.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!el) return;
    if (el.dataset.h) {
      const h = Number(el.dataset.h);
      if (hasConsent()) play(h);
      else return ask(el, () => { grantConsent(); play(h); update(); });
    } else if (el.dataset.yt === "stop") {
      const h = playing!.h;
      stop();
      update();
      // the stop button is gone: the focus goes back to the hour
      clock.querySelector<HTMLButtonElement>(`button[data-h="${h}"]`)?.focus();
      return;
    }
    update();
  });

  // one sound at a time: a song stops the header's beat (music.ts), the beat stops the song
  document.addEventListener("me:beat-play", () => { if (playing) { stop(); update(); } });
  function play(h: number) {
    document.dispatchEvent(new Event("me:yt-play"));
    const songs = music.hours[h];
    const song = songs[Math.floor(Math.random() * songs.length)];
    playing = { h, ...song };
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

let playing: { h: number; title: string; id: string } | null = null;
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);
const ytLink = (cls: string, text: string) =>
  `<a class="${cls}" href="https://www.youtube.com/watch?v=${playing!.id}" target="_blank" rel="noopener noreferrer">${text}</a>`;

// The notice before anything loads from YouTube: a small window under the
// clicked bar, kept inside the screen, with the privacy policy one link
// away. "Play" agrees and plays; "Cancel", Escape or a click outside close
// it and nothing loads.
function ask(bar: HTMLButtonElement, agree: () => void) {
  document.querySelector(".yt-consent")?.remove();
  const box = document.createElement("div");
  box.className = "yt-consent";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "YouTube");
  box.innerHTML = `<p>${tHtml("contact.music.consent")} <a href="/datenschutz#youtube">${tHtml("contact.music.privacy")}</a></p>
    <div class="yt-consent-actions">
      <button type="button" class="yt-consent-play">${tHtml("contact.music.yes")}</button>
      <button type="button">${tHtml("contact.music.no")}</button>
    </div>`;
  document.body.append(box);
  const r = bar.getBoundingClientRect();
  const width = Math.min(300, innerWidth - 24);
  box.style.width = `${width}px`;
  box.style.top = `${Math.min(r.bottom + 10, innerHeight - box.offsetHeight - 12)}px`;
  box.style.left = `${Math.max(12, Math.min(r.left + r.width / 2 - width / 2, innerWidth - width - 12))}px`;
  const close = (yes: boolean) => {
    box.remove();
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("keydown", key);
    removeEventListener("scroll", gone);
    bar.focus({ preventScroll: true });
    if (yes) agree();
  };
  const outside = (e: Event) => { if (!box.contains(e.target as Node)) close(false); };
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(false); };
  // fixed under a bar that scrolls away would float over other sections
  const gone = () => close(false);
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", key);
  addEventListener("scroll", gone, { passive: true });
  box.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => close(i === 0)));
  box.querySelector<HTMLButtonElement>(".yt-consent-play")!.focus({ preventScroll: true });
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
  // hours with music are buttons; the playing one stays lit
  const bars = hours.map((c, h) => `<li style="--h:${(c / max).toFixed(3)};--i:${h}">${music.hours[h].length
    ? `<button type="button" class="ch-bar${playing?.h === h ? " is-on" : ""}" data-h="${h}" aria-label="${tHtml("contact.music.bar").replace("{h}", String(h))}"></button>${playing?.h === h ? infoHtml() : ""}`
    : '<span class="ch-bar"></span>'}</li>`).join("");
  const ticks = [0, 6, 12, 18].map((h) => `<span style="--at:${h}">${h}</span>`).join("");
  return `<p class="gitlog-cmd">${tHtml("contact.hours.title")}</p>
    <p class="ch-music">${tHtml("contact.music.ask")}</p>
    <ol class="ch-bars">${bars}</ol>
    <div class="ch-ticks" aria-hidden="true">${ticks}</div>
    <div class="ch-below">${belowHtml()}</div>
    <figcaption class="ch-sum">${sum}</figcaption>`;
}

// on hover over the lit bar: what plays, and a link to it on YouTube (the
// player itself stays off screen)
function infoHtml() {
  return `<span class="ch-info">${esc(playing!.title)}<br>${ytLink("ch-info-yt", tHtml("contact.music.onYt"))}</span>`;
}

// under the bars: what is playing
function belowHtml() {
  return playing
    ? `<p class="ch-now" aria-live="polite">♪ ${tHtml("contact.music.now")} ${ytLink("ch-now-yt", esc(playing.title))}
        <button type="button" data-yt="stop">${tHtml("contact.music.stop")}</button></p>`
    : "";
}
