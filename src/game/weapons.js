// Four ways to make a point.
import { sparks, light, boom, ring } from '../core/fx.js';
import { cam, glow, view, VH } from '../core/view.js';
import { sfx } from '../core/audio.js';
import { overlap, clamp } from '../core/util.js';
import { device } from '../core/input.js';
import { options } from '../core/options.js';
import { cheat, halt } from './cheats.js';

/** How much faster their fire travels than it was first written. */
const PACE = 1.06;

export const WEAPONS = {
  draft: { name: 'DRAFT', rate: 0.115, speed: 1050, dmg: 1, c: '#7cf5d8', len: 24, kick: 1.2, sound: 'shot' },
  pivot: { name: 'PIVOT', rate: 0.17, speed: 960, dmg: 1, c: '#ffd24a', len: 20, fan: [-0.2, -0.07, 0.07, 0.2], kick: 2, sound: 'spread', time: 22 },
  first: { name: 'FIRST PRINCIPLES', rate: 0.3, speed: 1700, dmg: 3, c: '#ff7ad0', len: 90, pierce: true, kick: 3, wide: 4, sound: 'laser', time: 22 },
  ship: { name: 'SHIP IT', rate: 0.5, speed: 620, dmg: 4, c: '#ff8a3a', len: 16, blast: 96, seek: true, kick: 4, wide: 7, sound: 'rocket', time: 22 },
};

/** Shoulder to muzzle: anybody standing inside the length of the rifle is hit, not missed. */
const BARREL = 92;

/** Fire from (x, y) along angle a (y up is negative). */
export function fire(world, key, x, y, a) {
  const w = WEAPONS[key];
  for (const f of w.fan ?? [0]) {
    const q = a + f;
    world.shots.push({ w, x, y, px: x, py: y, vx: Math.cos(q) * w.speed, vy: Math.sin(q) * w.speed, life: 1.15, fresh: true, hits: w.pierce ? new Set() : null });
  }
  light(x, y, 74, w.c, 0.09);
  sfx(w.sound);
}

/** Bend a shot a few degrees toward something it was nearly going to hit. More help on touch. */
export function target(world, x, y, a, far = 820, wide = 0) {
  const cone = wide || (device.kind === 'touch' ? 0.46 : options.story ? 0.36 : 0.24);
  let best = null;
  let score = 1;
  for (const f of world.foes) {
    if (f.dead || f.ghost) continue;
    const boxes = f.hurtboxes ? f.hurtboxes().filter((b) => !b.armour) : [f.box()];
    for (const b of boxes) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const d = Math.hypot(cx - x, cy - y);
      if (d > far || d < 30) continue;
      let q = Math.atan2(cy - y, cx - x) - a;
      while (q > Math.PI) q -= Math.PI * 2;
      while (q < -Math.PI) q += Math.PI * 2;
      // Low things on the ground get more help: nobody should have to kneel to hit a ball
      const k = Math.abs(q) / (f.low ? 0.62 : cone);
      if (k < score) { score = k; best = a + q; }
    }
  }
  return best;
}

export function updateShots(world, dt) {
  const { shots, foes, props, solids } = world;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.life -= dt;
    s.px = s.x;
    s.py = s.y;
    if (s.w.seek) steer(s, foes, dt);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const box = { x: Math.min(s.px, s.x) - 4, y: Math.min(s.py, s.y) - 4 - (s.w.wide ?? 0), w: Math.abs(s.x - s.px) + 8, h: Math.abs(s.y - s.py) + 8 + (s.w.wide ?? 0) * 2 };
    const [bx, by] = s.fresh ? [s.px - (s.vx / s.w.speed) * BARREL, s.py - (s.vy / s.w.speed) * BARREL] : [s.px, s.py];
    s.fresh = false;
    const near = { x: Math.min(bx, box.x), y: Math.min(by, box.y), w: 0, h: 0 };
    near.w = Math.max(bx, box.x + box.w) - near.x;
    near.h = Math.max(by, box.y + box.h) - near.y;
    let gone = s.life <= 0 || s.x < cam.x - 60 || s.x > cam.x + view.w + 60 || s.y < cam.y - 60;
    for (const f of foes) {
      if (gone && !s.w.pierce) break;
      if (f.dead || f.ghost || s.hits?.has(f)) continue;
      const hb = f.hurtboxes?.().find((b) => overlap(near, b)) ?? (f.hurtboxes ? null : overlap(near, f.box()) && f.box());
      if (!hb) continue;
      if (hb.armour) { sparks(s.x, s.y, 3, { c: '#cfd8e8' }); sfx('clink'); gone = true; break; }
      f.hurt(s.w.dmg * cheat.blow, s, world);
      world.stats.hits++;
      sparks(clamp(s.x, hb.x, hb.x + hb.w), s.y, 4, { c: s.w.c, v: 220 });
      if (s.hits) s.hits.add(f); else gone = true;
    }
    if (!gone || s.w.pierce) for (const p of props) if (!p.gone && p.hp && overlap(box, p)) { p.hit(s.w.dmg, world); if (!s.hits) gone = true; sparks(s.x, s.y, 3, { c: '#ffd9a0' }); break; }
    if (!gone && !s.w.pierce) for (const b of solids) if (!b.oneway && overlap(box, b)) { gone = true; sparks(s.x, s.y, 4, { c: '#ffd9a0' }); break; }
    if (!gone && s.y > world.floor + 4) { gone = true; sparks(s.x, world.floor, 4, { c: '#ffd9a0' }); }
    if (!gone) continue;
    if (s.w.blast) blast(world, s.x, s.y, s.w.blast, 3);
    shots.splice(i, 1);
  }
}

