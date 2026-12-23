// Up is a direction like any other. No rifle up here: a cape that is really cloth, a body that
// keeps its momentum, and a look that melts things.
import { cam, view, VH, glow, shake, flash } from '../core/view.js';
import { held, hit, device } from '../core/input.js';
import { options, lite } from '../core/options.js';
import { ring, sparks, dust, ghost, light, chunk } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { overlap, clamp, damp, lerp } from '../core/util.js';
import { target } from './weapons.js';
import { cheat } from './cheats.js';
import { ready } from './tricks.js';

const CEILING = 196;
const HOVER = 12; // he never quite touches the floor again
const CRUISE = 640;
const CLIMB = 520;
const BURST = 1500;
const FAST = 430;
const REACH = 1250;
const BITE = 0.07; // seconds between burns
const BURN = 2;

/** Is he flying this? */
export const aloft = (p) => cheat.soar && !!ready.fly;
export const untouchable = (p) => aloft(p) && Math.hypot(p.vx, p.vy) > FAST;

/** Which picture of him to use: the air has its own set, in both outfits. */
export function look(p) {
  const name = p.suited ? `s_${p.frame}` : p.frame;
  return aloft(p) && ready.fly.has(name) ? [ready.fly, name] : [p.sheet, p.frame];
}

export function fly(p, world, dt) {
  const stunned = p.stun > 0;
  const mx = stunned ? 0 : (held.right ? 1 : 0) - (held.left ? 1 : 0);
  const my = stunned ? 0 : (held.down ? 1 : 0) - (held.up || held.jump ? 1 : 0);
  if (!p.cape) takeOff(p);
  if (mx) p.dir = mx;
  p.crouch = false; p.slide = 0; p.idle = 0; p.habit = null;
  p.groundY = world.floor;
  p.rush = Math.max(0, (p.rush ?? 0) - dt);
  if (hit.dash && p.slideCd <= 0 && !stunned) boost(p, mx, my);
  if (p.rush > 0) { p.vx = damp(p.vx, p.way[0] * BURST, 14, dt); p.vy = damp(p.vy, p.way[1] * BURST * 0.7, 14, dt); } else {
    // Quick to answer, slow to stop
    p.vx = damp(p.vx, mx * CRUISE, mx ? 4.2 : 2.6, dt);
    p.vy = damp(p.vy, my * CLIMB + (my ? 0 : Math.sin(p.t * 2.2) * 12), my ? 5 : 3.4, dt);
  }
  if (p.y < CEILING) { p.y = CEILING; p.vy = Math.max(0, p.vy); }
  if (p.y > world.floor - HOVER && p.vy > -20) p.vy = -(p.y - world.floor + HOVER) * 7;
  if (Math.hypot(p.vx, p.vy) > FAST) through(p, world, dt);
  glare(p, world, dt);
  pose(p);
}

function takeOff(p) {
  p.cape = [];
  ring(p.x, p.y - 4, 170, '#fff4e0', 0.5);
  dust(p.x, p.y, 14, { v: 210, r: 12 });
  sfx('boom'); shake(9);
  p.vy = -430;
}

/** The sound arrives after he does. */
function boost(p, mx, my) {
  const l = Math.hypot(mx, my) || 1;
  p.way = mx || my ? [mx / l, my / l] : [p.dir, 0];
  p.rush = 0.42;
  p.slideCd = 0.75;
  p.inv = Math.max(p.inv, 0.5);
  ring(p.x, p.y - 90, 210, '#ffffff', 0.4); ring(p.x, p.y - 90, 120, '#ffd0b0', 0.3);
  sfx('sonic'); shake(11);
  if (!options.calm) flash(0.12, '#fff');
}

/** Things he does not bother to go round. */
function through(p, world, dt) {
  if ((p.t * 60) % 3 < 1) { const [a, n] = look(p); ghost(a, n, p.x, p.y, p.dir < 0); }
  if (world.floor - p.y < 70 && Math.random() < 0.6) dust(p.x - p.dir * 40, world.floor, 1, { v: 90, r: 10 });
  p.ram = Math.max(0, (p.ram ?? 0) - dt);
  const b = { x: p.x - 46, y: p.y - 150, w: 92, h: 140 };
  if (p.rush > 0) for (const q of world.props) if (!q.gone && q.hp && overlap(b, q)) q.hit(99, world);
  if (p.ram > 0) return;
  for (const f of world.foes) {
    if (f.dead || f.ghost || !soft(f).some((q) => overlap(b, q))) continue;
    f.hurt((p.rush > 0 ? 9 : 5) * cheat.blow, { x: p.x, y: p.y - 90, vx: p.vx }, world);
    ring(p.x, p.y - 90, 90, '#fff4d0'); sfx('boom'); shake(6); p.ram = 0.14;
    return;
  }
}

