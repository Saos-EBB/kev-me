// mantis: background beats after the beat of "Praying Mantis" by Reble
// (prod. Lifted, 2026): dark, sparse trap that leaves the heavy 808 room to
// rumble, a stuttering bass, cold pockets of silence and a menacing,
// underground mood. Five versions, each built on what the one before missed.
// Only the beat's character is taken: the melodic material here is our own,
// in G minor with the phrygian Ab for menace. Tempo and key are guesses (no
// public source names them).
import * as Tone from "tone";

import { addStyle, BAR, chordAt, dark, fourBars, room, steps, track, transport } from "../core";
import type { Style } from "../core";

const CHORDS = [
  { name: "Gm", notes: ["G3", "Bb3", "D4"], root: "G1" },
  { name: "Gm", notes: ["G3", "Bb3", "D4"], root: "G1" },
  { name: "Ab", notes: ["Ab3", "C4", "Eb4"], root: "Ab1" },
  { name: "D", notes: ["F#3", "A3", "D4"], root: "D2" },
];
const semis = (root: string, st: number) => Tone.Frequency(root).transpose(st).toFrequency();

// --- mantis 1: a straight trap reading -------------------------------------
// 72 bpm on a 16th grid (= 144 half time), kick and 808 together, clap on 2
// and 4, 8th hats with rolls, the 808 stutters into each bar's end, a cold
// bell motif with the b2.
addStyle("mantis-1", () => {
const m1: Style = { bpm: [64, 80, 72], swing: 0, dark: 30, chords: CHORDS, tracks: {} };
{
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 180, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.5, wet: 0.6 }), dark);
  bass.volume.value = -9;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0 } })
    .chain(new Tone.Filter(1600, "bandpass"), room);
  clap.volume.value = -6;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(8000, "highpass"), dark);
  hat.volume.value = -14;
  const bell = new Tone.FMSynth({ harmonicity: 3.01, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.3 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -18;

  const KICK = [
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  // [time, semitones over the root, length]; the 16ths at a bar's end are the stutter
  const BASS: [string, number, string][] = [
    ["0:0:0", 0, "2n"], ["0:2:2", 0, "8n"], ["0:3:2", 0, "16n"], ["0:3:3", 0, "16n"],
    ["1:0:0", 0, "4n."], ["1:1:3", 0, "8n"], ["1:2:2", 0, "4n"],
    ["2:0:0", 0, "2n"], ["2:2:2", 0, "8n"], ["2:3:2", 0, "16n"], ["2:3:3", 0, "16n"],
    ["3:0:0", 0, "4n."], ["3:1:3", 0, "8n"], ["3:3:0", 0, "16n"], ["3:3:1", 0, "16n"], ["3:3:2", 0, "16n"], ["3:3:3", 0, "16n"],
  ];
  const h = 0.5, H = 0.9;
  const HATS = [
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, h,
    H, 0, h, 0, H, 0, [h, h, h], 0, H, 0, h, 0, H, 0, [h, H], [h, H],
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, h,
    H, 0, h, 0, H, 0, h, 0, H, 0, [h, h, h], 0, [H, h], [H, h], [H, h, H], 0,
  ];
  // our own motif: G, the phrygian Ab, down to D and back
  const BELL = [["0:0:0", "G5"], ["0:1:2", "Ab5"], ["0:2:2", "D5"], ["2:0:0", "Eb5"], ["2:1:2", "D5"], ["3:0:0", "F#5"], ["3:2:0", "D5"]];
  m1.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("G1", "8n", t))),
    bass: track("808", fourBars<{ st: number; len: string }>((t, ev) => bass.triggerAttackRelease(semis(chordAt(m1, t).root, ev.st), ev.len, t),
      BASS.map(([time, st, len]) => ({ time, st, len })))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "16n").start(0)),
    bell: track("Glocke", fourBars<{ note: string }>((t, ev) => bell.triggerAttackRelease(ev.note, "8n", t, 0.7), BELL.map(([time, note]) => ({ time, note })))),
  };
}
return m1;
});

