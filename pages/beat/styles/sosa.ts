// sosa: background beats modeled on the beat of "Love Sosa" (Chief Keef, prod.
// Young Chop, 2012). Only the character: 65 bpm (~130 in half time), B minor
// droning on Bm with moves to G / Em / F#m, heavy 808 with the kick, snare on
// 2 and 4, rattling hats with rolls, a busy snare and a crash at the turns,
// synth brass and a bell on top. The chord voicings, the brass rhythm and the
// bell motif are our own; nothing is taken from the record.
//
// Tempo 65, not 66: Tone stores 66 bpm as 65.99999…, and switching between
// two styles of "66" ramps 65.99999 → 66, which breaks the transport's tick
// count (TypeError in TickSource.getTicksAtTime). 65 stores exactly.
//
// Five versions, kept side by side to compare:
// 1 the template: every element at once, as a first sketch
// 2 the mix fixed: hats audible, brass and bell up, snare roll, crash, slides
// 3 the 8-bar form: brass swells, bell in bars 5–8 only, an "aah" choir
// 4 16 bars for reading: sparse A half, rattling B half, fixed voices
// 5 the balance: 808 down, brass up, a two-beat stop at the 16-bar turn
import * as Tone from "tone";

import { addStyle, chordAt, dark, fourBars, room, steps, track } from "../core";
import type { Style } from "../core";

// B minor; roots for the 808 (B1 ≈ 62 Hz, G1 ≈ 49 Hz)
const BM = { name: "Bm", notes: ["B2", "D3", "F#3", "B3"], root: "B1" };
const G = { name: "G", notes: ["B2", "D3", "G3", "B3"], root: "G1" };
const EM = { name: "Em", notes: ["B2", "E3", "G3", "B3"], root: "E1" };
const FSM = { name: "F#m", notes: ["A2", "C#3", "F#3", "A3"], root: "F#1" };

// like fourBars, any length; any: Tone.Part's event types don't infer
const bars = <T,>(n: number, cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = `${n}m`;
  return p;
};
// a pattern of 16ths (sub-arrays = rolls), looped over its own length
const seq = (pattern: unknown[], hit: (t: number, v: number) => void) =>
  new Tone.Sequence((t, v) => { if (v) hit(t, v as number); }, pattern as any, "16n").start(0);
// a fixed set of voices for chords, instead of a PolySynth: a PolySynth
// disposes idle voices during a transport tick, and Tone then warns once in
// the console ("Events scheduled inside of scheduled callbacks …").
const voices = (n: number, make: () => Tone.Synth | Tone.MonoSynth) => {
  const v = Array.from({ length: n }, make);
  return {
    v,
    play: (notes: string[], dur: Tone.Unit.Time, t: number, vel = 1) => notes.forEach((note, i) => v[i % n].triggerAttackRelease(note, dur, t, vel)),
  };
};

