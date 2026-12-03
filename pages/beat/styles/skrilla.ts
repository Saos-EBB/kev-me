// skrilla: five tries at a background beat with the drive of Kodak Black's
// "Skrilla" (2014/15, Heart of the Projects era, South Florida street rap):
// 145 bpm played in half time (the clap on beat 3), D minor, a gritty 808
// that bounces with the kick and slides, short kick, background hats with
// triplet rolls, keys on top. Only the beat's character: the chords are a
// common i–VI–VII move and every melodic line here is written for this file.
// 1 is the plain sketch; each next one fixes what the measurements of the
// last one showed.
//
// The styles start at 144, not 145: picking a style ramps the tempo to its
// start value, and a ramp from 145 to 145 (one skrilla button after
// another, or the same one twice) hangs Tone's tick maths and freezes the
// page. 144 (and 140, 72, …) do not.
import * as Tone from "tone";

import { addStyle, chordAt, dark, room, steps, track } from "../core";
import type { Chord, Style } from "../core";

// D minor, 8 bars: Dm – Bb – C – Dm, Dm – Bb – G – C (G major: a dorian lift)
const CHORDS: Chord[] = [
  { name: "Dm", root: "D2", notes: ["D3", "F3", "A3"] },
  { name: "B♭", root: "Bb1", notes: ["D3", "F3", "Bb3"] },
  { name: "C", root: "C2", notes: ["E3", "G3", "C4"] },
  { name: "Dm", root: "D2", notes: ["D3", "F3", "A3"] },
  { name: "Dm", root: "D2", notes: ["D3", "F3", "A3"] },
  { name: "B♭", root: "Bb1", notes: ["D3", "F3", "Bb3"] },
  { name: "G", root: "G1", notes: ["D3", "G3", "B3"] },
  { name: "C", root: "C2", notes: ["E3", "G3", "C4"] },
];

// like fourBars, but the loop is n bars long
const bars = <T,>(n: number, cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = `${n}m`;
  return p;
};
const st = (note: string, semis: number) => Tone.Frequency(note).transpose(semis).toFrequency();

// the patterns of 1 and 2 (half time: kick on 1, clap on 3)
const K = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
// 808: [time, semitones over the root, length, glide to (semitones)]
type Bass = [string, number, string, number?];
const BASS: Bass[] = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => [
  [`${b}:0:0`, 0, "4n."], [`${b}:1:3`, 0, "8n"], [`${b}:2:2`, 0, "4n"],
  ...(b % 4 === 3 ? [[`${b}:3:2`, 12, "8n", 0]] : []),
] as Bass[]);
// hats in 8ths, a triplet roll at the end of every 4th bar
const H = [1, 0, 0.6, 0, 1, 0, 0.6, 0, 1, 0, 0.6, 0, 1, 0, 0.6, 0];
const HR = [1, 0, 0.6, 0, 1, 0, 0.6, 0, 1, 0, 0.6, 0, [0.6, 0.7, 0.8], 0, [0.6, 0.8, 1], 0];
// own motif: falls through the chord, answers itself a step lower
const KEYS = [
  ["0:0:0", "A4", "8n"], ["0:0:2", "F4", "8n"], ["0:1:2", "D4", "8n"], ["0:3:0", "E4", "8n"],
  ["1:0:0", "F4", "4n"], ["1:2:0", "D4", "8n"], ["1:2:2", "Bb3", "4n"],
  ["2:0:0", "G4", "8n"], ["2:0:2", "E4", "8n"], ["2:1:2", "C4", "8n"], ["2:3:0", "E4", "8n"],
  ["3:0:0", "D4", "2n"],
];

