// All sound is synthesised here: a small step sequencer for the score and one-shots for effects.
import { options } from './options.js';
import { SONGS } from './songs.js';

let ac = null;
let master;
let music;
let fxBus;
let verb;
let noiseBuf;
let song = null;
let step = 0;
let next = 0;
let level = 1;
let timer = null;
const last = {};

export function startAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ac = new AC({ latencyHint: 'interactive' }); } catch { ac = null; return; }
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 5;
  comp.connect(ac.destination);
  master = gain(0, comp);
  music = gain(0.5, master);
  fxBus = gain(0.72, master);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.sampleRate * 1.8;
  const ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
  verb = ac.createConvolver();
  verb.buffer = ir;
  verb.connect(gain(0.32, music));
  applyVolume();
  timer = setInterval(tick, 40);
  document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });
}

export function applyVolume() { if (ac) master.gain.setTargetAtTime(options.mute ? 0 : options.volume, ac.currentTime, 0.03); }

function gain(v, to) { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; }
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

/** Switch the score. intensity 0 calm, 1 full, 2 boss. */
export function play(name, intensity = 1) {
  level = intensity;
  if (song === SONGS[name]) return;
  song = SONGS[name] ?? null;
  step = 0;
  next = ac ? ac.currentTime + 0.08 : 0;
}
export function setIntensity(n) { level = n; }

function tick() {
  if (!song || !ac || ac.state !== 'running') return;
  if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
  const len = 60 / song.bpm / 4;
  while (next < ac.currentTime + 0.16) { playStep(song, step, next + (step % 2 ? len * (song.swing ?? 0) : 0), len); next += len; step++; }
}

function playStep(s, n, t, len) {
  const bars = s.chords.length;
  const bar = Math.floor(n / 16) % bars;
  const i = n % 16;
  const ch = s.chords[bar];
  const root = ch[0];
  if (i === 0 && s.pad) for (const m of ch) pad(m + (s.padUp ?? 0), t, len * 16.5, s.pad);
  const b = s.bass?.[i];
  if (b && b !== '.' && (level > 0 || i % 8 === 0)) bass(root - 24 + (b === '^' ? 12 : b === '5' ? 7 : 0), t, len * (s.bassLen ?? 1.3), s.bassTone ?? 700);
  if (s.arp && (level > 0 || s.arpAlways)) { const k = s.arp[n % s.arp.length]; if (k !== '.') { const q = ch[(+k) % ch.length] + 12 * Math.floor(+k / ch.length); pluck(q + (s.arpUp ?? 12), t, s.arpVol ?? 0.07); } }
  if (level > 0) {
    if (s.kick?.[i] === 'x') kick(t);
    if (s.snare?.[i] === 'x') snare(t);
    if (s.hat?.[i] === 'x') hat(t, i % 4 === 2 ? 0.09 : 0.045);
    if (level > 1 && i % 2 === 1) hat(t, 0.05);
    if (level > 1 && i % 4 === 0) kick(t);
  }
  if (s.lead && (level > 0 || s.leadAlways)) { const L = s.lead[Math.floor(n / 16) % s.lead.length]; for (const [at, m, d] of L) if (at === i) lead(m + (level > 1 ? 12 : 0), t, d * len, s.leadVol ?? 0.09); }
}

function osc(type, f, t, d, to, det = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; }
function env(t, a, peak, d, to) { const n = ac.createGain(); n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(peak, t + a); n.gain.exponentialRampToValueAtTime(0.0001, t + a + d); n.connect(to); return n; }
function filt(type, f, q, to) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }
function noise(t, d, to, rate = 1) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = rate; s.connect(to); s.start(t, Math.random() * 0.5); s.stop(t + d); }