// --- 1: the template -------------------------------------------------------
addStyle("sosa-1", () => {
  const s: Style = { bpm: [60, 75, 65], swing: 0, dark: 30, chords: [BM, BM, G, FSM], tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.5 }), dark);
  bass.volume.value = -8;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(2000, "bandpass"), room);
  snare.volume.value = -4;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(8000, "highpass"), dark);
  hat.volume.value = -12;
  const brass = voices(4, () => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "fatsawtooth", count: 3, spread: 18 },
      envelope: { attack: 0.04, decay: 0.5, sustain: 0.6, release: 0.4 },
      filterEnvelope: { attack: 0.06, decay: 0.5, sustain: 0.4, baseFrequency: 350, octaves: 2.5 },
    }).connect(room);
    v.volume.value = -16;
    return v;
  });
  const bell = new Tone.FMSynth({ harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -18;

  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  // [time, semitones over the root, length]
  const BASS: [string, number, string][] = [
    ["0:0:0", 0, "4n."], ["0:1:3", 0, "8n"], ["0:2:2", 0, "4n"],
    ["1:0:0", 0, "4n."], ["1:1:3", 0, "8n"], ["1:2:2", 12, "8n"],
    ["2:0:0", 0, "4n."], ["2:1:3", 0, "8n"], ["2:2:2", 0, "4n"],
    ["3:0:0", 0, "4n."], ["3:1:3", 0, "8n"], ["3:2:2", 0, "4n"],
  ];
  const h = 0.5, H = 0.9;
  const HATS = [H, h, H, h, H, h, [H, h, h], h, H, h, H, h, [H, h], [h, H], H, h];
  // brass: a held chord on the one, a short push on the "and" of 3
  const BRASS = [0, 1, 2, 3].flatMap((b) => [[`${b}:0:0`, "2n"], [`${b}:2:2`, "8n"]]);
  // own bell motif: chord tones, one bar per chord
  const BELL = [
    ["0:0:0", "F#5"], ["0:1:0", "D5"], ["0:2:0", "B4"], ["0:3:0", "D5"],
    ["1:0:0", "F#5"], ["1:1:0", "E5"], ["1:2:0", "D5"], ["1:3:0", "C#5"],
    ["2:0:0", "D5"], ["2:1:0", "B4"], ["2:2:0", "G4"], ["2:3:0", "B4"],
    ["3:0:0", "C#5"], ["3:1:0", "A4"], ["3:2:0", "F#4"], ["3:3:0", "A4"],
  ];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("B0", "8n", t))),
    bass: track("808", fourBars<[number, string]>((t, [st, len]) => bass.triggerAttackRelease(Tone.Frequency(chordAt(s, t).root).transpose(st).toFrequency(), len, t),
      BASS.map(([time, st, len]) => [time, [st, len]]))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => snare.triggerAttackRelease("16n", t))),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => hat.triggerAttackRelease("32n", t, v), HATS, "16n").start(0)),
    brass: track("Brass", fourBars<string>((t, len) => brass.play(chordAt(s, t).notes!, len, t, 0.7), BRASS)),
    bell: track("Glocke", fourBars<string>((t, n) => bell.triggerAttackRelease(n, "8n", t, 0.6), BELL)),
  };
  return s;
});