// --- mantis 2: pockets of silence ------------------------------------------
// The 808 gets grit that small speakers hear (a sine driven hard, then
// darkened), stutters in 32nds in the middle of bar 2, and bar 4 falls
// silent after beat 2: only the clap's room and the keys ring there. Quieter
// 8th hats with one roll, and dusty minor-second keys instead of the bell.
addStyle("mantis-2", () => {
const m2: Style = { bpm: [64, 80, 72], swing: 0, dark: 30, chords: CHORDS, tracks: {} };
{
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -7;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.15 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.8, baseFrequency: 300, octaves: 1.5 },
  }).chain(new Tone.Distortion({ distortion: 0.8, oversample: "4x" }), new Tone.Filter(700, "lowpass"), dark);
  bass.volume.value = -15;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(1400, "bandpass"), room);
  clap.volume.value = -3;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.025, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -18;
  // keys: a soft triangle, low-passed and slightly warped, like a worn sample
  const keys = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(1800, "lowpass"), room);
  keys.volume.value = -14;

  const KICK = [
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  // [time, semitones, length, velocity]; bar 2's 32nds are the stutter, bar 4 stops after beat 2
  const BASS: [string, number, string, number][] = [
    ["0:0:0", 0, "2n", 1], ["0:2:2", 0, "4n", 0.9],
    ["1:0:0", 0, "4n.", 1], ["1:2:0", 0, "32n", 0.9], ["1:2:0.5", 0, "32n", 0.7], ["1:2:1", 0, "32n", 0.8], ["1:2:1.5", 0, "32n", 0.6], ["1:2:2", 0, "4n", 0.9],
    ["2:0:0", 0, "2n", 1], ["2:2:2", 0, "4n", 0.9],
    ["3:0:0", 0, "8n.", 1], ["3:1:2", 0, "16n", 0.8],
  ];
  const h = 0.4, H = 0.8;
  const HATS = [
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0,
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, [h, h, h], [h, h, H],
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0,
    H, 0, h, 0, H, 0, h, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  // our own keys: a dyad, then a minor second that rubs
  const KEYS: [string, string[]][] = [
    ["0:0:0", ["G3", "D4"]], ["0:2:2", ["Ab4"]],
    ["1:1:2", ["G4"]],
    ["2:0:0", ["Ab3", "Eb4"]], ["2:2:2", ["D4"]],
    ["3:0:0", ["F#3", "C4"]], ["3:2:0", ["G4", "Ab4"]],
  ];
  m2.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("G1", "8n", t))),
    bass: track("808", fourBars<{ st: number; len: string; v: number }>((t, ev) => bass.triggerAttackRelease(semis(chordAt(m2, t).root, ev.st), ev.len, t, ev.v),
      BASS.map(([time, st, len, v]) => ({ time, st, len, v })))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "16n").start(0)),
    keys: track("Tasten", fourBars<string[]>((t, notes) => keys.triggerAttackRelease(notes, "4n", t, 0.6), KEYS)),
  };
}
return m2;
});

// --- mantis 3: a balanced mix, a cold room ---------------------------------
// Every part now reaches the ear: hats sit in the band the master low-pass
// leaves open, the clap loses its low rumble, the keys come up. A low pad
// drone fills the pocket with cold air instead of nothing, the drums get a
// little swing (underground, not quantized), and the 808 slides from the
// phrygian Ab down to G at the end of bar 3.
addStyle("mantis-3", () => {
const m3: Style = { bpm: [64, 80, 72], swing: 12, dark: 15, chords: CHORDS, tracks: {} };
{
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -7;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.15 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.8, baseFrequency: 300, octaves: 1.5 },
  }).chain(new Tone.Distortion({ distortion: 0.8, oversample: "4x" }), new Tone.Filter(700, "lowpass"), dark);
  bass.volume.value = -15;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(300, "highpass"), new Tone.Filter(1400, "bandpass"), room);
  clap.volume.value = 0;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.025, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 4200, Q: 1.2 }), dark);
  hat.volume.value = -16;
  const keys = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(1800, "lowpass"), room);
  keys.volume.value = -6;
  // cold air: a dark, slow pad on G and D, barely there
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 30 }, envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 } })
    .chain(new Tone.Filter(500, "lowpass"), room);
  pad.volume.value = -26;

  const KICK = [
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  // [time, semitones, length, velocity, glide to (semitones)]
  const BASS: [string, number, string, number, number?][] = [
    ["0:0:0", 0, "2n", 1], ["0:2:2", 0, "4n", 0.9],
    ["1:0:0", 0, "4n.", 1], ["1:2:0", 0, "32n", 0.9], ["1:2:0.5", 0, "32n", 0.7], ["1:2:1", 0, "32n", 0.8], ["1:2:1.5", 0, "32n", 0.6], ["1:2:2", 0, "4n", 0.9],
    ["2:0:0", 0, "2n", 1], ["2:2:2", 0, "4n", 0.9, -1],
    ["3:0:0", 0, "8n.", 1], ["3:1:2", 0, "16n", 0.8],
  ];
  const h = 0.4, H = 0.8;
  const HATS = [
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0,
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, [h, h, h], [h, h, H],
    H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0,
    H, 0, h, 0, H, 0, h, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ];
  const KEYS: [string, string[]][] = [
    ["0:0:0", ["G3", "D4"]], ["0:2:2", ["Ab4"]],
    ["1:1:2", ["G4"]],
    ["2:0:0", ["Ab3", "Eb4"]], ["2:2:2", ["D4"]],
    ["3:0:0", ["F#3", "C4"]], ["3:2:0", ["G4", "Ab4"]],
  ];
  m3.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("G1", "8n", t))),
    bass: track("808", fourBars<{ st: number; len: string; v: number; to?: number }>((t, ev) => {
      const root = chordAt(m3, t).root;
      bass.triggerAttackRelease(semis(root, ev.st), ev.len, t, ev.v);
      if (ev.to === undefined) return;
      const len = Tone.Time(ev.len).toSeconds();
      bass.frequency.exponentialRampTo(semis(root, ev.to), len * 0.5, t + len * 0.4);
    }, BASS.map(([time, st, len, v, to]) => ({ time, st, len, v, to })))),
    clap: track("Clap", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "16n").start(0)),
    keys: track("Tasten", fourBars<string[]>((t, notes) => keys.triggerAttackRelease(notes, "4n", t, 0.6), KEYS)),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(["G2", "D3"], "4m", t, 0.6), [["0:0:0", null]])),
  };
}
return m3;
});