// --- 1: the sketch -----------------------------------------------------------
// everything the research named, at face value: half-time drums, an 808 on
// the kick, 8th hats with a roll, a piano motif and a pad
addStyle("skrilla-1", () => {
  const s: Style = { bpm: [130, 155, 144], swing: 0, dark: 20, chords: CHORDS, tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.2 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.6 }), dark);
  bass.volume.value = -8;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 } })
    .chain(new Tone.Filter(1600, "bandpass"), room);
  clap.volume.value = -4;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(8000, "highpass"), dark);
  hat.volume.value = -12;
  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2, modulationIndex: 3,
    envelope: { attack: 0.003, decay: 0.8, sustain: 0.1, release: 0.6 },
    modulationEnvelope: { attack: 0.002, decay: 0.3, sustain: 0, release: 0.3 },
  }).chain(new Tone.FeedbackDelay("8n.", 0.25), room);
  keys.volume.value = -14;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.5, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(800, "lowpass"), room);
  pad.volume.value = -26;

  s.tracks = {
    kick: track("Kick", steps(K, (t) => kick.triggerAttackRelease("D1", "8n", t))),
    bass: track("808", bars<Bass>(8, (t, [, n, len, to]) => {
      const root = chordAt(s, t).root;
      bass.triggerAttackRelease(st(root, n), len, t);
      if (to !== undefined) bass.frequency.exponentialRampTo(st(root, to), 0.08, t + 0.05);
    }, BASS.map((ev) => [ev[0], ev]))),
    clap: track("Clap", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => clap.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, [...H, ...H, ...H, ...HR], "16n").start(0)),
    keys: track("Keys", bars<string[]>(4, (t, [, note, len]) => keys.triggerAttackRelease(note, len, t, 0.7), KEYS.map((ev) => [ev[0], ev]))),
    pad: track("Fläche", bars<null>(1, (t) => pad.triggerAttackRelease(chordAt(s, t).notes!, "1m", t, 0.5), [["0:0:0", null]])),
  };
  return s;
});

// --- 2: balance --------------------------------------------------------------
// 1 was nearly all 808 (808 -14 dB RMS, clap -47, keys -43, hats -58): on a
// laptop speaker only a hum would have been left. Here the 808 is quieter
// and driven harder, so its overtones carry it on small speakers; kick,
// clap, hats and keys come up to sit within reach of it.
addStyle("skrilla-2", () => {
  const s: Style = { bpm: [130, 155, 144], swing: 0, dark: 20, chords: CHORDS, tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 6, envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.04 } }).connect(dark);
  kick.volume.value = -2;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.0, sustain: 0.35, release: 0.15 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 300, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.7, oversample: "2x" }), new Tone.Filter(1400, "lowpass"), dark);
  bass.volume.value = -15;
  // clap: two noise bursts a hair apart, like hands that don't quite meet
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 1500, Q: 1.2 }), room);
  clap.volume.value = 4;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -6;
  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3, modulationIndex: 2.5,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0.05, release: 0.5 },
    modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 },
  }).chain(new Tone.FeedbackDelay("8n.", 0.2), room);
  keys.volume.value = -6;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.5, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(900, "lowpass"), room);
  pad.volume.value = -24;

  s.tracks = {
    kick: track("Kick", steps(K, (t) => kick.triggerAttackRelease("E1", "8n", t))),
    bass: track("808", bars<Bass>(8, (t, [, n, len, to]) => {
      const root = chordAt(s, t).root;
      bass.triggerAttackRelease(st(root, n), len, t);
      if (to !== undefined) bass.frequency.exponentialRampTo(st(root, to), 0.08, t + 0.05);
    }, BASS.map((ev) => [ev[0], ev]))),
    clap: track("Clap", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => {
      clap.triggerAttackRelease("32n", t, 0.6);
      clap.triggerAttackRelease("16n", t + 0.012);
    })),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); }, [...H, ...H, ...H, ...HR], "16n").start(0)),
    keys: track("Keys", bars<string[]>(4, (t, [, note, len]) => keys.triggerAttackRelease(note, len, t, 0.7), KEYS.map((ev) => [ev[0], ev]))),
    pad: track("Fläche", bars<null>(1, (t) => pad.triggerAttackRelease(chordAt(s, t).notes!, "1m", t, 0.5), [["0:0:0", null]])),
  };
  return s;
});

