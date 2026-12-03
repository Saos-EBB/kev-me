// high: background beats after the beat of Three 6 Mafia's "Now I'm High,
// Really High" (DJ Paul & Juicy J, Memphis, mid-90s tape era). Only the
// beat's character: a slow tempo with a triplet bounce, a booming 808 kick
// and bass, crunchy drum-machine snare, 808 cowbell and clave, dark minor
// keys, tape grit. No melody, hook or phrase from the track: the motifs here
// are new, in A minor with a phrygian Bb.
//
// 75 bpm, Am – Am – Bb – E. Five versions, each built from the measurements
// of the one before (it can't be listened to while it's made, only measured):
// - high-1: the first sketch, every feature in; too much sub, hats inaudible.
// - high-2: kick and 808 apart, hats and clave audible, tape drive.
// - high-3: snare with a body, a two-bar kick, an eight-bar phrase.
// - high-4: an 808 that reads on small speakers, a balanced mix.
// - high-5: the background version: a sixteen-bar form where the motif
//   rests half the time, swing, a glue compressor, peaks under -4 dBFS.
import * as Tone from "tone";
import { addStyle, BAR, dark, fourBars, gate, room, steps, track, transport } from "../core";
import type { Chord, Style } from "../core";

// the chords all versions share: Am – Am – Bb – E (the Bb is the phrygian
// shadow, the E major the harmonic-minor pull back to A)
const CHORDS = [
  { name: "Am", notes: ["A2", "C3", "E3"], root: "A1", fifth: "E2" },
  { name: "Am", notes: ["A2", "C3", "E3"], root: "A1", fifth: "E2" },
  { name: "Bb", notes: ["Bb2", "D3", "F3"], root: "Bb1", fifth: "F2" },
  { name: "E", notes: ["G#2", "B2", "E3"], root: "E1", fifth: "B1" },
];
// the chord of a bar; like core's chordAt, but never undefined, even for a
// time a moment before the transport's zero (seen when it restarts)
const chordAt = (s: Style, t: number): Chord => {
  const n = s.chords.length;
  return s.chords[((Math.floor(transport.getTicksAtTime(t) / BAR) % n) + n) % n];
};

// like core's fourBars, for a loop of any number of bars
const loopBars = <T,>(bars: number, cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = `${bars}m`;
  return p;
};

// 808 cowbell: two square waves a fifth-ish apart (540 / 800 Hz) through a band-pass
const cowbell = (dest: Tone.InputNode) => {
  const bell = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "square" }, envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.05 } });
  bell.chain(new Tone.Filter({ type: "bandpass", frequency: 800, Q: 1.5 }), dest);
  return { bell, hit: (t: number, v: number) => bell.triggerAttackRelease([540, 800], "32n", t, v) };
};

// --- high-1 ------------------------------------------------------------------
// the first sketch: 75 bpm, everything that defines the sound at once
addStyle("high-1", () => {
  const s: Style = { bpm: [66, 84, 75], swing: 0, dark: 40, chords: CHORDS, tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 5, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.1 } }).connect(dark);
  kick.volume.value = -4;
  // 808: a long sine, a little driven
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.2, sustain: 1, baseFrequency: 300, octaves: 1 },
  }).chain(new Tone.Distortion({ distortion: 0.3, wet: 0.5 }), dark);
  bass.volume.value = -8;
  // crunchy snare: noise through a band-pass, bit-crushed like an old drum machine
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), new Tone.BitCrusher(6), room);
  snare.volume.value = -8;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -14;
  const cb = cowbell(dark);
  cb.bell.volume.value = -16;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 1, decay: 0.5, sustain: 0.8, release: 2 } })
    .chain(new Tone.Filter(800, "lowpass"), room);
  pad.volume.value = -20;
  const keys = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 0.8 } })
    .chain(new Tone.FeedbackDelay("4n.", 0.3), room);
  keys.volume.value = -14;
  const hiss = new Tone.Noise("pink").connect(new Tone.Filter(3000, "lowpass").connect(gate));
  hiss.volume.value = -40;
  hiss.sync().start(0);

  const up = (n: string, st: number) => Tone.Frequency(n).transpose(st).toNote();
  // my own motif, four notes a bar at most
  const KEYS = [["0:0:0", "E4"], ["0:1:2", "C4"], ["0:3:0", "A3"], ["1:2:0", "B3"], ["2:0:0", "F4"], ["2:1:2", "D4"], ["2:3:0", "Bb3"], ["3:0:0", "G#3"], ["3:2:0", "B3"]];
  s.tracks = {
    kick: track("Kick", steps([1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], (t) => kick.triggerAttackRelease("A1", "8n", t))),
    bass: track("808", steps([1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], (t) => bass.triggerAttackRelease(chordAt(s, t).root, "4n", t))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => snare.triggerAttackRelease("16n", t))),
    // triplet 8ths: 12 per bar
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, [1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.5, 0.8], "8t").start(0)),
    cowbell: track("Cowbell", steps([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], (t) => cb.hit(t, 0.7))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(s, t).notes!.map((n) => up(n, 12)), "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    keys: track("Keys", fourBars<string>((t, n) => keys.triggerAttackRelease(n, "8n", t, 0.6), KEYS)),
    tape: { label: "Band", get mute() { return hiss.mute; }, set mute(v) { hiss.mute = v; } },
  };
  return s;
});

