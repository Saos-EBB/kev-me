// /beat: beats made only from code. No samples, no audio file: Tone.js
// (MIT, Web Audio) builds every sound in the browser. A prototype to listen
// to, not linked anywhere yet.
//
// Two styles, each a set of tracks; the switch mutes one set and wakes the
// other. Everything runs through one low-pass ("Dunkel") and one volume, so
// the knobs reach every track at once.
// - lofi dark: 4 bars in C minor, Cm9 – Abmaj7 – Fm9 – G7(b9), 72 bpm,
//   swung 16ths.
// - tekk: 4 bars in A minor, Am – F – C – G, 155 bpm, straight: distorted
//   four-to-the-floor kick, rolling bass between the kicks, offbeat hats,
//   a supersaw lead arpeggio.
// - abyss: 4 bars in E phrygian, Em – F – Em – Dm, 132 bpm, straight: dark
//   techno, a heavy kick, a sine sub and a reese bass (detuned saws through a
//   moving low-pass) rolling between the kicks, an E drone, sparse stabs.
import * as Tone from "tone";
import "./beat.css";

type Chord = { name: string; root: string; fifth?: string; notes?: string[] };
type Track = { label: string; mute: boolean };
type Style = { bpm: [min: number, max: number, start: number]; swing: number; dark: number; chords: Chord[]; tracks: Record<string, Track> };

const transport = Tone.getTransport();
transport.swingSubdivision = "16n";
const BAR = transport.PPQ * 4;

// master: everything → low-pass → volume → speakers
const out = new Tone.Volume(Tone.gainToDb(0.7)).toDestination();
const dark = new Tone.Filter(1300, "lowpass").connect(out);
const room = new Tone.Reverb({ decay: 3.5, wet: 0.35 }).connect(dark);

const chordAt = (s: Style, t: number) => s.chords[Math.floor(transport.getTicksAtTime(t) / BAR) % s.chords.length];
// one bar of 16ths, looped; 0 = rest, else the hit's strength
const steps = (pattern: number[], hit: (time: number, v: number) => void) =>
  new Tone.Sequence((time, v) => { if (v) hit(time, v); }, pattern, "16n").start(0);
// any: Tone.Part's event types don't infer from these arrays
const fourBars = <T,>(cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = "4m";
  return p;
};
const track = (label: string, part: { mute: boolean }): Track => ({ label, get mute() { return part.mute; }, set mute(v) { part.mute = v; } });

// --- lofi dark -------------------------------------------------------------
const lofi: Style = {
  bpm: [60, 90, 72], swing: 30, dark: 60,
  chords: [
    { name: "Cm9", notes: ["C3", "Eb3", "G3", "Bb3", "D4"], root: "C2", fifth: "G1" },
    { name: "Abmaj7", notes: ["Ab2", "C3", "Eb3", "G3"], root: "Ab1", fifth: "Eb2" },
    { name: "Fm9", notes: ["F2", "Ab2", "C3", "Eb3", "G3"], root: "F1", fifth: "C2" },
    { name: "G7(b9)", notes: ["G2", "B2", "D3", "F3", "Ab3"], root: "G1", fifth: "D2" },
  ],
  tracks: {},
};
{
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
  const crackles = new Tone.Loop((t) => crackle.triggerAttackRelease("64n", t, Math.random()), "16n").start(0);
  crackles.probability = 0.25;
  crackles.humanize = "32n";

  // the melody over the 4 bars (C minor pentatonic plus Ab), sparse on purpose
  const LEAD = [
    ["0:0:2", "G4", "8n"], ["0:1:0", "Bb4", "8n"], ["0:2:0", "G4", "4n"], ["0:3:2", "F4", "8n"],
    ["1:0:0", "Eb4", "2n"], ["1:3:0", "C4", "8n"],
    ["2:0:2", "F4", "8n"], ["2:1:0", "G4", "8n"], ["2:2:0", "Ab4", "4n"], ["2:3:0", "G4", "8n"],
    ["3:0:0", "F4", "4n."], ["3:2:0", "D4", "2n"],
  ];
  lofi.tracks = {
    kick: track("Kick", steps([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], (t) => kick.triggerAttackRelease("C1", "8n", t))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => snare.triggerAttackRelease("16n", t, 0.8))),
    hats: track("Hi-Hats", steps([1, 0, 0.5, 0, 1, 0, 0.5, 0.5, 1, 0, 0.5, 0, 1, 0, 0.5, 0], (t, v) => hats.triggerAttackRelease("32n", t, v * 0.8))),
    bass: track("Bass", fourBars<string>((t, ev) => {
      const c = chordAt(lofi, t);
      bass.triggerAttackRelease(ev === "root" ? c.root : c.fifth!, ev === "root" ? "4n." : "8n", t);
    }, [0, 1, 2, 3].flatMap((b) => [[`${b}:0:0`, "root"], [`${b}:2:2`, "root"], [`${b}:3:2`, "fifth"]] as [string, string][]))),
    keys: track("Akkorde", fourBars<null>((t) => keys.triggerAttackRelease(chordAt(lofi, t).notes!, "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    lead: track("Melodie", fourBars<{ note: string; len: string }>((t, ev) => lead.triggerAttackRelease(ev.note, ev.len, t),
      LEAD.map(([time, note, len]) => ({ time, note, len })))),
    vinyl: { label: "Vinyl", get mute() { return crackles.mute; }, set mute(v) { crackles.mute = v; hiss.mute = v; } },
  };
}