// --- 2: the mix fixed ------------------------------------------------------
// v1 measured as an 808 with a kick: hats at -59 dB (the master low-pass ate
// them), brass and bell 20 dB under the 808. Here the hats sit lower (a dull
// tick around 4 kHz, not a hiss), brass and bell come up, a clap doubles the
// snare, a 32nd snare roll closes every 4th bar, a soft crash opens bar 1,
// and the 808 slides on its pickups.
addStyle("sosa-2", () => {
  const s: Style = { bpm: [60, 75, 65], swing: 0, dark: 20, chords: [BM, BM, EM, G], tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.5 }), dark);
  bass.volume.value = -11;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), room);
  snare.volume.value = -2;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 } })
    .chain(new Tone.Filter(1200, "bandpass"), room);
  clap.volume.value = -6;
  const roll = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0 } })
    .chain(new Tone.Filter(2200, "bandpass"), room);
  roll.volume.value = -10;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(3500, "highpass"), dark);
  hat.volume.value = -14;
  const crash = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.002, decay: 2, sustain: 0 } })
    .chain(new Tone.Filter(3000, "highpass"), room);
  crash.volume.value = -22;
  const brass = voices(4, () => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "fatsawtooth", count: 3, spread: 18 },
      envelope: { attack: 0.04, decay: 0.5, sustain: 0.6, release: 0.4 },
      filterEnvelope: { attack: 0.06, decay: 0.5, sustain: 0.45, baseFrequency: 400, octaves: 2.5 },
    }).connect(room);
    v.volume.value = -6;
    return v;
  });
  const bell = new Tone.FMSynth({ harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -6;

  const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  // [time, semitones over the root, length, slide in from the last note]
  const BASS: [string, number, string, boolean][] = [
    ["0:0:0", 0, "4n.", false], ["0:1:3", 0, "8n", false], ["0:2:2", 0, "4n", false],
    ["1:0:0", 0, "4n.", false], ["1:1:3", 0, "8n", false], ["1:2:2", 12, "8n", true],
    ["2:0:0", 0, "4n.", true], ["2:1:3", 0, "8n", false], ["2:2:2", 0, "4n", false],
    ["3:0:0", 0, "4n.", false], ["3:1:3", 0, "8n", false], ["3:2:2", 7, "8n", true], ["3:3:2", 12, "8n", true],
  ];
  const h = 0.45, H = 0.85;
  const BAR = [H, h, H, h, H, h, [H, h, h], h, H, h, H, h, [H, h], [h, H], H, h];
  const LAST = [H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, h], H, [H, h], [h, H], [H, h, H], [h, H, h]];
  // snare roll: the last two beats of bar 4 in 32nds, getting louder
  const ROLL = [...Array(56).fill(0), ...[0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8].map((v) => [v, v + 0.05])];
  // brass: a held chord on the one, a short push on the "and" of 3
  const BRASS = [0, 1, 2, 3].flatMap((b) => [[`${b}:0:0`, "2n"], [`${b}:2:2`, "8n"]]);
  // own bell motif: chord tones, one bar per chord
  const BELL = [
    ["0:0:0", "F#5"], ["0:1:0", "D5"], ["0:2:0", "B4"], ["0:3:0", "D5"],
    ["1:0:0", "F#5"], ["1:1:0", "E5"], ["1:2:0", "D5"], ["1:3:0", "C#5"],
    ["2:0:0", "E5"], ["2:1:0", "B4"], ["2:2:0", "G4"], ["2:3:0", "B4"],
    ["3:0:0", "D5"], ["3:1:0", "B4"], ["3:2:0", "G4"], ["3:3:0", "A4"],
  ];
  s.tracks = {
    kick: track("Kick", steps(KICK, (t) => kick.triggerAttackRelease("B0", "8n", t))),
    bass: track("808", fourBars<[number, string, boolean]>((t, [st, len, slide]) => {
      bass.portamento = slide ? 0.06 : 0;
      bass.triggerAttackRelease(Tone.Frequency(chordAt(s, t).root).transpose(st).toFrequency(), len, t);
    }, BASS.map(([time, ...ev]) => [time, ev]))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => { snare.triggerAttackRelease("16n", t); clap.triggerAttackRelease("16n", t + 0.008); })),
    roll: track("Snare-Roll", new Tone.Sequence((t, v) => { if (v) roll.triggerAttackRelease("32n", t, v); }, ROLL, "16n").start(0)),
    hats: track("Hi-Hats", new Tone.Sequence((t, v) => hat.triggerAttackRelease("32n", t, v), [...BAR, ...BAR, ...BAR, ...LAST], "16n").start(0)),
    crash: track("Crash", fourBars<null>((t) => crash.triggerAttackRelease("1n", t, 0.6), [["0:0:0", null]])),
    brass: track("Brass", fourBars<string>((t, len) => brass.play(chordAt(s, t).notes!, len, t, 0.7), BRASS)),
    bell: track("Glocke", fourBars<string>((t, n) => bell.triggerAttackRelease(n, "8n", t, 0.6), BELL)),
  };
  return s;
});

