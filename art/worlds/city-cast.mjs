// Who and what is on the street tonight: suits with monitors for heads, drones, printers with
// opinions, taxis, gas cylinders, bamboo scaffolding and one very tall stack of filing cabinets.
import { Scene, L, fbm, noise2, hash2, rng, clamp, smooth, brick, corrugated, Img } from '../lib/scene.mjs';
import { packAtlas } from '../lib/atlas.mjs';
import { sprite, round } from '../lib/paintbox.mjs';
import { gunnerFrames, crtHead } from '../models/cast.mjs';
import { neon } from '../lib/street.mjs';
import { letters } from '../lib/letters.mjs';

const vary = (c, t) => c.map((v) => v * t);

function foes() {
  const F = [
    ...gunnerFrames('suit', { SUIT: ['#16181c', '#262a2e', '#3a4044', '#525a5c', '#7d8784'], SUITF: ['#101214', '#1a1d20', '#282c2f', '#3a4042', '#525a5a'], SHIRT: ['#6a7078', '#8d949a', '#b4bab8', '#d6d8d0', '#f0eee2'], SLACK: ['#121317', '#1d2024', '#2b3034', '#3e4648', '#5c6664'], SLACKF: ['#0c0d10', '#141619', '#1e2124', '#2a2f32', '#3c4244'], SKIN: ['#2a2c34', '#3c404a', '#565c68', '#7c8490', '#a8b0b8'] }, crtHead),
  ];
  const drone = (n) => ({ name: `drone${n}`, ox: 44, oy: 46, img: sprite(88, 56, (s) => {
    const k = L('#4a5468');
    s.disc(44, 32, 25, 14, (x, y, a, b) => vary(k, 0.35 + 0.9 * clamp(0.5 + a * 0.35 - b * 0.75)));
    s.box(22, 31, 44, 2, '#181c26').disc(44, 34, 10, 9, '#12141c').disc(44, 34, 7, 6.5, '#7a0f18', 1.1).disc(45, 33, 4, 4, '#ff4a4a', 2.2).box(46, 31, 2, 2, '#ffe0d0', 2);
    for (const d of [-1, 1]) { s.line(44 + d * 18, 26, 44 + d * 33, 16, '#6a7488', { w: 3 }); s.box(44 + d * 33 - 2, 9, 4, 8, '#2a303c'); const r = n ? 17 : 9; s.box(44 + d * 33 - r / 1, 8, r * 2, 1, '#aab4c8'); s.box(44 + d * 33 - r / 2, 7, r, 1, '#dfe6f4'); }
    s.line(34, 45, 30, 52, '#2a303c', { w: 2 }).line(54, 45, 58, 52, '#2a303c', { w: 2 });
    letters(s, 26, 25, 'HR', 1, '#e8c84a', 0.6);
  }) });
  F.push(drone(0), drone(1));
  // A ball of everything nobody read
  F.push({ name: 'ball', ox: 31, oy: 31, img: sprite(62, 62, (s) => s.disc(31, 31, 29, 29, (x, y, a, b) => {
    const r = a * a + b * b;
    let best = 9; let id = 0; let second = 9;
    for (let i = 0; i < 15; i++) { const q = [Math.cos(i * 2.4) * Math.sqrt(i / 15) * 0.95, Math.sin(i * 2.4) * Math.sqrt(i / 15) * 0.95]; const d = Math.hypot(a - q[0], b - q[1]); if (d < best) { second = best; best = d; id = i; } else if (d < second) second = d; }
    if (r > 0.9 + 0.1 * noise2(a * 6, b * 6, 3)) return null;
    const edge = second - best < 0.06;
    const c = id % 5 === 2 ? L('#e8b8a8') : id % 7 === 3 ? L('#b8c8e0') : L('#e8e2d0');
    const line = Math.abs(Math.sin((a * Math.cos(id) + b * Math.sin(id)) * 17)) < 0.28 && best < 0.2;
    return vary(c, (edge ? 0.3 : line ? 0.45 : 0.6 + 0.35 * hash2(id, 1, 2)) * (0.6 + 0.6 * clamp(0.6 + a * 0.4 - b * 0.6)));
  })) });
  // Office printer on a tripod. It is out of patience as well as cyan.
  F.push({ name: 'printer_base', ox: 40, oy: 74, img: sprite(80, 76, (s) => { for (const [a, b] of [[40, 8], [40, 72], [40, 40]]) s.line(40, 34, b, 73, '#3a4150', { w: 4 }); s.box(35, 22, 10, 18, round('#5a6478', 10, 18, 'x')); s.box(28, 38, 24, 5, '#2a303c'); }) });
  F.push({ name: 'printer_head', ox: 28, oy: 20, img: sprite(74, 40, (s) => { s.box(6, 6, 42, 28, round('#b8bcc0', 42, 28)); s.box(6, 6, 42, 2, '#f0f2f0').box(10, 12, 20, 9, '#1c222c').box(12, 14, 11, 2, '#ff6a4a', 1.4).box(12, 17, 7, 2, '#ff6a4a', 1).box(34, 12, 4, 4, '#3ae07a', 1.4).box(40, 12, 4, 4, '#ff3a3a', 1.6); s.box(48, 13, 22, 14, round('#3a4150', 22, 14)); s.box(66, 11, 5, 18, '#1a1e28').box(68, 17, 4, 6, '#ff5a4a', 1.6); s.box(0, 10, 8, 20, '#e8e4d8').box(1, 13, 6, 1, '#8a8a92').box(1, 17, 6, 1, '#8a8a92').box(1, 21, 6, 1, '#8a8a92'); s.box(12, 27, 28, 3, '#4a5060'); }) });
  packAtlas('assets/city/foes', F, { width: 1024 });
}