// --- tekk ------------------------------------------------------------------
const tekk: Style = {
  bpm: [140, 175, 155], swing: 0, dark: 10,
  chords: [{ name: "Am", root: "A1" }, { name: "F", root: "F1" }, { name: "C", root: "C2" }, { name: "G", root: "G1" }],
  tracks: {},
};
{
  // the kick hits hard through distortion; between kicks the bass rolls
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 7, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.05 } })
    .chain(new Tone.Distortion(0.7), dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.002, decay: 0.09, sustain: 0, release: 0.05 },
    filterEnvelope: { attack: 0.002, decay: 0.08, sustain: 0, baseFrequency: 90, octaves: 3 },
  }).chain(new Tone.Distortion(0.4), dark);
  bass.volume.value = -10;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.07, sustain: 0 } })
    .chain(new Tone.Filter(8000, "highpass"), dark);
  hat.volume.value = -12;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.12, sustain: 0 } })
    .chain(new Tone.Filter(1500, "bandpass"), room);
  clap.volume.value = -8;
  // supersaw: three slightly detuned saws per note
  const lead = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 30 }, envelope: { attack: 0.005, decay: 0.15, sustain: 0.3, release: 0.2 } })
    .chain(new Tone.Filter(4000, "lowpass"), new Tone.FeedbackDelay("8n.", 0.25), room);
  lead.volume.value = -18;

  // the lead: an arpeggio in 8ths, one bar per chord
  const ARP = [
    "A4", "C5", "E5", "C5", "A4", "C5", "E5", "D5",
    "A4", "C5", "F5", "C5", "A4", "C5", "F5", "E5",
    "G4", "C5", "E5", "C5", "G4", "C5", "G5", "E5",
    "G4", "B4", "D5", "B4", "G4", "B4", "D5", "E5",
  ];
  const beat = (p: number[]) => [...p, ...p, ...p, ...p];
  tekk.tracks = {
    kick: track("Kick", steps(beat([1, 0, 0, 0]), (t) => kick.triggerAttackRelease("A0", "8n", t))),
    bass: track("Bass", steps(beat([0, 1, 1, 1]), (t) => bass.triggerAttackRelease(chordAt(tekk, t).root, "16n", t))),
    hats: track("Hi-Hats", steps(beat([0, 0, 1, 0]), (t) => hat.triggerAttackRelease("16n", t, 0.8))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    lead: track("Lead", new Tone.Sequence((t, n) => lead.triggerAttackRelease(n, "16n", t), ARP, "8n").start(0)),
  };
}

