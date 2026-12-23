// Krish. Tight controls under an unhurried surface: he never looks like he is trying.
import { held, hit, device } from '../core/input.js';
import { options } from '../core/options.js';
import { cam, glow, shake, flash } from '../core/view.js';
import { dust, casing, ghost, cloth, sparks, word } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { clamp, damp, overlap } from '../core/util.js';
import { WEAPONS, fire } from './weapons.js';

const RUN = 335;
const GRAV = 2150;
const JUMP = 900;
const SLIDE = 640;
const COYOTE = 0.1;
const BUFFER = 0.13;
const ANGLE = { f: 0, uf: -Math.PI / 4, u: -Math.PI / 2, df: Math.PI / 4, d: Math.PI / 2 };
export const FULL = 8;

export class Player {
  constructor(sheets, x, y) {
    this.sheets = sheets;
    Object.assign(this, { x, y, vx: 0, vy: 0, dir: 1, ground: true, hp: FULL, weapon: 'draft', ammo: 0, cool: 0, coy: 0, buf: 0, slide: 0, slideCd: 0, inv: 0, stun: 0, dead: 0, phase: 0, t: 0, idle: 0, shot: 0, aim: 'f', crouch: false, locked: false, frame: 'rest', drop: 0, air: 0, landT: 0, name: null });
  }

  get wear() { return clamp(Math.floor((FULL - this.hp) / 2), 0, 3); }
  get sheet() { return this.sheets[this.wear] ?? this.sheets[0]; }

  box() {
    const h = this.slide > 0 ? 66 : this.crouch ? 108 : 156;
    return { x: this.x - 16, y: this.y - h, w: 32, h };
  }

  update(world, dt) {
    this.t += dt;
    this.inv = Math.max(0, this.inv - dt);
    this.cool -= dt;
    this.shot = Math.max(0, this.shot - dt);
    this.slideCd -= dt;
    this.landT -= dt;
    if (this.dead) return this.fallDown(world, dt);
    if (this.locked) { this.vx = damp(this.vx, 0, 14, dt); this.move(world, dt); return undefined; }
    this.stun -= dt;
    const mx = this.stun > 0 ? 0 : (held.right ? 1 : 0) - (held.left ? 1 : 0);
    this.steer(mx, dt);
    this.jumping(world, dt);
    this.aiming(mx);
    this.shooting(world);
    this.move(world, dt);
    this.animate(mx, dt);
    return undefined;
  }

  steer(mx, dt) {
    if (this.slide > 0) {
      this.slide -= dt;
      this.vx = this.dir * SLIDE * (0.62 + 0.38 * clamp(this.slide / 0.3));
      if ((this.t * 60) % 4 < 1) ghost(this.sheet, this.frame, this.x, this.y, this.dir < 0);
      if (this.ground && Math.random() < 0.5) dust(this.x - this.dir * 24, this.y, 1);
      return;
    }
    this.crouch = this.ground && held.down && !mx && this.stun <= 0;
    if (mx) this.dir = mx;
    if (this.stun <= 0) this.vx = damp(this.vx, this.crouch ? 0 : mx * RUN, this.ground ? 17 : 9, dt);
    if (hit.dash && this.slideCd <= 0 && this.stun <= 0) {
      this.slide = 0.4;
      this.slideCd = 0.62;
      this.inv = Math.max(this.inv, 0.36);
      this.vy = Math.min(this.vy, 0);
      sfx('slide');
      dust(this.x, this.y, 5);
    }
  }

  jumping(world, dt) {
    this.coy = this.ground ? COYOTE : this.coy - dt;
    this.buf = hit.jump ? BUFFER : this.buf - dt;
    this.drop -= dt;
    if (this.buf > 0 && this.ground && held.down && this.on?.oneway) { this.drop = 0.22; this.ground = false; this.buf = 0; this.coy = 0; this.y += 2; return; }
    if (this.buf > 0 && this.coy > 0 && this.stun <= 0) {
      this.vy = -JUMP;
      this.buf = 0;
      this.coy = 0;
      this.ground = false;
      this.slide = 0;
      this.air = 0;
      sfx('jump');
      dust(this.x, this.y, 5);
    }
    if (!held.jump && this.vy < -330) this.vy = damp(this.vy, -330, 18, dt);
    this.vy = Math.min(1050, this.vy + GRAV * dt * (this.vy > 0 ? 1.12 : 1) * (this.slide > 0 && !this.ground ? 0.25 : 1));
  }