// --- 3: the 8-bar form -----------------------------------------------------
// v2 put every element in every bar of a 4-bar loop. Here 8 bars: Bm Bm G G,
// Bm Bm Em F#m (the drone on Bm, the turn at the end). Brass swells open the
// odd bars, the bell answers only in bars 5–8, a quiet "aah" choir (saw
// through two vowel formants) holds the chords. Snare roll and crash only at
// the 8-bar turn; ghost snares keep the drill "busy snare" in between. Hats
// ~10 dB up from v2.
addStyle("sosa-3", () => {
  const s: Style = { bpm: [60, 75, 65], swing: 0, dark: 20, chords: [BM, BM, G, G, BM, BM, EM, FSM], tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.5 }), dark);
  bass.volume.value = -11;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), room);
  snare.volume.value = -2;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 } })
    .chain(new Tone.Filter(1200, "bandpass"), room);
  clap.volume.value = -6;
  const ghost = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0 } })
    .chain(new Tone.Filter(2200, "bandpass"), room);
  ghost.volume.value = -10;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(3500, "highpass"), dark);
  hat.volume.value = -4;
  const crash = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.002, decay: 2.5, sustain: 0 } })
    .chain(new Tone.Filter(3000, "highpass"), room);
  crash.volume.value = -14;
  const brass = voices(4, () => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "fatsawtooth", count: 3, spread: 18 },
      envelope: { attack: 0.08, decay: 0.6, sustain: 0.6, release: 0.6 },
      filterEnvelope: { attack: 0.12, decay: 0.8, sustain: 0.4, baseFrequency: 380, octaves: 2.5 },
    }).connect(room);
    v.volume.value = -6;
    return v;
  });
  const bell = new Tone.FMSynth({ harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -2;
  // choir: saws through two band-passes at the formants of "aah", a slow vibrato
  const vowel = new Tone.Gain(1).connect(room);
  const formants = [new Tone.Filter({ type: "bandpass", frequency: 750, Q: 5 }), new Tone.Filter({ type: "bandpass", frequency: 1150, Q: 6 })];
  formants.forEach((f) => f.connect(vowel));
  const vib = new Tone.Vibrato(4.5, 0.06);
  formants.forEach((f) => vib.connect(f));
  const choir = voices(3, () => {
    const v = new Tone.Synth({ oscillator: { type: "fatsawtooth", count: 2, spread: 12 }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 2 } }).connect(vib);
    v.volume.value = -4;
    return v;
  });

  // kick and 808 on a 2-bar figure
  const K1 = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  const K2 = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  // [time in the 2 bars, semitones over the root, length, slide]
  const BASS2: [string, number, string, boolean][] = [
    ["0:0:0", 0, "4n.", false], ["0:1:3", 0, "8n", false], ["0:2:2", 0, "4n", false],
    ["1:0:0", 0, "4n.", false], ["1:2:1", 0, "8n", false], ["1:3:2", 12, "8n", true],
  ];
  const BASS = [0, 2, 4, 6].flatMap((o) => BASS2.map(([time, ...ev]) => {
    const [b, q, x] = time.split(":").map(Number);
    return [`${b + o}:${q}:${x}`, ev];
  }));
  const h = 0.45, H = 0.85;
  const HB = [H, h, H, h, H, h, [H, h, h], h, H, h, H, h, [H, h], [h, H], H, h];
  const HC = [H, h, H, h, H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, H], h];
  const HL = [H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, h], H, [H, h], [h, H], [H, h, H], [h, H, h]];
  // snare + clap on 2 and 4; ghosts before the backbeat; a 32nd roll at the 8-bar turn
  const BACK = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const G1 = [0, 0, 0, 0, 0, 0, 0, 0.35, 0, 0, 0, 0, 0, 0, 0, 0];
  const G2 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0, 0.4, 0];
  const GR = [...Array(8).fill(0), ...[0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8].map((v) => [v, v + 0.05])];
  // brass: a swell on the one of every odd bar, a short answer on the "and" of 4 of every even bar
  const BRASS = [0, 2, 4, 6].flatMap((b) => [[`${b}:0:0`, "1m"], [`${b + 1}:3:2`, "8n"]]);
  // bell: only bars 5–8, own motif from chord tones (Bm, Bm, Em, F#m)
  const BELL = [
    ["4:0:0", "F#5"], ["4:0:3", "D5"], ["4:2:0", "B4"],
    ["5:0:0", "D5"], ["5:1:0", "C#5"], ["5:2:2", "B4"],
    ["6:0:0", "G5"], ["6:0:3", "E5"], ["6:2:0", "B4"],
    ["7:0:0", "F#5"], ["7:1:0", "E5"], ["7:2:0", "C#5"], ["7:3:0", "A4"],
  ];
  const up = (n: string) => Tone.Frequency(n).transpose(12).toNote();
  s.tracks = {
    kick: track("Kick", steps([...K1, ...K2], (t) => kick.triggerAttackRelease("B0", "8n", t))),
    bass: track("808", bars<[number, string, boolean]>(8, (t, [st, len, slide]) => {
      bass.portamento = slide ? 0.06 : 0;
      bass.triggerAttackRelease(Tone.Frequency(chordAt(s, t).root).transpose(st).toFrequency(), len, t);
    }, BASS)),
    snare: track("Snare", steps(BACK, (t) => { snare.triggerAttackRelease("16n", t); clap.triggerAttackRelease("16n", t + 0.008); })),
    ghost: track("Ghost-Snare", seq([...G1, ...G2, ...G1, ...G2, ...G1, ...G2, ...G1, ...GR], (t, v) => ghost.triggerAttackRelease("32n", t, v))),
    hats: track("Hi-Hats", seq([...HB, ...HC, ...HB, ...HC, ...HB, ...HC, ...HB, ...HL], (t, v) => hat.triggerAttackRelease("32n", t, v))),
    crash: track("Crash", bars<null>(8, (t) => crash.triggerAttackRelease("1n", t, 0.6), [["0:0:0", null]])),
    brass: track("Brass", bars<string>(8, (t, len) => brass.play(chordAt(s, t).notes!, len, t, 0.7), BRASS)),
    choir: track("Chor", bars<null>(8, (t) => choir.play(chordAt(s, t).notes!.slice(1).map(up), "2m", t, 0.5),
      [0, 2, 4, 6].map((b) => [`${b}:0:0`, null]))),
    bell: track("Glocke", bars<string>(8, (t, n) => bell.triggerAttackRelease(n, "8n", t, 0.6), BELL)),
  };
  return s;
});