// --- 3: bounce and breath ------------------------------------------------------
// 2 balanced the parts but was the same bar over and over: kick and 808 on
// the same three spots, the keys' 4-bar motif on loop, a loud clap (peak
// -7 dB). Here the kick and the 808 bounce (1, the "and" before the clap,
// after it) and change every 4th bar; the keys play 8 bars, then rest for
// 8 with a single answering note, so the ear gets a break; hats move in
// velocity; clap 3 dB down.
addStyle("skrilla-3", () => {
  const s: Style = { bpm: [130, 155, 144], swing: 0, dark: 25, chords: CHORDS, tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 6, envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.04 } }).connect(dark);
  kick.volume.value = -2;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.0, sustain: 0.35, release: 0.12 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 300, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.7, oversample: "2x" }), new Tone.Filter(1400, "lowpass"), dark);
  bass.volume.value = -15;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 1500, Q: 1.2 }), room);
  clap.volume.value = 1;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -7;
  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3, modulationIndex: 2.5,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0.05, release: 0.5 },
    modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 },
  }).chain(new Tone.Filter(2600, "lowpass"), new Tone.FeedbackDelay("8n.", 0.2), room);
  keys.volume.value = -6;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.5, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(800, "lowpass"), room);
  pad.volume.value = -23;

  // kick: 1, the 16th before the clap's "and", after the clap; bar 4 turns around
  const KA = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
  const KB = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
  // 808 on the kicks; bar 4 jumps an octave and falls back, bar 8 walks up the fifth
  const B3: Bass[] = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => (b % 4 === 3
    ? [[`${b}:0:0`, 0, "4n."], [`${b}:2:2`, 0, "8n"], [`${b}:3:1`, b === 7 ? 7 : 12, "8n", b === 7 ? 12 : 0]]
    : [[`${b}:0:0`, 0, "4n"], [`${b}:1:2`, 0, "8n"], [`${b}:2:2`, 0, "4n."]]) as Bass[]);
  // hats: 8ths, the off-8ths softer, a triplet roll only once in 8 bars
  const h = (v: number) => [v, 0, v * 0.55, 0];
  const HB = [...h(1), ...h(0.85), ...h(1), ...h(0.8)];
  const HR3 = [...h(1), ...h(0.85), ...h(1), [0.5, 0.6, 0.7], 0, [0.6, 0.75, 0.9], 0];
  // keys: own 8-bar line, then 8 bars nearly empty
  const KEYS3 = [
    ["0:0:0", "A4", "8n"], ["0:0:2", "F4", "8n"], ["0:1:2", "D4", "8n"], ["0:3:0", "E4", "8n"],
    ["1:0:0", "F4", "4n"], ["1:2:0", "D4", "8n"], ["1:2:2", "Bb3", "4n"],
    ["2:0:0", "G4", "8n"], ["2:0:2", "E4", "8n"], ["2:1:2", "C4", "8n"], ["2:3:0", "E4", "8n"],
    ["3:0:0", "D4", "2n"],
    ["4:0:0", "A4", "8n"], ["4:0:2", "F4", "8n"], ["4:1:2", "D4", "8n"], ["4:3:0", "A4", "8n"],
    ["5:0:0", "Bb4", "4n"], ["5:2:0", "F4", "8n"], ["5:2:2", "D4", "4n"],
    ["6:0:0", "B4", "8n"], ["6:0:2", "G4", "8n"], ["6:1:2", "D4", "8n"], ["6:3:0", "G4", "8n"],
    ["7:0:0", "E4", "4n."], ["7:2:0", "C4", "4n"],
    ["9:2:0", "A4", "4n"], ["13:2:0", "F4", "4n"],
  ];
  s.tracks = {
    kick: track("Kick", steps([...KA, ...KA, ...KA, ...KB], (t) => kick.triggerAttackRelease("E1", "8n", t))),
    bass: track("808", bars<Bass>(8, (t, [, n, len, to]) => {
      const root = chordAt(s, t).root;
      bass.triggerAttackRelease(st(root, n), len, t);
      if (to !== undefined) bass.frequency.exponentialRampTo(st(root, to), 0.08, t + 0.06);
    }, B3.map((ev) => [ev[0], ev]))),
    clap: track("Clap", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => {
      clap.triggerAttackRelease("32n", t, 0.6);
      clap.triggerAttackRelease("16n", t + 0.012);
    })),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); },
      [...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HR3], "16n").start(0)),
    keys: track("Keys", bars<string[]>(16, (t, [, note, len]) => keys.triggerAttackRelease(note, len, t, 0.7), KEYS3.map((ev) => [ev[0], ev]))),
    pad: track("Fläche", bars<null>(1, (t) => pad.triggerAttackRelease(chordAt(s, t).notes!, "1m", t, 0.5), [["0:0:0", null]])),
  };
  return s;
});