const lit = (w, h, paint, lights = [], o = {}) => { const s = new Scene(w, h); paint(s); for (const l of lights) s.light(...l); return s.bake({ ambient: [0.3, 0.33, 0.52], top: [0.5, 0.52, 0.78], steps: 26, ...o }); };

function taxi() {
  return lit(312, 124, (s) => {
    const black = L('#262833');
    const yellow = L('#e8a81c');
    const roof = (x) => { if (x < 74 || x > 232) return 999; if (x < 104) return 40 - (x - 74) * 1.1; if (x > 196) return 7 + (x - 196) * 0.92; return 7 - 3 * Math.sin(((x - 104) / 92) * Math.PI); };
    s.box(74, 0, 160, 44, (x, y) => { const r = roof(x); if (y < r) return null; return vary(yellow, y < r + 3 ? 1.7 : y < r + 9 ? 1.05 : 0.7); });
    for (const [a, b, c, d] of [[88, 144, 100, 144], [150, 216, 150, 196]]) s.box(a, 13, b - a + 6, 28, (x, y, i, j) => { const l = c - (j / 28) * (c - a); const r = d + (j / 28) * (b - d); if (x < l || x > r) return null; const g = 0.12 + 0.16 * smooth(0.5, 0.6, fbm((x + y) / 14, 2, 4, 2)); return [0.4 * g, 0.55 * g, 0.8 * g]; });
    s.box(145, 9, 5, 34, vary(yellow, 0.6) && ((x, y) => vary(yellow, 0.55)));
    s.box(166, 24, 15, 17, (x, y, a, b) => (Math.hypot(a - 7, b - 8) < 6 || b > 11 ? [0.008, 0.008, 0.012] : null));
    s.box(8, 41, 296, 56, (x, y, a, b) => { const e = a < 10 ? (10 - a) * 1.2 : a > 282 ? (a - 282) * 1.3 : 0; if (b < e * 0.8 || b > 56 - e * 0.3) return null; const v = b < 3 + e * 0.8 ? 2.6 : b < 16 ? 1 + 0.5 * noise2(a / 40, b / 4, 4) : b < 19 ? 2 : 0.75 - b / 130; return vary(black, v * (0.85 + 0.25 * fbm(x / 20, y / 9, 6, 3))); });
    s.box(8, 72, 296, 4, '#d8a01c').box(14, 88, 284, 7, '#8a8e98').box(14, 88, 284, 2, '#dfe4ee').box(4, 86, 12, 11, '#a8aeb8').box(294, 86, 12, 11, '#a8aeb8');
    for (const x of [90, 146, 212]) s.box(x, 44, 1, 42, '#07080c');
    for (const x of [130, 194]) s.slab(x, 54, 12, 3, '#c8ccd4', { cast: 3 });
    s.box(288, 52, 14, 15, '#fff0c0', 2).box(6, 54, 6, 14, '#ff3a30', 1.8).box(12, 54, 5, 6, '#ffa030', 1);
    letters(s, 98, 59, 'PIVOT CABS', 1, '#e8c86a', 0.3);
    for (const x of [62, 248]) { s.disc(x, 96, 30, 26, (X, Y, a, b) => (Y < 98 && a * a + b * b > 0.84 ? L('#0a0b10') : null)); s.disc(x, 99, 24, 24, (X, Y, a, b) => { const r = Math.hypot(a, b); return L(r > 0.62 ? (r > 0.92 ? '#2a2c34' : '#101116') : r > 0.54 ? '#d0d4dc' : r > 0.2 ? (Math.abs(Math.sin(Math.atan2(b, a) * 4)) > 0.4 ? '#8a8f9a' : '#3a3e48') : '#e8ecf4'); }); }
    s.box(138, 0, 34, 6, '#ffe07a', 1.8); letters(s, 141, -1, 'TAXI', 1, '#3a2400');
    s.box(76, 2, 60, 3, '#8a8e98').box(178, 2, 26, 3, '#8a8e98');
  }, [[296, 60, 120, '#ffe8b0', 0.8], [10, 60, 70, '#ff3a30', 0.8], [154, 4, 70, '#ffd070', 0.7]]);
}