// --- high-2 ------------------------------------------------------------------
// from high-1's numbers: the kick and 808 no longer stack (short punchy kick,
// a shorter 808 with grit so it reads on small speakers), hats in a band the
// "Dunkel" low-pass lets through, cowbell up, a clave, a little tape drive
addStyle("high-2", () => {
  const s: Style = { bpm: [66, 84, 75], swing: 0, dark: 30, chords: CHORDS, tracks: {} };
  // tape: everything tonal runs through a soft drive, like a hot cassette dub
  const tape = new Tone.Distortion({ distortion: 0.15, wet: 0.35 }).connect(dark);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -9;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 0.9, sustain: 0.15, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.2, sustain: 1, baseFrequency: 600, octaves: 0 },
  }).chain(new Tone.Distortion({ distortion: 0.5, wet: 0.6 }), new Tone.Filter(700, "lowpass"), dark);
  bass.volume.value = -13;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), new Tone.BitCrusher(6), new Tone.Filter(150, "highpass"), room);
  snare.volume.value = -6;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } })
    .chain(new Tone.Filter(2500, "highpass"), dark);
  hat.volume.value = -10;
  const cb = cowbell(tape);
  cb.bell.volume.value = -12;
  // 808 clave: a short high sine
  const clave = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 } }).connect(room);
  clave.volume.value = -16;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 1, decay: 0.5, sustain: 0.8, release: 2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(900, "lowpass"), tape);
  pad.volume.value = -20;
  const keys = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 0.8 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.FeedbackDelay("4n.", 0.3), room);
  keys.volume.value = -14;
  const hiss = new Tone.Noise("pink").connect(new Tone.Filter(3000, "lowpass").connect(gate));
  hiss.volume.value = -40;
  hiss.sync().start(0);

  const up = (n: string, st: number) => Tone.Frequency(n).transpose(st).toNote();
  const KEYS = [["0:0:0", "E4"], ["0:1:2", "C4"], ["0:3:0", "A3"], ["1:2:0", "B3"], ["2:0:0", "F4"], ["2:1:2", "D4"], ["2:3:0", "Bb3"], ["3:0:0", "G#3"], ["3:2:0", "B3"]];
  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("C2", "16n", t))),
    bass: track("808", steps(KICK, (t) => bass.triggerAttackRelease(chordAt(s, t).root, "4n", t))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => snare.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, [1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.5, 0.8], "8t").start(0)),
    cowbell: track("Cowbell", steps([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], (t) => cb.hit(t, 0.7))),
    clave: track("Clave", steps([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0], (t) => clave.triggerAttackRelease(2500, "32n", t, 0.6))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(s, t).notes!.map((n) => up(n, 12)), "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    keys: track("Keys", fourBars<string>((t, n) => keys.triggerAttackRelease(n, "8n", t, 0.6), KEYS)),
    tape: { label: "Band", get mute() { return hiss.mute; }, set mute(v) { hiss.mute = v; } },
  };
  return s;
});