function steer(s, foes, dt) {
  let best = null;
  let bd = 520;
  for (const f of foes) { if (f.dead || f.ghost) continue; const b = (f.hurtboxes?.().find((q) => !q.armour)) ?? f.box(); const d = Math.hypot(b.x + b.w / 2 - s.x, b.y + b.h / 2 - s.y); if (d < bd) { bd = d; best = b; } }
  if (!best) return;
  const a = Math.atan2(best.y + best.h / 2 - s.y, best.x + best.w / 2 - s.x);
  let c = Math.atan2(s.vy, s.vx);
  let d = a - c;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  c += clamp(d, -5 * dt, 5 * dt);
  s.vx = Math.cos(c) * s.w.speed;
  s.vy = Math.sin(c) * s.w.speed;
}

export function blast(world, x, y, r, dmg) {
  boom(x, y, { big: r / 90 });
  ring(x, y, r, '#ffd9a0');
  sfx('boom');
  const box = { x: x - r, y: y - r, w: r * 2, h: r * 2 };
  for (const f of world.foes) if (!f.dead && !f.ghost && (f.hurtboxes ? f.hurtboxes().some((b) => !b.armour && overlap(box, b)) : overlap(box, f.box()))) f.hurt(dmg * cheat.blow, { x, y, vx: 0 }, world);
  for (const p of world.props) if (!p.gone && p.hp && overlap(box, p)) p.hit(dmg, world);
}

export function drawShots(g, world) {
  for (const s of world.shots) {
    const l = Math.hypot(s.vx, s.vy);
    const x = s.x - cam.x;
    const y = s.y - cam.y;
    const dx = (s.vx / l) * s.w.len;
    const dy = (s.vy / l) * s.w.len;
    glow(g, x - dx / 2, y - dy / 2, s.w.len * 0.6 + 16, s.w.c, 0.55);
    g.lineCap = 'round';
    g.strokeStyle = s.w.c;
    g.lineWidth = 3 + (s.w.wide ?? 0);
    g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x, y); g.stroke();
    g.strokeStyle = '#fff';
    g.lineWidth = 1.5 + (s.w.wide ?? 0) * 0.5;
    g.beginPath(); g.moveTo(x - dx * 0.7, y - dy * 0.7); g.lineTo(x, y); g.stroke();
  }
}

/** Enemy fire: slow, bright, always the same warm red so it reads at a glance. */
export function foeShot(world, x, y, a, { v = 215, r = 7, c = '#ff4a5a', kind = 'orb', grav = 0, life = 5 } = {}) {
  world.danger.push({ x, y, vx: Math.cos(a) * v * PACE, vy: Math.sin(a) * v * PACE, r, c, kind, grav, life, t: 0 });
}

export function updateDanger(world, dt) {
  const { danger, player } = world;
  const pb = player.box();
  for (let i = danger.length - 1; i >= 0; i--) {
    const d = danger[i];
    d.t += dt;
    d.life -= dt;
    const waits = halt(d, player, dt);
    d.vy += d.grav * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    const r = d.r * 0.5;
    if (!waits && overlap({ x: d.x - r, y: d.y - r, w: r * 2, h: r * 2 }, pb)) { if (player.hurt(world, d.x)) { danger.splice(i, 1); sparks(d.x, d.y, 8, { c: d.c }); } continue; }
    if (d.life <= 0 || d.x < cam.x - 90 || d.x > cam.x + view.w + 90 || d.y > world.floor || d.y < cam.y - 200) { if (d.y > world.floor) sparks(d.x, world.floor, 3, { c: d.c, v: 120 }); danger.splice(i, 1); }
  }
}

export function drawDanger(g, world) {
  for (const d of world.danger) {
    const x = Math.round(d.x - cam.x);
    if (d.kind.startsWith('tile')) { g.save(); g.translate(x, Math.round(d.y - cam.y)); g.rotate(d.t * 7 * Math.sign(d.vx || 1)); world.art.boss.draw(g, d.kind, 0, 0); g.restore(); glow(g, x, d.y - cam.y, 44, d.c, 0.6); continue; }
    const y = Math.round(d.y - cam.y);
    if (y > VH + 20) continue;
    glow(g, x, y, d.r * 3.6, d.c, 0.75 + 0.2 * Math.sin(d.t * 30));
    if (d.kind === 'paper') {
      g.save(); g.translate(x, y); g.rotate(Math.atan2(d.vy, d.vx));
      g.fillStyle = '#fff6e4'; g.beginPath(); g.moveTo(15, 0); g.lineTo(-11, -9); g.lineTo(-6, 0); g.fill();
      g.fillStyle = '#d8b8a8'; g.beginPath(); g.moveTo(15, 0); g.lineTo(-11, 9); g.lineTo(-6, 0); g.fill(); g.restore();
      continue;
    }
    g.fillStyle = d.c; g.beginPath(); g.arc(x, y, d.r, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, d.r * 0.5, 0, 7); g.fill();
  }
}