function bus() {
  return lit(470, 268, (s) => {
    const red = L('#c22a22');
    s.box(4, 6, 458, 226, (x, y, a, b) => { if ((a < 14 && b < 14 - a) || (a > 444 && b < (a - 444) * 0.9)) return null; const v = (b < 4 ? 1.9 : b > 206 ? 0.45 : 0.85) * (0.75 + 0.45 * fbm(x / 40, y / 22, 3, 4)); return vary(red, v); });
    s.box(4, 106, 458, 20, (x, y, a, b) => vary(L('#e8d8b0'), (0.7 + 0.3 * fbm(x / 30, y / 6, 8, 3)) * (b < 2 ? 1.3 : 1)));
    letters(s, 34, 109, 'WARM INTROS ONLY. NO WALK INS', 2, '#7a1812', 0.1);
    const R = rng(5);
    for (const [y, h] of [[26, 62], [136, 52]]) for (let i = 0; i < 9; i++) {
      const x = 22 + i * 48;
      if (y > 100 && i === 0) { s.box(x - 4, 134, 42, 92, '#1c0e10').box(x + 14, 134, 2, 92, '#8a2a22'); continue; }
      s.dim(x - 3, y - 3, 46, h + 6, 0.5);
      const who = R();
      s.box(x, y, 40, h, (X, Y, a, b) => { const v = 0.35 + 0.4 * (b / h); const cx = 14 + who * 12; if (who > 0.25 && (Math.hypot((a - cx) / 7, (b - h * 0.45) / 9) < 1 || (b > h * 0.6 && Math.abs(a - cx) < 13))) return [0.02, 0.015, 0.02]; if (b < 3) return [0.05, 0.03, 0.03]; return vary(L(y > 100 ? '#ffd08a' : '#ffbe6a'), v); }, 1.1);
      s.box(x, y + h * 0.36, 40, 2, '#5a1814');
    }
    s.box(446, 26, 14, 62, '#1a2430').box(446, 136, 14, 58, '#1a2430').box(382, 92, 66, 13, '#120c08'); letters(s, 387, 95, 'DAY 14', 1, '#ffb030', 1.8);
    s.box(4, 226, 458, 10, '#2a1614');
    for (const x of [94, 366]) { s.disc(x, 236, 36, 32, (X, Y) => (Y < 238 ? L('#0c0a0e') : null)); s.disc(x, 238, 28, 28, (X, Y, a, b) => { const r = Math.hypot(a, b); return L(r > 0.6 ? '#131319' : r > 0.5 ? '#7a7e88' : r > 0.2 ? '#4a4e58' : '#b8bcc4'); }); }
    s.box(452, 206, 10, 12, '#fff0c0', 2).box(3, 206, 6, 14, '#ff3a30', 1.6);
  }, [[456, 212, 120, '#ffe8b0', 0.8], [230, 60, 260, '#ffbe6a', 0.35], [230, 160, 260, '#ffbe6a', 0.3]]);
}