// --- high-3 ------------------------------------------------------------------
// from high-2: louder snare with a body, the 808 grittier so it reaches
// laptop speakers, kick/808 in a two-bar pattern, and an eight-bar phrase
// (the motif answers itself in bars 5–8, a soft snare roll leads back to bar 1)
// so the loop is twice as long before it repeats
addStyle("high-3", () => {
  const s: Style = { bpm: [66, 84, 75], swing: 0, dark: 30, chords: CHORDS, tracks: {} };
  const tape = new Tone.Distortion({ distortion: 0.15, wet: 0.35 }).connect(dark);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -8;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 0.9, sustain: 0.15, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.2, sustain: 1, baseFrequency: 1000, octaves: 0 },
  }).chain(new Tone.Distortion({ distortion: 0.8, wet: 0.7 }), new Tone.Filter(1000, "lowpass"), dark);
  bass.volume.value = -13;
  // snare: crunchy noise plus a short tone for the body
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } })
    .chain(new Tone.Filter(1700, "bandpass"), new Tone.BitCrusher(6), new Tone.Filter(150, "highpass"), room);
  snare.volume.value = 0;
  const body = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 1.5, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.02 } }).connect(room);
  body.volume.value = -14;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } })
    .chain(new Tone.Filter(2500, "highpass"), dark);
  hat.volume.value = -5;
  const cb = cowbell(tape);
  cb.bell.volume.value = -12;
  const clave = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 } }).connect(room);
  clave.volume.value = -8;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 1, decay: 0.5, sustain: 0.8, release: 2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(900, "lowpass"), tape);
  pad.volume.value = -20;
  const keys = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 0.8 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.FeedbackDelay("4n.", 0.3), room);
  keys.volume.value = -14;
  const hiss = new Tone.Noise("pink").connect(new Tone.Filter(3000, "lowpass").connect(gate));
  hiss.volume.value = -40;
  hiss.sync().start(0);

  const up = (n: string, st: number) => Tone.Frequency(n).transpose(st).toNote();
  // eight bars: a question in 1–4, an answer in 5–8
  const KEYS = [
    ["0:0:0", "E4"], ["0:1:2", "C4"], ["0:3:0", "A3"], ["1:2:0", "B3"], ["2:0:0", "F4"], ["2:1:2", "D4"], ["2:3:0", "Bb3"], ["3:0:0", "G#3"], ["3:2:0", "B3"],
    ["4:0:0", "C4"], ["4:1:2", "E4"], ["4:3:0", "D4"], ["5:2:0", "C4"], ["6:0:0", "D4"], ["6:1:2", "F4"], ["6:3:0", "E4"], ["7:0:0", "B3"], ["7:2:0", "G#3"],
  ];
  // two bars of kick; the 808 follows the kick, its last hit in bar 2 on the fifth
  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 2];
  // snare on 2 and 4 in all eight bars, and a soft roll at the end of bar 8
  const SNARE = [
    ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => [[`${b}:1:0`, 0.9], [`${b}:3:0`, 0.9]]),
    ["7:3:1", 0.15], ["7:3:2", 0.2], ["7:3:2.5", 0.25], ["7:3:3", 0.3], ["7:3:3.5", 0.35],
  ];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("C2", "16n", t))),
    bass: track("808", steps(KICK, (t, v) => { const c = chordAt(s, t); bass.triggerAttackRelease(v === 2 ? c.fifth! : c.root, v === 2 ? "8n" : "4n", t); })),
    snare: track("Snare", loopBars<number>(8, (t, v) => { snare.triggerAttackRelease("16n", t, v); if (v > 0.5) body.triggerAttackRelease("D3", "32n", t); }, SNARE)),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, [1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.5, 0.8], "8t").start(0)),
    cowbell: track("Cowbell", steps([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], (t) => cb.hit(t, 0.7))),
    clave: track("Clave", steps([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0], (t) => clave.triggerAttackRelease(2500, "32n", t, 0.6))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(s, t).notes!.map((n) => up(n, 12)), "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    keys: track("Keys", loopBars<string>(8, (t, n) => keys.triggerAttackRelease(n, "8n", t, 0.6), KEYS)),
    tape: { label: "Band", get mute() { return hiss.mute; }, set mute(v) { hiss.mute = v; } },
  };
  return s;
});

