// /beat: beats made only from code. No samples, no audio file: Tone.js
// (MIT, Web Audio) builds every sound in the browser. A prototype to listen
// to, not linked anywhere yet.
//
// Several styles, each a set of tracks; the switch mutes one set and wakes the
// other. Everything runs through one low-pass ("Dunkel") and one volume, so
// the knobs reach every track at once.
// - lofi dark: 4 bars in C minor, Cm9 – Abmaj7 – Fm9 – G7(b9), 72 bpm,
//   swung 16ths.
// - tekk: 4 bars in A minor, Am – F – C – G, 155 bpm, straight: distorted
//   four-to-the-floor kick, rolling bass between the kicks, offbeat hats,
//   a supersaw lead arpeggio.
// - deep: 4 bars in F minor, Fm – Db – Bbm – C, 140 bpm in half time: a long
//   distorted 808 that glides between notes, sparse kick, snare on 3, hats
//   with 32nd rolls, a low dark pad and a cold FM bell.
// - abyss: 4 bars in E phrygian, Em – F – Em – Dm, 132 bpm, straight: dark
//   techno, a heavy kick, a sine sub and a reese bass (detuned saws through a
//   moving low-pass) rolling between the kicks, an E drone, sparse stabs.
// - trap: 4 bars in F minor, Fm – Db – Bbm – C, 72 bpm (half-time feel),
//   straight: short kick, a long 808 that slides up, clap on 2 and 4,
//   hi-hats with 32nd and triplet rolls, a dark FM bell, a quiet pad.
//
// The drop button works in every style: 4 bars build-up, a beat of silence,
// then the drop on the one.
import * as Tone from "tone";
import "./beat.css";

type Chord = { name: string; root: string; fifth?: string; notes?: string[] };
type Track = { label: string; mute: boolean };
type Style = { bpm: [min: number, max: number, start: number]; swing: number; dark: number; chords: Chord[]; tracks: Record<string, Track> };

const transport = Tone.getTransport();
transport.swingSubdivision = "16n";
const BAR = transport.PPQ * 4;

// master: everything → low-pass → high-pass → gate → volume → limiter → speakers. The
// high-pass and the gate stay open; only the drop moves them.
// a limiter at the end: no style and no drop can clip
const out = new Tone.Volume(Tone.gainToDb(0.7)).chain(new Tone.Limiter(-1), Tone.getDestination());
const gate = new Tone.Gain(1).connect(out);
const hp = new Tone.Filter(20, "highpass").connect(gate);
const dark = new Tone.Filter(1300, "lowpass").connect(hp);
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
  const hiss = new Tone.Noise("brown").connect(new Tone.Filter(2500, "lowpass").connect(gate));
  hiss.volume.value = -34;
  hiss.sync().start(0);
  const crackle = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.0005, decay: 0.004, sustain: 0 } })
    .chain(new Tone.Filter(2000, "highpass"), gate);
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