// --- 4: headroom and menace ----------------------------------------------------
// 3 bounced and breathed, but where kick and 808 land together the master
// peaked at -0.3 dB (the limiter had to work) and the 8 bars without keys
// had nothing on top. Here the kick ducks the 808 for a moment (sidechain)
// and is 3 dB lower, and a cold, quiet bell (own notes) answers in the keys'
// rest: the dark edge the track has, without a hook to listen to.
addStyle("skrilla-4", () => {
  const s: Style = { bpm: [130, 155, 144], swing: 0, dark: 25, chords: CHORDS, tracks: {} };
  const duck = new Tone.Gain(1).connect(dark);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 6, envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.04 } }).connect(dark);
  kick.volume.value = -5;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.0, sustain: 0.35, release: 0.12 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 300, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.7, oversample: "2x" }), new Tone.Filter(1400, "lowpass"), duck);
  bass.volume.value = -14;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 1500, Q: 1.2 }), room);
  clap.volume.value = 0;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -5;
  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3, modulationIndex: 2.5,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0.05, release: 0.5 },
    modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 },
  }).chain(new Tone.Filter(2600, "lowpass"), new Tone.FeedbackDelay("8n.", 0.2), room);
  keys.volume.value = -6;
  // bell: inharmonic FM, soft attack of the modulator, long delay
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.01, modulationIndex: 5,
    envelope: { attack: 0.004, decay: 1.4, sustain: 0, release: 1.2 },
    modulationEnvelope: { attack: 0.01, decay: 0.4, sustain: 0, release: 0.4 },
  }).chain(new Tone.Filter(3200, "lowpass"), new Tone.FeedbackDelay("4n.", 0.3), room);
  bell.volume.value = -17;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.5, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(800, "lowpass"), room);
  pad.volume.value = -23;

  const KA = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
  const KB = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
  const B4: Bass[] = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => (b % 4 === 3
    ? [[`${b}:0:0`, 0, "4n."], [`${b}:2:2`, 0, "8n"], [`${b}:3:1`, b === 7 ? 7 : 12, "8n", b === 7 ? 12 : 0]]
    : [[`${b}:0:0`, 0, "4n"], [`${b}:1:2`, 0, "8n"], [`${b}:2:2`, 0, "4n."]]) as Bass[]);
  const h = (v: number) => [v, 0, v * 0.55, 0];
  const HB = [...h(1), ...h(0.85), ...h(1), ...h(0.8)];
  const HR4 = [...h(1), ...h(0.85), ...h(1), [0.5, 0.6, 0.7], 0, [0.6, 0.75, 0.9], 0];
  const KEYS4 = [
    ["0:0:0", "A4", "8n"], ["0:0:2", "F4", "8n"], ["0:1:2", "D4", "8n"], ["0:3:0", "E4", "8n"],
    ["1:0:0", "F4", "4n"], ["1:2:0", "D4", "8n"], ["1:2:2", "Bb3", "4n"],
    ["2:0:0", "G4", "8n"], ["2:0:2", "E4", "8n"], ["2:1:2", "C4", "8n"], ["2:3:0", "E4", "8n"],
    ["3:0:0", "D4", "2n"],
    ["4:0:0", "A4", "8n"], ["4:0:2", "F4", "8n"], ["4:1:2", "D4", "8n"], ["4:3:0", "A4", "8n"],
    ["5:0:0", "Bb4", "4n"], ["5:2:0", "F4", "8n"], ["5:2:2", "D4", "4n"],
    ["6:0:0", "B4", "8n"], ["6:0:2", "G4", "8n"], ["6:1:2", "D4", "8n"], ["6:3:0", "G4", "8n"],
    ["7:0:0", "E4", "4n."], ["7:2:0", "C4", "4n"],
  ];
  // bell, bars 9–16 only: three high notes every two bars, never a tune
  const BELL4 = [
    ["8:0:0", "D6"], ["8:1:2", "A5"], ["9:2:0", "F5"],
    ["10:0:0", "C6"], ["10:1:2", "G5"], ["11:2:0", "E5"],
    ["12:0:0", "D6"], ["12:1:2", "A5"], ["13:2:0", "F5"],
    ["14:0:0", "B5"], ["14:1:2", "G5"], ["15:2:0", "E5"],
  ];
  s.tracks = {
    kick: track("Kick", steps([...KA, ...KA, ...KA, ...KB], (t) => {
      kick.triggerAttackRelease("E1", "8n", t);
      duck.gain.cancelScheduledValues(t).setValueAtTime(0.4, t).linearRampToValueAtTime(1, t + 0.1);
    })),
    bass: track("808", bars<Bass>(8, (t, [, n, len, to]) => {
      const root = chordAt(s, t).root;
      bass.triggerAttackRelease(st(root, n), len, t);
      if (to !== undefined) bass.frequency.exponentialRampTo(st(root, to), 0.08, t + 0.06);
    }, B4.map((ev) => [ev[0], ev]))),
    clap: track("Clap", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => {
      clap.triggerAttackRelease("32n", t, 0.6);
      clap.triggerAttackRelease("16n", t + 0.012);
    })),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, v); },
      [...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HR4], "16n").start(0)),
    keys: track("Keys", bars<string[]>(16, (t, [, note, len]) => keys.triggerAttackRelease(note, len, t, 0.7), KEYS4.map((ev) => [ev[0], ev]))),
    bell: track("Glocke", bars<string[]>(16, (t, [, note]) => bell.triggerAttackRelease(note, "8n", t, 0.6), BELL4.map((ev) => [ev[0], ev]))),
    pad: track("Fläche", bars<null>(1, (t) => pad.triggerAttackRelease(chordAt(s, t).notes!, "1m", t, 0.5), [["0:0:0", null]])),
  };
  return s;
});