// --- high-4 ------------------------------------------------------------------
// from high-3: the 808 fully through its distortion so it reads between 80
// and 250 Hz on small speakers, everything a little louder, the snare softer
// on top (a low-pass after the crusher), cowbell and hats vary over two and
// four bars
addStyle("high-4", () => {
  const s: Style = { bpm: [66, 84, 75], swing: 0, dark: 30, chords: CHORDS, tracks: {} };
  const tape = new Tone.Distortion({ distortion: 0.15, wet: 0.35 }).connect(dark);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -8;
  // 808: the sine hits the distortion at full level and fully wet, the
  // level is set after it. (Tone's Distortion squeezes a full sine to about
  // 0.35, so at wet 0.6–0.7 the dry sine outweighed the bent one: high-3's 808
  // stayed almost pure sub.)
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 0.9, sustain: 0.15, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.2, sustain: 1, baseFrequency: 1000, octaves: 0 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 1 }), new Tone.Filter(700, "lowpass"), new Tone.Volume(-4), dark);
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.22, sustain: 0 } })
    .chain(new Tone.Filter(1700, "bandpass"), new Tone.BitCrusher(6), new Tone.Filter(150, "highpass"), new Tone.Filter(3500, "lowpass"), room);
  snare.volume.value = 1;
  const body = new Tone.MembraneSynth({ pitchDecay: 0.015, octaves: 1.5, envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.03 } }).connect(room);
  body.volume.value = -11;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } })
    .chain(new Tone.Filter(2500, "highpass"), dark);
  hat.volume.value = -1;
  const cb = cowbell(tape);
  cb.bell.volume.value = -10;
  const clave = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 } }).connect(room);
  clave.volume.value = -4;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 1, decay: 0.5, sustain: 0.8, release: 2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(900, "lowpass"), tape);
  pad.volume.value = -16;
  const keys = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 0.8 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.FeedbackDelay("4n.", 0.3), room);
  keys.volume.value = -10;
  const hiss = new Tone.Noise("pink").connect(new Tone.Filter(3000, "lowpass").connect(gate));
  hiss.volume.value = -40;
  hiss.sync().start(0);

  const up = (n: string, st: number) => Tone.Frequency(n).transpose(st).toNote();
  const KEYS = [
    ["0:0:0", "E4"], ["0:1:2", "C4"], ["0:3:0", "A3"], ["1:2:0", "B3"], ["2:0:0", "F4"], ["2:1:2", "D4"], ["2:3:0", "Bb3"], ["3:0:0", "G#3"], ["3:2:0", "B3"],
    ["4:0:0", "C4"], ["4:1:2", "E4"], ["4:3:0", "D4"], ["5:2:0", "C4"], ["6:0:0", "D4"], ["6:1:2", "F4"], ["6:3:0", "E4"], ["7:0:0", "B3"], ["7:2:0", "G#3"],
  ];
  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 2];
  const SNARE = [
    ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => [[`${b}:1:0`, 0.9], [`${b}:3:0`, 0.9]]),
    ["7:3:1", 0.15], ["7:3:2", 0.2], ["7:3:2.5", 0.25], ["7:3:3", 0.3], ["7:3:3.5", 0.35],
  ];
  // four bars of triplet 8ths; [a, b] splits one into two 16th triplets, the
  // bounce at the end of bars 2 and 4
  const bar = [1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.5, 0.8];
  const HATS = [...bar, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, [0.4, 0.5], [0.6, 0.8], ...bar, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, [0.4, 0.5], 0.6, [0.5, 0.6], [0.7, 0.8], 0.9];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("C2", "16n", t))),
    bass: track("808", steps(KICK, (t, v) => { const c = chordAt(s, t); bass.triggerAttackRelease(v === 2 ? c.fifth! : c.root, v === 2 ? "8n" : "4n", t); })),
    snare: track("Snare", loopBars<number>(8, (t, v) => { snare.triggerAttackRelease("16n", t, v); if (v > 0.5) body.triggerAttackRelease("D3", "32n", t); }, SNARE)),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "8t").start(0)),
    cowbell: track("Cowbell", steps([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], (t) => cb.hit(t, 0.7))),
    clave: track("Clave", steps([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0], (t) => clave.triggerAttackRelease(2500, "32n", t, 0.6))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(s, t).notes!.map((n) => up(n, 12)), "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    keys: track("Keys", loopBars<string>(8, (t, n) => keys.triggerAttackRelease(n, "8n", t, 0.6), KEYS)),
    tape: { label: "Band", get mute() { return hiss.mute; }, set mute(v) { hiss.mute = v; } },
  };
  return s;
});