// --- mantis 4: eight bars, call and answer ---------------------------------
// The loop doubles to 8 bars so it repeats half as often: the second half
// moves to Cm in bar 6, stutters the 808 somewhere else, answers the keys
// with other notes, and its pocket in bar 8 is longer (the clap's last hit
// drops too). The clap gets its body back, the hats come up a little.
const eightBars = <T,>(cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = "8m";
  return p;
};
const CHORDS8 = [...CHORDS, CHORDS[0], { name: "Cm", notes: ["C4", "Eb4", "G4"], root: "C2" }, CHORDS[2], CHORDS[3]];
addStyle("mantis-4", () => {
const m4: Style = { bpm: [64, 80, 72], swing: 12, dark: 15, chords: CHORDS8, tracks: {} };
{
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -7;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.15 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.8, baseFrequency: 300, octaves: 1.5 },
  }).chain(new Tone.Distortion({ distortion: 0.8, oversample: "4x" }), new Tone.Filter(700, "lowpass"), dark);
  bass.volume.value = -15;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(180, "highpass"), new Tone.Filter(1400, "bandpass"), room);
  clap.volume.value = 12;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.025, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 4200, Q: 1.2 }), dark);
  hat.volume.value = -9;
  const keys = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(1800, "lowpass"), room);
  keys.volume.value = -6;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 30 }, envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 } })
    .chain(new Tone.Filter(500, "lowpass"), room);
  pad.volume.value = -24;

  const o = 0;
  const KICK = [
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, o, o, 1, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, 1, o, o, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, 1, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o,
  ];
  const CLAP = [o, o, o, o, 1, o, o, o, o, o, o, o, 1, o, o, o];
  const BASS: [string, number, string, number, number?][] = [
    ["0:0:0", 0, "2n", 1], ["0:2:2", 0, "4n", 0.9],
    ["1:0:0", 0, "4n.", 1], ["1:2:0", 0, "32n", 0.9], ["1:2:0.5", 0, "32n", 0.7], ["1:2:1", 0, "32n", 0.8], ["1:2:1.5", 0, "32n", 0.6], ["1:2:2", 0, "4n", 0.9],
    ["2:0:0", 0, "2n", 1], ["2:2:2", 0, "4n", 0.9, -1],
    ["3:0:0", 0, "8n.", 1], ["3:1:2", 0, "16n", 0.8],
    ["4:0:0", 0, "2n.", 1],
    ["5:0:0", 0, "4n", 1], ["5:1:2", 0, "8n", 0.8], ["5:3:0", 0, "32n", 0.8], ["5:3:0.5", 0, "32n", 0.6], ["5:3:1", 0, "32n", 0.7], ["5:3:1.5", 0, "32n", 0.5], ["5:3:2", 0, "8n", 0.9],
    ["6:0:0", 0, "2n", 1], ["6:2:2", 0, "4n", 0.9],
    ["7:0:0", 0, "4n", 1, -7],
  ];
  const h = 0.4, H = 0.8;
  const HATS = [
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, [h, h, h], [h, h, H],
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, o, o, o, o, o, o, o, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, [h, h], [h, H],
    H, o, h, o, o, o, o, o, o, o, o, o, o, o, o, o,
  ];
  const KEYS: [string, string[]][] = [
    ["0:0:0", ["G3", "D4"]], ["0:2:2", ["Ab4"]],
    ["1:1:2", ["G4"]],
    ["2:0:0", ["Ab3", "Eb4"]], ["2:2:2", ["D4"]],
    ["3:0:0", ["F#3", "C4"]], ["3:2:0", ["G4", "Ab4"]],
    ["4:0:0", ["G3", "Bb3"]], ["4:3:0", ["D4"]],
    ["5:0:0", ["C4", "Eb4"]], ["5:2:2", ["Bb3"]],
    ["6:0:0", ["Ab3", "C4"]], ["6:1:2", ["G4"]],
    ["7:0:0", ["F#3", "A3"]], ["7:2:0", ["Ab4"]],
  ];
  m4.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("G1", "8n", t))),
    bass: track("808", eightBars<{ st: number; len: string; v: number; to?: number }>((t, ev) => {
      const root = chordAt(m4, t).root;
      bass.triggerAttackRelease(semis(root, ev.st), ev.len, t, ev.v);
      if (ev.to === undefined) return;
      const len = Tone.Time(ev.len).toSeconds();
      bass.frequency.exponentialRampTo(semis(root, ev.to), len * 0.5, t + len * 0.4);
    }, BASS.map(([time, st, len, v, to]) => ({ time, st, len, v, to })))),
    // clap on 2 and 4, but bar 8 keeps only its first
    clap: track("Clap", steps([...Array(7).fill(CLAP).flat(), ...CLAP.slice(0, 8), ...Array(8).fill(o)], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "16n").start(0)),
    keys: track("Tasten", eightBars<string[]>((t, notes) => keys.triggerAttackRelease(notes, "4n", t, 0.6), KEYS)),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(["G2", "D3"], "4m", t, 0.6), [["0:0:0", null]])),
  };
}
return m4;
});

