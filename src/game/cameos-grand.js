// The big ones. Duels, prophets, things that look over walls. Same contract as the other cameo files:
// each entry returns { layer, p, life, draw(g, t, dx, state) }.
import { cam, view, glow } from '../core/view.js';
import { rand, clamp, ease, lerp, TAU } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { options } from '../core/options.js';
import { flash } from './director.js';

const horizon = () => 500 - cam.y;
const W = () => view.w;
const quake = (n) => { cam.shake = Math.max(cam.shake, n * options.shake); };
const once = (c, key, when, act) => { if (when && !c[key]) { c[key] = 1; act(); } };
const STONES = ['#ff5a4a', '#ffa03a', '#ffe86a', '#5af08a', '#5ab8ff', '#d07aff'];

/** A roof for people who do their arguing on roofs. */
function roof(g, x, y, w, c = '#141730', lit = '#3a3f6a') {
  g.fillStyle = c; g.fillRect(Math.round(x - w / 2), Math.round(y), w, 220);
  g.fillStyle = lit; g.fillRect(Math.round(x - w / 2), Math.round(y), w, 2);
  g.fillStyle = '#0d1024'; g.fillRect(Math.round(x - w / 2 - 6), Math.round(y + 2), w + 12, 7);
  for (let i = 0; i < Math.floor(w / 26); i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i * 5 + j * 3) % 4 ? '#1c2040' : '#e8b868'; g.fillRect(Math.round(x - w / 2 + 12 + i * 26), Math.round(y + 24 + j * 24), 9, 12); }
}