function pose(p) {
  const v = Math.hypot(p.vx, p.vy);
  p.level = false;
  if (p.stun > 0) { p.frame = 'hurt'; return; }
  if (v < 190) { p.frame = p.heat > 0 ? 'glare' : `hover${Math.sin(p.t * 2.2) > 0 ? 1 : 0}`; return; }
  if (Math.abs(p.vx) < 170) { p.frame = p.vy < 0 ? 'rise' : 'drop'; return; }
  p.level = true;
  const a = Math.atan2(p.vy, Math.abs(p.vx));
  p.frame = p.rush > 0 && Math.abs(a) < 0.4 ? 'burst' : a < -0.32 ? 'fly_u' : a > 0.36 ? 'fly_d' : 'fly_f';
}

// ------------------------------------------------------------------ the look
const soft = (f) => (f.hurtboxes ? f.hurtboxes().filter((b) => !b.armour) : [f.box()]);

/** Distance along a ray to a box, or null. */
function meet(x, y, ux, uy, b) {
  let near = 0; let far = REACH;
  for (const [o, u, lo, hi] of [[x, ux, b.x, b.x + b.w], [y, uy, b.y, b.y + b.h]]) {
    if (Math.abs(u) < 1e-6) { if (o < lo || o > hi) return null; continue; }
    const [a, c] = [(lo - o) / u, (hi - o) / u];
    near = Math.max(near, Math.min(a, c)); far = Math.min(far, Math.max(a, c));
  }
  return near <= far ? near : null;
}

function glare(p, world, dt) {
  const [a, name] = look(p);
  const [x, y] = a.point(name, 'eyes', p.x, p.y, p.dir < 0);
  // Nothing to look at: straight ahead, or raking the ground from up high
  const rest = p.y < world.floor - 130 ? 0.44 : 0.04;
  const base = p.dir > 0 ? rest : Math.PI - rest;
  // He looks for trouble from well above him to slightly behind his own feet
  const seen = target(world, x, y, p.dir > 0 ? 0.4 : Math.PI - 0.4, 1000, 1.5);
  p.firing = p.stun <= 0 && (held.fire || (device.kind === 'touch' && options.autofire && seen !== null));
  const before = p.heat ?? 0;
  p.heat = p.firing ? before + dt : 0;
  if (!p.firing) { p.gaze = null; return; }
  if (before === 0) sfx('charge');
  if (p.heat < 0.13) return;
  const want = seen ?? base;
  const turn = p.gaze == null ? 0 : Math.atan2(Math.sin(want - p.gaze), Math.cos(want - p.gaze));
  p.gaze = p.gaze == null || Math.abs(turn) > 1.8 ? want : p.gaze + turn * (1 - Math.exp(-13 * dt));
  p.shot = 1.3;
  strike(p, world, x, y, dt);
}

function strike(p, world, x, y, dt) {
  const ux = Math.cos(p.gaze); const uy = Math.sin(p.gaze);
  let d = uy > 0.01 ? Math.min(REACH, (world.floor - y) / uy) : REACH;
  let what = d < REACH ? 'floor' : null; let who = null;
  const nearer = (b, kind, o) => { const k = meet(x, y, ux, uy, b); if (k !== null && k < d) { d = k; what = kind; who = o; } };
  for (const s of world.solids) if (!s.oneway && !s.gone) nearer(s, 'wall', s);
  for (const q of world.props) if (!q.gone && q.hp) nearer(q, 'prop', q);
  for (const f of world.foes) if (!f.dead && !f.ghost) for (const b of soft(f)) nearer(b, 'foe', f);
  const ex = x + ux * d; const ey = y + uy * d;
  p.beam = { x, y, ex, ey, hot: what !== null };
  p.bite = (p.bite ?? 0) - dt;
  // Whatever they threw does not survive the trip
  for (let i = world.danger.length - 1; i >= 0; i--) { const q = world.danger[i]; const k = (q.x - x) * ux + (q.y - y) * uy; if (k > 0 && k < d && Math.abs((q.x - x) * uy - (q.y - y) * ux) < q.r + 14) { sparks(q.x, q.y, 5, { c: q.c }); world.danger.splice(i, 1); } }
  if (what === 'floor') scorch(p, ex, world.floor);
  if (p.bite > 0) return;
  p.bite = BITE;
  sfx('beam');
  world.stats.shots++;
  if (!options.calm) cam.shake = Math.max(cam.shake, 2.4 * options.shake);
  if (!what) return;
  light(ex, ey, 90, '#ff5a2a', 0.12);
  sparks(ex, ey, 5, { c: '#ffb070', v: 340 });
  if (what === 'foe') { who.hurt(BURN * cheat.blow, { x: ex, y: ey, vx: ux * 600, vy: uy * 600 }, world); world.stats.hits++; }
  if (what === 'prop') who.hit(BURN, world);
  if (what !== 'foe' && Math.random() < 0.3) chunk(ex, ey - 4, '#3a3440', 200);
}