// --- deep ------------------------------------------------------------------
const deep: Style = {
  bpm: [130, 150, 140], swing: 0, dark: 25,
  chords: [{ name: "Fm", root: "F1" }, { name: "Db", root: "Db2" }, { name: "Bbm", root: "Bb1" }, { name: "C", root: "C2" }],
  tracks: {},
};
{
  // the 808: a long sine sub, driven into distortion so small speakers hear
  // it too, then low-passed so the grit stays dark
  const sub = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.005, decay: 1.5, sustain: 0.7, release: 0.25 } })
    .chain(new Tone.Distortion({ distortion: 0.6, oversample: "4x" }), new Tone.Filter(900, "lowpass"), new Tone.Gain(0.6), dark);
  sub.volume.value = -6;
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.18, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -1;
  const snare = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.22, sustain: 0 } })
    .chain(new Tone.Filter(1600, "bandpass"), new Tone.Distortion(0.3), room);
  snare.volume.value = 2;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(6000, "highpass"), dark);
  hat.volume.value = -5;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 1.5, decay: 1, sustain: 0.8, release: 3 } })
    .chain(new Tone.Filter(700, "lowpass"), room);
  pad.volume.value = -19;
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.5, modulationIndex: 12,
    envelope: { attack: 0.001, decay: 1.4, sustain: 0, release: 1.4 },
    modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 },
  }).chain(new Tone.FeedbackDelay("4n.", 0.35), room);
  bell.volume.value = -17;

  // 808 line: note, length, and where it glides to (if anywhere) in its tail
  const SUB = [
    ["0:0:0", "F1", "2n"], ["0:2:2", "F1", "8n"], ["0:3:2", "F1", "8n", "F2"],
    ["1:0:0", "Db2", "2n"], ["1:2:3", "Db2", "8n"], ["1:3:2", "Eb2", "8n", "Db2"],
    ["2:0:0", "Bb1", "2n."], ["2:3:0", "Db2", "8n", "Bb1"],
    ["3:0:0", "C2", "4n."], ["3:1:2", "C2", "8n"], ["3:2:2", "G1", "8n"], ["3:3:0", "C2", "4n", "F1"],
  ];
  const BELL = [
    ["0:0:0", "F5"], ["0:0:3", "C5"], ["0:1:2", "Db5"], ["0:2:2", "C5"],
    ["1:0:0", "F5"], ["1:0:3", "C5"], ["1:1:2", "Db5"], ["1:2:2", "Ab4"],
    ["2:0:0", "F5"], ["2:0:3", "Db5"], ["2:1:2", "Bb4"], ["2:2:2", "Db5"],
    ["3:0:0", "E5"], ["3:0:3", "C5"], ["3:1:2", "G4"], ["3:2:2", "E4"],
  ];
  const PAD = [["F3", "Ab3", "C4"], ["F3", "Ab3", "Db4"], ["F3", "Bb3", "Db4"], ["E3", "G3", "C4"]];
  // hats: two bars of 16ths; a sub-array splits its 16th into a roll
  const HATS = [
    1, 0, 0.6, 0, 1, 0, 0.6, 0, 1, 0, 0.6, 0, 1, 0, [0.5, 0.6], [0.7, 0.8],
    1, 0, 0.6, 0, 1, 0, [0.5, 0.6, 0.7], 0, 1, 0, 0.6, 0, [0.5, 0.6], [0.7, 0.8], [0.9, 1], [0.6, 0.7],
  ];
  deep.tracks = {
    kick: track("Kick", steps([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], (t) => kick.triggerAttackRelease("F1", "8n", t))),
    sub: track("808", fourBars<{ note: string; len: string; to?: string }>((t, ev) => {
      sub.triggerAttackRelease(ev.note, ev.len, t);
      if (!ev.to) return;
      const len = Tone.Time(ev.len).toSeconds();
      sub.frequency.exponentialRampTo(Tone.Frequency(ev.to).toFrequency(), len * 0.6, t + len * 0.3);
    }, SUB.map(([time, note, len, to]) => ({ time, note, len, to })))),
    snare: track("Snare", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => snare.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v * 0.8); }, HATS, "16n").start(0)),
    pad: track("Fläche", fourBars<string[]>((t, notes) => pad.triggerAttackRelease(notes, "1m", t), PAD.map((n, b) => [`${b}:0:0`, n]))),
    bell: track("Glocke", fourBars<{ note: string }>((t, ev) => bell.triggerAttackRelease(ev.note, "8n", t), BELL.map(([time, note]) => ({ time, note })))),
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
const STYLES = { lofi, tekk, deep, abyss, trap };
let style: Style = lofi;
// all but the first style start muted
Object.values(STYLES).forEach((s) => s !== lofi && Object.values(s.tracks).forEach((t) => (t.mute = true)));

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
  if (!on) stopDrop(); // a paused drop would hang half-done
  dropBtn.disabled = !on;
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

// --- drop ------------------------------------------------------------------
// From the next bar: 4 bars build-up (kick and bass out: kick, bass, sub, reese, a noise riser
// opens, a snare roll speeds up from quarters to 32nds, a high-pass thins
// everything), the last beat silent, then the drop on the one: everything
// back, a crash, and a distorted wobble bass on the chords' roots for 8 bars.
const dropBtn = document.querySelector<HTMLButtonElement>(".beat-drop")!;
let dropping = false;
let dropFrom = Infinity;
let dropTo = -Infinity;

const riserBand = new Tone.Filter({ type: "bandpass", frequency: 400, Q: 2 }).connect(gate);
const riser = new Tone.Noise("white").connect(riserBand);
const roll = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.1, sustain: 0 } })
  .chain(new Tone.Filter(1800, "bandpass"), room);
