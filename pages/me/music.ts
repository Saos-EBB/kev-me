// The header's [♪]: background music, one beat from /beat (pages/beat),
// made in the browser by Tone.js, no audio file. Each page load picks one of
// five at random; it plays only after a tap (browsers allow sound only
// then) and loops until the next tap. Tone and the beat's file load on the
// first tap, so the page doesn't carry them otherwise.
// Every part of a beat loops over a length that divides the longest one
// (4 to 32 bars), so the whole beat repeats with no seam.
const BEATS = { baddadan: "baddadan-5", high: "high-4", mantis: "mantis-5", skrilla: "skrilla-4", sosa: "sosa-2" };
const files = import.meta.glob("../beat/styles/*.ts");
const [file, key] = Object.entries(BEATS)[Math.floor(Math.random() * 5)];

// The audio context is made (and resumed) right in the tap: Safari unlocks
// sound only there, not after the awaits that load Tone. Tone takes it over
// before core.ts builds the first node on it.
let ctx: AudioContext | null = null;
let ready: Promise<typeof import("tone")> | null = null;
const load = async (raw: AudioContext) => {
  const Tone = await import("tone");
  Tone.setContext(raw);
  const core = await import("../beat/core");
  await files[`../beat/styles/${file}.ts`]();
  const s = core.STYLES[key];
  core.transport.bpm.value = s.bpm[2];
  core.transport.swing = s.swing / 100;
  // the same curve as /beat's "Dunkel" knob
  core.dark.frequency.value = 500 + 6000 * (1 - s.dark / 100) ** 2;
  Object.values(s.tracks).forEach((t) => (t.mute = false));
  return Tone;
};

export function initMusic(button: HTMLButtonElement | null) {
  if (!button) return;
  button.dataset.beat = file;
  button.addEventListener("click", async () => {
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    // "playback": a bigger buffer, less CPU; nothing here needs a fast reaction
    ctx ??= new AudioContext({ latencyHint: "playback" });
    if (on) void ctx.resume();
    const Tone = await (ready ??= load(ctx));
    if (on) Tone.getTransport().start();
    else {
      Tone.getTransport().pause();
      // the reverbs and filters keep running while paused: let the CPU rest
      await ctx.suspend();
    }
  });
}
