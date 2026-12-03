// baddadan: five tries at a background beat after the beat of "Baddadan"
// (Chase & Status and Bou, 2023): drum & bass at 174 bpm in F minor, a
// two-step break, a sine sub, and a "horn" bass: saws stacked on the root,
// a fifth and an octave plus a fifth, through a low-pass whose envelope opens
// slowly, so each note swells like a fog horn, then distortion. Only the
// beat's character: every line here is written for this file, no melody,
// hook or riff of the track, no samples.
// 1 straight translation, 2 drums audible, 3 a 16-bar phrase with a horn
// rest, 4 a 32-bar cycle with a half-time section and a ducked sub, 5 the
// same cycle mixed for the background (softer snare, peaks under -3 dBFS).
import * as Tone from "tone";

import { addStyle, chordAt, dark, fourBars, room, steps, track } from "../core";
import type { Chord, Style } from "../core";

const up = (note: string, st: number) => Tone.Frequency(note).transpose(st).toFrequency();

// the horn bass: one MonoSynth per layer (root, +7, +19); each layer has its
// own filter envelope with a slow-ish attack, all summed into a distortion.
// keyFollow: how much the cutoff follows the note (1 = fully, 0 = fixed), so
// low notes stay closed and high ones open, like the original patch.
type HornOpts = { cutoff: number; octaves: number; attack: number; decay: number; sustain: number; drive: number; layers: [number, number][]; volume: number; keyFollow?: number; dest?: Tone.InputNode };
const horn = (o: HornOpts) => {
  const sum = new Tone.Gain(1);
  const eq = new Tone.EQ3({ low: 0, mid: -2, high: -4, lowFrequency: 225, highFrequency: 3000 });
  sum.chain(new Tone.Distortion({ distortion: o.drive, oversample: "2x" }), eq, o.dest ?? dark);
  const voices = o.layers.map(([st, gain]) => {
    const v = new Tone.MonoSynth({
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.004, decay: 0.2, sustain: 0.8, release: 0.12 },
      filter: { type: "lowpass", rolloff: -24, Q: 2 },
      filterEnvelope: { attack: o.attack, decay: o.decay, sustain: o.sustain, release: 0.1, baseFrequency: o.cutoff, octaves: o.octaves },
    }).connect(sum);
    v.volume.value = o.volume + Tone.gainToDb(gain);
    return { v, st };
  });
  const F1 = Tone.Frequency("F1").toFrequency();
  return (note: string, dur: string | number, t: number, vel = 1) => {
    const kf = (Tone.Frequency(note).toFrequency() / F1) ** (o.keyFollow ?? 0);
    voices.forEach(({ v, st }) => {
      v.filterEnvelope.baseFrequency = o.cutoff * kf;
      v.triggerAttackRelease(up(note, st), dur, t, vel);
    });
  };
};

const kickSynth = (decay: number, vol: number, dest: Tone.InputNode = dark) => {
  const k = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 6, envelope: { attack: 0.001, decay, sustain: 0, release: 0.05 } }).connect(dest);
  k.volume.value = vol;
  return k;
};
// snare: a noise crack plus a short tone body
// body: the tone under the noise, in dB relative to it
const snareSynth = (vol: number, wet: Tone.InputNode = room, bp = 2200, q = 1, body = -4) => {
  const noise = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.14, sustain: 0 } }).chain(new Tone.Filter({ frequency: bp, type: "bandpass", Q: q }), wet);
  const tone = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 1.5, envelope: { attack: 0.001, decay: 0.09, sustain: 0 } }).connect(wet);
  noise.volume.value = vol;
  tone.volume.value = vol + body;
  return (t: number, v = 1) => { noise.triggerAttackRelease("16n", t, v); tone.triggerAttackRelease("D3", "16n", t, v); };
};
const hatSynth = (hp: number, decay: number, vol: number, dest: Tone.InputNode = dark) => {
  const h = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay, sustain: 0 } }).chain(new Tone.Filter(hp, "highpass"), dest);
  h.volume.value = vol;
  return h;
};
const subSynth = (vol: number) => {
  const s = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.9, release: 0.2 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 1, baseFrequency: 300, octaves: 0 },
  }).connect(dark);
  s.volume.value = vol;
  return s;
};

// like fourBars, for any number of bars
const loopBars = <T,>(bars: number, cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = `${bars}m`;
  return p;
};

const F_MINOR: Chord[] = [
  { name: "Fm", root: "F1" }, { name: "Fm", root: "F1" },
  { name: "Db", root: "Db2" }, { name: "Eb", root: "Eb2" },
];