function scaffold(w, h, levels) {
  return lit(w, h, (s) => {
    const cane = L('#b8894a');
    const rod = (x0, y0, x1, y1, t = 5) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const u = i / n; const v = i % 34 < 2 ? 0.4 : 0.75 + 0.4 * noise2(i / 7, x0, 3); for (let q = 0; q < t; q++) { const k = vary(cane, v * [1.5, 1.2, 0.85, 0.55, 0.4][Math.floor((q / t) * 5)]); if (Math.abs(x1 - x0) > Math.abs(y1 - y0)) s.px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + q, k); else s.px(x0 + (x1 - x0) * u + t - 1 - q, y0 + (y1 - y0) * u, k); } } };
    for (let x = 12; x < w - 8; x += 78) rod(x, 0, x + 2, h - 1, 6);
    for (let i = 0; i < 3; i++) rod(14, h - 6, 14 + 78 * (i + 1), 14, 3);
    for (const y of levels) {
      rod(0, y + 9, w - 2, y + 11, 5);
      s.box(0, y, w, 8, (x, yy, a, b) => { const p = Math.floor(a / 46); return vary(L('#8a6238'), (a % 46 < 1 ? 0.25 : 0.7 + 0.5 * hash2(p, 1, 4)) * (b < 1 ? 1.9 : b > 6 ? 0.4 : 0.85 + 0.3 * noise2(a / 13, b, p))); });
      for (let x = 14; x < w - 8; x += 78) for (let q = 0; q < 4; q++) s.line(x - 3, y + 8 + q * 2, x + 9, y + 10 + q * 2, '#e8dcc0');
    }
    s.box(26, levels[0] + 20, 120, 52, (x, y, a, b) => (b > 46 + 6 * Math.sin(a / 9) ? null : vary(L('#2a6ab0'), 0.45 + 0.45 * Math.sin(a / 6 + b / 20) ** 2)));
    s.box(156, levels[0] + 24, 74, 34, '#f0e4c0'); letters(s, 162, levels[0] + 30, 'WORK IN', 1, '#a82a20'); letters(s, 162, levels[0] + 41, 'PROGRESS', 1, '#a82a20');
  }, [], { ambient: [0.42, 0.42, 0.6] });
}

