// The band's live half: reads the score, plays pads, bass, horns and leads, and mixes everything.
// It takes any audio context, so the same code can render a song offline to be measured.
import { SONGS } from './songs.js';
import { record, room } from './kit.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7, 12], 6: [0, 4, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], add9: [0, 4, 7, 14], '7sus4': [0, 5, 7, 10] };

/** `Am9` to a bass root and a close voicing round middle C, so changes move by steps. */
export function chord(name) {
  const [, l, a, q] = /^([A-G])([#b]?)(.*)$/.exec(name);
  const root = PC[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0);
  const notes = QUALITY[q].map((i) => { let m = 48 + root + i; while (m < 53) m += 12; while (m > 66) m -= 12; return m; }).sort((x, y) => x - y);
  return { root: 36 + ((root + 12) % 12) - (root > 7 ? 12 : 0), notes: [...new Set(notes)] };
}
/** A melody string to one list of { at, m, d } per bar. */
export function tune(str, by = 0) {
  return str.split('|').map((bar) => { let at = 0; const out = []; for (const w of bar.trim().split(/\s+/)) { const [n, d] = w.split(':'); if (n !== '-') { const [, l, a, o] = /^([A-G])([#b]?)(\d)$/.exec(n); out.push({ at, m: 12 * (+o + 1) + PC[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + by, d: +d }); } at += +d; } return Object.assign(out, { length16: at }); });
}
const parsed = new Map();
const ready = (s) => { if (!parsed.has(s)) parsed.set(s, { bars: s.chords.split(' ').map(chord), lead: s.lead ? tune(s.lead.m, s.lead.by) : null }); return parsed.get(s); };

const MIX = { kick: 0.5, snare: 0.46, clap: 0.4, hat: 0.62, open: 0.46, ride: 0.5, tom: 0.4, taiko: 0.42, na: 0.38, te: 0.34, ge: 0.34, snap: 0.5, crash: 0.36 };
// How loud each section of the band sits, so the score can keep simple numbers
const DESK = { bass: 0.62, warm: 1.5, strings: 1.5, choir: 1.6, lead: 1.55, keys: 1.7, wire: 1.7, pluck: 2.6, brass: 1.7 };
const PAN = { hat: 0.22, open: 0.26, ride: -0.3, na: 0.34, te: 0.4, ge: -0.2, snap: -0.12, crash: -0.18 };
const FORCE = { X: 1.25, x: 1, o: 0.45 };

export class Band {
  constructor(ac, out, { now = false, small = false } = {}) {
    this.ac = ac;
    this.seats = new Map();
    this.kit = record(ac, now);
    this.song = null;
    this.level = 1;
    this.n = 0;
    // Everything meets here; the filter is for when the world outside stops mattering
    this.veil = ac.createBiquadFilter(); this.veil.type = 'lowpass'; this.veil.frequency.value = 19000; this.veil.Q.value = 0.4;
    this.bus = this.gain(0.0001, this.veil);
    this.veil.connect(out);
    this.drums = this.gain(1, this.bus);
    this.duck = this.gain(1, this.bus);
    this.front = this.gain(1, this.bus);
    const hall = ac.createConvolver(); hall.buffer = room(ac, small ? 1.1 : 2.2);
    this.wet = this.gain(0.4, this.bus); hall.connect(this.wet);
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220; hp.connect(hall);
    this.hall = hp;
    // Echoes that cross the room, a dotted eighth apart
    this.echo = this.gain(0.3, null);
    const [a, b] = [ac.createDelay(2), ac.createDelay(2)]; this.taps = [a, b];
    const damp = ac.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2600;
    const back = this.gain(0.36, a);
    this.echo.connect(a); this.pan(-0.6, this.bus, a); a.connect(b); this.pan(0.6, this.bus, b); b.connect(damp); damp.connect(back);
  }

  gain(v, to) { const n = this.ac.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }
/** Fixed seats across the stage, shared by everyone who sits there. */
  pan(v, to, from = null) {
    let node = to;
    if (Math.abs(v) > 0.02 && this.ac.createStereoPanner) {
      const key = Math.round(v * 10);
      const seats = this.seats.get(to) ?? new Map(); this.seats.set(to, seats);
      node = seats.get(key);
      if (!node) { node = this.ac.createStereoPanner(); node.pan.value = key / 10; node.connect(to); seats.set(key, node); }
    }
    if (from) from.connect(node);
    return node;
  }

  play(name, level, t) {
    this.level = level;
    const s = SONGS[name] ?? null;
    if (s === this.song) return;
    this.song = s;
    const q = this.bus.gain;
    q.cancelScheduledValues(t); q.setTargetAtTime(s ? s.mix ?? 1 : 0.0001, t, s ? 0.12 : 0.4);
    if (!s) return;
    this.len = 60 / s.bpm / 4;
    for (const d of this.taps) d.delayTime.setValueAtTime(this.len * 3, t);
    this.wet.gain.setTargetAtTime(s.room, t, 0.2);
    this.form = s.form; this.at = 0; this.n = 0;
    this.turn = !!s.crash;
  }
  /** Close a door on the music, or open it again. */
  muffle(on, t) { this.veil.frequency.cancelScheduledValues(t); this.veil.frequency.setTargetAtTime(on ? 420 : 19000, t, on ? 0.12 : 0.25); }

  /** Play one sixteenth at time t. */
  step(t0) {
    const { song: s, len, level } = this;
    const i = this.n % 16;
    if (i === 0) {
      const want = level > 1 && s.boss ? s.boss : s.form;
      if (want !== this.form && this.n % 32 === 0) { this.form = want; this.at = 0; this.n = 0; this.turn = true; }
    }
    let sec = s.sections[this.form[this.at]];
    let part = ready(sec);
    if (this.n >= part.bars.length * 16) { this.n = 0; this.at = (this.at + 1) % this.form.length; sec = s.sections[this.form[this.at]]; part = ready(sec); this.turn = true; }
    const t = t0 + (i % 2 ? len * (s.swing ?? 0) : 0);
    const bar = Math.floor(this.n / 16);
    const last = bar === part.bars.length - 1;
    const ch = part.bars[bar];
    const calm = level < 1;
    if (i === 0) {
      if (sec.pad) this.pad(ch.notes, t, len * 16, sec.pad[1], sec.pad[0]);
      if (sec.choir && !calm) this.pad(ch.notes.map((m) => m + 12), t, len * 16, sec.choir, 'choir');
      if (this.turn && !calm && !sec.soft) this.hit('crash', t, 0.8);
      this.turn = false;
      if (sec.rise && last && !calm) this.riser(t, len * 16);
    }
    this.melody(sec, part, ch, i, bar, t, calm);
    if (!calm) this.rhythm(sec, i, last, t);
    this.n++;
  }

  melody(sec, part, ch, i, bar, t, calm) {
    const { len } = this;
    const b = sec.bass?.p[i];
    if (b && b !== '.' && (!calm || i === 0)) this.bass(ch.root + (b === '^' ? 12 : b === '5' ? 7 : 0), t, len * (calm ? 10 : sec.bass.len ?? 1.2), sec.bass.v * (calm ? 0.7 : 1));
    const a = sec.arp?.p[i];
    if (a && a !== '.') { const q = ch.notes[+a % ch.notes.length] + 12 * Math.floor(+a / ch.notes.length) + sec.arp.up; this.voice(calm ? 'keys' : sec.arp.on, q, t, len * 1.4, calm ? 0.07 : sec.arp.v, i % 4 < 2 ? -0.55 : 0.55); }
    if (sec.stab?.p[i] === 'X' && !calm) this.brass(ch.notes, t, len * 2.4, sec.stab.v);
    if (!part.lead) return;
    for (const e of part.lead[bar % part.lead.length]) if (e.at === i) {
      const { on, v, also } = sec.lead;
      if (calm) { this.voice('keys', e.m, t, e.d * len, 0.17, 0); continue; }
      this.voice(on, e.m, t, e.d * len, v, 0.06);
      if (also) this.voice(also[0], e.m + also[2], t, e.d * len, also[1], -0.25);
    }
  }

  rhythm(sec, i, last, t) {
    const D = sec.drums; if (!D) return;
    const fill = last && i >= 12 && !sec.soft;
    for (const k in D) { const c = D[k][i]; if (c === '.' || !FORCE[c] || (fill && (k === 'snare' || k === 'clap'))) continue; this.hit(k, t, FORCE[c] * (0.93 + 0.07 * Math.cos(this.n * 2.4))); }
    if (fill) { this.hit('tom', t, 0.7 + (i - 12) * 0.1, 1.5 - (i - 12) * 0.2); if (i > 13) this.hit('snare', t, 0.7); }
    if (D.kick && D.kick[i] !== '.') { const q = this.duck.gain; q.setValueAtTime(0.5, t); q.linearRampToValueAtTime(1, t + 0.2); }
  }

  // ---------------------------------------------------------------- voices
  sample(name, t, v, rate, pan, to, sends) {
    if (!this.kit[name]) return null; // still being recorded
    const s = this.ac.createBufferSource(); s.buffer = this.kit[name]; s.playbackRate.value = rate;
    const e = this.gain(v, null); s.connect(e); this.pan(pan, to, e);
    if (sends) { e.connect(this.hall); if (sends > 1) e.connect(this.echo); }
    s.start(t);
    return [s, e];
  }
  hit(name, t, force = 1, rate = 1) { this.sample(name, t, MIX[name] * force, rate, PAN[name] ?? 0, this.drums, ['snare', 'clap', 'taiko', 'na', 'tom', 'snap', 'crash'].includes(name) ? 1 : 0); }
  osc(type, f, t, d, to, det = 0) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; }
  filt(type, f, q, to) { const n = this.ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n; }
  shape(t, a, v, hold, r, to) { const e = this.ac.createGain(); const q = e.gain; q.setValueAtTime(0.0001, t); q.linearRampToValueAtTime(v, t + a); q.setValueAtTime(v, t + Math.max(a, hold)); q.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + r); e.connect(to); return e; }

  voice(kind, m, t, d, v, pan) {
    v *= DESK[kind] ?? DESK.lead;
    if (kind === 'keys') { const e = this.sample('keys', t, v, hz(m) / 440, pan, this.duck, 2)?.[1]; if (!e) return; e.gain.setValueAtTime(v, t + Math.max(0.3, d)); e.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.3, d) + 0.5); return; }
    if (kind === 'wire') { this.sample('wire', t, v, hz(m) / 220, pan, this.front, 2); return; }
    if (kind === 'pluck') { this.sample('pluck', t, v, hz(m) / 220, pan, this.duck, 2); return; }
    const horn = kind === 'horn';
    const e = this.shape(t, horn ? 0.05 : 0.018, v, d * 0.82, horn ? 0.2 : 0.14, this.pan(pan, this.front));
    e.connect(this.hall); e.connect(this.echo);
    const f = this.filt('lowpass', horn ? 700 : 2600, horn ? 0.8 : 1.6, e);
    if (horn) { f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1900, t + 0.09); f.frequency.linearRampToValueAtTime(1200, t + Math.max(0.12, d)); }
    const from = this.was && t - this.was.t < 0.5 && !horn ? this.was.m : m;
    this.was = { m, t: t + d };
    for (const [type, det] of horn ? [['sawtooth', -5], ['sawtooth', 5]] : [['sawtooth', -8], ['square', 6]]) {
      const o = this.osc(type, hz(from), t, d + 0.24, f, det);
      if (from !== m) o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.045);
      if (d > 0.35) { const l = this.ac.createOscillator(); const a = this.gain(0, o.detune); l.frequency.value = 5.3; a.gain.setValueAtTime(0, t + 0.2); a.gain.linearRampToValueAtTime(horn ? 9 : 13, t + Math.min(0.6, d)); l.connect(a); l.start(t + 0.2); l.stop(t + d + 0.24); }
    }
  }
  /** Let a recorded note ring for d seconds, then damp it. */
  damp(got, t, d, v) { if (!got) return; const [s, e] = got; const end = t + d; e.gain.setValueAtTime(v, end); e.gain.exponentialRampToValueAtTime(0.0001, end + 0.1); s.stop(end + 0.12); }
  bass(m, t, d, v) {
    v *= DESK.bass;
    this.damp(this.sample('bass', t, v, hz(m) / 55, 0, this.bus), t, Math.min(d, 1), v);
    this.osc('sine', hz(m), t, d + 0.1, this.shape(t, 0.006, v * 0.62, d * 0.7, 0.08, this.bus));
  }
  brass(notes, t, d, v) { v *= DESK.brass; notes.slice(0, 3).forEach((m, i) => this.damp(this.sample('brass', t, v, hz(m) / 220, (i - 1) * 0.4, this.front, 1), t, d, v)); }
  pad(notes, t, d, v, kind) {
    if (!this.kit[kind]) return;
    v *= DESK[kind];
    const e = this.ac.createGain(); const q = e.gain;
    q.setValueAtTime(0.0001, t); q.linearRampToValueAtTime(v, t + (kind === 'strings' ? 0.12 : 0.4)); q.setValueAtTime(v, t + d * 0.86); q.linearRampToValueAtTime(0.0001, t + d + 0.3);
    e.connect(this.duck); e.connect(this.hall);
    for (const m of notes) { const s = this.ac.createBufferSource(); s.buffer = this.kit[kind]; s.loop = true; s.playbackRate.value = hz(m) / 220; s.connect(e); s.start(t, (m * 0.137) % 1.9); s.stop(t + d + 0.32); }
  }
  riser(t, d) { if (!this.kit.crash) return; const s = this.ac.createBufferSource(); s.buffer = this.kit.crash; s.loop = true; s.loopEnd = 0.3; const e = this.ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.12, t + d); e.gain.linearRampToValueAtTime(0.0001, t + d + 0.03); const f = this.filt('bandpass', 700, 1.2, e); f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(7000, t + d); s.connect(f); e.connect(this.bus); s.start(t); s.stop(t + d + 0.05); }
}
