// What goes on beyond the Wall. Every entry returns { layer, p, life, draw(g, t, dx, state) }.
import { cam, view, glow } from '../core/view.js';
import { rand, clamp, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { options } from '../core/options.js';
import { flash } from './director.js';

const horizon = () => 500 - cam.y;
const W = () => view.w;
const quake = (n) => { cam.shake = Math.max(cam.shake, n * options.shake); };

export const WALL = {
  // Something taller than the wall takes a look over it
  giant: (d) => {
    const x0 = rand(0.3, 0.8) * W();
    return { layer: 1, p: 0.14, life: 16, draw(g, t, dx, c) {
      const up = ease(t / 3.4) * (1 - ease((t - 13) / 3));
      const stride = Math.sin(t * 1.7);
      const x = x0 + dx + (t < 4 ? (4 - t) * 24 : 0) - (t > 12 ? (t - 12) * 18 : 0);
      const y = horizon() + 40 + (1 - up) * 330 + Math.abs(stride) * -5;
      d.own.draw(g, 'giant', x, y);
      glow(g, x, y - 134, 120, '#ffa040', 0.5 + 0.12 * Math.sin(t * 3));
      const hold = clamp((t - 3.4) * 3) * clamp((13 - t) * 3);
      if (hold > 0) for (const [o, f] of [[-120, false], [112, true]]) d.own.draw(g, 'grip', x + o, horizon() - 188 + (1 - hold) * 60, { flip: f });
      if (t > 3.4 && !c.a) { c.a = 1; sfx('roar'); quake(6); }
      const s = Math.floor(t / 0.92); if (t < 3.4 && s !== c.s) { c.s = s; sfx('far'); quake(3); }
    } };
  },
  drake: (d) => {
    const y0 = rand(60, 130);
    return { layer: 2, p: 0.22, life: 9.5, draw(g, t, dx, c) {
      const x = W() + 180 - t * 205 + dx;
      const y = y0 + Math.sin(t * 1.4) * 26;
      const f = [0, 1, 2, 3][Math.floor(t * 7) % 4];
      const fire = clamp((t - 2.6) * 4) * clamp((5.4 - t) * 4);
      if (fire > 0) for (let i = 0; i < 26; i++) { const u = ((i / 26 + t * 1.9) % 1); const a = 2.72 + Math.sin(t * 2.2) * 0.16; const q = u * 270; const r = 6 + u * 34; const X = x - 128 + Math.cos(a) * q; const Y = y - 22 + Math.sin(a) * q + Math.sin(i * 7 + t * 9) * u * 16; g.globalAlpha = fire * (1 - u) * 0.9; g.fillStyle = u < 0.25 ? '#fff0b0' : u < 0.55 ? '#ffab3a' : '#d8401c'; g.beginPath(); g.arc(X, Y, r * 0.55, 0, 7); g.fill(); g.globalAlpha = 1; if (i % 6 === 0) glow(g, X, Y, r * 3, '#ff7a2a', fire * 0.4); }
      d.own.draw(g, `drake${f}`, x, y);
      if (!c.r && t > 2.4) { c.r = 1; sfx('roar'); }
    } };
  },
  // Correspondence from the far side
  boulders: (d) => {
    const list = Array.from({ length: 6 }, (_, i) => ({ t: i * 0.85 + rand(0.4), x: rand(0.1, 0.95), h: rand(150, 230), y: rand(170, 230) }));
    return { layer: 1, p: 0.16, life: 8, draw(g, t, dx, c) {
      list.forEach((q, i) => {
        const u = (t - q.t) / 1.7;
        const x1 = q.x * W() + dx;
        if (u > 0 && u < 1) for (let k = 7; k >= 0; k--) { const v = u - k * 0.018; if (v < 0) continue; const x = lerp(x1 + 520, x1, v); const y = lerp(q.y - 60, horizon() - q.y, v) - Math.sin(v * Math.PI) * q.h; g.globalAlpha = 1 - k / 8; g.fillStyle = k ? '#ff8a2a' : '#fff0c0'; const r = k ? 8 - k : 7; g.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); if (!k) glow(g, x, y, 60, '#ff9a3a', 0.9); }
        g.globalAlpha = 1;
        const e = (t - q.t - 1.7) / 0.7;
        if (e > 0 && e < 1) { d.shared.fx.draw(g, `boom${Math.min(11, Math.floor(e * 12))}`, x1, horizon() - q.y, { sx: 0.9, sy: 0.9 }); glow(g, x1, horizon() - q.y, 160, '#ff8a3a', 1 - e); if (!c[i]) { c[i] = 1; sfx('far'); quake(2); } }
      });
    } };
  },
  couriers: (d) => {
    const n = 5;
    return { small: true, layer: 2, p: 0.26, life: 9, draw(g, t, dx) {
      for (let i = 0; i < n; i++) {
        const q = t * 1.15 - i * 0.42; if (q < 0) continue;
        const s = q % 1; const k = Math.floor(q);
        const span = 250; const x = -90 + (k + s) * span + dx; const top = 36 + ((i * 37 + k * 53) % 60);
        const y = top + 80 + Math.sin(s * Math.PI) * 62;
        if (x > W() + 100) continue;
        const hx = -90 + (k + 0.62 + s * 0.3) * span + dx + 70;
        g.strokeStyle = '#0c1418'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 16, y - 14); g.lineTo(hx, top - 40); g.stroke();
        d.own.draw(g, `cable${s < 0.5 ? 1 : 0}`, x, y);
        if (s < 0.12) glow(g, x - 14, y + 4, 26, '#cfe8ff', 0.7);
      }
    } };
  },
  charge: (d) => ({ small: true, layer: 2, p: 0.26, life: 10, draw(g, t, dx, c) {
    if (!c.r) { c.r = 1; sfx('far'); }
    for (let i = 0; i < 12; i++) { const x = -120 - i * 74 - (i % 3) * 20 + t * 270 + dx; if (x < -120 || x > W() + 80) continue; const f = Math.floor(t * 13 + i * 1.7) % 4; d.own.draw(g, `horse${f}`, x, horizon() - 194 + (i % 2) * 4 - Math.abs(Math.sin(t * 13 + i)) * 3); g.fillStyle = 'rgba(150,160,160,.35)'; for (let k = 0; k < 3; k++) g.fillRect(Math.round(x - 40 - k * 15 - ((t * 90) % 15)), Math.round(horizon() - 198 - k * 4), 6 + k * 3, 4); }
  } }),
  // Week one. Nobody told him this was not in the job description
  intern: (d) => {
    const x0 = rand(0.35, 0.6) * W();
    return { layer: 2, p: 0.26, life: 12, draw(g, t, dx, c) {
      const y = horizon() - 194;
      const x = x0 + dx;
      const go = ease((t - 8.6) / 3);
      const bx = x + 170 + (1 - ease(t / 2)) * 420 - 60 * clamp((t - 2) / 3) + go * 560;
      const shy = t > 5.6 ? Math.sin(t * 30) * 2 : 0;
      glow(g, bx - 20, y - 80, 190, '#ff6a1c', 0.55 + 0.12 * Math.sin(t * 17));
      d.own.draw(g, 'ember', bx + shy, y + 2 - Math.abs(Math.sin(t * 3)) * (t < 2 || go > 0 ? 8 : 0), { flip: go > 0 });
      for (let i = 0; i < 12; i++) { const u = (t * 0.8 + i / 12) % 1; g.fillStyle = u < 0.5 ? '#ffd070' : '#ff7a2a'; g.globalAlpha = 1 - u; g.fillRect(Math.round(bx - 50 + ((i * 47) % 110) + Math.sin(u * 9 + i) * 9), Math.round(y - 60 - u * 170), 3, 3); }
      g.globalAlpha = 1;
      d.own.draw(g, 'intern', x, y, { flip: true });
      if (t > 1.8 && !c.r) { c.r = 1; sfx('roar'); }
      if (t > 5.4 && !c.w) { c.w = 1; sfx('warn'); }
    } };
  },
  // Sheet lightning behind the capital
  sheet: () => ({ small: true, layer: 0, p: 0, life: 0.6, draw(g, t, dx, c) { if (!c.z) { c.z = 1; flash(0.4, '#bfe0e8'); sfx('thunder'); } } }),
};