/** A line of molten floor that remembers where he was looking. */
function scorch(p, x, floor) {
  const list = p.burns ??= [];
  const at = list.at(-1);
  if (at && Math.abs(at.x - x) < 5) { at.t = p.t; return; }
  const from = at && p.t - at.t < 0.1 ? at.x : x;
  list.push({ x, from, y: floor, t: p.t });
  if (list.length > 90) list.shift();
}

export function drawBeams(g, p) {
  if (p.burns?.length) {
    p.burns = p.burns.filter((b) => p.t - b.t < 1.5);
    for (const b of p.burns) {
      const k = 1 - (p.t - b.t) / 1.5; const l = Math.min(b.x, b.from) - cam.x - 3; const w = Math.min(120, Math.abs(b.x - b.from)) + 6;
      g.fillStyle = `rgba(255,${Math.round(60 + 150 * k * k)},${Math.round(20 + 90 * k * k * k)},${k})`; g.fillRect(Math.round(l), Math.round(b.y - cam.y) - 1, Math.round(w), 3);
    }
  }
  if (!p.cape || !aloft(p) || p.dead) return;
  const [a, name] = look(p);
  if (a !== ready.fly) return;
  const [ox, oy] = a.point(name, 'eyes', p.x - cam.x, p.y - cam.y, p.dir < 0);
  const heat = clamp((p.heat ?? 0) / 0.13);
  // The eyes are lit before anything happens, which is the frightening part
  glow(g, ox, oy, 13 + heat * 26, '#ff2a1a', 0.55 + heat * 0.45);
  g.fillStyle = heat ? '#fff0e0' : '#ff5a3a';
  for (const e of [-3, 3]) g.fillRect(Math.round(ox + e) - 1, Math.round(oy), heat ? 3 : 2, 1 + heat);
  if (!p.beam) return;
  const { ex, ey, hot } = p.beam;
  const X = ex - cam.x; const Y = ey - cam.y;
  const l = Math.hypot(X - ox, Y - oy) || 1; const nx = -(Y - oy) / l; const ny = (X - ox) / l;
  const wob = 1 + 0.22 * Math.sin(p.t * 71) + 0.12 * Math.sin(p.t * 113);
  g.save();
  g.globalCompositeOperation = 'lighter';
  if (!options.calm) { g.fillStyle = `rgba(255,40,16,${0.05 + 0.02 * Math.sin(p.t * 50)})`; g.fillRect(0, 0, view.w, VH); }
  g.lineCap = 'round';
  for (const [w, c] of [[19 * wob, 'rgba(255,24,8,.2)'], [10 * wob, 'rgba(255,40,14,.5)'], [5, 'rgba(255,110,60,.95)'], [2, '#fff6ec']]) for (const e of [-2.4, 2.4]) {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(ox + nx * e, oy + ny * e); g.lineTo(X + nx * e * 0.4, Y + ny * e * 0.4); g.stroke();
  }
  // Heat running down the line, a flare across the lens, and trouble at the far end
  if (!lite()) for (let i = 0; i < 5; i++) { const u = (p.t * 3.4 + i / 5) % 1; glow(g, lerp(ox, X, u), lerp(oy, Y, u), 20, '#ff7a3a', 0.5); }
  g.restore();
  glow(g, ox, oy, 54, '#ff4a2a', 0.8);
  g.fillStyle = 'rgba(255,150,110,.5)'; g.fillRect(Math.round(ox - 70 * wob), Math.round(oy), Math.round(140 * wob), 1);
  if (hot) { glow(g, X, Y, 66 * wob, '#ff6a2a', 1); glow(g, X, Y, 26, '#fff0d0', 1); }
}

// ------------------------------------------------------------------ the cape: a hanging chain, given width
const LINKS = 11;
const LINK = 11.5;
const REDS = ['#4c0a18', '#7c1224', '#a81c2e', '#cc2c3a', '#f05e58'];
const FOLDS = 7;