export const GRAND = {
  // One man, one shield, one extremely well-funded opponent. He can do this all day
  duel: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.26, life: 13.5, draw(g, t, dx, c) {
      const up = ease(t / 1.4) * (1 - ease((t - 12.3) / 1.2));
      const y = horizon() - 128 + (1 - up) * 420;
      const x = x0 + dx;
      roof(g, x + 10, y, 460);
      const thrown = t > 2.6 && t < 4.8;
      const blast = t > 5.6 && t < 8.6;
      const leap = clamp((t - 9.2) / 1.5);
      const snap = t > 11;
      const a = thrown ? 'duel_b' : blast || t < 1.6 ? 'duel_c' : leap > 0 && leap < 1 ? 'duel_b' : 'duel_a';
      const hx = x - 128 + (blast ? -clamp((t - 5.6) / 3) * 26 : 0) + leap * 118 - (leap >= 1 ? 40 : 0);
      const hy = y - Math.sin(leap * Math.PI) * 96;
      const b = snap ? 'titanid_c' : blast ? 'titanid_b' : 'titanid_a';
      const hit = (t > 3.6 && t < 3.8) || (leap >= 0.98 && leap < 1 + 0.01 && t < 10.9);
      d.grand.draw(g, b, x + 130 + (hit ? 6 : 0), y, { flip: true });
      d.grand.draw(g, a, hx, hy);
      if (thrown) {
        const u = (t - 2.6) / 2.2; const q = u < 0.45 ? u / 0.45 : 1 - (u - 0.45) / 0.55;
        const sx = lerp(x - 90, x + 96, q); const sy = y - 116 - Math.sin(u * Math.PI) * (u < 0.45 ? 12 : 52);
        for (let i = 3; i >= 0; i--) d.grand.draw(g, 'disc', sx - (u < 0.45 ? i * 13 : -i * 9), sy, { alpha: i ? 0.22 / i : 1 });
        once(c, 'k', u > 0.44, () => { sfx('clink'); quake(2); flash(0.14, '#ffe0b0'); });
        if (u > 0.42 && u < 0.6) glow(g, x + 96, y - 122, 110, '#ffe0a0', 0.9);
      }
      if (blast) {
        const k = clamp((t - 6) * 5) * clamp((8.4 - t) * 5);
        const x1 = x + 26; const y1 = y - 162; const x2 = hx + 34; const y2 = y - 150;
        if (k > 0) {
          for (const [w, col] of [[26, `rgba(170,70,255,${0.3 * k})`], [13, `rgba(214,130,255,${0.8 * k})`], [5, '#fff']]) { g.strokeStyle = col; g.lineWidth = w + Math.sin(t * 60) * 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
          for (let i = 0; i < 7; i++) { const a2 = -2.5 + i * 0.72 + Math.sin(t * 40 + i) * 0.1; g.strokeStyle = '#e8c0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 + Math.cos(a2) * (30 + (i * 17) % 30) * -1, y2 + Math.sin(a2) * 44); g.stroke(); }
          glow(g, x2, y2, 130, '#d08aff', k); glow(g, x1, y1, 80, '#b05aff', k);
          once(c, 'z', true, () => { sfx('laser'); quake(4); flash(0.24, '#d8a0ff'); });
        }
      }
      once(c, 'h', leap >= 0.96, () => { sfx('boom'); quake(4); flash(0.2, '#fff0d0'); });
      if (leap > 0.9 && t < 11) glow(g, x + 90, y - 150, 130, '#ffe8c0', clamp((11 - t) * 2));
      const stones = snap ? 1 : 0.4 + 0.2 * Math.sin(t * 4);
      const fist = snap ? [x + 130 - 44, y - 268] : blast ? [x + 20, y - 168] : [x + 66, y - 198];
      STONES.forEach((s, i) => glow(g, fist[0] + Math.cos(i * 1.05 + t) * 5, fist[1] + Math.sin(i * 1.05 + t) * 5, snap ? 34 : 13, s, stones * 0.7));
      once(c, 's', t > 11.6, () => { flash(0.6, '#fff'); sfx('thunder'); });
      if (t > 11.6) for (let i = 0; i < 40; i++) { const q = (t - 11.6) * (40 + (i * 13) % 50); g.globalAlpha = clamp(1.4 - (t - 11.6)); g.fillStyle = i % 3 ? '#6a5a7a' : '#c8a878'; g.fillRect(Math.round(x + 130 - 40 + (i * 29) % 80 + q), Math.round(y - 20 - (i * 47) % 220 - q * 0.4), 3, 3); }
      g.globalAlpha = 1;
    } };
  },
  // Rules a small country, holds several doctorates, has never once been thanked
  regent: (d) => {
    const x0 = d.spot(); const y0 = rand(250, 290);
    return { layer: 2, p: 0.15, life: 12, draw(g, t, dx, c) {
      const a = clamp(t * 1.2) * clamp((12 - t) * 1.2); const x = x0 + dx; const y = y0 + 40 + Math.sin(t * 1.3) * 7 + (1 - ease(t / 1.6)) * 60;
      glow(g, x, y - 90, 250, '#3aff6a', 0.34 * a);
      for (let r = 0; r < 3; r++) { g.save(); g.translate(x, y - 92); g.rotate((r % 2 ? -1 : 1) * t * (0.24 + r * 0.12)); g.globalAlpha = a * (0.62 - r * 0.13); g.strokeStyle = r % 2 ? '#d8ffb0' : '#6aff8a'; g.lineWidth = r ? 1.4 : 2.4; const R = 132 + r * 17; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); const n = [6, 4, 12][r]; g.beginPath(); for (let i = 0; i <= n * (r === 2 ? 0 : 1); i++) { const q = ((i * (r ? 1 : 2)) / n) * TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(q) * R, Math.sin(q) * R); } g.stroke(); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = '#b8ffb0'; g.fillRect(R + 4, -1, i % 3 ? 4 : 8, 2); } g.restore(); }
      g.globalAlpha = 1;
      d.grand.draw(g, `regent${Math.floor(t * 4) % 3}`, x, y, { alpha: a });
      const k = clamp((t - 4) * 3) * clamp((8 - t) * 2);
      if (k > 0) { once(c, 'z', true, () => { sfx('zap'); flash(0.2, '#9affa0'); }); for (let j = 0; j < 3; j++) { g.strokeStyle = j ? 'rgba(120,255,140,.7)' : '#f0fff0'; g.lineWidth = j ? 3 : 1.4; g.globalAlpha = k; g.beginPath(); let X = x + 36; let Y = y - 146; g.moveTo(X, Y); for (let i = 0; i < 9; i++) { X += 32 + rand(-8, 8); Y += rand(-24, 20) - 5 + j * 5; g.lineTo(X, Y); } g.stroke(); } glow(g, x + 36, y - 146, 70, '#8aff8a', k); g.globalAlpha = 1; }
    } };
  },
  // Walks into a circle, turns, and that is the whole meeting
  barrel: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.1, life: 8.6, draw(g, t, dx, c) {
      const open = ease(t / 0.7) * (1 - ease((t - 7.6) / 0.9)); const R = 148 * open; const x = x0 + dx; const y = 200;
      if (R < 2) return;
      g.save(); g.beginPath(); g.arc(x, y, R + 34 * open, 0, TAU); g.fillStyle = '#0a0b12'; g.fill();
      g.save(); g.translate(x, y); g.rotate(t * 0.5);
      for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU; g.beginPath(); g.moveTo(Math.cos(q) * R, Math.sin(q) * R); g.quadraticCurveTo(Math.cos(q + 0.34) * (R + 20), Math.sin(q + 0.34) * (R + 20), Math.cos(q + 0.5) * (R + 33 * open), Math.sin(q + 0.5) * (R + 33 * open)); g.lineTo(Math.cos(q + 0.78) * (R + 33 * open), Math.sin(q + 0.78) * (R + 33 * open)); g.quadraticCurveTo(Math.cos(q + 0.6) * (R + 18), Math.sin(q + 0.6) * (R + 18), Math.cos(q + 0.27) * R, Math.sin(q + 0.27) * R); g.fillStyle = i % 2 ? '#7a7e8c' : '#4a4e5c'; g.fill(); }
      g.restore();
      g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.fillStyle = '#e4e2dc'; g.fillRect(x - R, y - R, R * 2, R * 2); g.fillStyle = '#c4c0b8'; g.fillRect(x - R, y + 92, R * 2, 80);
      const go = clamp((t - 0.6) / 3); const sx = lerp(x - 150, x, go);
      const f = t < 3.6 ? `spy${Math.floor(t * 4.4) % 2}` : t < 4.9 ? 'spy2' : 'spy3';
      d.grand.draw(g, f, sx, y + 98);
      if (t > 3.9 && t < 4.04) glow(g, sx + 46, y - 14, 90, '#fff0b0', 1);
      once(c, 'b', t > 3.9, () => { sfx('shot'); });
      const red = clamp((t - 4.5) / 2.8);
      if (red > 0) { g.fillStyle = '#b8141c'; const top = y - R - 24; g.beginPath(); g.moveTo(x - R, top); for (let i = 0; i <= 14; i++) g.lineTo(x - R + (i / 14) * R * 2, top + red * (R * 1.5 + 30 * Math.sin(i * 1.9) + 18 * Math.sin(i * 4.1))); g.lineTo(x + R, top); g.fill(); }
      g.restore();
    } };
  },
  // He raises the knife. Everyone who ever doubted him makes a noise at the same time
  prophet: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.24, life: 14, draw(g, t, dx, c) {
      const up = ease(t / 1.6) * (1 - ease((t - 12.4) / 1.6)); const x = x0 + dx; const y = horizon() - 126 + (1 - up) * 420; const call = t > 3.6;
      if (call) { const k = clamp((t - 3.6) * 2) * up; for (let i = 0; i < 9; i++) { const q = -1.57 + (i - 4) * 0.3 + Math.sin(t * 0.7 + i) * 0.04; g.globalAlpha = 0.13 * k; g.fillStyle = '#ffd890'; g.beginPath(); g.moveTo(x + 32, y - 220); g.lineTo(x + 32 + Math.cos(q - 0.06) * 520, y - 220 + Math.sin(q - 0.06) * 520); g.lineTo(x + 32 + Math.cos(q + 0.06) * 520, y - 220 + Math.sin(q + 0.06) * 520); g.fill(); } g.globalAlpha = 1; glow(g, x + 34, y - 226, 120, '#fff0c0', 0.8 * k); }
      g.fillStyle = '#5a3028'; g.beginPath(); g.moveTo(x - 128, y + 250); g.lineTo(x - 78, y + 26); g.lineTo(x - 58, y); g.lineTo(x + 66, y - 2); g.lineTo(x + 84, y + 20); g.lineTo(x + 140, y + 250); g.fill();
      g.fillStyle = '#c8845a'; g.fillRect(Math.round(x - 58), Math.round(y), 124, 3); g.fillStyle = '#3c1f20'; g.beginPath(); g.moveTo(x - 128, y + 250); g.lineTo(x - 78, y + 26); g.lineTo(x - 58, y + 3); g.lineTo(x - 26, y + 250); g.fill();
      d.grand.draw(g, call ? `prophet${1 + (Math.floor(t * 4) % 2)}` : 'prophet0', x, y);
      const f = call ? Math.floor(t * 6) % 2 : 0; const base = horizon() - 22 + (1 - up) * 140;
      for (const [o, q, a] of [[0, 34, 0.75], [170, 8, 1]]) for (let i = -1; i < Math.ceil(W() / 420) + 2; i++) d.grand.draw(g, `throng${(f + (o ? 1 : 0)) % 2}`, ((i * 420 + dx * (1 + o / 300) + o) % (Math.ceil(W() / 420 + 2) * 420)), base - q + (call ? Math.abs(Math.sin(t * 9 + o)) * -4 : 0), { alpha: a });
      once(c, 'r', call, () => { sfx('roar'); quake(5); flash(0.2, '#ffe0a0'); });
    } };
  },
  // Public transport, in some places
  wormriders: (d) => ({ layer: 2, p: 0.16, life: 13, draw(g, t, dx, c) {
    const x = W() + 280 - (t * (W() + 560)) / 13; const y = horizon() - 46 + Math.sin(t * 1.5) * 12;
    for (let i = 0; i < 22; i++) { const u = (i / 22 + t * 0.6) % 1; g.globalAlpha = 0.34 * (1 - u); g.fillStyle = '#e8b080'; const r = 16 + u * 46; g.beginPath(); g.arc(x - 210 + ((i * 97) % 430) + u * 60, y + 8 - u * 34, r, 0, TAU); g.fill(); }
    g.globalAlpha = 1; d.grand.draw(g, 'rider_worm', x, y);
    for (let i = 0; i < 12; i++) { const u = (i / 12 + t * 0.9) % 1; g.globalAlpha = 0.5 * (1 - u); g.fillStyle = '#c88a60'; g.beginPath(); g.arc(x - 240 + ((i * 131) % 480), y + 14 - u * 14, 14 + u * 22, 0, TAU); g.fill(); }
    g.globalAlpha = 1; once(c, 'r', t > 3, () => { sfx('far'); quake(3); });
  } }),
  // No skin, no manners, taller than the wall by exactly one face
  colossus: (d) => {
    const x0 = d.spot();
    const steam = Array.from({ length: 34 }, () => ({ x: rand(-190, 190), o: rand(1), v: rand(0.25, 0.5), r: rand(20, 52) }));
    return { layer: 2, p: 0.12, life: 16, draw(g, t, dx, c) {
      once(c, 'z', true, () => { flash(0.5, '#ffd8a0'); sfx('thunder'); quake(5); });
      const up = ease((t - 0.5) / 2.6) * (1 - ease((t - 13.4) / 2.4)); const x = x0 + dx; const y = horizon() + 24 + (1 - up) * 420;
      glow(g, x, horizon() - 210, 330, '#ffb060', 0.36 * up);
      const roar = t > 6 && t < 9.4;
      const puff = (n, k) => { for (const s of steam.slice(...n)) { const u = (s.o + t * s.v) % 1; g.globalAlpha = k * Math.sin(u * Math.PI) * up; g.fillStyle = '#e8dcd8'; g.beginPath(); g.arc(x + s.x * (0.7 + u * 0.6), y - 90 - u * 330, s.r * (0.6 + u), 0, TAU); g.fill(); } g.globalAlpha = 1; };
      puff([0, 18], 0.2);
      d.grand.draw(g, `colossus${roar ? 1 : 0}`, x + (roar ? Math.sin(t * 60) * 2 : 0), y);
      const hold = clamp((t - 3) * 3) * clamp((13.2 - t) * 3);
      if (hold > 0) for (const s of [-1, 1]) d.grand.draw(g, 'fingers', x + s * 222, horizon() - 118 + (1 - hold) * 70, { flip: s < 0 });
      for (const e of [-38, 42]) glow(g, x + e, y - 244, 46, '#fff0c0', 0.3 + 0.2 * Math.sin(t * 5));
      puff([18, 34], 0.17);
      once(c, 'g', t > 3, () => { sfx('far'); quake(5); }); once(c, 'r', roar, () => { sfx('roar'); quake(8); flash(0.2, '#ffc890'); });
    } };
  },
  // Two wires, one gas tank, no plan for landing
  cables: (d) => {
    const crew = Array.from({ length: 7 }, (_, i) => ({ o: i * 0.5, y: rand(110, 230), s: rand(0.9, 1.25), h: rand(60, 110) }));
    return { small: true, layer: 2, p: 0.3, life: 12, draw(g, t, dx) {
      for (const [i, m] of crew.entries()) {
        const q = (t - m.o) * m.s; if (q < 0) continue; const k = Math.floor(q); const u = q % 1; const span = 250;
        const X = -160 + (k + u) * span + dx; if (X > W() + 100) continue; const Y = m.y + Math.sin(u * Math.PI) * m.h - 30; const ax = -160 + (k + 0.5) * span + 110 + dx; const ay = m.y - 130;
        if (u < 0.8) { g.strokeStyle = 'rgba(220,230,240,.75)'; g.lineWidth = 1; for (const o of [0, 26]) { g.beginPath(); g.moveTo(X, Y - 10); g.lineTo(ax + o, ay - o); g.stroke(); } }
        for (let j = 0; j < 7; j++) { g.globalAlpha = 0.34 * (1 - j / 7); g.fillStyle = '#eef4f8'; g.beginPath(); g.arc(X - 10 - j * 11, Y + Math.sin(i + j) * 3 - j * 1.6 * Math.cos(u * Math.PI), 3 + j * 1.5, 0, TAU); g.fill(); }
        g.globalAlpha = 1; g.save(); g.translate(Math.round(X), Math.round(Y)); g.rotate(-0.5 * Math.cos(u * Math.PI) + (u > 0.8 ? (u - 0.8) * 31.4 : 0));
        g.fillStyle = '#2c3a34'; g.fillRect(-13, -9, 15, 7); g.fillStyle = '#3f5a48'; g.beginPath(); g.moveTo(-2, -10); g.lineTo(-22, -14 + Math.sin(t * 20 + i) * 3); g.lineTo(-19, -1); g.lineTo(0, -3); g.fill(); g.fillStyle = '#d8a888'; g.fillRect(1, -11, 6, 6); g.fillStyle = i % 2 ? '#2a1a18' : '#c8a050'; g.fillRect(0, -13, 7, 3); g.fillStyle = '#e8e0d0'; g.fillRect(-20, -7, 8, 3); g.fillStyle = '#e8f0f8'; g.fillRect(4, -3, 15, 1); g.fillRect(2, 0, 15, 1); g.restore();
      }
    } };
  },
  // The rock forgot to come down, so somebody moved in
  forest: (d) => {
    const x0 = d.spot() - 60;
    return { layer: 2, p: 0.13, life: 18, draw(g, t, dx) {
      const a = clamp(t * 0.7) * clamp((18 - t) * 0.7); const x = x0 + dx - t * 2.5; const bob = (o) => Math.sin(t * 0.7 + o) * 7;
      g.globalAlpha = a; glow(g, x + 60, 190, 340, '#3ac8ff', 0.22 * a);
      d.grand.draw(g, 'isle2', x + 330, 150 + bob(2), { alpha: a }); d.grand.draw(g, 'isle1', x - 190, 210 + bob(4), { alpha: a }); d.grand.draw(g, 'isle0', x + 70, 385 + bob(0), { alpha: a });
      const top = 385 - 120 + 30 + bob(0);
      d.grand.draw(g, `tall${Math.floor(t * 1.2) % 2}`, x + 30, top, { alpha: a }); if (t > 3) d.grand.draw(g, `tall${Math.floor(t * 1.2 + 1) % 2}`, x + 110, top + 2, { flip: true, alpha: a * clamp(t - 3) });
      for (let i = 0; i < 26; i++) { const u = (i / 26 + t * 0.07) % 1; const X = x - 220 + ((i * 83) % 600) + Math.sin(t + i) * 14; const Y = 330 - u * 280; glow(g, X, Y, 9, ['#8affff', '#d8a0ff', '#a0ffc8'][i % 3], a * Math.sin(u * Math.PI)); }
    } };
  },
  riders: (d) => {
    const y0 = rand(90, 160);
    return { small: true, layer: 2, p: 0.24, life: 11, draw(g, t, dx) { for (const [i, [o, y]] of [[0, 0], [130, 54], [230, -26]].entries()) { const x = -160 - o + t * 170 + dx; const f = [0, 1, 2, 1][Math.floor(t * 5 + i * 1.3) % 4]; d.grand.draw(g, `glider${f}`, x, y0 + y + Math.sin(t * 1.6 + i) * 18 + (f === 2 ? -5 : 0)); } } };
  },
  // An old man finally took the trip
  home: (d) => { const y0 = rand(210, 270); const s = Math.random() < 0.5 ? 1 : -1; return { small: true, layer: 1, p: 0.12, life: 24, draw(g, t, dx) { const x = (s > 0 ? -90 + t * (W() + 180) / 24 : W() + 90 - t * (W() + 180) / 24) + dx; d.grand.draw(g, 'home', x, y0 - t * 3 + Math.sin(t * 0.9) * 6); glow(g, x, y0 - t * 3 - 24, 34, '#ffd890', 0.5); } }; },
  // Phone home later. Traffic is terrible
  cycle: (d) => { const x0 = rand(0.3, 0.7) * W(); const y0 = rand(100, 150); return { small: true, layer: 0, p: 0.04, life: 9, draw(g, t, dx) { const a = clamp(t) * clamp(9 - t); const x = x0 + dx; g.globalAlpha = a; glow(g, x, y0, 150, '#f8f0d8', 0.55 * a); g.fillStyle = '#efe6cc'; g.beginPath(); g.arc(x, y0, 62, 0, TAU); g.fill(); g.fillStyle = '#d8ccb0'; for (const [q, w, r] of [[-22, -18, 11], [18, 14, 15], [28, -26, 7], [-12, 26, 8]]) { g.beginPath(); g.arc(x + q, y0 + w, r, 0, TAU); g.fill(); } d.grand.draw(g, 'cycle', x - 190 + t * 42, y0 + 30 - t * 5, { alpha: a }); g.globalAlpha = 1; } }; },
  // Neo-somewhere. The brake light arrives a second after he does
  bolt: (d) => ({ small: true, layer: 2, p: 0.34, life: 4.6, draw(g, t, dx, c) {
    const u = t / 3.2; const y = horizon() - 128; const stop = 0.72 * W(); const slide = clamp((t - 1.9) / 0.9); const x = t < 1.9 ? -100 + (t / 1.9) * (stop - 90) : stop - 190 + 190 * ease(slide) + (t > 3.4 ? (t - 3.4) ** 2 * 900 : 0);
    g.fillStyle = '#12152c'; g.fillRect(0, Math.round(y + 2), W(), 9); g.fillStyle = '#2c3160'; g.fillRect(0, Math.round(y + 2), W(), 1);
    const L = Math.min(560, t * 420) * clamp((4.6 - t) * 1.2); const b = g.createLinearGradient(x - L, 0, x, 0); b.addColorStop(0, 'rgba(255,40,40,0)'); b.addColorStop(1, 'rgba(255,60,50,.9)'); g.fillStyle = b; g.fillRect(Math.round(x - L), Math.round(y - 24), L, 3); g.globalAlpha = 0.4; g.fillRect(Math.round(x - L * 0.8), Math.round(y - 17), L * 0.8, 6); g.globalAlpha = 1;
    d.grand.draw(g, 'bolt', x, y + 2, { flip: slide > 0.1 && t < 3.4 }); if (slide > 0 && slide < 1) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#ffe0a0' : '#8ad8ff'; g.fillRect(Math.round(x + rand(-40, 40)), Math.round(y - rand(14)), 3, 2); }
    glow(g, x + (slide > 0.1 && t < 3.4 ? -52 : 52), y - 14, 60, '#fff0c0', 0.8); if (u > 0) once(c, 's', slide > 0.05, () => sfx('slide'));
  } }),
  // Somebody friendly, from the neighbourhood
  swinger: (d) => ({ small: true, layer: 2, p: 0.3, life: 8, draw(g, t, dx) {
    const q = t * 0.95; const k = Math.floor(q); const u = q % 1; const span = 300; const X = -120 + (k + u) * span + dx; const Y = 190 + Math.sin(u * Math.PI) * 96 - 40; const flip = u > 0.86;
    if (!flip) { g.strokeStyle = 'rgba(240,246,255,.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X + (u < 0.5 ? 18 : -14), Y - 42); g.quadraticCurveTo(X + 40, Y - 130, -120 + (k + 0.5) * span + dx, -20); g.stroke(); }
    g.save(); g.translate(Math.round(X), Math.round(Y - 34)); g.rotate(flip ? (u - 0.86) * 44.9 : -0.7 * Math.cos(u * Math.PI)); d.grand.draw(g, `swing${u < 0.5 ? 0 : 1}`, 0, 34); g.restore();
  } }),
};