// --- abyss -----------------------------------------------------------------
// dark techno: E phrygian, the bass carries the track, the rest stays sparse
const abyss: Style = {
  bpm: [124, 140, 132], swing: 0, dark: 35,
  chords: [
    { name: "Em", notes: ["E3", "G3", "B3"], root: "E1" },
    { name: "F", notes: ["F3", "A3", "C4"], root: "F1" },
    { name: "Em", notes: ["E3", "G3", "B3"], root: "E1" },
    { name: "Dm", notes: ["D3", "F3", "A3"], root: "D1" },
  ],
  tracks: {},
};
{
  // a long, heavy kick, a little grit
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.06, octaves: 8, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.1 } })
    .chain(new Tone.Distortion(0.25), dark);
  kick.volume.value = -4;
  // sub: a clean sine one octave under the reese, only between the kicks
  const sub = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.8, release: 0.15 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 1, baseFrequency: 200, octaves: 0 },
  }).connect(dark);
  sub.volume.value = -9;
  // reese: three detuned saws, roughened, through a low-pass that opens and
  // closes over two bars
  const reeseFilter = new Tone.Filter({ type: "lowpass", frequency: 300, rolloff: -24, Q: 3 }).connect(dark);
  new Tone.LFO({ frequency: "2m", min: 140, max: 1100 }).connect(reeseFilter.frequency).sync().start(0);
  const reese = new Tone.MonoSynth({
    oscillator: { type: "fatsawtooth", count: 3, spread: 35 },
    envelope: { attack: 0.005, decay: 0.15, sustain: 0.6, release: 0.08 },
    filterEnvelope: { attack: 0.003, decay: 0.12, sustain: 0.3, baseFrequency: 120, octaves: 3 },
  }).chain(new Tone.Distortion(0.3), reeseFilter);
  reese.volume.value = -13;
  const hat = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.06, release: 0.02 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 })
    .connect(dark);
  hat.volume.value = -26;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } })
    .chain(new Tone.Filter(1100, "bandpass"), room);
  clap.volume.value = 0;
  // drone: an E pedal under everything, so the F and Dm bars rub against it
  const drone = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 40 }, envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 } })
    .chain(new Tone.Filter(450, "lowpass"), room);
  drone.volume.value = -16;
  const stab = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 2, spread: 15 }, envelope: { attack: 0.003, decay: 0.22, sustain: 0, release: 0.2 } })
    .chain(new Tone.Filter(1400, "lowpass"), new Tone.FeedbackDelay("8n.", 0.4), room);
  stab.volume.value = -8;

  const up = (note: string) => Tone.Frequency(note).transpose(12).toNote();
  const beat = (p: number[]) => [...p, ...p, ...p, ...p];
  abyss.tracks = {
    kick: track("Kick", steps(beat([1, 0, 0, 0]), (t) => kick.triggerAttackRelease("E1", "8n", t))),
    sub: track("Sub", steps(beat([0, 0, 1, 0]), (t) => sub.triggerAttackRelease(chordAt(abyss, t).root, "8n", t))),
    // rolling 16ths around the kicks; 0.6 = a softer ghost note
    reese: track("Reese", steps([0, 1, 1, 0.6, 0, 1, 0.6, 1, 0, 1, 1, 0.6, 0, 0.6, 1, 1], (t, v) => reese.triggerAttackRelease(up(chordAt(abyss, t).root), "16n", t, v))),
    hats: track("Hi-Hats", steps([0, 0, 1, 0, 0, 0, 1, 0.4, 0, 0, 1, 0, 0, 0, 1, 0], (t, v) => hat.triggerAttackRelease("C4", "32n", t, v))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t, 0.8))),
    drone: track("Drone", fourBars<null>((t) => drone.triggerAttackRelease(["E2", "B2"], "4m", t), [["0:0:0", null]])),
    // one stab per bar, never in the same place twice
    stab: track("Stab", fourBars<null>((t) => stab.triggerAttackRelease(chordAt(abyss, t).notes!, "16n", t, 0.7),
      ["0:1:2", "1:0:3", "2:2:2", "3:1:1", "3:3:2"].map((at) => [at, null]))),
  };
}

// --- UI --------------------------------------------------------------------
const STYLES = { lofi, tekk, abyss };
let style: Style = lofi;
Object.values(tekk.tracks).forEach((t) => (t.mute = true));
Object.values(abyss.tracks).forEach((t) => (t.mute = true));

const play = document.querySelector<HTMLButtonElement>(".beat-play")!;
const now = document.querySelector<HTMLElement>(".beat-now")!;
const box = document.querySelector<HTMLFieldSetElement>(".beat-tracks")!;
const bpm = document.querySelector<HTMLInputElement>('input[name="bpm"]')!;
new Tone.Loop((t) => { const c = chordAt(style, t); Tone.getDraw().schedule(() => (now.textContent = `♪ ${c.name}`), t); }, "1m").start(0);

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
const set = (input: HTMLInputElement) => {
  document.querySelector<HTMLOutputElement>(`output[data-for="${input.name}"]`)!.value = input.value;
  knobs[input.name](Number(input.value));
};
document.querySelectorAll<HTMLInputElement>(".beat-knobs input").forEach((input) => input.addEventListener("input", () => set(input)));

const useStyle = (s: Style) => {
  Object.values(style.tracks).forEach((t) => (t.mute = true));
  style = s;
  [bpm.min, bpm.max, bpm.value] = s.bpm.map(String);
  document.querySelector<HTMLInputElement>('input[name="swing"]')!.value = String(s.swing);
  document.querySelector<HTMLInputElement>('input[name="dark"]')!.value = String(s.dark);
  document.querySelectorAll<HTMLInputElement>(".beat-knobs input").forEach(set);
  box.innerHTML = "<legend>Spuren</legend>" + Object.entries(s.tracks)
    .map(([k, t]) => `<label><input type="checkbox" name="${k}" checked /> ${t.label}</label>`).join("");
  Object.values(s.tracks).forEach((t) => (t.mute = false));
  document.querySelectorAll<HTMLButtonElement>(".beat-style button").forEach((b) => b.setAttribute("aria-pressed", String(STYLES[b.value as keyof typeof STYLES] === s)));
};
box.addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  style.tracks[input.name].mute = !input.checked;
});
document.querySelector(".beat-style")!.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (b) useStyle(STYLES[b.value as keyof typeof STYLES]);
});
useStyle(lofi);