  aiming(mx) {
    const up = held.up;
    const down = held.down;
    if (up) this.aim = mx ? 'uf' : 'u';
    else if (down && !this.ground) this.aim = mx ? 'df' : 'd';
    else if (down && mx) this.aim = 'df';
    else this.aim = 'f';
    if (this.slide > 0) this.aim = 'f';
  }

  shooting(world) {
    const w = WEAPONS[this.weapon];
    if (this.ammo > 0) { this.ammo -= 1 / 60; if (this.ammo <= 0) { this.weapon = 'draft'; word('BACK TO THE DRAFT', this.x, this.y - 200, '#7cf5d8', 1); } }
    if (!held.fire || this.stun > 0) return;
    this.shot = 1.3;
    if (this.cool > 0) return;
    this.cool = w.rate;
    const [mx, my] = this.sheet.point(this.pose(), 'muzzle', this.x, this.y, this.dir < 0);
    let a = ANGLE[this.aim];
    if (this.dir < 0) a = Math.PI - a;
    a = assist(world, mx, my, a);
    fire(world, this.weapon, mx, my, a);
    world.stats.shots++;
    this.pointBlank(world, w);
    this.kick = 0.05;
    if (!options.calm) cam.shake = Math.max(cam.shake, w.kick * options.shake);
    casing(this.x + this.dir * 24, this.y - 120, this.dir);
  }

  /** The rifle sits above a knee-high crate, so whatever he is leaning on takes the shot too. */
  pointBlank(world, w) {
    if (this.aim !== 'f') return;
    const b = this.box();
    const reach = { ...b, x: b.x + this.dir * 14 };
    const p = world.props.find((o) => !o.gone && o.hp && overlap(reach, o) && !overlap(b, o));
    if (p) { p.hit(w.dmg, world); sparks(this.dir > 0 ? p.x : p.x + p.w, p.y + 14, 3, { c: '#ffd9a0' }); }
  }

  move(world, dt) {
    const wasAir = !this.ground;
    const vy = this.vy;
    this.x += this.vx * dt;
    const b = this.box();
    for (const s of world.solids) {
      if (s.oneway || s.gone || !overlap(this.box(), s)) continue;
      if (this.y - s.y < 14 && this.vy >= 0) { this.y = s.y; continue; }
      this.x = this.vx > 0 ? s.x - b.w / 2 - 0.01 : s.x + s.w + b.w / 2 + 0.01;
      this.vx = 0;
    }
    this.x = clamp(this.x, world.minX + 24, world.maxX - 24);
    const y0 = this.y;
    this.y += this.vy * dt;
    this.ground = false;
    this.on = null;
    if (this.y >= world.floor) this.land(world.floor, null);
    for (const s of world.solids) {
      if (s.gone || this.x + 14 < s.x || this.x - 14 > s.x + s.w) continue;
      if (this.vy >= 0 && y0 <= s.y + 6 && this.y >= s.y && !(s.oneway && this.drop > 0)) this.land(s.y, s);
      else if (!s.oneway && this.vy < 0 && this.y - 150 < s.y + s.h && y0 - 150 >= s.y + s.h - 4) { this.y = s.y + s.h + 150; this.vy = 0; }
    }
    if (this.ground && wasAir && vy > 380) { dust(this.x, this.y, 6); sfx('land'); this.landT = vy > 800 ? 0.13 : 0.06; }
    if (this.on?.vx) this.x += this.on.vx * dt;
  }

  land(y, s) { this.y = y; this.vy = 0; this.ground = true; this.on = s; }

  pose() {
    const { aim } = this;
    if (this.slide > 0) return 'slide1';
    if (!this.ground) return `${this.vy < 60 ? 'up' : 'fall'}_${aim}`;
    if (this.crouch) return 'crouch_f';
    if (Math.abs(this.vx) > 60) { const i = Math.floor(this.phase * 12) % 12; return `run_${aim === 'd' ? 'df' : aim}${i}`; }
    if (this.cool > (WEAPONS[this.weapon].rate * 0.45) && held.fire) return `shot_${aim}`;
    return `idle${Math.sin(this.t * 2.2) > 0.2 ? 'b' : ''}_${aim}`;
  }