function props() {
  const P = (name, img) => ({ name, img, ox: 0, oy: 0 });
  const list = [P('taxi', taxi()), P('bus', bus()), P('scaffold', scaffold(276, 162, [0])), P('tower', scaffold(276, 312, [0, 150]))];
  list.push(P('crate', lit(66, 66, (s) => { s.box(0, 0, 66, 66, (x, y, a, b) => { const pl = Math.floor(b / 13); const rim = a < 8 || a > 57 || b < 8 || b > 57; const d = Math.abs(a - b) < 6; const v = rim ? 1.15 : d ? 1 : 0.62; return vary(L('#9a6838'), v * (b % 13 < 1 && !rim && !d ? 0.3 : 0.7 + 0.45 * noise2(a / 13, pl * 3 + b / 5, 5)) * (a === 8 || b === 8 ? 0.35 : a === 0 || b === 65 ? 0.4 : b === 0 || a === 65 ? 1.9 : 1)); }); for (const [x, y] of [[3, 3], [61, 3], [3, 61], [61, 61]]) s.box(x, y, 2, 2, '#e0d8c8'); s.box(12, 23, 43, 21, '#e8dcc0'); letters(s, 15, 27, 'LEGACY', 1, '#7a2018'); s.box(22, 37, 20, 1, '#7a6a5a').box(22, 40, 14, 1, '#7a6a5a'); }, [], { ambient: [0.5, 0.48, 0.6] })));
  { const one = list.at(-1).img; const two = new Img(66, 131); two.draw(one, 0, 0); two.draw(one, 0, 65); list.push(P('stack', two)); }
  list.push(P('gas', lit(72, 132, (s) => { for (const [x, y] of [[0, 66], [36, 66], [18, 2]]) { s.box(x + 1, y + 10, 34, 54, (X, Y, a, b) => { const e = b < 8 ? 8 - b : b > 48 ? b - 48 : 0; if (a < e * 0.9 || a > 33 - e * 0.9) return null; return vary(L('#c8281e'), 0.25 + 1.2 * Math.sin((a / 34) * 2.5 + 0.35) ** 3 * (0.85 + 0.2 * noise2(a / 5, b / 9, x))); }); s.box(x + 11, y + 2, 14, 9, (X, Y, a, b) => (b > 2 && b < 7 && a > 2 && a < 11 ? null : L('#8a8e98').map((v) => v * (a > 9 ? 1.5 : 0.7)))); s.box(x + 9, y + 30, 18, 12, '#f0e0b0'); letters(s, x + 11, y + 32, 'GAS', 1, '#8a1812'); } }, [], { ambient: [0.5, 0.48, 0.62] })));
  list.push(P('bin', lit(118, 96, (s) => { s.box(4, 16, 110, 72, (x, y, a, b) => { const e = b * 0.08; if (a < e || a > 109 - e) return null; return vary(corrugated('#2f6a4e', { p: 14, seed: 4 })(x, y), 1.1 - b / 160); }); s.slab(0, 10, 118, 8, '#4a8a68', { cast: 5 }); for (const x of [14, 94]) s.disc(x, 90, 6, 6, '#14161c'); for (let i = 0; i < 7; i++) s.box(12 + i * 13, 3 + (i % 3) * 2, 12, 9, i % 2 ? '#e8e2d0' : '#1c1c24'); letters(s, 28, 40, 'OLD DRAFTS', 1, '#d8e8d8', 0.2); }, [], { ambient: [0.42, 0.42, 0.6] })));
  packAtlas('assets/city/props', list, { width: 1024 });
}