// the horn's calls, written for this file: [time, note, length]. A speaks,
// B answers on the same roots with another rhythm and rests where A spoke.
type Call = [string, string, string];
const CALL_A: Call[] = [
  ["0:0:0", "F2", "8n"], ["0:0:3", "F2", "16n"], ["0:1:2", "Ab2", "8n"], ["0:3:0", "F2", "8n"],
  ["1:0:0", "F2", "8n"], ["1:1:0", "C3", "16n"], ["1:1:2", "Bb2", "8n"],
  ["2:0:0", "Db2", "8n"], ["2:0:3", "Db2", "16n"], ["2:1:2", "F2", "8n"], ["2:3:0", "Db2", "8n"],
  ["3:0:0", "Eb2", "8n"], ["3:1:0", "G2", "16n"], ["3:1:2", "F2", "8n"], ["3:3:2", "Eb2", "16n"],
];
const CALL_B: Call[] = [
  ["0:0:0", "F2", "4n"], ["0:2:0", "F2", "16n"], ["0:2:2", "Eb2", "16n"], ["0:3:0", "F2", "8n"],
  ["1:0:2", "Ab2", "8n"], ["1:2:0", "F2", "8n"],
  ["2:0:0", "Db2", "4n"], ["2:2:0", "Db2", "16n"], ["2:2:2", "C2", "16n"], ["2:3:0", "Db2", "8n"],
  ["3:0:0", "Eb2", "8n"], ["3:1:0", "Eb2", "16n"], ["3:1:2", "G2", "8n"],
];
// move a call `by` bars later, with a velocity
const shift = (ev: Call[], by: number, vel: number) =>
  ev.map(([time, note, len]) => { const [b, q, x] = time.split(":"); return { time: `${Number(b) + by}:${q}:${x}`, note, len, vel }; });
// one bar of 16ths -> Part events in the given bars
const sev = (p: number[], bars: number[]) => bars.flatMap((b) => p.map((v, i) => [`${b}:${Math.floor(i / 4)}:${i % 4}`, v] as [string, number]).filter(([, v]) => v));
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);
// two-step: kick on 1 and the "and" of 3, snare on 2 and 4, ghost notes;
// a fill bar drops the second kick for two snare hits at the end
const K = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];
const K_FILL = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const S = [0, 0, 0, 0, 1, 0, 0, 0.25, 0, 0, 0, 0, 1, 0, 0, 0];
const S_GHOST = [0, 0, 0, 0, 1, 0, 0, 0.25, 0, 0.2, 0, 0, 1, 0, 0, 0.3];
const S_FILL = [0, 0, 0, 0, 1, 0, 0, 0.25, 0, 0, 0, 0, 1, 0, 0.5, 0.6];

