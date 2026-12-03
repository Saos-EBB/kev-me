// The shared parts of /beat: the master chain every style plays into, the
// pattern helpers, and the registry of styles. Each file in styles/ builds
// its styles from these and registers them with addStyle(); beat.ts picks
// them all up and makes a button per style.
import * as Tone from "tone";

export type Chord = { name: string; root: string; fifth?: string; notes?: string[] };
export type Track = { label: string; mute: boolean };
export type Style = { bpm: [min: number, max: number, start: number]; swing: number; dark: number; chords: Chord[]; tracks: Record<string, Track> };

export const transport = Tone.getTransport();
transport.swingSubdivision = "16n";
export const BAR = transport.PPQ * 4;

// master: everything → low-pass → high-pass → gate → volume → limiter → speakers. The
// high-pass and the gate stay open; only the drop moves them.
// a limiter at the end: no style and no drop can clip
export const out = new Tone.Volume(Tone.gainToDb(0.7)).chain(new Tone.Limiter(-1), Tone.getDestination());
export const gate = new Tone.Gain(1).connect(out);
export const hp = new Tone.Filter(20, "highpass").connect(gate);
export const dark = new Tone.Filter(1300, "lowpass").connect(hp);
export const room = new Tone.Reverb({ decay: 3.5, wet: 0.35 }).connect(dark);

// the bar's chord; never below bar 0 (a time just before a restart reads as negative ticks)
export const chordAt = (s: Style, t: number) => s.chords[Math.max(0, Math.floor(transport.getTicksAtTime(t) / BAR)) % s.chords.length];
// one bar of 16ths, looped; 0 = rest, else the hit's strength
export const steps = (pattern: number[], hit: (time: number, v: number) => void) =>
  new Tone.Sequence((time, v) => { if (v) hit(time, v); }, pattern, "16n").start(0);
// any: Tone.Part's event types don't infer from these arrays
export const fourBars = <T,>(cb: (t: number, ev: T) => void, events: any[]) => {
  const p = new Tone.Part(cb as any, events).start(0);
  p.loop = true;
  p.loopEnd = "4m";
  return p;
};
export const track = (label: string, part: { mute: boolean }): Track => ({ label, get mute() { return part.mute; }, set mute(v) { part.mute = v; } });


// every style by key; a key's part before "-" groups the buttons
// ("baddadan-3" sits in the baddadan row). A style is only a recipe until
// it's first picked: getStyle() builds its synths then (building all 30 at
// once took a second or more), muted until useStyle unmutes them.
export const STYLES: Record<string, () => Style> = {};
export const addStyle = (key: string, build: () => Style) => { STYLES[key] = build; };
const built: Record<string, Style> = {};
export const getStyle = (key: string) => built[key] ??= (() => {
  const s = STYLES[key]();
  Object.values(s.tracks).forEach((t) => (t.mute = true));
  return s;
})();