/** The Slush Pile: every application anyone ever filed, stacked until it stood up. */
function boss() {
  const W = 400;
  const H = 420;
  const s = new Scene(W, H);
  const R = rng(12);
  const drawer = (x, y, w, h, tone, seed, open = 0) => {
    const k = L(tone);
    s.box(x, y, w, h, (X, Y, a, b) => vary(k, (a < 1 || b === h - 1 ? 0.3 : b < 1 || a > w - 2 ? 1.9 : 0.8) * (0.7 + 0.5 * fbm(X / 18, Y / 14, seed, 4)) * (fbm(X / 9, Y / 22, seed + 5, 3) > 0.62 ? 0.5 : 1)));
    s.slab(x + w * 0.3, y + 6, w * 0.4, 9, '#e8dcc0', { cast: 0 }); s.box(x + w * 0.34, y + 9, w * 0.26, 1, '#5a4a4a').box(x + w * 0.34, y + 11, w * 0.18, 1, '#5a4a4a');
    s.slab(x + w * 0.34, y + h * 0.58, w * 0.32, 4, '#c8ccd4', { cast: 5 });
    if (open) { s.dim(x - 4, y + h, w + 8, 14, 0.25, 'd'); }
  };
  const stack = (x, y, w, rows, h, tones, seed) => { s.box(x - 4, y - 4, w + 8, rows * h + 8, (X, Y, a) => vary(L(tones[0]), a > w + 5 ? 1.5 : 0.55)); s.slab(x - 6, y - 7, w + 12, 6, tones[1], { cast: 5 }); for (let r = 0; r < rows; r++) drawer(x, y + r * h, w, h - 2, tones[r % tones.length], seed + r); };
  const papers = (x, y, w, n) => { for (let i = 0; i < n; i++) { const c = ['#e8e2d0', '#d8ccb0', '#f4f0e4', '#e0b8a8'][i % 4]; s.box(x + R() * 8, y - i * 3, w - R() * 16, 3, (X, Y, a, b) => vary(L(c), b < 1 ? 1.2 : 0.6)); } };
  const G = ['#4a5a5e', '#5c6e70', '#52646a'];
  const B = ['#6a5440', '#7e6650', '#5c4a3a'];
  const M = ['#5a4650', '#6e5662', '#4c3c48'];
  // Cable spine behind everything
  for (let i = 0; i < 26; i++) s.line(120 + R() * 180, 60 + R() * 60, 60 + R() * 280, 410, ['#14161e', '#22242e', '#5a1c1c', '#1c2c4a'][i % 4], { w: 2 + (i % 3), sag: R() * 30 - 10 });
  stack(44, 262, 104, 3, 50, B, 3); stack(256, 246, 110, 3, 55, M, 8);
  stack(136, 196, 128, 4, 55, G, 14);
  stack(70, 156, 92, 2, 50, M, 21); stack(244, 144, 98, 2, 48, B, 26);
  papers(48, 258, 96, 7); papers(262, 242, 96, 9); papers(74, 152, 84, 8); papers(250, 140, 84, 11);
  // Shoulders: two bus shelters' worth of duct
  for (const [x, d] of [[62, -1], [338, 1]]) for (let i = 0; i < 9; i++) { const X = x + d * Math.sin(i / 3) * 26; const Y = 176 + i * 17; s.disc(X, Y, 19 - i * 0.6, 11, (q, r, a, b) => vary(L('#6a7078'), Math.max(0.12, 0.5 + a * 0.5 - b * 0.5) * (Math.abs(b) > 0.7 ? 0.4 : 1))); }
  for (const x of [32, 368]) { s.box(x - 26, 318, 52, 46, (X, Y, a, b) => vary(L('#8a2a22'), (b < 3 || a > 48 ? 1.7 : 0.8) * (0.7 + 0.4 * noise2(a / 9, b / 9, 4)))); s.box(x - 18, 364, 36, 12, '#2a1c1c'); letters(s, x - 13, 334, 'NO', 2, '#f0d8c0', 0.3); }
  // The head: one enormous monitor that has seen every request
  s.slab(118, 24, 172, 132, '#a89c84', { cast: 16 });
  s.box(118, 24, 172, 132, (X, Y, a, b) => vary(L('#a89c84'), (0.62 + 0.4 * fbm(X / 26, Y / 20, 5, 4)) * (b < 4 || a > 167 ? 1.6 : a < 4 || b > 126 ? 0.45 : 1) * (1 - b / 330)));
  s.box(132, 36, 144, 100, '#3a362e'); s.box(136, 40, 136, 92, (X, Y, a, b) => { const e = ((a - 68) / 68) ** 4 + ((b - 46) / 46) ** 4; return e > 1.1 ? L('#1a1814') : vary(L('#30070a'), 1 + 0.5 * (1 - e)); }, 0.7);
  for (let i = 0; i < 9; i++) s.box(140 + i * 7, 142, 4, 7, '#3a362e');
  s.box(262, 142, 8, 7, '#ff4a3a', 1.8);
  for (const [x, y, t] of [[122, 60, '#f0d85a'], [272, 90, '#8ad8a0'], [270, 30, '#f0a0c0'], [124, 104, '#8ac8f0']]) s.box(x, y, 14, 14, (X, Y, a, b) => vary(L(t), b < 3 ? 0.7 : b % 4 === 1 && a > 2 && a < 11 ? 0.4 : 1));
  for (const [x, h] of [[156, 24], [246, 18]]) { s.box(x, 24 - h, 3, h, '#8a8e98'); s.box(x - 2, 24 - h, 7, 4, '#ff4a3a', 1.6); }
  papers(180, 24, 60, 5);
  for (let i = 0; i < 40; i++) { const x = 20 + R() * 350; s.box(x, 404 + R() * 8, 18, 5, (X, Y, a, b) => vary(L('#e8e2d0'), b < 1 ? 1.1 : 0.55)); }
  s.light(204, 86, 230, '#ff3a30', 0.9); s.light(380, 60, 330, '#7ab8ff', 0.85); s.light(10, 330, 200, '#ff8a4a', 0.55);
  const body = s.bake({ ambient: [0.3, 0.32, 0.5], top: [0.4, 0.42, 0.66], steps: 28 });
  const F = [{ name: 'body', img: body, ox: W / 2, oy: 414 }];
  // The eye is drawn separately so it can look at you
  const eye = (name, f) => { const q = new Scene(136, 92); f(q); F.push({ name, img: q.bake({ ambient: [1, 1, 1], steps: 30 }), ox: 68, oy: 46 }); };
  eye('iris', (q) => { q.disc(68, 46, 25, 27, (x, y, a, b) => { const r = Math.hypot(a, b); const w = Math.abs(Math.sin(Math.atan2(b, a) * 11 + r * 3)); return L(r > 0.92 ? '#5a0808' : r > 0.42 ? (w > 0.5 ? '#ff6a2a' : '#e02a18') : '#140204'); }, 1.4); q.disc(75, 37, 5, 6, '#fff4e0', 2); });
  eye('lids', (q) => { q.box(12, 6, 112, 80, (x, y, a, b) => { const m = 40 + Math.sqrt(Math.max(0, 1 - ((a - 56) / 56) ** 2)) * 31; const u = 40 - Math.sqrt(Math.max(0, 1 - ((a - 56) / 56) ** 2)) * 31; const d = Math.min(Math.abs(b - m), Math.abs(b - u)); return d < 2.4 ? L('#ff4a30') : null; }, 1.3); });
  eye('shut', (q) => { q.box(12, 40, 112, 80, (x, y, a, b) => (Math.abs(b - 6 - 9 * Math.sin((a / 112) * Math.PI)) < 2.4 ? L('#ff4a30') : null), 1.3); for (let i = 0; i < 5; i++) q.box(26 + i * 21, 58, 3, 9, '#ff4a30', 1); });
  eye('pain', (q) => { for (let i = 0; i < 34; i++) for (const [a, b] of [[34 + i, 18 + i * 0.8], [34 + i, 74 - i * 0.8], [102 - i, 18 + i * 0.8], [102 - i, 74 - i * 0.8]]) q.box(a, b, 4, 4, '#fff0d8', 1.4); });
  const dr = new Scene(150, 74);
  dr.box(10, 6, 128, 16, '#0c0a0e'); for (let i = 0; i < 13; i++) dr.box(16 + i * 9, 1 + (i * 5) % 7, 8, 20, (x, y, a, b) => vary(L(['#e8e2d0', '#d8b8a0', '#f4f0e4'][i % 3]), a > 6 ? 0.5 : b < 2 ? 1.3 : 0.9));
  dr.box(4, 20, 140, 46, (x, y, a, b) => vary(L('#6e8286'), (b < 2 || a > 137 ? 1.9 : a < 2 || b > 43 ? 0.35 : 0.85) * (0.75 + 0.4 * fbm(x / 18, y / 12, 9, 4)))); dr.slab(48, 28, 52, 12, '#e8dcc0', { cast: 0 }); letters(dr, 53, 31, 'URGENT', 1, '#a82018'); dr.slab(52, 48, 44, 5, '#d8dce4', { cast: 5 });
  F.push({ name: 'drawer', img: dr.bake({ ambient: [0.62, 0.6, 0.76], steps: 26 }), ox: 74, oy: 20 });
  // The stamp
  F.push({ name: 'stamp', ox: 74, oy: 166, img: lit(150, 168, (q) => { q.box(60, 0, 30, 34, round('#8a4a2a', 30, 34, 'x')); q.disc(75, 18, 24, 18, (x, y, a, b) => vary(L('#a85a32'), 0.4 + 0.8 * clamp(0.5 + a * 0.5 - b * 0.6))); q.box(64, 32, 22, 70, round('#7a3e22', 22, 70, 'x')); q.box(18, 100, 114, 30, round('#5a2e1c', 114, 30)); q.box(6, 130, 138, 26, round('#8a9098', 138, 26)); q.box(6, 154, 138, 12, '#c8281e', 0.5); letters(q, 24, 136, 'NO INTRO', 2, '#2a0c0a'); }, [], { ambient: [0.55, 0.52, 0.66] }) });
  packAtlas('assets/city/boss', F, { width: 1024 });
}

const jobs = { foes, props, boss };
if (process.argv[2]) jobs[process.argv[2]]();
export { neon, brick, jobs };