// --- 1: the straight translation ---------------------------------------------
// 174 bpm, two-step (kick on 1 and the "and" of 3, snare on 2 and 4), 8th
// hats, a sub under each bar, the horn bass in short calls with gaps between.
addStyle("baddadan-1", () => {
  const s: Style = { bpm: [160, 180, 174], swing: 0, dark: 15, chords: F_MINOR, tracks: {} };
  const kick = kickSynth(0.3, -4);
  const snare = snareSynth(-6);
  const hat = hatSynth(8000, 0.04, -16);
  const sub = subSynth(-8);
  const bass = horn({ cutoff: 120, octaves: 4, attack: 0.06, decay: 0.25, sustain: 0.2, drive: 0.5, layers: [[0, 0.4], [7, 0.4], [19, 0.7]], volume: -14 });
  s.tracks = {
    kick: track("Kick", steps([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], (t) => kick.triggerAttackRelease("F1", "8n", t))),
    snare: track("Snare", steps([0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (t) => snare(t))),
    hats: track("Hi-Hats", steps([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0.5], (t, v) => hat.triggerAttackRelease("32n", t, v))),
    sub: track("Sub", fourBars<null>((t) => sub.triggerAttackRelease(chordAt(s, t).root, "2n.", t), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    bass: track("Horn-Bass", fourBars<{ note: string; len: string }>((t, ev) => bass(ev.note, ev.len, t), CALL_A.map(([time, note, len]) => ({ time, note, len })))),
  };
  return s;
});

// --- 2: the groove audible ---------------------------------------------------
// drums through a bus compressor; the snare 10 dB up with a body; hats and a
// shaker high-passed low enough to pass the master filter; ghost snares; the
// horn follows the key and swells a little slower; 8 bars: the second four
// vary and bar 8 ends on a small fill.
addStyle("baddadan-2", () => {
  const s: Style = { bpm: [160, 180, 174], swing: 0, dark: 15, chords: [...F_MINOR, ...F_MINOR], tracks: {} };
  const bus = new Tone.Compressor({ threshold: -18, ratio: 4, attack: 0.005, release: 0.12 }).connect(dark);
  const kick = kickSynth(0.28, -4, bus);
  const snare = snareSynth(2, bus, 1800, 0.7);
  const verb = new Tone.Gain(0.25).connect(room);
  bus.connect(verb);
  const hat = hatSynth(5500, 0.035, -14, bus);
  const shaker = hatSynth(4500, 0.02, -22, bus);
  const sub = subSynth(-9);
  const bass = horn({ cutoff: 110, octaves: 4, attack: 0.09, decay: 0.25, sustain: 0.15, drive: 0.55, layers: [[0, 0.4], [7, 0.4], [19, 0.7]], volume: -14, keyFollow: 0.6 });
  s.tracks = {
    kick: track("Kick", loopBars<number>(8, (t) => kick.triggerAttackRelease("F1", "8n", t), [...sev(K, [0, 1, 2, 3, 4, 5, 6]), ...sev(K_FILL, [7])])),
    snare: track("Snare", loopBars<number>(8, (t, v) => snare(t, v), [...sev(S, [0, 2, 4, 6]), ...sev(S_GHOST, [1, 3, 5]), ...sev(S_FILL, [7])])),
    hats: track("Hi-Hats", steps([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0.5], (t, v) => hat.triggerAttackRelease("32n", t, v))),
    shaker: track("Shaker", steps([0.5, 0.3, 0, 0.3, 0.5, 0.3, 0, 0.3, 0.5, 0.3, 0, 0.3, 0.5, 0.3, 0, 0.3], (t, v) => shaker.triggerAttackRelease("32n", t, v))),
    sub: track("Sub", fourBars<null>((t) => sub.triggerAttackRelease(chordAt(s, t).root, "2n.", t), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    bass: track("Horn-Bass", loopBars<{ note: string; len: string; vel: number }>(8, (t, ev) => bass(ev.note, ev.len, t, ev.vel), CALL_A.map(([time, note, len]) => ({ time, note, len })))),
  };
  return s;
});

// --- 3: room to breathe ----------------------------------------------------
// 16 bars: the horn calls for 8, rests for 4 (drums and sub only: the space
// the MCs would fill), comes back softer for 4. Hats and shaker high-passed
// at ~3 kHz so they pass the master filter. A quiet dancehall-style skank:
// a short muted chord on the 8th after each snare.
const SKANK: Record<string, string[]> = { F1: ["F3", "Ab3", "C4"], Db2: ["F3", "Ab3", "Db4"], Eb2: ["G3", "Bb3", "Eb4"] };
const skankSynth = (vol: number, cutoff: number) => {
  const k = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "square" }, envelope: { attack: 0.002, decay: 0.08, sustain: 0, release: 0.05 } })
    .chain(new Tone.Filter({ frequency: cutoff, type: "lowpass", Q: 1 }), new Tone.FeedbackDelay({ delayTime: "8n.", feedback: 0.2, wet: 0.25 }), room);
  k.volume.value = vol;
  return k;
};
addStyle("baddadan-3", () => {
  const s: Style = { bpm: [160, 180, 174], swing: 0, dark: 15, chords: [...F_MINOR, ...F_MINOR, ...F_MINOR, ...F_MINOR], tracks: {} };
  // drum bus: a soft clipper (tanh) instead of a compressor: it glues and
  // saturates like a drum bus and its output can never pass 0.55
  const bus = new Tone.WaveShaper((x) => Math.tanh(1.6 * x) / Math.tanh(1.6), 4096);
  const busOut = new Tone.Gain(0.55);
  bus.connect(busOut);
  busOut.connect(dark);
  busOut.connect(new Tone.Gain(0.3).connect(room));
  const kick = kickSynth(0.28, -4, bus);
  const snare = snareSynth(2, bus, 1800, 0.7);
  const hat = hatSynth(3200, 0.03, -4, bus);
  const shaker = hatSynth(2800, 0.018, -10, bus);
  const sub = subSynth(-9);
  const bass = horn({ cutoff: 110, octaves: 4, attack: 0.09, decay: 0.25, sustain: 0.15, drive: 0.55, layers: [[0, 0.4], [7, 0.4], [19, 0.7]], volume: -14, keyFollow: 0.6 });
  const skank = skankSynth(-12, 1400);
  const fills = [7, 15];
  const plain = range(0, 16).filter((b) => !fills.includes(b));
  s.tracks = {
    kick: track("Kick", loopBars<number>(16, (t) => kick.triggerAttackRelease("F1", "8n", t), [...sev(K, plain), ...sev(K_FILL, fills)])),
    snare: track("Snare", loopBars<number>(16, (t, v) => snare(t, v), [...sev(S, plain.filter((b) => b % 2 === 0)), ...sev(S_GHOST, plain.filter((b) => b % 2)), ...sev(S_FILL, fills)])),
    hats: track("Hi-Hats", steps([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0.5], (t, v) => hat.triggerAttackRelease("32n", t, v))),
    shaker: track("Shaker", steps([0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3], (t, v) => shaker.triggerAttackRelease("32n", t, v))),
    sub: track("Sub", fourBars<null>((t) => sub.triggerAttackRelease(chordAt(s, t).root, "2n.", t), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    // A, B, four bars rest, B softer (velocity also lowers the filter peak)
    bass: track("Horn-Bass", loopBars<{ note: string; len: string; vel: number }>(16, (t, ev) => bass(ev.note, ev.len, t, ev.vel),
      [...shift(CALL_A, 0, 1), ...shift(CALL_B, 4, 1), ...shift(CALL_B, 12, 0.7)])),
    skank: track("Skank", steps([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0], (t) => skank.triggerAttackRelease(SKANK[chordAt(s, t).root], "32n", t, 0.6))),
  };
  return s;
});

// --- 4: the long cycle -------------------------------------------------------
// 32 bars (about 44 s at 174): 16 bars two-step (horn A, B, rest, B soft),
// 8 bars half-time (the 88 bpm feel: kick on 1, snare on 3, long fog-horn
// swells), 8 bars two-step again with the horn's answer first. The sub ducks
// under every kick (the DnB pump, and the kick no longer stacks on the sub's
// peak); the horn runs through a low-pass that drifts over 16 bars.
// a drum bus that saturates and can never pass `ceiling`; `verb` of it to the room
const softBus = (ceiling: number, verb: number) => {
  const bus = new Tone.WaveShaper((x) => Math.tanh(1.6 * x) / Math.tanh(1.6), 4096);
  const outGain = new Tone.Gain(ceiling);
  bus.connect(outGain);
  outGain.connect(dark);
  outGain.connect(new Tone.Gain(verb).connect(room));
  return bus;
};
// the sub through a gain that dips on each kick and recovers in `back` s
const duckedSub = (vol: number, back: number) => {
  const duck = new Tone.Gain(1).connect(dark);
  const s = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.9, release: 0.2 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 1, baseFrequency: 300, octaves: 0 },
  }).connect(duck);
  s.volume.value = vol;
  const pump = (t: number) => duck.gain.cancelScheduledValues(t).setValueAtTime(0.25, t).linearRampToValueAtTime(1, t + back);
  return { s, pump };
};
// half-time: kick on 1, snare on 3, a ghost before it
const K_HALF = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const S_HALF = [0, 0, 0, 0, 0, 0, 0, 0.2, 1, 0, 0, 0, 0, 0, 0, 0];
const S_HALF_FILL = [0, 0, 0, 0, 0, 0, 0, 0.2, 1, 0, 0, 0, 0.4, 0, 0.6, 0.8];
// fog-horn swells for the half-time bars: one long note per bar on the
// root, a short fifth on the last beat
const SWELL: Call[] = [
  ["0:0:0", "F2", "2n."], ["0:3:2", "C3", "8n"],
  ["1:0:0", "F2", "2n"], ["1:2:2", "Ab2", "8n"],
  ["2:0:0", "Db2", "2n."], ["2:3:2", "Ab2", "8n"],
  ["3:0:0", "Eb2", "2n"], ["3:2:2", "Bb2", "8n"],
];
// the long cycle as a builder, so version 5 can change only its knobs
type LongOpts = {
  snare: number; snareBody: number; snareBand: number; hat: number; shaker: number | null;
  horn: number; swell: number; hornLfo: [number, number]; sub: number; ceiling: number; skank: number;
};
const longCycle = (o: LongOpts) => {
  const s: Style = { bpm: [160, 180, 174], swing: 0, dark: 15, chords: range(0, 8).flatMap(() => F_MINOR), tracks: {} };
  const bus = softBus(o.ceiling, 0.3);
  const kick = kickSynth(0.28, -4, bus);
  const snare = snareSynth(o.snare, bus, o.snareBand, 0.7, o.snareBody);
  const hat = hatSynth(3200, 0.03, o.hat, bus);
  const { s: sub, pump } = duckedSub(o.sub, 0.14);
  const hornLP = new Tone.Filter({ type: "lowpass", frequency: 1200, rolloff: -12 }).connect(dark);
  new Tone.LFO({ frequency: "16m", min: o.hornLfo[0], max: o.hornLfo[1] }).connect(hornLP.frequency).sync().start(0);
  const bass = horn({ cutoff: 110, octaves: 4, attack: 0.09, decay: 0.25, sustain: 0.15, drive: 0.55, layers: [[0, 0.4], [7, 0.4], [19, 0.7]], volume: o.horn, keyFollow: 0.6, dest: hornLP });
  // the swells: slower attack, more sustain
  const swell = horn({ cutoff: 90, octaves: 4, attack: 0.35, decay: 0.8, sustain: 0.3, drive: 0.5, layers: [[0, 0.4], [7, 0.4], [19, 0.6]], volume: o.swell, keyFollow: 0.6, dest: hornLP });
  const skank = skankSynth(o.skank, 1400);
  // bar plan: 0–15 two-step, 16–23 half-time, 24–31 two-step
  const half = range(16, 24);
  const fills = [7, 15, 31];
  const two = range(0, 32).filter((b) => !half.includes(b) && !fills.includes(b));
  s.tracks = {
    kick: track("Kick", loopBars<number>(32, (t) => { kick.triggerAttackRelease("F1", "8n", t); pump(t); },
      [...sev(K, two), ...sev(K_FILL, fills), ...sev(K_HALF, half)])),
    snare: track("Snare", loopBars<number>(32, (t, v) => snare(t, v), [
      ...sev(S, two.filter((b) => b % 2 === 0)), ...sev(S_GHOST, two.filter((b) => b % 2)), ...sev(S_FILL, fills),
      ...sev(S_HALF, half.filter((b) => b !== 23)), ...sev(S_HALF_FILL, [23]),
    ])),
    hats: track("Hi-Hats", steps([0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0.5], (t, v) => hat.triggerAttackRelease("32n", t, v))),
    sub: track("Sub", fourBars<null>((t) => sub.triggerAttackRelease(chordAt(s, t).root, "2n.", t), ["0:0:0", "1:0:0", "2:0:0", "3:0:0"].map((at) => [at, null]))),
    bass: track("Horn-Bass", loopBars<{ note: string; len: string; vel: number }>(32, (t, ev) => bass(ev.note, ev.len, t, ev.vel),
      [...shift(CALL_A, 0, 1), ...shift(CALL_B, 4, 1), ...shift(CALL_B, 12, 0.7), ...shift(CALL_B, 24, 0.9), ...shift(CALL_A, 28, 0.8)])),
    swell: track("Horn-Swell", loopBars<{ note: string; len: string; vel: number }>(32, (t, ev) => swell(ev.note, ev.len, t, ev.vel),
      [...shift(SWELL, 16, 0.8), ...shift(SWELL, 20, 0.7)])),
    // the skank only where the horn rests or swells
    skank: track("Skank", loopBars<number>(32, (t) => skank.triggerAttackRelease(SKANK[chordAt(s, t).root], "32n", t, 0.6),
      sev([0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0], [...range(8, 12), ...half]))),
  };
  if (o.shaker !== null) {
    const shaker = hatSynth(2800, 0.018, o.shaker, bus);
    s.tracks.shaker = track("Shaker", loopBars<number>(32, (t, v) => shaker.triggerAttackRelease("32n", t, v),
      sev([0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3, 0.6, 0.3, 0, 0.3], [...two, ...fills])));
  }
  return s;
};
addStyle("baddadan-4", () => longCycle({ snare: 2, snareBody: -4, snareBand: 1800, hat: -5, shaker: -11, horn: -15.5, swell: -17, hornLfo: [700, 2200], sub: -9, ceiling: 0.5, skank: -13 }));

// --- 5: the background cut ----------------------------------------------------
// version 4 with the peaks taken out and the signature brought forward: the
// snare 6 dB down with as much tone as noise and a lower band (less crack,
// fewer peaks), no shaker (unheard anyway, one less 16th layer), hats 2 dB
// down, a lower drum-bus ceiling, the horn 2 dB up and its drifting filter
// never fully closed.
addStyle("baddadan-5", () => longCycle({ snare: -4, snareBody: 0, snareBand: 1500, hat: -7, shaker: null, horn: -13.5, swell: -15.5, hornLfo: [900, 2200], sub: -10.5, ceiling: 0.45, skank: -12 }));
