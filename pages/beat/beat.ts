// /beat: a dark lofi beat made only from code. No samples, no audio file:
// Tone.js (MIT, Web Audio) builds every sound in the browser. A prototype
// to listen to, not linked anywhere yet.
//
// The song: 4 bars in C minor, Cm9 – Abmaj7 – Fm9 – G7(b9), at 72 bpm with
// swung 16ths. Everything runs through one low-pass ("Dunkel") and one
// volume, so the knobs reach every track at once.
import * as Tone from "tone";
import "./beat.css";

const CHORDS = [
  { name: "Cm9", notes: ["C3", "Eb3", "G3", "Bb3", "D4"], root: "C2", fifth: "G1" },
  { name: "Abmaj7", notes: ["Ab2", "C3", "Eb3", "G3"], root: "Ab1", fifth: "Eb2" },
  { name: "Fm9", notes: ["F2", "Ab2", "C3", "Eb3", "G3"], root: "F1", fifth: "C2" },
  { name: "G7(b9)", notes: ["G2", "B2", "D3", "F3", "Ab3"], root: "G1", fifth: "D2" },
];

// one bar in 16ths; 1 = hit (hats: 1 loud, 0.5 soft)
const KICK = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];
const SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const HATS = [1, 0, 0.5, 0, 1, 0, 0.5, 0.5, 1, 0, 0.5, 0, 1, 0, 0.5, 0];

// the melody over the 4 bars (C minor pentatonic plus Ab), sparse on purpose
const LEAD: [string, string, string][] = [
  ["0:0:2", "G4", "8n"], ["0:1:0", "Bb4", "8n"], ["0:2:0", "G4", "4n"], ["0:3:2", "F4", "8n"],
  ["1:0:0", "Eb4", "2n"], ["1:3:0", "C4", "8n"],
  ["2:0:2", "F4", "8n"], ["2:1:0", "G4", "8n"], ["2:2:0", "Ab4", "4n"], ["2:3:0", "G4", "8n"],
  ["3:0:0", "F4", "4n."], ["3:2:0", "D4", "2n"],
];

const transport = Tone.getTransport();
transport.bpm.value = 72;
transport.swingSubdivision = "16n";
transport.swing = 0.3;
transport.loop = true;
transport.loopEnd = "4m";

// master: everything → low-pass → volume → speakers
const out = new Tone.Volume(Tone.gainToDb(0.7)).toDestination();
const dark = new Tone.Filter(1300, "lowpass").connect(out);
const room = new Tone.Reverb({ decay: 3.5, wet: 0.35 }).connect(dark);

const kick = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 6, envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.1 } }).connect(dark);
const snare = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.18, sustain: 0 } })
  .chain(new Tone.Filter(1800, "bandpass"), room);
snare.volume.value = -6;
const hats = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0 } })
  .chain(new Tone.Filter(7000, "highpass"), dark);
hats.volume.value = -14;
const bass = new Tone.MonoSynth({
  oscillator: { type: "sine" },
  envelope: { attack: 0.02, decay: 0.3, sustain: 0.6, release: 0.4 },
  filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.5, baseFrequency: 120, octaves: 1.5 },
}).connect(dark);
bass.volume.value = -4;
// keys wobble slightly in pitch, like a worn tape
const keys = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.05, decay: 1.2, sustain: 0.4, release: 1.8 } })
  .chain(new Tone.Vibrato(0.5, 0.08), room);
keys.volume.value = -14;
const lead = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.02, decay: 0.3, sustain: 0.5, release: 1 } })
  .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
lead.volume.value = -12;
// vinyl: a quiet hiss plus random crackles
const hiss = new Tone.Noise("brown").connect(new Tone.Filter(2500, "lowpass").connect(out));
hiss.volume.value = -34;
hiss.sync().start(0);
const crackle = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.0005, decay: 0.004, sustain: 0 } })
  .chain(new Tone.Filter(2000, "highpass"), out);
crackle.volume.value = -22;

const bar = (n: number) => CHORDS[Math.floor(transport.getTicksAtTime(n) / transport.PPQ / 4) % 4];
const steps = (pattern: number[], hit: (time: number, v: number) => void) =>
  new Tone.Sequence((time, v) => { if (v) hit(time, v); }, pattern, "16n").start(0);

const tracks = {
  kick: steps(KICK, (t) => kick.triggerAttackRelease("C1", "8n", t)),
  snare: steps(SNARE, (t) => snare.triggerAttackRelease("16n", t, 0.8)),
  hats: steps(HATS, (t, v) => hats.triggerAttackRelease("32n", t, v * 0.8)),
  bass: new Tone.Part((t, ev: string) => {
    const c = bar(t);
    bass.triggerAttackRelease(ev === "root" ? c.root : c.fifth, ev === "root" ? "4n." : "8n", t);
  }, [0, 1, 2, 3].flatMap((b) => [[`${b}:0:0`, "root"], [`${b}:2:2`, "root"], [`${b}:3:2`, "fifth"]])).start(0),
  keys: new Tone.Part((t) => keys.triggerAttackRelease(bar(t).notes, "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"]).start(0),
  lead: new Tone.Part((t, ev: { note: string; len: string }) => lead.triggerAttackRelease(ev.note, ev.len, t),
    LEAD.map(([time, note, len]) => ({ time, note, len }))).start(0),
  vinyl: new Tone.Loop((t) => crackle.triggerAttackRelease("64n", t, Math.random()), "16n").start(0),
};
tracks.vinyl.probability = 0.25;
tracks.vinyl.humanize = "32n";

// UI
const play = document.querySelector<HTMLButtonElement>(".beat-play")!;
const now = document.querySelector<HTMLElement>(".beat-now")!;
new Tone.Loop((t) => { const c = bar(t); Tone.getDraw().schedule(() => (now.textContent = `♪ ${c.name}`), t); }, "1m").start(0);

play.addEventListener("click", async () => {
  await Tone.start(); // browsers allow sound only after a tap
  const on = transport.state !== "started";
  if (on) transport.start(); else transport.pause();
  play.setAttribute("aria-pressed", String(on));
  play.textContent = on ? "❚❚ pause" : "▶ start";
});

const knobs: Record<string, (v: number) => void> = {
  bpm: (v) => transport.bpm.rampTo(v, 0.2),
  swing: (v) => (transport.swing = v / 100),
  dark: (v) => dark.frequency.rampTo(500 + 6000 * (1 - v / 100) ** 2, 0.1),
  vol: (v) => out.volume.rampTo(v ? Tone.gainToDb(v / 100) : -Infinity, 0.05),
};
document.querySelectorAll<HTMLInputElement>(".beat-knobs input").forEach((input) => {
  const shown = document.querySelector<HTMLOutputElement>(`output[data-for="${input.name}"]`)!;
  const set = () => { shown.value = input.value; knobs[input.name](Number(input.value)); };
  input.addEventListener("input", set);
  set();
});
document.querySelectorAll<HTMLInputElement>(".beat-tracks input").forEach((box) => {
  box.addEventListener("change", () => {
    tracks[box.name as keyof typeof tracks].mute = !box.checked;
    if (box.name === "vinyl") hiss.mute = !box.checked;
  });
});
