// The band's recorded half. Every drum and plucked string is computed once into a buffer when sound
// starts, so playing a note later costs almost nothing, even on a phone.
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 1073741823.5) - 1; };

/** One-pole high-pass over noise, for anything made of metal or wire. */
const hiss = (cut, sr) => { let x0 = 0; let y = 0; const a = 1 / (1 + (TAU * cut) / sr); return () => { const x = rnd(); y = a * (y + x - x0); x0 = x; return y; }; };
const RATIOS = [1, 1.342, 1.23, 1.655, 2.002, 2.542];

const RECIPES = {
  kick: [0.42, (sr) => { let p = 0; return (t) => { p += (TAU * (46 + 150 * Math.exp(-t * 42))) / sr; return Math.tanh(1.7 * Math.sin(p) * Math.exp(-t * 8.5)) + rnd() * 0.24 * Math.exp(-t * 380); }; }],
  snare: [0.34, (sr) => { const n = hiss(1500, sr); let p = 0; return (t) => { p += (TAU * (176 + 90 * Math.exp(-t * 60))) / sr; return Math.tanh(1.3 * (n() * 0.78 * Math.exp(-t * 17) + Math.sin(p) * 0.6 * Math.exp(-t * 26))); }; }],
  clap: [0.36, (sr) => { const n = hiss(1100, sr); return (t) => { let e = 0; for (const d of [0, 0.011, 0.023]) if (t >= d) e = Math.max(e, Math.exp(-(t - d) * 160)); return n() * (e * 0.8 + (t > 0.023 ? Math.exp(-(t - 0.023) * 17) * 0.55 : 0)); }; }],
  hat: [0.09, (sr) => { const n = hiss(8200, sr); return (t) => n() * Math.exp(-t * 78); }],
  open: [0.42, (sr) => { const n = hiss(7400, sr); return (t) => n() * Math.exp(-t * 11) * 0.8; }],
  ride: [0.9, (sr) => { const n = hiss(6500, sr); return (t) => { let s = 0; for (const r of RATIOS) s += Math.sign(Math.sin(TAU * 540 * r * t)); return (s * 0.03 + n() * 0.16) * Math.exp(-t * 5); }; }],
  crash: [2.4, (sr) => { const n = hiss(3600, sr); return (t) => n() * (Math.exp(-t * 2.3) * 0.75 + Math.exp(-t * 26) * 0.4); }],
  tom: [0.6, (sr) => { let p = 0; return (t) => { p += (TAU * (104 + 66 * Math.exp(-t * 22))) / sr; return Math.tanh(1.4 * Math.sin(p)) * Math.exp(-t * 7.5) + rnd() * 0.12 * Math.exp(-t * 90); }; }],
  taiko: [1.3, (sr) => { let p = 0; let lp = 0; return (t) => { p += (TAU * (56 + 52 * Math.exp(-t * 26))) / sr; lp += (rnd() - lp) * 0.16; return Math.tanh(1.9 * Math.sin(p) * Math.exp(-t * 4.4)) * 0.95 + lp * 1.4 * Math.exp(-t * 34); }; }],
  // The high drum and the low drum of a pair every wedding in the city owns
  na: [0.5, () => (t) => (Math.sin(TAU * 392 * t) * Math.exp(-t * 11) * 0.55 + Math.sin(TAU * 784 * t) * Math.exp(-t * 15) * 0.4 + Math.sin(TAU * 1176 * t) * Math.exp(-t * 22) * 0.26 + rnd() * 0.4 * Math.exp(-t * 260))],
  te: [0.1, (sr) => { const n = hiss(900, sr); return (t) => n() * Math.exp(-t * 74) * 0.7 + Math.sin(TAU * 330 * t) * Math.exp(-t * 60) * 0.4; }],
  ge: [0.62, (sr) => { let p = 0; return (t) => { p += (TAU * (74 + 40 * Math.min(1, t * 6))) / sr; return Math.tanh(1.3 * Math.sin(p)) * Math.exp(-t * 6.4) + rnd() * 0.1 * Math.exp(-t * 200); }; }],
  snap: [0.16, (sr) => { const n = hiss(1900, sr); return (t) => n() * (Math.exp(-t * 90) * 0.8) + Math.sin(TAU * 1500 * t) * Math.exp(-t * 70) * 0.16; }],
  // Tuned to A3 and repitched. Hammered wire: two courses, very slightly at odds
  wire: [2.2, (sr) => {
    const mk = (f) => { const n = Math.round(sr / f); const b = Float32Array.from({ length: n }, (_, i) => rnd() * (i < n * 0.5 ? 1 : 0.4)); let i = 0; return () => { const v = b[i]; const j = (i + 1) % n; b[i] = (v + b[j]) * 0.4985; i = j; return v; }; };
    const a = mk(220); const b = mk(220.9); let lp = 0; return (t) => { const v = a() * 0.6 + b() * 0.5; lp += (v - lp) * 0.62; return lp * Math.min(1, t * 900) * (1 - t / 2.2); };
  }],
  // Tuned to A4. Tine, felt, a little growl when it is hit
  keys: [2.6, () => (t) => { const m = Math.sin(TAU * 440 * t) * 1.5 * Math.exp(-t * 3.4); return (Math.sin(TAU * 440 * t + m) * 0.72 * Math.exp(-t * 2.1) + Math.sin(TAU * 440 * 7.02 * t) * 0.1 * Math.exp(-t * 17) + Math.sin(TAU * 220 * t) * 0.12 * Math.exp(-t * 2.6)) * Math.min(1, t * 500) * (1 - t / 2.6); }],
};

