// Particles, explosions, casings, rain. Everything is pooled in one list and capped.
import { cam, glow, view, VH, shake } from './view.js';
import { rand, TAU, clamp } from './util.js';
import { options, lite } from './options.js';

const list = [];
const MAX = 420;
let sheet = null;
export const setFxSheet = (a) => { sheet = a; };
export const clearFx = () => { list.length = 0; };
const add = (p) => { if (list.length < MAX) list.push({ t: 0, vx: 0, vy: 0, grav: 0, drag: 0, rot: 0, vr: 0, ...p }); };

export function sparks(x, y, n = 6, { c = '#ffd27a', a = null, spread = TAU, v = 260, life = 0.35 } = {}) {
  for (let i = 0; i < n; i++) { const q = (a ?? 0) + (Math.random() - 0.5) * spread; const s = rand(v * 0.3, v); add({ k: 'spark', x, y, vx: Math.cos(q) * s, vy: Math.sin(q) * s, grav: 500, life: rand(life * 0.4, life), c }); }
}
export function dust(x, y, n = 4, { c = '150,140,150', v = 60, r = 8 } = {}) {
  for (let i = 0; i < n; i++) add({ k: 'dust', x: x + rand(-8, 8), y: y - rand(4), vx: rand(-v, v), vy: rand(-34, -6), drag: 3, life: rand(0.3, 0.7), r: rand(r * 0.5, r), c });
}
export function boom(x, y, { big = 1, c = '#ff9a3a', debris = '#2a2e38', quake = 5 } = {}) {
  add({ k: 'boom', x, y, life: 0.62, s: big, c, f: Math.random() < 0.5 });
  sparks(x, y, 10 * big, { v: 420 * Math.sqrt(big), life: 0.6 });
  for (let i = 0; i < 7 * big; i++) chunk(x, y, debris, 300 * Math.sqrt(big));
  shake(quake * Math.sqrt(big));
}
export function chunk(x, y, c, v = 260) { add({ k: 'chunk', x, y, vx: rand(-v, v), vy: rand(-v * 1.3, -30), grav: 1100, life: rand(0.6, 1.3), c, r: rand(2, 6), vr: rand(-14, 14), floor: 500 }); }
export function paper(x, y, n = 6, v = 220) { for (let i = 0; i < n; i++) add({ k: 'paper', x, y, vx: rand(-v, v), vy: rand(-v * 1.2, -20), grav: 170, drag: 1.4, life: rand(1.1, 2.4), rot: rand(TAU), vr: rand(-7, 7), r: rand(5, 9) }); }
export function cloth(x, y, n, colours, v = 280) { for (let i = 0; i < n; i++) add({ k: 'cloth', x, y: y + rand(-26, 26), vx: rand(-v, v), vy: rand(-v, 40), grav: 380, drag: 1.2, life: rand(1, 2.2), rot: rand(TAU), vr: rand(-9, 9), r: rand(5, 15), c: colours[i % colours.length] }); }
export function casing(x, y, dir) { add({ k: 'casing', x, y, vx: -dir * rand(60, 150), vy: rand(-260, -170), grav: 1100, life: 0.7, vr: rand(-20, 20), floor: 498 }); }
export function ring(x, y, r, c, life = 0.35) { add({ k: 'ring', x, y, r, c, life }); }
export function light(x, y, r, c, life = 0.12) { add({ k: 'light', x, y, r, c, life }); }
export function ghost(atlas, name, x, y, flip, c = 0) { add({ k: 'ghost', atlas, name, x, y, flip, life: 0.22, c }); }
export function word(str, x, y, c = '#fff', k = 2) { add({ k: 'word', str, x, y, vy: -46, drag: 1.5, life: 0.9, c, s: k }); }

export function updateFx(dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.t += dt;
    if (p.t >= p.life) { list[i] = list[list.length - 1]; list.pop(); continue; }
    p.vy += p.grav * dt;
    if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
    if (p.k === 'paper' || p.k === 'cloth') p.vx += Math.sin(p.t * 7 + p.rot) * 260 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if (p.floor && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.5; p.vr *= 0.4; }
  }
}