function pad(m, t, d, v) { const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + d * 0.3); e.gain.linearRampToValueAtTime(0.0001, t + d); e.connect(music); e.connect(verb); const f = filt('lowpass', 900, 0.6, e); f.frequency.linearRampToValueAtTime(1500, t + d * 0.5); for (const q of [-9, 8]) osc('sawtooth', hz(m), t, d, f, q); }
function bass(m, t, d, tone) { const e = env(t, 0.006, 0.34, d, music); const f = filt('lowpass', tone, 7, e); f.frequency.setValueAtTime(tone * 1.8, t); f.frequency.exponentialRampToValueAtTime(tone * 0.35, t + d); osc('sawtooth', hz(m), t, d + 0.05, f); osc('square', hz(m - 12), t, d + 0.05, f); }
function pluck(m, t, v) { const e = env(t, 0.003, v, 0.2, music); e.connect(verb); const f = filt('lowpass', 2600, 2, e); osc('square', hz(m), t, 0.24, f); }
function lead(m, t, d, v) { const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + 0.02); e.gain.setValueAtTime(v, t + Math.max(0.03, d * 0.7)); e.gain.linearRampToValueAtTime(0.0001, t + d + 0.12); e.connect(music); e.connect(verb); const f = filt('lowpass', 2300, 1.4, e); for (const q of [-7, 7]) { const o = osc('sawtooth', hz(m), t, d + 0.14, f, q); const l = ac.createOscillator(); const a = ac.createGain(); l.frequency.value = 5.4; a.gain.value = 9; l.connect(a); a.connect(o.detune); l.start(t + 0.14); l.stop(t + d + 0.14); } }
function kick(t) { const e = env(t, 0.002, 0.7, 0.2, music); const o = osc('sine', 150, t, 0.24, e); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); }
function snare(t) { const e = env(t, 0.001, 0.26, 0.15, music); e.connect(verb); noise(t, 0.18, filt('highpass', 1300, 0.7, e)); osc('triangle', 190, t, 0.09, env(t, 0.001, 0.2, 0.08, music)); }
function hat(t, v) { noise(t, 0.05, filt('highpass', 7600, 0.7, env(t, 0.001, v, 0.035, music)), 1.4); }

const sweep = (type, a, b, d, v, t, to = fxBus) => { const e = env(t, 0.003, v, d, to); const o = osc(type, a, t, d + 0.03, e); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + d); };
const burst = (f0, f1, d, v, t, q = 0.8, type = 'lowpass') => { const e = env(t, 0.002, v, d, fxBus); const f = filt(type, f0, q, e); f.frequency.exponentialRampToValueAtTime(f1, t + d); noise(t, d + 0.05, f); };