export function swing(p, dt) {
  if (!aloft(p) || p.dead) { p.cape = null; return; }
  if (!p.cape) return;
  const [a, name] = look(p);
  const [x, y] = a === ready.fly ? a.point(name, 'cape', p.x, p.y, p.dir < 0) : [p.x - p.dir * 10, p.y - 142];
  const c = p.cape;
  if (c.length && Math.hypot(c[0].x - x, c[0].y - y) > 240) c.length = 0; // he was moved, not flown
  while (c.length < LINKS) { const i = c.length; c.push({ x: x - p.dir * i * 2, y: y + i * LINK, px: x - p.dir * i * 2, py: y + i * LINK }); }
  Object.assign(c[0], { x, y });
  const v = Math.hypot(p.vx, p.vy);
  for (let i = 1; i < LINKS; i++) {
    const q = c[i]; const u = i / (LINKS - 1);
    const dx = (q.x - q.px) * 0.9; const dy = (q.y - q.py) * 0.9;
    q.px = q.x; q.py = q.y;
    // Air pushes back, gravity pulls down, and something in between never lets it hang still
    const gust = Math.sin(p.t * (5 + v / 110) - i * 0.75) * (70 + v * 1.7) * u;
    q.x += dx + (-p.vx * 1.5 - p.dir * 90 + gust * (Math.abs(p.vy) / (v + 60))) * dt * dt * 2.4;
    q.y += dy + (1250 - p.vy * 1.1 + gust * (Math.abs(p.vx) / (v + 60))) * dt * dt * 1.7;
  }
  for (let k = 0; k < 4; k++) for (let i = 1; i < LINKS; i++) {
    const [m, q] = [c[i - 1], c[i]]; const dx = q.x - m.x; const dy = q.y - m.y; const l = Math.hypot(dx, dy) || 1; const e = (l - LINK) / l;
    if (i === 1) { q.x -= dx * e; q.y -= dy * e; } else { m.x += dx * e * 0.5; m.y += dy * e * 0.5; q.x -= dx * e * 0.5; q.y -= dy * e * 0.5; }
    if (!p.level) { const back = (p.x - p.dir * (7 + i * 1.6) - q.x) * p.dir; if (back < 0) q.x += back * p.dir; } // stays behind him
  }
}

export function drawCape(g, p) {
  const c = p.cape;
  if (!c || c.length < LINKS) return;
  const rows = c.map((q, i) => {
    const m = c[Math.max(0, i - 1)]; const n = c[Math.min(LINKS - 1, i + 1)];
    const l = Math.hypot(n.x - m.x, n.y - m.y) || 1;
    let nx = (n.y - m.y) / l; let ny = -(n.x - m.x) / l;
    if (nx * p.dir - ny * 0.6 < 0) { nx = -nx; ny = -ny; } // one edge is always his front
    const u = i / (LINKS - 1);
    const w = 15 + 30 * u ** 0.75 + Math.sin(p.t * 7 - i * 0.9) * 3 * u;
    return { x: q.x - cam.x, y: q.y - cam.y, nx, ny, a: -w * 0.72, b: w * 0.62, u };
  });
  const at = (r, v) => { const k = lerp(r.a, r.b, v); return [r.x + r.nx * k, r.y + r.ny * k]; };
  const hem = (v) => { const r = rows.at(-1); const [x, y] = at(r, v); const q = rows.at(-2); const s = 5 + 5 * Math.sin(v * 16 + p.t * 3); const l = Math.hypot(r.x - q.x, r.y - q.y) || 1; return [x + ((r.x - q.x) / l) * s, y + ((r.y - q.y) / l) * s]; };
  const lane = (v0, v1, tone) => {
    g.fillStyle = tone; g.beginPath();
    rows.forEach((r, i) => { const q = at(r, v0); if (i) g.lineTo(...q); else g.moveTo(...q); });
    g.lineTo(...hem(v0)); g.lineTo(...hem((v0 + v1) / 2)); g.lineTo(...hem(v1));
    for (let i = LINKS - 1; i >= 0; i--) g.lineTo(...at(rows[i], v1));
    g.fill();
  };
  lane(0, 1, REDS[1]);
  for (let f = 0; f < FOLDS; f++) {
    const s = Math.sin(f * 2.3 + p.t * 2.2) * 0.5 + Math.cos(f * 1.4) * 0.5;
    const v = f / FOLDS;
    lane(v, v + 0.62 / FOLDS, REDS[s > 0.35 ? 3 : s > -0.15 ? 2 : 0]);
  }
  lane(0, 0.035, REDS[4]);
  lane(0.965, 1, REDS[3]);
}
