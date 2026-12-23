// Krish. Tight controls under an unhurried surface: he never looks like he is trying.
import { held, hit, device } from '../core/input.js';
import { options } from '../core/options.js';
import { cam, view, glow, shake, flash } from '../core/view.js';
import { dust, casing, ghost, cloth, sparks, word } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { clamp, damp, overlap, rand } from '../core/util.js';
import { WEAPONS, fire, target } from './weapons.js';
import { cheat, shrug, aura } from './cheats.js';
import { fly, aloft, look, drawCape, drawBeams } from './flight.js';
import { ready, changing, drawChange } from './tricks.js';

const RUN = 335;
const GRAV = 2150;
const JUMP = 900;
const SLIDE = 640;
const COYOTE = 0.1;
const BUFFER = 0.13;
const ANGLE = { f: 0, uf: -Math.PI / 4, u: -Math.PI / 2, df: Math.PI / 4, d: Math.PI / 2 };
/** Four shirts, two hits each. */
export const FULL = 8;
const SAFE = 1.9; // seconds of grace after a hit
/** What he does when nobody is shooting at him: [frame, seconds, sound]. */
const HABITS = [
  [['ghair', 0.4], ['ghair2', 0.55], ['ghair', 0.25], ['rest', 0.6]],
  [['sling0', 0.18], ['sling', 2.6], ['slingb', 0.5], ['sling', 1.4], ['sling0', 0.16]],
  [['brush0', 0.24, 'cuff'], ['brush1', 0.2], ['brush0', 0.2, 'cuff'], ['brush1', 0.2], ['rest', 0.7]],
  [['time0', 0.3, 'cuff'], ['time1', 1.1], ['time0', 0.15], ['rest', 0.5]],
  [['spin0', 0.06], ['spin1', 0.06], ['spin2', 0.06], ['spin3', 0.06], ['spin4', 0.06], ['spin5', 0.06], ['spin6', 0.06], ['spin7', 0.06], ['spin0', 0.05], ['spin1', 0.05], ['spin2', 0.05], ['spin3', 0.05], ['spin4', 0.05], ['spin5', 0.05], ['spin6', 0.05], ['spin7', 0.05], ['rest', 0.9, 'clink']],
  [['coin0', 0.25], ['coin1', 0.95, 'ui'], ['coin0', 0.35, 'clink'], ['coin1', 0.95, 'ui'], ['coin0', 0.5, 'clink'], ['rest', 0.4]],
  [['yawn0', 0.3], ['yawn1', 1.1], ['yawn0', 0.25], ['rest', 0.6]],
];

export class Player {
  constructor(sheets, x, y) {
    this.sheets = sheets;
    Object.assign(this, { x, y, vx: 0, vy: 0, dir: 1, ground: true, hp: FULL, weapon: 'draft', ammo: 0, cool: 0, coy: 0, buf: 0, slide: 0, slideCd: 0, inv: 0, stun: 0, dead: 0, phase: 0, t: 0, idle: 0, shot: 0, aim: 'f', crouch: false, locked: false, frame: 'rest', drop: 0, air: 0, landT: 0, name: null, suited: cheat.suit });
  }

  get wear() { return clamp(Math.floor((FULL - this.hp) / (FULL / 4)), 0, 3); }
  get sheet() { return (this.suited && ready.sharp) || (this.sheets[this.wear] ?? this.sheets[0]); }