// --- high-5 ------------------------------------------------------------------
// from high-4, for minutes of reading: a sixteen-bar form where the motif
// plays bars 1–8 and rests (two lone notes) in 9–16, the cowbell thins out
// there too; the 808 swells in 12 ms after the kick; a light 16th swing
// leans the kick, clave and 808 into the hats' triplets; the dry sounds share
// a gently compressed bus, so the style sits ~1.5 dB louder with lower peaks
addStyle("high-5", () => {
  const s: Style = { bpm: [66, 84, 75], swing: 25, dark: 30, chords: CHORDS, tracks: {} };
  // the dry bus: a gentle compressor (tape glue) takes the stacked
  // transients off before the lift; the room send gets no lift
  const bus = new Tone.Compressor({ threshold: -16, ratio: 3, attack: 0.003, release: 0.12 }).chain(new Tone.Volume(1), dark);
  const wet = new Tone.Volume(0).connect(room);
  const tape = new Tone.Distortion({ distortion: 0.15, wet: 0.35 }).connect(bus);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(bus);
  kick.volume.value = -9;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.012, decay: 0.9, sustain: 0.15, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.2, sustain: 1, baseFrequency: 1000, octaves: 0 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 1 }), new Tone.Filter(700, "lowpass"), new Tone.Volume(-4), bus);
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.22, sustain: 0 } })
    .chain(new Tone.Filter(1700, "bandpass"), new Tone.BitCrusher(6), new Tone.Filter(150, "highpass"), new Tone.Filter(3500, "lowpass"), wet);
  snare.volume.value = 0;
  const body = new Tone.MembraneSynth({ pitchDecay: 0.015, octaves: 1.5, envelope: { attack: 0.001, decay: 0.14, sustain: 0, release: 0.03 } }).connect(wet);
  body.volume.value = -11;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.045, sustain: 0 } })
    .chain(new Tone.Filter(2500, "highpass"), bus);
  hat.volume.value = -5;
  const cb = cowbell(tape);
  cb.bell.volume.value = -12;
  const clave = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 } }).connect(wet);
  clave.volume.value = -5;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 25 }, envelope: { attack: 1, decay: 0.5, sustain: 0.8, release: 2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(900, "lowpass"), tape);
  pad.volume.value = -16;
  const keys = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 0.8 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.FeedbackDelay("4n.", 0.3), wet);
  keys.volume.value = -10;
  const hiss = new Tone.Noise("pink").connect(new Tone.Filter(3000, "lowpass").connect(gate));
  hiss.volume.value = -40;
  hiss.sync().start(0);

  const up = (n: string, st: number) => Tone.Frequency(n).transpose(st).toNote();
  // sixteen bars: question (1–4), answer (5–8), then rest with two lone notes
  const KEYS = [
    ["0:0:0", "E4"], ["0:1:2", "C4"], ["0:3:0", "A3"], ["1:2:0", "B3"], ["2:0:0", "F4"], ["2:1:2", "D4"], ["2:3:0", "Bb3"], ["3:0:0", "G#3"], ["3:2:0", "B3"],
    ["4:0:0", "C4"], ["4:1:2", "E4"], ["4:3:0", "D4"], ["5:2:0", "C4"], ["6:0:0", "D4"], ["6:1:2", "F4"], ["6:3:0", "E4"], ["7:0:0", "B3"], ["7:2:0", "G#3"],
    ["10:0:0", "D4"], ["14:2:0", "E4"],
  ];
  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 2];
  const bars16 = Array.from({ length: 16 }, (_, b) => b);
  // snare on 2 and 4; two soft ghosts close bar 8, a soft roll closes bar 16
  const SNARE = [
    ...bars16.flatMap((b) => [[`${b}:1:0`, 0.9], [`${b}:3:0`, 0.9]]),
    ["7:3:2", 0.2], ["7:3:3", 0.25],
    ["15:3:1", 0.15], ["15:3:2", 0.2], ["15:3:2.5", 0.25], ["15:3:3", 0.3], ["15:3:3.5", 0.35],
  ];
  // cowbell: high-4's two-bar pattern in bars 1–8, one hit a bar in 9–16
  const COWBELL = bars16.flatMap((b) => (b < 8 ? (b % 2 ? [`${b}:0:2`, `${b}:2:3`] : [`${b}:0:2`, `${b}:3:2`]) : [`${b}:3:2`]).map((at) => [at, null]));
  const bar = [1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.5, 0.8];
  const HATS = [...bar, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, [0.4, 0.5], [0.6, 0.8], ...bar, 1, 0.4, 0.6, 1, 0.4, 0.6, 1, [0.4, 0.5], 0.6, [0.5, 0.6], [0.7, 0.8], 0.9];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("C2", "16n", t))),
    bass: track("808", steps(KICK, (t, v) => { const c = chordAt(s, t); bass.triggerAttackRelease(v === 2 ? c.fifth! : c.root, v === 2 ? "8n" : "4n", t); })),
    snare: track("Snare", loopBars<number>(16, (t, v) => { snare.triggerAttackRelease("16n", t, v); if (v > 0.5) body.triggerAttackRelease("D3", "32n", t); }, SNARE)),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "8t").start(0)),
    cowbell: track("Cowbell", loopBars<null>(16, (t) => cb.hit(t, 0.7), COWBELL)),
    clave: track("Clave", steps([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0], (t) => clave.triggerAttackRelease(2500, "32n", t, 0.6))),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(chordAt(s, t).notes!.map((n) => up(n, 12)), "1m", t, 0.5), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    keys: track("Keys", loopBars<string>(16, (t, n) => keys.triggerAttackRelease(n, "8n", t, 0.6), KEYS)),
    tape: { label: "Band", get mute() { return hiss.mute; }, set mute(v) { hiss.mute = v; } },
  };
  return s;
});
