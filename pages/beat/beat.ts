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
// - trap: 4 bars in F minor, Fm – Db – Bbm – C, 72 bpm (half-time feel),
//   straight: short kick, a long 808 that slides up, clap on 2 and 4,
//   hi-hats with 32nd and triplet rolls, a dark FM bell, a quiet pad.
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

// --- trap ------------------------------------------------------------------
const trap: Style = {
  bpm: [60, 85, 72], swing: 0, dark: 25,
  chords: [
    { name: "Fm", notes: ["F3", "Ab3", "C4", "G4"], root: "F1" },
    { name: "Db", notes: ["Db3", "F3", "Ab3", "C4"], root: "Db2" },
    { name: "Bbm", notes: ["Bb2", "Db3", "F3", "Ab3"], root: "Bb1" },
    { name: "C", notes: ["C3", "E3", "G3", "Bb3"], root: "C2" },
  ],
  tracks: {},
};
{
  // short, tight kick; the low end is the 808's job
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  // 808: a long sine with a little drive so it reaches small speakers; some notes slide
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.4, sustain: 0.35, release: 0.25 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 180, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.35, wet: 0.5 }), dark);
  bass.volume.value = -9;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } })
    .chain(new Tone.Filter(1700, "bandpass"), room);
  clap.volume.value = -5;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(9000, "highpass"), dark);
  hat.volume.value = -14;
  // bell: FM with an inharmonic ratio, short decay, into delay and room
  const bell = new Tone.FMSynth({ harmonicity: 3.01, modulationIndex: 10, envelope: { attack: 0.002, decay: 0.6, sustain: 0, release: 0.6 }, modulationEnvelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.3 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -16;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 0.6, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(900, "lowpass"), room);
  pad.volume.value = -28;

  // kick and 808 move together; bars 2 and 4 vary
  const A = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  const B = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
  const C = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0];
  // [time, semitones above the chord's root, length, slide]
  const BASS: [string, number, string, boolean?][] = [
    ["0:0:0", 0, "4n."], ["0:1:3", 0, "8n"], ["0:2:2", 0, "4n"],
    ["1:0:0", 0, "4n."], ["1:2:1", 0, "8n"], ["1:3:1", 12, "8n", true],
    ["2:0:0", 0, "4n."], ["2:1:3", 0, "8n"], ["2:2:2", 0, "4n"],
    ["3:0:0", 0, "2n"], ["3:2:1", 0, "8n"], ["3:3:0", 7, "16n", true], ["3:3:2", 12, "8n", true],
  ];
  // hats in 16ths; [x, x] = 32nds, [x, x, x] = a triplet roll
  const h = 0.5, H = 0.9;
  const HATS = [
    H, h, H, h, H, h, H, h, H, h, H, h, H, h, H, h,
    H, h, H, h, H, h, [H, h, h], H, H, h, H, h, [H, h], [H, h], [h, h, H], [h, H, h],
    H, h, H, h, H, h, H, h, H, h, H, h, H, h, H, [h, h],
    H, h, H, h, [H, h, h], H, h, H, H, h, H, h, [H, h, h, h], [H, h, h, h], [H, h, H], h,
  ];
  // bell motif: falls through each chord, the C bar borrows E natural
  const BELL = [
    ["0:0:0", "C5"], ["0:0:3", "Ab4"], ["0:1:2", "F4"], ["0:2:2", "G4"], ["0:3:0", "Ab4"],
    ["1:0:0", "Db5"], ["1:0:3", "Ab4"], ["1:1:2", "F4"], ["1:2:2", "Ab4"], ["1:3:2", "C5"],
    ["2:0:0", "Bb4"], ["2:0:3", "F4"], ["2:1:2", "Db4"], ["2:2:2", "F4"], ["2:3:0", "Ab4"],
    ["3:0:0", "G4"], ["3:0:3", "E4"], ["3:1:2", "C4"], ["3:2:2", "E4"], ["3:3:0", "G4"], ["3:3:2", "Bb4"],
  ];
  trap.tracks = {
    kick: track("Kick", steps([...A, ...B, ...A, ...C], (t) => kick.triggerAttackRelease("F1", "8n", t))),
    bass: track("808", fourBars<{ st: number; len: string; slide?: boolean }>((t, ev) => {
      bass.portamento = ev.slide ? 0.07 : 0;
      bass.triggerAttackRelease(Tone.Frequency(chordAt(trap, t).root).transpose(ev.st).toFrequency(), ev.len, t);
    }, BASS.map(([time, st, len, slide]) => ({ time, st, len, slide })))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => hat.triggerAttackRelease("32n", t, v), HATS, "16n").start(0)),
    bell: track("Glocke", fourBars<{ note: string }>((t, ev) => bell.triggerAttackRelease(ev.note, "8n", t, 0.7), BELL.map(([time, note]) => ({ time, note })))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(trap, t).notes!, "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
  };
}

// --- UI --------------------------------------------------------------------
const STYLES = { lofi, tekk, trap };
let style: Style = lofi;
Object.values(tekk.tracks).forEach((t) => (t.mute = true));
Object.values(trap.tracks).forEach((t) => (t.mute = true));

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