// --- 4: 16 bars for reading ------------------------------------------------
// v3 pumped 2 dB between odd and even bars, the choir stood next to the
// brass, the ghosts were inaudible, and PolySynth warned once. Here: fixed
// voices, a 16-bar form (A, bars 1–8: hats in 8ths with a roll per two bars,
// no bell; B, bars 9–16: the rattling 16ths and the bell), brass held softer
// through the even bars, its low-pass breathing over 8 bars, choir further
// back, ghosts audible.
addStyle("sosa-4", () => {
  const FORM = [BM, BM, G, G, BM, BM, EM, FSM];
  const s: Style = { bpm: [60, 75, 65], swing: 0, dark: 20, chords: [...FORM, ...FORM], tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.5 }), dark);
  bass.volume.value = -11;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), room);
  snare.volume.value = -2;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 } })
    .chain(new Tone.Filter(1200, "bandpass"), room);
  clap.volume.value = -6;
  const ghost = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0 } })
    .chain(new Tone.Filter(2000, "bandpass"), room);
  ghost.volume.value = 0;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(3500, "highpass"), dark);
  hat.volume.value = -4;
  const crash = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.002, decay: 2.5, sustain: 0 } })
    .chain(new Tone.Filter(3000, "highpass"), room);
  crash.volume.value = -14;
  // brass: four fat saws into one low-pass that opens and closes over 8 bars
  const brassBus = new Tone.Filter({ type: "lowpass", frequency: 1200, Q: 0.7 }).connect(room);
  new Tone.LFO({ frequency: "8m", min: 700, max: 1800 }).connect(brassBus.frequency).sync().start(0);
  const brass = voices(4, () => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "fatsawtooth", count: 3, spread: 18 },
      envelope: { attack: 0.08, decay: 0.6, sustain: 0.6, release: 0.6 },
      filterEnvelope: { attack: 0.12, decay: 0.8, sustain: 0.4, baseFrequency: 380, octaves: 2.5 },
    }).connect(brassBus);
    v.volume.value = -8;
    return v;
  });
  const bell = new Tone.FMSynth({ harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -2;
  const vowel = new Tone.Gain(1).connect(room);
  const vib = new Tone.Vibrato(4.5, 0.06);
  [new Tone.Filter({ type: "bandpass", frequency: 750, Q: 5 }), new Tone.Filter({ type: "bandpass", frequency: 1150, Q: 6 })]
    .forEach((f) => vib.connect(f.connect(vowel)));
  const choir = voices(3, () => {
    const v = new Tone.Synth({ oscillator: { type: "fatsawtooth", count: 2, spread: 12 }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 2 } }).connect(vib);
    v.volume.value = -12;
    return v;
  });

  const K1 = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  const K2 = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const BASS2: [string, number, string, boolean][] = [
    ["0:0:0", 0, "4n.", false], ["0:1:3", 0, "8n", false], ["0:2:2", 0, "4n", false],
    ["1:0:0", 0, "4n.", false], ["1:2:1", 0, "8n", false], ["1:3:2", 12, "8n", true],
  ];
  const at = (time: string, bar: number) => { const [b, q, x] = time.split(":").map(Number); return `${b + bar}:${q}:${x}`; };
  const BASS = [0, 2, 4, 6, 8, 10, 12, 14].flatMap((o) => BASS2.map(([time, ...ev]) => [at(time, o), ev]));
  const h = 0.45, H = 0.85;
  // A: 8ths, a triplet roll in every second bar
  const HA1 = [H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0];
  const HA2 = [H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, [H, h, h], 0, h, 0];
  // B: the rattling 16ths of v3
  const HB = [H, h, H, h, H, h, [H, h, h], h, H, h, H, h, [H, h], [h, H], H, h];
  const HC = [H, h, H, h, H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, H], h];
  const HL = [H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, h], H, [H, h], [h, H], [H, h, H], [h, H, h]];
  const BACK = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const G1 = [0, 0, 0, 0, 0, 0, 0, 0.35, 0, 0, 0, 0, 0, 0, 0, 0];
  const G2 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0, 0.4, 0];
  const GR = [...Array(8).fill(0), ...[0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8].map((v) => [v, v + 0.05])];
  const GHOSTS = [...G1, ...G2, ...G1, ...G2, ...G1, ...G2, ...G1, ...GR];
  // brass: swell on odd bars, softer hold + answer on even bars
  const BRASS = [0, 2, 4, 6, 8, 10, 12, 14].flatMap((b) => [[`${b}:0:0`, ["1m", 0.75]], [`${b + 1}:0:0`, ["2n", 0.4]], [`${b + 1}:3:2`, ["8n", 0.55]]]);
  // bell: B only, one short figure every two bars, chord tones
  const BELL = [
    ["8:0:0", "F#5"], ["8:0:3", "D5"], ["8:2:0", "B4"],
    ["10:0:0", "D5"], ["10:0:3", "B4"], ["10:2:0", "G4"],
    ["12:0:0", "F#5"], ["12:1:0", "D5"], ["12:2:2", "B4"],
    ["14:0:0", "G5"], ["14:0:3", "E5"], ["15:0:0", "F#5"], ["15:1:0", "C#5"],
  ];
  const up = (n: string) => Tone.Frequency(n).transpose(12).toNote();
  s.tracks = {
    kick: track("Kick", steps([...K1, ...K2], (t) => kick.triggerAttackRelease("B0", "8n", t))),
    bass: track("808", bars<[number, string, boolean]>(16, (t, [st, len, slide]) => {
      bass.portamento = slide ? 0.06 : 0;
      bass.triggerAttackRelease(Tone.Frequency(chordAt(s, t).root).transpose(st).toFrequency(), len, t);
    }, BASS)),
    snare: track("Snare", steps(BACK, (t) => { snare.triggerAttackRelease("16n", t); clap.triggerAttackRelease("16n", t + 0.008); })),
    ghost: track("Ghost-Snare", seq(GHOSTS, (t, v) => ghost.triggerAttackRelease("32n", t, v))),
    hats: track("Hi-Hats", seq([...HA1, ...HA2, ...HA1, ...HA2, ...HA1, ...HA2, ...HA1, ...HA2, ...HB, ...HC, ...HB, ...HC, ...HB, ...HC, ...HB, ...HL],
      (t, v) => hat.triggerAttackRelease("32n", t, v))),
    crash: track("Crash", bars<null>(8, (t) => crash.triggerAttackRelease("1n", t, 0.6), [["0:0:0", null]])),
    brass: track("Brass", bars<[string, number]>(16, (t, [len, vel]) => brass.play(chordAt(s, t).notes!, len, t, vel), BRASS)),
    choir: track("Chor", bars<null>(2, (t) => choir.play(chordAt(s, t).notes!.slice(1).map(up), "2m", t, 0.5), [["0:0:0", null]])),
    bell: track("Glocke", bars<string>(16, (t, n) => bell.triggerAttackRelease(n, "8n", t, 0.6), BELL)),
  };
  return s;
});