  box() {
    if (this.level) return { x: this.x - 16, y: this.y - 126, w: 32, h: 74 }; // stretched out in the air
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
    this.shotAt = this.beam = null;
    this.level = false;
    if (this.dead) return this.fallDown(world, dt);
    if (this.locked) { this.vx = damp(this.vx, 0, 14, dt); if (aloft(this)) this.vy = damp(this.vy, 0, 8, dt); this.move(world, dt); return undefined; }
    this.stun -= dt;
    if (aloft(this)) { fly(this, world, dt); this.move(world, dt); return undefined; }
    this.groundY = undefined;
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
    // On a phone the stick only walks and aims: ducking needs it pulled straight down, and sliding has its own button
    const thumb = device.kind === 'touch';
    this.crouch = this.ground && held.down && this.stun <= 0 && !(thumb && mx);
    if (mx) this.dir = mx;
    // Down and a direction together is a slide; down alone is a crouch
    const combo = !thumb && this.crouch && mx && (hit.down || hit.left || hit.right);
    if (this.stun <= 0) this.vx = damp(this.vx, this.crouch ? 0 : mx * RUN, this.ground ? 17 : 9, dt);
    if ((hit.dash || combo) && this.slideCd <= 0 && this.stun <= 0) {
      this.slide = 0.42;
      this.slideCd = 0.5;
      this.inv = Math.max(this.inv, 0.46);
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
    else this.aim = 'f';
    if (this.slide > 0) this.aim = 'f';
  }

  shooting(world) {
    const w = WEAPONS[this.weapon];
    if (this.ammo > 0 && !cheat.arms) { this.ammo -= 1 / 60; if (this.ammo <= 0) { this.weapon = 'draft'; word('BACK TO THE DRAFT', this.x, this.y - 200, '#7cf5d8', 1); } }
    this.firing = held.fire || (device.kind === 'touch' && options.autofire && this.sees(world));
    if (!this.firing || this.stun > 0) return;
    this.shot = 1.3;
    if (this.cool > 0) return;
    this.cool = w.rate * (cheat.arms ? 0.5 : 1);
    const [mx, my] = this.sheet.point(this.pose(), 'muzzle', this.x, this.y, this.dir < 0);
    let a = ANGLE[this.aim];
    if (this.dir < 0) a = Math.PI - a;
    a = target(world, mx, my, a) ?? a;
    fire(world, this.weapon, mx, my, a);
    this.shotAt = { key: this.weapon, a };
    world.stats.shots++;
    this.pointBlank(world, w);
    this.kick = 0.05;
    if (!options.calm) cam.shake = Math.max(cam.shake, w.kick * options.shake);
    casing(this.x + this.dir * 24, this.y - 120, this.dir);
  }

  /** For anyone who asked for it: he opens fire by himself when something is worth it. */
  sees(world) {
    if (this.stun > 0 || this.crouch) return false;
    // From the shoulder, so somebody inside the length of the rifle still counts
    const a = this.dir < 0 ? Math.PI - ANGLE[this.aim] : ANGLE[this.aim];
    return target(world, this.x - this.dir * 20, this.y - 104, a, view.w * 0.72) !== null;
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
    if (this.cool > (WEAPONS[this.weapon].rate * 0.45) && this.firing) return `shot_${aim}`;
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
    if (this.firing || !this.ground || this.crouch || held.up) this.idle = 0;
    if (this.stun > 0) this.frame = 'hurt';
    else if (this.landT > 0 && v < 60 && !this.firing) this.frame = 'land';
    else if (this.idle > 0.9 && this.shot <= 0) this.frame = this.gesture(dt);
    else { this.habit = null; this.frame = this.pose(); }
  }

  /** Left alone, he lowers the gun and finds something better to do. Never the same thing twice running. */
  gesture(dt) {
    const h = this.habit ??= { wait: rand(0.7, 1.6), n: -1 };
    if (h.wait > 0) { h.wait -= dt; return 'rest'; }
    if (!h.list) {
      let k = Math.floor(rand(HABITS.length));
      if (k === this.lastHabit) k = (k + 1) % HABITS.length;
      this.lastHabit = k;
      Object.assign(h, { list: HABITS[k], i: -1, left: 0 });
    }
    h.left -= dt;
    if (h.left <= 0) {
      h.i++;
      if (h.i >= h.list.length) { this.habit = { wait: rand(1.4, 3) }; return 'rest'; }
      const [, s, sound] = h.list[h.i];
      h.left = h.max = s;
      if (sound) sfx(sound);
    }
    return h.list[h.i][0];
  }

  hurt(world, fromX) {
    if (this.inv > 0 || this.dead || this.locked || world.over) return false;
    if (shrug(this, fromX)) return false;
    const before = this.wear;
    this.hp -= (options.story ? 0.5 : 1) * (this.suited ? 0.5 : 1); // the lining is not standard issue
    this.inv = options.story ? SAFE + 0.8 : SAFE;
    this.stun = 0.24;
    this.slide = 0;
    this.vx = (this.x < fromX ? -1 : 1) * 210;
    this.vy = -260;
    world.stop(0.07);
    shake(9);
    flash(0.22, '#ff3a4a');
    sfx('hurt');
    world.react('hurt', this.x);
    if (device.kind === 'touch') navigator.vibrate?.(45);
    sparks(this.x, this.y - 100, 8, { c: '#ff7a6a' });
    if (this.wear !== before && !this.suited) cloth(this.x, this.y - 100, 9, ['#dfa93d', '#bd8426', '#85571a']);
    if (this.hp <= 0) { this.dead = 0.001; this.vy = -420; world.slow(0.35, 1.1); sfx('down'); }
    return true;
  }

  fallDown(world, dt) {
    this.dead += dt;
    this.vx = damp(this.vx, 0, 3, dt);
    this.vy += GRAV * dt;
    this.move(world, dt);
    this.frame = this.ground ? 'down' : 'hurt';
    if (this.dead > 1.7) world.fell();
  }

  draw(g) {
    if (this.hidden) return;
    const x = this.x - cam.x;
    const y = this.y - cam.y;
    const blink = this.inv > 0 && !this.dead && this.slide <= 0 && Math.floor(this.t * 18) % 2;
    shadow(g, x, (this.groundY ?? this.y) - cam.y, 34 - clamp(((this.groundY ?? this.y) - this.y) / 24, 0, 18));
    aura(g, this, x, y);
    if (this.cape) drawCape(g, this);
    const [a, name] = this.atlas ? [this.atlas, this.name ?? this.frame] : look(this);
    a.draw(g, this.name ?? name, x, y, { flip: this.dir < 0, alpha: blink ? 0.45 : 1 });
    if (changing(this)) drawChange(g, this, x, y);
    drawBeams(g, this);
    if (this.frame === 'coin1' && this.habit?.max) { // up it goes
      const u = 1 - this.habit.left / this.habit.max;
      const cx = x + this.dir * 14; const cy = y - 118 - Math.sin(u * Math.PI) * 74;
      const w = Math.abs(Math.cos(this.t * 22)) * 4 + 1;
      glow(g, cx, cy, 16, '#ffd86a', 0.6); g.fillStyle = '#ffe9a0'; g.fillRect(Math.round(cx - w / 2), Math.round(cy - 3), Math.round(w), 6);
    }
    if (this.cool > WEAPONS[this.weapon].rate - 0.05 && !this.name && !this.cape) {
      const [mx, my] = a.point(this.frame, 'muzzle', x, y, this.dir < 0);
      glow(g, mx, my, 34, WEAPONS[this.weapon].c, 0.9);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(mx, my, 6, 0, 7); g.fill();
    }
  }
}

export function shadow(g, x, y, w) { g.fillStyle = 'rgba(2,3,10,.38)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, 5, 0, 0, 7); g.fill(); }