roll.volume.value = 0;
const crash = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 2.5, sustain: 0 } })
  .chain(new Tone.Filter(3000, "highpass"), room);
crash.volume.value = -16;
const wobble = new Tone.Filter(400, "lowpass");
const wobbleLfo = new Tone.LFO(4, 80, 1400).connect(wobble.frequency).start();
const dropBass = new Tone.Synth({ oscillator: { type: "sawtooth" }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.9, release: 0.3 } })
  .chain(wobble, new Tone.Distortion(0.5), gate);
dropBass.volume.value = -13;
new Tone.Loop((t) => {
  const tick = transport.getTicksAtTime(t);
  if (tick >= dropFrom - 2 && tick < dropTo - 2) dropBass.triggerAttackRelease(chordAt(style, t).root, Tone.Time("1m").toSeconds() * 0.95, t);
}, "1m").start(0);

// a running drop: its scheduled events and the tracks it took out
let run: { ids: number[]; cut: Track[] } | null = null;
const lock = (on: boolean) => {
  dropping = on;
  dropBtn.textContent = on ? "drop ✕" : "drop ↓";
  dropBtn.setAttribute("aria-pressed", String(on));
  document.querySelectorAll<HTMLButtonElement>(".beat-style button").forEach((b) => (b.disabled = on));
};
// the off switch: drop everything still scheduled and put the mix back now
function stopDrop() {
  if (!run) return;
  run.ids.forEach((id) => transport.clear(id));
  run.cut.forEach((t) => (t.mute = false));
  run = null;
  dropFrom = Infinity;
  dropTo = -Infinity;
  const now = Tone.now();
  riser.stop(now);
  dropBass.triggerRelease(now);
  [riserBand.frequency, riser.volume, hp.frequency, gate.gain].forEach((p) => p.cancelScheduledValues(now));
  hp.frequency.rampTo(20, 0.05);
  gate.gain.rampTo(1, 0.05);
  lock(false);
}
dropBtn.addEventListener("click", () => {
  if (dropping) return stopDrop();
  if (transport.state !== "started") return;
  lock(true);
  const s = style;
  // the next bar, or the one after if the next starts too soon to schedule
  const b = Math.floor(transport.ticks / BAR) + (transport.ticks % BAR > BAR * 0.8 ? 2 : 1);
  const tick = (bars: number) => Math.round((b + bars) * BAR);
  const build = Tone.Time("4m").toSeconds();
  const r: { ids: number[]; cut: Track[] } = { ids: [], cut: ["kick", "bass", "sub", "reese"].map((k) => s.tracks[k]).filter((t) => t && !t.mute) };
  run = r;
  const at = (ticks: number, cb: (t: number) => void) => r.ids.push(transport.scheduleOnce(cb, `${ticks}i`));

  at(tick(0), (t) => {
    r.cut.forEach((tr) => (tr.mute = true));
    riserBand.frequency.setValueAtTime(400, t).exponentialRampToValueAtTime(9000, t + build);
    riser.volume.setValueAtTime(-30, t).linearRampToValueAtTime(-8, t + build);
    riser.start(t);
    hp.frequency.setValueAtTime(20, t).exponentialRampToValueAtTime(600, t + build);
  });
  [4, 8, 16, 32].forEach((n, bar) => {
    for (let i = 0; i < n * 0.75 || (bar < 3 && i < n); i++) {
      const v = 0.25 + 0.65 * ((bar + i / n) / 4);
      at(tick(bar) + Math.round((i * BAR) / n), (t) => roll.triggerAttackRelease("32n", t, v));
    }
  });
  // the last beat: silence. Kick and bass come back now (unheard behind the
  // closed gate), so their sequences already play the drop's first hit.
  at(tick(3) + transport.PPQ * 3, (t) => {
    gate.gain.setValueAtTime(0, t);
    riser.stop(t);
    r.cut.forEach((tr) => (tr.mute = false));
  });
  at(tick(4), (t) => {
    gate.gain.setValueAtTime(1, t);
    hp.frequency.cancelScheduledValues(t).setValueAtTime(20, t);
    crash.triggerAttackRelease("1n", t);
    wobbleLfo.frequency.setValueAtTime(Tone.Time("8n").toFrequency(), t);
  });
  dropFrom = tick(4);
  dropTo = tick(12);
  at(tick(12), (t) => Tone.getDraw().schedule(() => { run = null; lock(false); }, t));
});
