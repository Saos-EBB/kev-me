// The header's [♪]: background music, one beat from /beat (pages/beat),
// made in the browser by Tone.js, no audio file. Each page load picks one of
// five at random; it plays only after a tap (browsers allow sound only
// then) and loops until the next tap. While it plays, [»] skips to the next
// beat and [1]–[5] pick one (the row only where the header has room; the
// right-click menu has them too). Tone and a beat's file load on first use,
// so the page doesn't carry them otherwise.
// Every part of a beat loops over a length that divides the longest one
// (4 to 32 bars), so the whole beat repeats with no seam.
import { calm } from "./motion";
import { tHtml } from "./i18n";

const BEATS = [["baddadan", "baddadan-5"], ["high", "high-4"], ["mantis", "mantis-5"], ["skrilla", "skrilla-4"], ["sosa", "sosa-2"]] as const;
const files = import.meta.glob("../beat/styles/*.ts");
let pick = Math.floor(Math.random() * BEATS.length);

// The audio context is made (and resumed) right in the tap: Safari unlocks
// sound only there, not after the awaits that load Tone. Tone takes it over
// before core.ts builds the first node on it.
let ctx: AudioContext | null = null;
let ready: Promise<{ Tone: typeof import("tone"); core: typeof import("../beat/core") }> | null = null;
const load = async (raw: AudioContext) => {
  const Tone = await import("tone");
  Tone.setContext(raw);
  return { Tone, core: await import("../beat/core") };
};
// the beat that sounds; switching mutes it and starts the next from its first bar
let current: import("../beat/core").Style | null = null;
const use = async (core: typeof import("../beat/core"), i: number) => {
  const [file, key] = BEATS[i];
  await files[`../beat/styles/${file}.ts`]();
  if (i !== pick) return; // a newer tap picked another beat meanwhile
  const s = core.getStyle(key);
  if (s === current) return;
  Object.values(current?.tracks ?? {}).forEach((t) => (t.mute = true));
  current = s;
  core.transport.bpm.value = s.bpm[2];
  core.transport.swing = s.swing / 100;
  // the same curve as /beat's "Dunkel" knob
  core.dark.frequency.value = 500 + 6000 * (1 - s.dark / 100) ** 2;
  Object.values(s.tracks).forEach((t) => (t.mute = false));
  if (core.transport.state === "started") { core.transport.stop(); core.transport.start(); }
};

export function initMusic(button: HTMLButtonElement | null) {
  if (!button) return;
  const box = button.parentElement!;
  box.insertAdjacentHTML("beforeend", `<button type="button" class="me-music-skip" data-skip aria-label="${tHtml("bar.musicSkip")}">»</button>
    <span class="me-music-tracks">${BEATS.map((_, i) => `<button type="button" data-beat-i="${i}" aria-label="Beat ${i + 1}">${i + 1}</button>`).join("")}</span>`);
  const mark = (on: boolean) => {
    button.setAttribute("aria-pressed", String(on));
    box.classList.toggle("is-on", on);
    button.dataset.beat = BEATS[pick][0];
    box.querySelectorAll<HTMLButtonElement>("[data-beat-i]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.beatI) === pick)));
  };
  mark(false);
  hint(button);
  // one sound at a time: a song from the commit clock (contact.ts) turns the beat off
  document.addEventListener("me:yt-play", () => {
    if (button.getAttribute("aria-pressed") !== "true") return;
    mark(false);
    ready?.then(({ Tone }) => { Tone.getTransport().pause(); void ctx!.suspend(); });
  });
  box.addEventListener("click", async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!b) return;
    // [♪] toggles; [»] and [1]–[5] (also from the right-click menu while off) play
    const on = b === button ? button.getAttribute("aria-pressed") !== "true" : true;
    if (b.dataset.skip !== undefined) pick = (pick + 1) % BEATS.length;
    if (b.dataset.beatI) pick = Number(b.dataset.beatI);
    mark(on);
    // "playback": a bigger buffer, less CPU; nothing here needs a fast reaction
    ctx ??= new AudioContext({ latencyHint: "playback" });
    if (on) { void ctx.resume(); document.dispatchEvent(new Event("me:beat-play")); }
    const { Tone, core } = await (ready ??= load(ctx));
    if (on) {
      const mine = pick;
      await use(core, mine);
      // a newer tap (another beat, or off) took over while this one loaded
      if (mine !== pick || button.getAttribute("aria-pressed") !== "true") return;
      Tone.getTransport().start();
    } else {
      Tone.getTransport().pause();
      // the reverbs and filters keep running while paused: let the CPU rest
      await ctx.suspend();
    }
  });
}

// At the start, once per page load: a short note under [♪] that the music is
// made from code, with an arrow up to it, while [♪] blinks. Gone after a few
// seconds, or at the first scroll, click or key.
function hint(button: HTMLButtonElement) {
  let box: HTMLElement | null = null;
  const show = setTimeout(() => {
    box = document.createElement("p");
    box.className = "me-music-hint";
    box.setAttribute("role", "note");
    box.innerHTML = tHtml("bar.musicHint");
    document.body.append(box);
    const r = button.getBoundingClientRect();
    const width = Math.min(260, innerWidth - 24);
    const left = Math.max(12, Math.min(r.left + r.width / 2 - width / 2, innerWidth - width - 12));
    box.style.width = `${width}px`;
    box.style.left = `${left}px`;
    box.style.top = `${(button.closest(".me-bar") ?? button).getBoundingClientRect().bottom + 12}px`;
    box.style.setProperty("--arrow", `${r.left + r.width / 2 - left}px`);
    if (!calm) button.classList.add("is-hint");
  }, 1500);
  const hide = setTimeout(() => gone(), 9500);
  function gone() {
    clearTimeout(show);
    clearTimeout(hide);
    button.classList.remove("is-hint");
    box?.classList.add("is-gone");
    setTimeout(() => box?.remove(), 400);
    removeEventListener("scroll", gone);
    removeEventListener("pointerdown", gone);
    removeEventListener("keydown", gone);
  }
  addEventListener("scroll", gone, { passive: true, once: true });
  addEventListener("pointerdown", gone, { once: true });
  addEventListener("keydown", gone, { once: true });
}