// --- 5: the balance --------------------------------------------------------
// v4 measured the 808 7 dB over the brass, the sub carrying nearly all the
// energy, and nothing marking the 16-bar turn. Here the 808 is 2 dB down and
// the brass 2 dB up; at the end of bar 16 the kick stops for two beats under
// the snare roll while the 808 slides up the octave (the drill turn), all
// back with the crash on the one; hat velocities wander a little, so the
// 16ths don't read as a machine.
addStyle("sosa-5", () => {
  const FORM = [BM, BM, G, G, BM, BM, EM, FSM];
  const s: Style = { bpm: [60, 75, 65], swing: 0, dark: 20, chords: [...FORM, ...FORM], tracks: {} };
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.025, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.05 } }).connect(dark);
  kick.volume.value = -6;
  const bass = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.004, decay: 1.2, sustain: 0.4, release: 0.3 },
    filterEnvelope: { attack: 0.001, decay: 0.3, sustain: 0.6, baseFrequency: 200, octaves: 2 },
  }).chain(new Tone.Distortion({ distortion: 0.4, wet: 0.5 }), dark);
  bass.volume.value = -13;
  const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } })
    .chain(new Tone.Filter(1900, "bandpass"), room);
  snare.volume.value = -2;
  const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 } })
    .chain(new Tone.Filter(1200, "bandpass"), room);
  clap.volume.value = -6;
  const ghost = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0 } })
    .chain(new Tone.Filter(2000, "bandpass"), room);
  ghost.volume.value = 0;
  const hat = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0 } })
    .chain(new Tone.Filter(3500, "highpass"), dark);
  hat.volume.value = -4;
  const crash = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.002, decay: 2.5, sustain: 0 } })
    .chain(new Tone.Filter(3000, "highpass"), room);
  crash.volume.value = -14;
  const brassBus = new Tone.Filter({ type: "lowpass", frequency: 1200, Q: 0.7 }).connect(room);
  new Tone.LFO({ frequency: "8m", min: 700, max: 1800 }).connect(brassBus.frequency).sync().start(0);
  const brass = voices(4, () => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "fatsawtooth", count: 3, spread: 18 },
      envelope: { attack: 0.08, decay: 0.6, sustain: 0.6, release: 0.6 },
      filterEnvelope: { attack: 0.12, decay: 0.8, sustain: 0.4, baseFrequency: 380, octaves: 2.5 },
    }).connect(brassBus);
    v.volume.value = -6;
    return v;
  });
  const bell = new Tone.FMSynth({ harmonicity: 3.5, modulationIndex: 8, envelope: { attack: 0.002, decay: 0.8, sustain: 0, release: 0.8 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } })
    .chain(new Tone.FeedbackDelay("8n.", 0.3), room);
  bell.volume.value = -2;
  const vowel = new Tone.Gain(1).connect(room);
  const vib = new Tone.Vibrato(4.5, 0.06);
  [new Tone.Filter({ type: "bandpass", frequency: 750, Q: 5 }), new Tone.Filter({ type: "bandpass", frequency: 1150, Q: 6 })]
    .forEach((f) => vib.connect(f.connect(vowel)));
  const choir = voices(3, () => {
    const v = new Tone.Synth({ oscillator: { type: "fatsawtooth", count: 2, spread: 12 }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 2 } }).connect(vib);
    v.volume.value = -12;
    return v;
  });

  // kick: the 2-bar figure; bar 16 only on the one
  const K1 = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  const K2 = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const KSTOP = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const KICK = [...Array(7).fill([...K1, ...K2]).flat(), ...K1, ...KSTOP];
  const BASS2: [string, number, string, boolean][] = [
    ["0:0:0", 0, "4n.", false], ["0:1:3", 0, "8n", false], ["0:2:2", 0, "4n", false],
    ["1:0:0", 0, "4n.", false], ["1:2:1", 0, "8n", false], ["1:3:2", 12, "8n", true],
  ];
  const at = (time: string, bar: number) => { const [b, q, x] = time.split(":").map(Number); return `${b + bar}:${q}:${x}`; };
  // the 808 in bar 16: its first note, then one slide up the octave across
  // the stop (a full silence measured as a 5 dB hole at the seam)
  const TURN: [string, number, string, boolean][] = [["1:0:0", 0, "4n.", false], ["1:2:0", 12, "4n", true]];
  const BASS = [0, 2, 4, 6, 8, 10, 12, 14].flatMap((o) => (o < 14 ? BASS2 : [...BASS2.slice(0, 3), ...TURN])
    .map(([time, ...ev]) => [at(time, o), ev]));
  // hats: velocities wander ±0.08 around the accent / off level, fixed per step
  const wander = (i: number) => 0.08 * Math.sin(i * 2.3) * Math.cos(i * 0.7);
  let n = 0;
  const hv = (v: number): number => v + wander(n++);
  const vary = (p: unknown[]): unknown[] => p.map((x) => (Array.isArray(x) ? vary(x) : x ? hv(x as number) : 0));
  const h = 0.42, H = 0.8;
  const HA1 = [H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, H, 0, h, 0];
  const HA2 = [H, 0, h, 0, H, 0, h, 0, H, 0, h, 0, [H, h, h], 0, h, 0];
  const HB = [H, h, H, h, H, h, [H, h, h], h, H, h, H, h, [H, h], [h, H], H, h];
  const HC = [H, h, H, h, H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, H], h];
  const HL = [H, h, H, h, H, h, [H, h, h], h, H, h, [H, h, h], H, [H, h], [h, H], [H, h, H], [h, H, h]];
  const HATS = vary([...HA1, ...HA2, ...HA1, ...HA2, ...HA1, ...HA2, ...HA1, ...HA2, ...HB, ...HC, ...HB, ...HC, ...HB, ...HC, ...HB, ...HL]);
  const BACK = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const G1 = [0, 0, 0, 0, 0, 0, 0, 0.35, 0, 0, 0, 0, 0, 0, 0, 0];
  const G2 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0, 0.4, 0];
  const GR = [...Array(8).fill(0), ...[0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8].map((v) => [v, v + 0.05])];
  const GHOSTS = [...G1, ...G2, ...G1, ...G2, ...G1, ...G2, ...G1, ...GR];
  const BRASS = [0, 2, 4, 6, 8, 10, 12, 14].flatMap((b) => [[`${b}:0:0`, ["1m", 0.75]], [`${b + 1}:0:0`, ["2n", 0.4]], [`${b + 1}:3:2`, ["8n", 0.55]]]);
  const BELL = [
    ["8:0:0", "F#5"], ["8:0:3", "D5"], ["8:2:0", "B4"],
    ["10:0:0", "D5"], ["10:0:3", "B4"], ["10:2:0", "G4"],
    ["12:0:0", "F#5"], ["12:1:0", "D5"], ["12:2:2", "B4"],
    ["14:0:0", "G5"], ["14:0:3", "E5"], ["15:0:0", "F#5"], ["15:1:0", "C#5"],
  ];
  const up = (note: string) => Tone.Frequency(note).transpose(12).toNote();
  s.tracks = {
    kick: track("Kick", seq(KICK, (t) => kick.triggerAttackRelease("B0", "8n", t))),
    bass: track("808", bars<[number, string, boolean]>(16, (t, [st, len, slide]) => {
      bass.portamento = slide ? 0.06 : 0;
      bass.triggerAttackRelease(Tone.Frequency(chordAt(s, t).root).transpose(st).toFrequency(), len, t);
    }, BASS)),
    snare: track("Snare", steps(BACK, (t) => { snare.triggerAttackRelease("16n", t); clap.triggerAttackRelease("16n", t + 0.008); })),
    ghost: track("Ghost-Snare", seq(GHOSTS, (t, v) => ghost.triggerAttackRelease("32n", t, v))),
    hats: track("Hi-Hats", seq(HATS, (t, v) => hat.triggerAttackRelease("32n", t, v))),
    crash: track("Crash", bars<null>(8, (t) => crash.triggerAttackRelease("1n", t, 0.6), [["0:0:0", null]])),
    brass: track("Brass", bars<[string, number]>(16, (t, [len, vel]) => brass.play(chordAt(s, t).notes!, len, t, vel), BRASS)),
    choir: track("Chor", bars<null>(2, (t) => choir.play(chordAt(s, t).notes!.slice(1).map(up), "2m", t, 0.5), [["0:0:0", null]])),
    bell: track("Glocke", bars<string>(16, (t, note) => bell.triggerAttackRelease(note, "8n", t, 0.6), BELL)),
  };
  return s;
});