let writer = null;
export const setWriter = (f) => { writer = f; };

export function drawFx(g) {
  for (const p of list) {
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (x < -160 || x > view.w + 160 || y < -160 || y > VH + 160) continue;
    const u = p.t / p.life;
    switch (p.k) {
      case 'spark': { g.strokeStyle = p.c; g.globalAlpha = 1 - u * u; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx * 0.03, y - p.vy * 0.03); g.stroke(); g.globalAlpha = 1; break; }
      case 'dust': { g.fillStyle = `rgba(${p.c},${0.42 * (1 - u)})`; const r = Math.round(p.r * (0.6 + u)); g.beginPath(); g.arc(Math.round(x), Math.round(y), r, 0, TAU); g.fill(); break; }
      case 'boom': { const f = Math.min(11, Math.floor(u * 12)); sheet?.draw(g, `boom${f}`, x, y, { flip: p.f, sx: p.s, sy: p.s }); if (u < 0.5) glow(g, x, y, 190 * p.s, p.c, (1 - u * 2) * 0.8); break; }
      case 'chunk': case 'casing': case 'paper': case 'cloth': {
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(p.rot); g.globalAlpha = clamp((1 - u) * 3);
        if (p.k === 'casing') { g.fillStyle = '#f0c050'; g.fillRect(-3, -1, 6, 2); } else if (p.k === 'paper') { const s = Math.abs(Math.cos(p.t * 6 + p.r)); g.fillStyle = s > 0.5 ? '#f4efe2' : '#b9b2a4'; g.fillRect(-p.r, -p.r * 0.7 * s, p.r * 2, p.r * 1.4 * s + 1); } else { g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * (p.k === 'cloth' ? 0.6 : 1)); }
        g.restore(); g.globalAlpha = 1; break;
      }
      case 'ring': { g.strokeStyle = p.c; g.globalAlpha = 1 - u; g.lineWidth = Math.max(1, 5 * (1 - u)); g.beginPath(); g.arc(x, y, p.r * (0.2 + 0.8 * Math.sqrt(u)), 0, TAU); g.stroke(); g.globalAlpha = 1; break; }
      case 'light': glow(g, x, y, p.r, p.c, 1 - u); break;
      case 'ghost': p.atlas.draw(g, p.name, x, y, { flip: p.flip, alpha: 0.4 * (1 - u), white: 0.4 }); break;
      case 'word': writer?.(g, p.str, x, y, p, u); break;
      default:
    }
  }
}

// Rain: two sheets of streaks sliding at different depths
let drops = null;
export function rain(g, t, { heavy = 1, wind = 0.24, floor = null } = {}) {
  if (options.calm || lite()) heavy *= 0.5;
  if (!drops) drops = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6 }));
  const n = drops.length * heavy;
  for (let L = 0; L < 2; L++) {
    g.strokeStyle = L ? 'rgba(190,206,240,.34)' : 'rgba(150,170,215,.2)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = L; i < n; i += 2) {
      const d = drops[i];
      const v = 900 + d.z * 700;
      const len = 16 + d.z * 26;
      const y = ((d.y * 900 + t * v) % (VH + 60)) - 30;
      const x = (((d.x * 1700 - cam.x * (0.5 + d.z * 0.7) - y * wind) % (view.w + 80)) + view.w + 80) % (view.w + 80) - 40;
      g.moveTo(x, y);
      g.lineTo(x - len * wind, y + len);
    }
    g.stroke();
  }
  if (floor === null) return;
  g.fillStyle = 'rgba(200,214,245,.4)';
  for (let i = 0; i < n * 0.4; i++) {
    const k = Math.floor(t * 7 + i * 0.37);
    const r = Math.sin(k * 91.7 + i * 17.3) * 43758.5;
    const u = r - Math.floor(r);
    const x = Math.round((((u * 1900 - cam.x) % view.w) + view.w) % view.w);
    const y = Math.round(floor + ((i * 37) % 96));
    const f = (t * 7 + i * 0.37) % 1;
    g.fillRect(x - Math.round(f * 4), y, 1 + Math.round(f * 8), 1);
  }
}