const FX = {
  shot: (t) => { sweep('square', 900, 170, 0.08, 0.1, t); burst(5200, 700, 0.07, 0.16, t); },
  spread: (t) => { sweep('sawtooth', 640, 110, 0.11, 0.12, t); burst(4200, 500, 0.11, 0.22, t); },
  laser: (t) => { sweep('sawtooth', 2100, 190, 0.26, 0.12, t); sweep('sine', 1050, 90, 0.3, 0.18, t); },
  rocket: (t) => { burst(500, 2600, 0.3, 0.26, t, 1.4, 'bandpass'); sweep('sine', 190, 60, 0.25, 0.3, t); },
  foe: (t) => { sweep('square', 330, 130, 0.13, 0.08, t); burst(1900, 400, 0.08, 0.08, t); },
  warn: (t) => { sweep('sine', 1250, 1250, 0.05, 0.05, t); sweep('sine', 1250, 1250, 0.05, 0.05, t + 0.09); },
  hit: (t) => burst(2600, 900, 0.045, 0.14, t, 2, 'bandpass'),
  clink: (t) => sweep('triangle', 2700, 2100, 0.05, 0.07, t),
  foedown: (t) => { burst(1800, 160, 0.26, 0.26, t); sweep('square', 280, 50, 0.2, 0.09, t); },
  boom: (t) => { burst(1500, 60, 0.6, 0.6, t); sweep('sine', 120, 30, 0.45, 0.6, t); },
  far: (t) => burst(300, 50, 1.2, 0.3, t),
  jump: (t) => { sweep('triangle', 230, 430, 0.1, 0.1, t); burst(900, 2300, 0.08, 0.04, t, 1, 'bandpass'); },
  land: (t) => { burst(480, 90, 0.1, 0.22, t); },
  step: (t) => burst(700 + Math.random() * 300, 180, 0.045, 0.06, t),
  heel: (t) => { burst(2300, 500, 0.035, 0.16, t, 1.6, 'bandpass'); sweep('sine', 190, 90, 0.05, 0.12, t); },
  slide: (t) => burst(3200, 500, 0.32, 0.12, t, 1, 'bandpass'),
  hurt: (t) => { sweep('sawtooth', 300, 70, 0.2, 0.2, t); burst(1200, 180, 0.16, 0.26, t); },
  down: (t) => { sweep('sawtooth', 220, 34, 1, 0.24, t); },
  pick: (t) => [0, 4, 7, 12].forEach((n, i) => sweep('square', hz(72 + n), hz(72 + n), 0.09, 0.06, t + i * 0.05)),
  page: (t) => [0, 7].forEach((n, i) => sweep('triangle', hz(81 + n), hz(81 + n), 0.12, 0.09, t + i * 0.06)),
  heal: (t) => [0, 5, 9, 12, 17].forEach((n, i) => sweep('sine', hz(65 + n), hz(65 + n), 0.24, 0.1, t + i * 0.07)),
  tear: (t) => { for (let i = 0; i < 9; i++) burst(3600 - i * 170, 1200, 0.05, 0.16, t + i * 0.034 + Math.random() * 0.01, 1.2, 'bandpass'); burst(800, 100, 0.4, 0.2, t + 0.26); },
  cuff: (t) => { burst(4800, 2400, 0.03, 0.06, t, 2, 'bandpass'); sweep('triangle', 2900, 2700, 0.03, 0.03, t + 0.06); },
  roar: (t) => { const e = env(t, 0.2, 0.34, 1.8, fxBus); e.connect(verb); const f = filt('lowpass', 700, 5, e); f.frequency.linearRampToValueAtTime(240, t + 1.9); for (const q of [48, 52, 61]) { const o = osc('sawtooth', q, t, 2, f); o.frequency.linearRampToValueAtTime(q * 1.7, t + 0.5); o.frequency.linearRampToValueAtTime(q * 0.7, t + 2); } noise(t, 2, f, 0.5); },
  train: (t) => { burst(260, 200, 2.2, 0.26, t); for (let i = 0; i < 8; i++) burst(700, 200, 0.06, 0.18, t + i * 0.22 + (i % 2) * -0.13); },
  thunder: (t) => { burst(900, 40, 2.2, 0.4, t); },
  zap: (t) => { for (let i = 0; i < 6; i++) sweep('sawtooth', 200 + Math.random() * 1600, 80, 0.05, 0.08, t + i * 0.035); },
  ui: (t) => sweep('triangle', 700, 900, 0.05, 0.08, t),
  title: (t) => { sweep('sine', 58, 36, 1.8, 0.7, t); burst(1300, 60, 1.6, 0.26, t); },
  ding: (t) => { sweep('sine', 1318, 1318, 0.9, 0.14, t); sweep('sine', 1046, 1046, 1.1, 0.14, t + 0.34); },
  win: (t) => [0, 4, 7, 11, 14, 19].forEach((n, i) => { sweep('sawtooth', hz(60 + n), hz(60 + n), 0.7, 0.05, t + i * 0.09); }),
};
const GAP = { shot: 0.05, hit: 0.03, clink: 0.05, step: 0.08, foe: 0.05, boom: 0.06, warn: 0.1 };

export function sfx(name) {
  if (!ac || ac.state !== 'running' || options.mute) return;
  const t = ac.currentTime;
  if (t - (last[name] ?? -1) < (GAP[name] ?? 0.02)) return;
  last[name] = t;
  FX[name]?.(t);
}
export const audioState = () => ({ ready: !!ac, state: ac?.state ?? 'none', step });