  animate(mx, dt) {
    const v = Math.abs(this.vx);
    const before = this.phase;
    if (this.ground && v > 60) {
      this.phase = (this.phase + (v * dt) / 178) % 1;
      if (Math.floor(before * 2 + 0.3) !== Math.floor(this.phase * 2 + 0.3)) { sfx('step'); dust(this.x - this.dir * 8, this.y, 1, { r: 5 }); }
      this.idle = 0;
    } else this.idle += dt;
    if (held.fire || !this.ground || this.crouch || held.up) this.idle = 0;
    if (this.stun > 0) this.frame = 'hurt';
    else if (this.landT > 0 && v < 60 && !held.fire) this.frame = 'land';
    else if (this.idle > 0.9 && this.shot <= 0) this.frame = this.gesture();
    else this.frame = this.pose();
  }

  /** Left alone, he lowers the gun and fixes his hair. */
  gesture() {
    const t = (this.idle - 0.9) % 7;
    if (t > 4.2 && t < 4.7) return 'hair';
    if (t >= 4.7 && t < 5.3) return 'hair2';
    if (t >= 5.3 && t < 5.6) return 'hair';
    return 'rest';
  }

  hurt(world, fromX) {
    if (this.inv > 0 || this.dead || this.locked || world.over) return false;
    const before = this.wear;
    this.hp -= options.story ? 0.5 : 1;
    this.inv = options.story ? 2 : 1.4;
    this.stun = 0.24;
    this.slide = 0;
    this.vx = (this.x < fromX ? -1 : 1) * 210;
    this.vy = -260;
    world.stop(0.07);
    shake(9);
    flash(0.22, '#ff3a4a');
    sfx('hurt');
    sparks(this.x, this.y - 100, 8, { c: '#ff7a6a' });
    if (this.wear !== before) cloth(this.x, this.y - 100, 9, ['#dfa93d', '#bd8426', '#85571a']);
    if (this.hp <= 0) { this.dead = 0.001; this.vy = -420; world.slow(0.35, 1.1); sfx('down'); }
    return true;
  }

  fallDown(world, dt) {
    this.dead += dt;
    this.vx = damp(this.vx, 0, 3, dt);
    this.vy += GRAV * dt;
    this.move(world, dt);
    this.frame = this.ground ? 'down' : 'hurt';
    if (this.dead > 1.7) world.retry();
  }

  draw(g) {
    if (this.hidden) return;
    const x = this.x - cam.x;
    const y = this.y - cam.y;
    const blink = this.inv > 0 && !this.dead && this.slide <= 0 && Math.floor(this.t * 18) % 2;
    shadow(g, x, (this.groundY ?? this.y) - cam.y, 34);
    const a = this.atlas ?? this.sheet;
    a.draw(g, this.name ?? this.frame, x, y, { flip: this.dir < 0, alpha: blink ? 0.45 : 1 });
    if (this.cool > WEAPONS[this.weapon].rate - 0.05 && !this.name) {
      const [mx, my] = a.point(this.frame, 'muzzle', x, y, this.dir < 0);
      glow(g, mx, my, 34, WEAPONS[this.weapon].c, 0.9);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(mx, my, 6, 0, 7); g.fill();
    }
  }
}

export function shadow(g, x, y, w) { g.fillStyle = 'rgba(2,3,10,.38)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, 5, 0, 0, 7); g.fill(); }

/** Bend a shot a few degrees toward something it was nearly going to hit. More help on touch. */
function assist(world, x, y, a) {
  const cone = device.kind === 'touch' || options.story ? 0.3 : 0.13;
  let best = a;
  let score = 1;
  for (const f of world.foes) {
    if (f.dead || f.ghost) continue;
    const boxes = f.hurtboxes ? f.hurtboxes().filter((b) => !b.armour) : [f.box()];
    for (const b of boxes) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const d = Math.hypot(cx - x, cy - y);
      if (d > 820 || d < 30) continue;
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