// --- mantis 5: a slow breath over 16 bars ----------------------------------
// Built for minutes of reading: the 8 bars of mantis 4 play twice, but the
// second pass breathes out (hats only on the beat, the keys only answer, no
// hat rolls), while the pad's low-pass opens and closes once over all 16
// bars. Now and then (one chance in three per 4 bars) the 808 stutters at a
// bar's end: the mantis twitches, at random, so no two passes match.
// The low end steps back a little, the keys and pad forward, and the whole
// mix sits a little higher than mantis 4.
addStyle("mantis-5", () => {
const m5: Style = { bpm: [64, 80, 72], swing: 12, dark: 15, chords: CHORDS8, tracks: {} };
{
  const sixteenBars = <T,>(cb: (t: number, ev: T) => void, events: any[]) => {
    const p = new Tone.Part(cb as any, events).start(0);
    p.loop = true;
    p.loopEnd = "16m";
    return p;
  };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 5, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -5;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.15 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.8, baseFrequency: 300, octaves: 1.5 },
  }).chain(new Tone.Distortion({ distortion: 0.8, oversample: "4x" }), new Tone.Filter(700, "lowpass"), dark);
  bass.volume.value = -14;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(180, "highpass"), new Tone.Filter(1400, "bandpass"), room);
  clap.volume.value = 13;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.025, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 4200, Q: 1.2 }), dark);
  hat.volume.value = -7;
  const keys = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.2 } })
    .chain(new Tone.Vibrato(0.4, 0.06), new Tone.Filter(1800, "lowpass"), room);
  keys.volume.value = -2;
  const padFilter = new Tone.Filter(450, "lowpass").connect(room);
  new Tone.LFO({ frequency: "16m", min: 350, max: 1000, phase: 270 }).connect(padFilter.frequency).sync().start(0);
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 30 }, envelope: { attack: 2, decay: 1, sustain: 0.8, release: 3 } })
    .connect(padFilter);
  pad.volume.value = -19;

  const o = 0;
  const KICK = [
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, o, o, 1, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, 1, o, o, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, 1, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, 1, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o,
    1, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o,
  ];
  const CLAP = [o, o, o, o, 1, o, o, o, o, o, o, o, 1, o, o, o];
  const BASS: [string, number, string, number, number?][] = [
    ["0:0:0", 0, "2n", 1], ["0:2:2", 0, "4n", 0.9],
    ["1:0:0", 0, "4n.", 1], ["1:2:0", 0, "32n", 0.9], ["1:2:0.5", 0, "32n", 0.7], ["1:2:1", 0, "32n", 0.8], ["1:2:1.5", 0, "32n", 0.6], ["1:2:2", 0, "4n", 0.9],
    ["2:0:0", 0, "2n", 1], ["2:2:2", 0, "4n", 0.9, -1],
    ["3:0:0", 0, "8n.", 1], ["3:1:2", 0, "16n", 0.8],
    ["4:0:0", 0, "2n.", 1],
    ["5:0:0", 0, "4n", 1], ["5:1:2", 0, "8n", 0.8], ["5:3:0", 0, "32n", 0.8], ["5:3:0.5", 0, "32n", 0.6], ["5:3:1", 0, "32n", 0.7], ["5:3:1.5", 0, "32n", 0.5], ["5:3:2", 0, "8n", 0.9],
    ["6:0:0", 0, "2n", 1], ["6:2:2", 0, "4n", 0.9],
    ["7:0:0", 0, "4n", 1, -7],
  ];
  const h = 0.4, H = 0.8;
  // first pass: the 8th hats of mantis 4; second pass: only on the beat, no rolls
  const HATS = [
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, [h, h, h], [h, h, H],
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, o, o, o, o, o, o, o, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, h, o,
    H, o, h, o, H, o, h, o, H, o, h, o, H, o, [h, h], [h, H],
    H, o, h, o, o, o, o, o, o, o, o, o, o, o, o, o,
    ...[0, 1, 2, 3, 4, 5, 6].flatMap(() => [h, o, o, o, H, o, o, o, h, o, o, o, H, o, o, o]),
    h, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o,
  ];
  // first pass: the call and answer of mantis 4; second pass: only the answers
  const KEYS: [string, string[]][] = [
    ["0:0:0", ["G3", "D4"]], ["0:2:2", ["Ab4"]],
    ["1:1:2", ["G4"]],
    ["2:0:0", ["Ab3", "Eb4"]], ["2:2:2", ["D4"]],
    ["3:0:0", ["F#3", "C4"]], ["3:2:0", ["G4", "Ab4"]],
    ["4:0:0", ["G3", "Bb3"]], ["4:3:0", ["D4"]],
    ["5:0:0", ["C4", "Eb4"]], ["5:2:2", ["Bb3"]],
    ["6:0:0", ["Ab3", "C4"]], ["6:1:2", ["G4"]],
    ["7:0:0", ["F#3", "A3"]], ["7:2:0", ["Ab4"]],
    ["8:0:0", ["G3", "D4"]],
    ["10:2:2", ["D4"]],
    ["11:2:0", ["G4", "Ab4"]],
    ["13:0:0", ["C4", "Eb4"]],
    ["15:0:0", ["F#3", "A3"]], ["15:2:0", ["Ab4"]],
  ];
  const bassPart = eightBars<{ st: number; len: string; v: number; to?: number }>((t, ev) => {
    const root = chordAt(m5, t).root;
    bass.triggerAttackRelease(semis(root, ev.st), ev.len, t, ev.v);
    if (ev.to === undefined) return;
    const len = Tone.Time(ev.len).toSeconds();
    bass.frequency.exponentialRampTo(semis(root, ev.to), len * 0.5, t + len * 0.4);
  }, BASS.map(([time, st, len, v, to]) => ({ time, st, len, v, to })));
  // the twitch: at the end of bars 1 and 3 of every 4, one chance in three
  // (not in bar 3 of 8, where the 808 glides)
  const twitch = new Tone.Loop((t) => {
    if (Math.random() > 0.33 || Math.floor(transport.getTicksAtTime(t) / BAR) % 8 === 2) return;
    const s = Tone.Time("32n").toSeconds();
    const root = semis(chordAt(m5, t).root, 0);
    [0.7, 0.5, 0.6].forEach((v, i) => bass.triggerAttackRelease(root, "32n", t + i * s, v));
  }, "2m").start("0:3:2");
  m5.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("G1", "8n", t))),
    bass: { label: "808", get mute() { return bassPart.mute; }, set mute(v) { bassPart.mute = v; twitch.mute = v; } },
    clap: track("Clap", steps([...Array(7).fill(CLAP).flat(), ...CLAP.slice(0, 8), ...Array(8).fill(o)], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, HATS, "16n").start(0)),
    keys: track("Tasten", sixteenBars<string[]>((t, notes) => keys.triggerAttackRelease(notes, "4n", t, 0.6), KEYS)),
    pad: track("Fläche", fourBars<null>((t) => pad.triggerAttackRelease(["G2", "D3"], "4m", t, 0.6), [["0:0:0", null]])),
  };
}
return m5;
});
