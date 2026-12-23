// What crosses the desert while he is busy.
import { cam, view, glow } from '../core/view.js';
import { rand, clamp, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { options } from '../core/options.js';
import { flash } from './director.js';

const horizon = () => 500 - cam.y;
const W = () => view.w;
const quake = (n) => { cam.shake = Math.max(cam.shake, n * options.shake); };
const puff = (g, x, y, r, a) => { g.globalAlpha = a; g.fillStyle = '#e8a468'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };

export const DUNES = {
  // Raised once, brought down once. The horizon will need repairs
  knight: (d) => {
    const x0 = rand(0.25, 0.6) * W();
    return { layer: 1, p: 0.12, life: 15, draw(g, t, dx, c) {
      const up = ease(t / 2.6) * (1 - ease((t - 12.4) / 2.4));
      const x = x0 + dx; const y = horizon() + 30 + (1 - up) * 420;
      const swing = t > 7 ? 2 : t > 5 ? 1 : 0;
      const shiver = t > 5 && t < 7 ? Math.sin(t * 44) * 1.5 : 0;
      d.own.draw(g, `knight${swing}`, x + shiver, y);
      glow(g, x + 11, y - 306, 34, '#ff6a30', 0.8);
      if (t > 5 && !c.a) { c.a = 1; sfx('warn'); }
      if (t > 7 && !c.b) { c.b = 1; sfx('boom'); quake(9); flash(0.35, '#ffd0a0'); }
      if (t > 7 && t < 9.4) { const u = (t - 7) / 2.4; for (let i = 0; i < 18; i++) puff(g, x + 150 + i * 26 * (0.4 + u), horizon() - 80 - Math.sin((i * 1.7) % 3) * 90 * u + u * u * 40, 9 + 22 * u, (1 - u) * 0.55); if (t < 7.2) { g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(x + 40, y - 210, 230, -1.2, 0.5); g.stroke(); } }
    } };
  },
  // Something under the sand surfaces for air
  leviathan: (d) => {
    const x0 = rand(0.15, 0.55) * W(); const span = rand(300, 420); const dir = Math.random() < 0.5 ? 1 : -1;
    return { layer: 1, p: 0.16, life: 9, draw(g, t, dx, c) {
      const at = (u) => [x0 + (dir > 0 ? u : 1 - u) * span + dx, horizon() - 70 - Math.sin(u * Math.PI) * 210];
      const y0 = horizon() - 62;
      g.save(); g.beginPath(); g.rect(0, 0, W(), y0); g.clip();
      for (let i = 22; i >= 0; i--) { const u = (t - 0.8) / 4.4 - i * 0.035; if (u < 0 || u > 1) continue; const [x, y] = at(u); if (i) d.own.draw(g, 'wormlet', x, y, { sx: 1 - i * 0.018, sy: 1 - i * 0.018 }); else { const [xa, ya] = at(u + 0.01); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.atan2(ya - y, xa - x)); d.own.draw(g, 'wormaw', 0, 0); g.restore(); } }
      g.restore();
      for (const [u, a] of [[0, clamp(t * 2) * clamp((6 - t) * 1.4)], [1, clamp((t - 4.6) * 2) * clamp((8.4 - t))]]) if (a > 0) for (let i = 0; i < 9; i++) puff(g, at(u)[0] + Math.sin(i * 2.4 + t * 3) * 44, y0 - Math.abs(Math.sin(i * 1.7 + t * 5)) * 46 * a, 9 + (i % 4) * 5, a * 0.7);
      if (!c.r) { c.r = 1; sfx('far'); quake(4); }
      if (t > 1.2 && !c.b) { c.b = 1; sfx('roar'); }
    } };
  },
  moths: (d) => {
    const list = Array.from({ length: 5 }, (_, i) => ({ y: rand(60, 200), o: -i * 90 - rand(60), v: rand(170, 230) }));
    return { small: true, layer: 2, p: 0.3, life: 11, draw(g, t, dx) { list.forEach((q, i) => d.own.draw(g, `moth${Math.floor(t * 22 + i) % 2}`, q.o + q.v * t + dx, q.y + Math.sin(t * 2.2 + i) * 14)); } };
  },
  // Somebody else's war, passing through
  dogfight: (d) => ({ layer: 1, p: 0.16, life: 9, draw(g, t, dx, c) {
    const pos = (q) => { const u = q / 6.4; return [-80 + u * (W() + 260) + Math.sin(q * 2.3) * 60 + dx, 120 + Math.sin(q * 1.9) * 74 + Math.cos(q * 3.1) * 16]; };
    const put = (n, q) => { const [x, y] = pos(q); const [xa, ya] = pos(q + 0.02); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.atan2(ya - y, xa - x)); d.own.draw(g, n, 0, 0); g.restore(); return [x, y, Math.atan2(ya - y, xa - x)]; };
    const hitAt = 5.2;
    if (t < 8) put('dart', t);
    for (const o of [0.45, 0.72]) { if (o === 0.45 && t > hitAt) continue; const [x, y, a] = put('wedge', t - o); const f = (t * 5 + o * 9) % 1; if (t > 1 && t < hitAt) for (const k of [0, 1]) { const r = f * 190 + k * 26; g.strokeStyle = '#6aff7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 15), y + Math.sin(a) * (r + 15)); g.stroke(); } }
    if (t > hitAt && t < hitAt + 0.9) { const [x, y] = pos(hitAt - 0.45); const u = (t - hitAt) / 0.9; d.shared.fx.draw(g, `boom${Math.min(11, Math.floor(u * 12))}`, x, y, { sx: 0.8, sy: 0.8 }); glow(g, x, y, 120, '#ffb060', 1 - u); if (!c.b) { c.b = 1; sfx('far'); } }
    if (t > 1 && t < hitAt && Math.floor(t * 5) !== c.f) { c.f = Math.floor(t * 5); if (c.f % 3 === 0) sfx('foe'); }
  } }),
  // The road crew brought its own soundtrack
  convoy: (d) => ({ layer: 2, p: 0.3, life: 12, draw(g, t, dx, c) {
    const x = -260 + t * 175 + dx; const y = horizon() - 26;
    for (let i = 0; i < 22; i++) { const u = ((i / 22) + t * 0.9) % 1; puff(g, x - 60 - u * 300, y - 6 - u * 40 - (i % 5) * 7, 7 + u * 26, (1 - u) * 0.42); }
    for (const [o, k] of [[-190, 3], [190, 1], [250, 2]]) d.own.draw(g, 'bike', x + o + Math.sin(t * 1.3 + k) * 26, y + (k % 2) * 7 - Math.abs(Math.sin(t * 11 + k)) * 3);
    const b = Math.abs(Math.sin(t * 9)) * 2;
    d.own.draw(g, 'rig', x, y - b);
    d.own.draw(g, `veena${Math.floor(t * 7) % 2}`, x + 66, y - 50 - b);
    const n = Math.max(0, Math.sin(t * 5.2)); const [fx, fy] = [x + 116, y - 84 - b];
    if (n > 0) for (let i = 0; i < 12; i++) { const u = (i / 12 + t * 2.4) % 1; g.globalAlpha = (1 - u) * n; g.fillStyle = u < 0.3 ? '#fff0b0' : u < 0.6 ? '#ffa030' : '#d8401c'; g.fillRect(Math.round(fx + u * 64), Math.round(fy - u * 30 + Math.sin(i * 5 + t * 20) * 7 * u - 4), 4 + u * 9, 4 + u * 9); } g.globalAlpha = 1;
    glow(g, fx + 24, fy, 90, '#ff8a2a', n * 0.7); glow(g, x + 116, y - 30, 40, '#fff0c0', 0.8);
    if (!c.s) { c.s = 1; sfx('train'); }
  } }),
  camels: (d) => ({ layer: 1, p: 0.12, life: 20, draw(g, t, dx, c) {
    for (const [o, k, s] of [[0, 0, 1], [-270, 1.4, 0.82]]) { const q = t * 1.1 + k; const x = -120 + o + t * 48 + dx; const y = horizon() - 46 + (1 - s) * -20; d.own.draw(g, `camel${Math.floor(q * 1.9) % 4}`, x, y - Math.abs(Math.sin(q * 3)) * 3, { sx: s, sy: s }); const st = Math.floor(q * 1.9 / 2); if (!o && st !== c.s) { c.s = st; quake(1.6); sfx('far'); } }
  } }),
  booth: (d) => {
    const y0 = rand(70, 150);
    return { small: true, layer: 1, p: 0.1, life: 7, draw(g, t, dx, c) { const x = W() + 80 - t * 190 + dx; const y = y0 + Math.sin(t * 2) * 34; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(t * 2.6); const s = 0.75 + 0.35 * Math.sin(t * 2.6); g.scale(s, s); d.own.draw(g, 'booth', 0, 0); g.restore(); glow(g, x, y, 80, '#8ad8ff', 0.4 + 0.3 * Math.sin(t * 7)); if (!c.z) { c.z = 1; sfx('zap'); } } };
  },
  meteors: (d) => {
    const list = Array.from({ length: 8 }, (_, i) => ({ t: i * 0.55 + rand(0.3), x: rand(0.1, 1.1), y: rand(80, 130) }));
    return { layer: 1, p: 0.12, life: 7, draw(g, t, dx, c) { list.forEach((q, i) => { const u = (t - q.t) / 1; const x1 = q.x * W() + dx; const y1 = horizon() - q.y; if (u > 0 && u < 1) { const x = x1 + (1 - u) * 330; const y = lerp(-40, y1, u); g.strokeStyle = 'rgba(255,190,110,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y - 74 * 1.1); g.stroke(); g.strokeStyle = '#fff4d8'; g.lineWidth = 2; g.stroke(); glow(g, x, y, 44, '#ffb060', 0.9); } const e = (t - q.t - 1) / 0.7; if (e > 0 && e < 1) { d.shared.fx.draw(g, `boom${Math.min(11, Math.floor(e * 12))}`, x1, y1, { sx: 0.7, sy: 0.7 }); glow(g, x1, y1, 130, '#ff9a4a', 1 - e); if (!c[i]) { c[i] = 1; sfx('far'); quake(1.6); } } }); } };
  },
};