// --- 5: a longer form -----------------------------------------------------------
// 4 had headroom (peak -5 dB) and a balanced mix, but the bell sat 13 dB
// under the keys (barely there) and the whole thing came round every 16
// bars (26 s), every hat at the same strength. Here the form is 32 bars
// (53 s): keys, bell, keys an octave lower and sparser, then 8 bars where the
// hats thin to quarters and only the bell's last note rings, a breather before
// the loop starts over; hats vary a little in strength; bell up 5 dB.
addStyle("skrilla-5", () => {
  const s: Style = { bpm: [130, 155, 144], swing: 0, dark: 25, chords: CHORDS, tracks: {} };
  const duck = new Tone.Gain(1).connect(dark);
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 6, envelope: { attack: 0.001, decay: 0.16, sustain: 0, release: 0.04 } }).connect(dark);
  kick.volume.value = -5;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.0, sustain: 0.35, release: 0.12 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 300, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.7, oversample: "2x" }), new Tone.Filter(1400, "lowpass"), duck);
  bass.volume.value = -14;
  const clap = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter({ type: "bandpass", frequency: 1500, Q: 1.2 }), room);
  clap.volume.value = 0;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(7000, "highpass"), dark);
  hat.volume.value = -5;
  const keys = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3, modulationIndex: 2.5,
    envelope: { attack: 0.002, decay: 0.7, sustain: 0.05, release: 0.5 },
    modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 },
  }).chain(new Tone.Filter(2600, "lowpass"), new Tone.FeedbackDelay("8n.", 0.2), room);
  keys.volume.value = -6;
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.01, modulationIndex: 5,
    envelope: { attack: 0.004, decay: 1.4, sustain: 0, release: 1.2 },
    modulationEnvelope: { attack: 0.01, decay: 0.4, sustain: 0, release: 0.4 },
  }).chain(new Tone.Filter(3200, "lowpass"), new Tone.FeedbackDelay("4n.", 0.3), room);
  bell.volume.value = -12;
  const pad = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.5, decay: 0.5, sustain: 0.7, release: 1.5 } })
    .chain(new Tone.Filter(800, "lowpass"), room);
  pad.volume.value = -23;

  const KA = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
  const KB = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
  const B5: Bass[] = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((b) => (b % 4 === 3
    ? [[`${b}:0:0`, 0, "4n."], [`${b}:2:2`, 0, "8n"], [`${b}:3:1`, b === 7 ? 7 : 12, "8n", b === 7 ? 12 : 0]]
    : [[`${b}:0:0`, 0, "4n"], [`${b}:1:2`, 0, "8n"], [`${b}:2:2`, 0, "4n."]]) as Bass[]);
  // hats: 24 bars of 8ths (a roll every 8th bar), then 8 bars of quarters
  const h = (v: number) => [v, 0, v * 0.55, 0];
  const HB = [...h(1), ...h(0.85), ...h(1), ...h(0.8)];
  const HR = [...h(1), ...h(0.85), ...h(1), [0.5, 0.6, 0.7], 0, [0.6, 0.75, 0.9], 0];
  const Q = [0.8, 0, 0, 0, 0.6, 0, 0, 0, 0.8, 0, 0, 0, 0.6, 0, 0, 0];
  const eight = [...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HB, ...HR];
  const HATS5 = [...eight, ...eight, ...eight, ...Q, ...Q, ...Q, ...Q, ...Q, ...Q, ...Q, ...HR];
  const LINE = [
    ["0:0:0", "A4", "8n"], ["0:0:2", "F4", "8n"], ["0:1:2", "D4", "8n"], ["0:3:0", "E4", "8n"],
    ["1:0:0", "F4", "4n"], ["1:2:0", "D4", "8n"], ["1:2:2", "Bb3", "4n"],
    ["2:0:0", "G4", "8n"], ["2:0:2", "E4", "8n"], ["2:1:2", "C4", "8n"], ["2:3:0", "E4", "8n"],
    ["3:0:0", "D4", "2n"],
    ["4:0:0", "A4", "8n"], ["4:0:2", "F4", "8n"], ["4:1:2", "D4", "8n"], ["4:3:0", "A4", "8n"],
    ["5:0:0", "Bb4", "4n"], ["5:2:0", "F4", "8n"], ["5:2:2", "D4", "4n"],
    ["6:0:0", "B4", "8n"], ["6:0:2", "G4", "8n"], ["6:1:2", "D4", "8n"], ["6:3:0", "G4", "8n"],
    ["7:0:0", "E4", "4n."], ["7:2:0", "C4", "4n"],
  ];
  // bars 17–24: the same line an octave lower, only the notes on the beat
  const low = LINE.filter(([at]) => at.endsWith(":0")).map(([at, n, len]) => {
    const [b, q] = at.split(":");
    return [`${Number(b) + 16}:${q}:0`, Tone.Frequency(n).transpose(-12).toNote(), len];
  });
  const KEYS5 = [...LINE, ...low];
  const BELL5 = [
    ["8:0:0", "D6"], ["8:1:2", "A5"], ["9:2:0", "F5"],
    ["10:0:0", "C6"], ["10:1:2", "G5"], ["11:2:0", "E5"],
    ["12:0:0", "D6"], ["12:1:2", "A5"], ["13:2:0", "F5"],
    ["14:0:0", "B5"], ["14:1:2", "G5"], ["15:2:0", "E5"],
    ["24:0:0", "A5"], ["28:0:0", "F5"],
  ];
  // a little life in the hats: each hit 0–15 % softer at random
  const jitter = (v: number) => v * (0.85 + 0.15 * Math.random());
  s.tracks = {
    kick: track("Kick", steps([...KA, ...KA, ...KA, ...KB], (t) => {
      kick.triggerAttackRelease("E1", "8n", t);
      duck.gain.cancelScheduledValues(t).setValueAtTime(0.4, t).linearRampToValueAtTime(1, t + 0.1);
    })),
    bass: track("808", bars<Bass>(8, (t, [, n, len, to]) => {
      const root = chordAt(s, t).root;
      bass.triggerAttackRelease(st(root, n), len, t);
      if (to !== undefined) bass.frequency.exponentialRampTo(st(root, to), 0.08, t + 0.06);
    }, B5.map((ev) => [ev[0], ev]))),
    clap: track("Clap", steps([0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (t) => {
      clap.triggerAttackRelease("32n", t, 0.6);
      clap.triggerAttackRelease("16n", t + 0.012);
    })),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease("32n", t, jitter(v)); }, HATS5, "16n").start(0)),
    keys: track("Keys", bars<string[]>(32, (t, [, note, len]) => keys.triggerAttackRelease(note, len, t, 0.7), KEYS5.map((ev) => [ev[0], ev]))),
    bell: track("Glocke", bars<string[]>(32, (t, [, note]) => bell.triggerAttackRelease(note, "8n", t, 0.6), BELL5.map((ev) => [ev[0], ev]))),
    pad: track("Fläche", bars<null>(1, (t) => pad.triggerAttackRelease(chordAt(s, t).notes!, "1m", t, 0.5), [["0:0:0", null]])),
  };
  return s;
});