/** A sum of harmonics, computed by rotation rather than by calling sin a million times. */
function harmonics(d, sr, f, count, level, { detune = 0, decay = null, amp = 1 } = {}) {
  for (let h = 1; h <= count; h++) {
    const v = level(h) * amp; if (Math.abs(v) < 1e-4 || h * f > sr * 0.46) continue;
    const w = (TAU * (h * f + detune * h)) / sr; const c = 2 * Math.cos(w); const ph = (h * h * 0.7) % TAU;
    let y1 = Math.sin(ph - w); let y0 = Math.sin(ph - 2 * w); let e = v; const k = decay ? Math.exp(-decay(h) / sr) : 1;
    for (let i = 0; i < d.length; i++) { const y = c * y1 - y0; y0 = y1; y1 = y; d[i] += y * e; e *= k; }
  }
}
const vowel = (f) => 1.3 * Math.exp(-(((f - 620) / 190) ** 2)) + 0.8 * Math.exp(-(((f - 1080) / 210) ** 2)) + 0.16 * Math.exp(-(((f - 2600) / 500) ** 2));
const LOW = 22050;
// Sustained sections of the band, as two-second loops at A3, a slightly different player in each ear.
// Every partial fits the loop a whole number of times, so the seam cannot be heard.
const LOOPS = {
  warm: (h) => (1 / h) / (1 + (h / 5) ** 3), strings: (h) => (1 / h) / (1 + (h / 15) ** 2), choir: (h) => vowel(h * 220) / Math.sqrt(h),
};
const PLUCKED = {
  bass: [1.1, 55, 40, (h) => 1 / h, (h) => 1.6 + h * 1.25], pluck: [0.5, 220, 36, (h) => 1 / h, (h) => 9 + h * 1.5], brass: [0.9, 220, 32, (h) => 1 / h ** 0.9, (h) => 2.6 + h * 0.5],
};

function drum(ac, name) {
  const [len, make] = RECIPES[name];
  const sr = ['kick', 'tom', 'taiko', 'ge', 'wire', 'keys'].includes(name) ? LOW : 32000;
  const n = Math.floor(len * sr); const buf = ac.createBuffer(1, n, sr); const d = buf.getChannelData(0); const f = make(sr);
  for (let i = 0; i < n; i++) d[i] = f(i / sr) * Math.min(1, (n - i) / 200);
  return buf;
}
function loop(ac, name) {
  const buf = ac.createBuffer(2, LOW * 2, LOW);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); harmonics(d, LOW, 220, 26, LOOPS[name], { amp: 0.42 }); harmonics(d, LOW, 220, 26, LOOPS[name], { amp: 0.42, detune: c ? 1 : -1 }); harmonics(d, LOW, 220, 12, LOOPS[name], { amp: 0.26, detune: c ? -1.5 : 1.5 }); }
  return buf;
}
function plucked(ac, name) {
  const [len, f, count, level, decay] = PLUCKED[name]; const n = Math.floor(len * LOW); const buf = ac.createBuffer(1, n, LOW); const d = buf.getChannelData(0);
  harmonics(d, LOW, f, count, level, { decay, amp: 0.6 }); harmonics(d, LOW, f, count, level, { decay, amp: 0.4, detune: f * 0.004 });
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / 30, (n - i) / 300);
  return buf;
}

/** Fills the kit a piece at a time so the first tap never stalls; `now` does it all at once. */
export function record(ac, now = false) {
  const kit = {};
  const jobs = [...Object.keys(LOOPS).map((k) => () => { kit[k] = loop(ac, k); }), ...Object.keys(PLUCKED).map((k) => () => { kit[k] = plucked(ac, k); }), ...Object.keys(RECIPES).map((k) => () => { kit[k] = drum(ac, k); })];
  if (now) jobs.forEach((j) => j());
  else { const go = () => { jobs.shift()?.(); if (jobs.length) setTimeout(go, 4); }; go(); }
  return kit;
}

/** A room: noise that dies away and gets darker as it goes, different in each ear. */
export function room(ac, seconds = 2.6) {
  const n = Math.floor(ac.sampleRate * seconds);
  const ir = ac.createBuffer(2, n, ac.sampleRate); // a convolver insists on the context's own rate
  for (let c = 0; c < 2; c++) {
    const q = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < n; i++) { const u = i / n; lp += (rnd() - lp) * (0.75 - 0.62 * u); q[i] = lp * (1 - u) ** 3.2 * Math.min(1, i / 260); }
  }
  return ir;
}
