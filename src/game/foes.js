// The opposition. Each one says what it is about to do before it does it, and they take turns.
import { cam, glow, view } from '../core/view.js';
import { boom, sparks, paper, chunk, word } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { clamp, damp, rand, overlap, TAU } from '../core/util.js';
import { foeShot } from './weapons.js';
import { shadow } from './player.js';

const GRAV = 1900;

const AIM = 0.79; // seconds of warning before a gunner fires
const EAGER = 1.08; // how much sooner everyone gets round to their next shot
const TURNS = 2; // how many may be lining up a shot at once
const free = (world, me) => world.foes.filter((f) => f !== me && !f.dead && f.lining).length < TURNS;

class Foe {
  constructor(o) { Object.assign(this, { vx: 0, vy: 0, dir: -1, t: rand(1), white: 0, hp: 3, w: 34, h: 150, wait: rand(0.5, 1.1), phase: 0 }, o); this.max = this.hp; }

  box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }

  hurt(n, s, world) {
    this.hp -= n;
    this.white = 1;
    this.push = Math.sign(s.vx || 0) * 60;
    sfx('hit');
    if (this.hp <= 0 && !this.dead) this.die(world);
  }

  die(world) {
    this.dead = 0.001;
    world.stats.kills++;
    world.react(this.low || this.h < 60 ? 'boom' : 'kill', this.x);
    world.stop(0.035);
  }

  touch(world) { if (!this.dead && overlap(this.box(), world.player.box())) world.player.hurt(world, this.x); }

  base(dt) { this.t += dt; this.white = Math.max(0, this.white - dt * 9); }

  gone() { return this.dead > 0.01 || this.x < cam.x - 420; }
}

/** Two-legged gunner. Walks in, plants, raises, fires. */
export class Gunner extends Foe {
  constructor(o) { super({ hp: 2, burst: 1, range: 330 + rand(150), wait: rand(0.9, 1.7), ...o }); this.burst = Math.min(2, this.burst); this.state = 'walk'; }

  get lining() { return this.state !== 'walk'; }

  update(world, dt) {
    this.base(dt);
    if (this.dead) return this.fall(world, dt);
    const p = world.player;
    const d = p.x - this.x;
    this.vy += GRAV * dt;
    this.y += this.vy * dt;
    const top = floorUnder(world, this.x, this.y - this.vy * dt);
    if (this.y >= top) { this.y = top; this.vy = 0; }
    const seen = this.x > cam.x - 20 && this.x < cam.x + view.w + 10;
    if (this.state === 'walk') {
      this.dir = Math.sign(d) || 1;
      const far = Math.abs(d) > this.range || !seen; // never lurk outside the frame
      this.vx = this.post ? 0 : far ? this.dir * (this.pace ?? 105) : 0;
      this.wait -= dt * EAGER;
      if (seen && this.wait <= 0 && (!far || Math.abs(d) < 620) && free(world, this)) { this.state = 'aim'; this.wait = AIM; sfx('warn'); }
    } else if (this.state === 'aim') {
      this.vx = 0;
      this.dir = Math.sign(d) || 1;
      this.wait -= dt * EAGER;
      if (this.wait <= 0) { this.state = 'fire'; this.left = this.burst; this.wait = 0; }
    } else {
      this.wait -= dt * EAGER;
      if (this.wait <= 0) {
        if (this.left-- > 0) { this.shoot(world); this.wait = 0.24; } else { this.state = 'walk'; this.wait = rand(2, 3.2); }
      }
    }
    this.x += (this.vx + (this.push ?? 0)) * dt;
    this.push = damp(this.push ?? 0, 0, 10, dt);
    this.phase = (this.phase + (Math.abs(this.vx) * dt) / 92) % 1;
    if (Math.abs(d) < 26) this.touch(world);
    return undefined;
  }

  shoot(world) {
    const [mx, my] = this.atlas.point(`${this.skin}_fire`, 'muzzle', this.x, this.y, this.dir < 0);
    const p = world.player;
    let a = Math.atan2(p.y - (p.crouch || p.slide > 0 ? 50 : 100) - my, p.x - mx);
    a = Math.round(a / (Math.PI / 8)) * (Math.PI / 8);
    foeShot(world, mx, my, a, { v: 205 });
    sfx('foe');
  }

  die(world) {
    super.die(world);
    this.vx = -this.dir * 130;
    this.vy = -260;
    boom(this.x + this.dir * 4, this.y - 158, { big: 0.5, quake: 3 });
    paper(this.x, this.y - 120, 8);
    sfx('foedown');
  }

  fall(world, dt) {
    this.dead += dt;
    this.vy += GRAV * dt;
    this.x += this.vx * dt;
    this.y = Math.min(floorUnder(world, this.x, this.y - 4), this.y + this.vy * dt);
    if (this.dead > 0.75) this.remove = true;
  }

  draw(g) {
    const x = this.x - cam.x;
    const y = this.y - cam.y;
    const k = this.skin;
    let f = `${k}_stand`;
    if (this.dead) f = this.dead < 0.22 ? `${k}_die0` : `${k}_die1`;
    else if (this.state === 'aim') f = `${k}_aim`;
    else if (this.state === 'fire') f = `${k}_fire`;
    else if (Math.abs(this.vx) > 10) f = `${k}_walk${Math.floor(this.phase * 8) % 8}`;
    if (!this.dead) shadow(g, x, y, 30);
    this.atlas.draw(g, f, x, y, { flip: this.dir < 0, white: this.white * 0.8, alpha: this.dead > 0.5 ? 1 - (this.dead - 0.5) * 4 : 1 });
    if (this.state === 'aim') { const [mx, my] = this.atlas.point(f, 'muzzle', x, y, this.dir < 0); glow(g, mx, my, 10 + 34 * (1 - this.wait / AIM), '#ff4a5a', 0.9); }
  }
}

export function floorUnder(world, x, y) {
  let top = world.floor;
  for (const s of world.solids) if (!s.gone && x > s.x && x < s.x + s.w && s.y >= y - 8 && s.y < top) top = s.y;
  return top;
}

/** Hovering eye. Bobs, locks, spits one shot, drifts. */
export class Flyer extends Foe {
  constructor(o) { super({ hp: 1, w: 60, h: 46, wait: rand(1.8, 3), alt: rand(210, 300), off: rand(120, 340) * (Math.random() < 0.5 ? -1 : 1), ...o }); }

  update(world, dt) {
    this.base(dt);
    if (this.dead) {
      this.dead += dt;
      this.vy += 900 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (Math.random() < 0.4) sparks(this.x, this.y, 1, { c: '#ffb05a' });
      if (this.y > world.floor - 10 || this.dead > 2) { boom(this.x, this.y, { big: 0.7 }); sfx('boom'); this.remove = true; }
      return;
    }
    const p = world.player;
    this.dir = p.x < this.x ? -1 : 1;
    this.wait -= dt * EAGER;
    const lock = this.wait < 0.6;
    const tx = p.x + this.off;
    const ty = world.floor - this.alt + Math.sin(this.t * 2.4) * 22;
    this.vx = damp(this.vx, lock ? 0 : clamp((tx - this.x) * 1.4, -190, 190), 3, dt);
    this.vy = damp(this.vy, clamp((ty - this.y) * 2, -150, 150), 3, dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.wait <= 0) {
      const y = this.y - 14;
      const a = Math.atan2(p.y - 90 - y, p.x - this.x);
      foeShot(world, this.x + Math.cos(a) * 26, y + Math.sin(a) * 26, a, { v: 185 });
      if (this.fan) for (const f of [-0.42, 0.42]) foeShot(world, this.x, y, a + f, { v: 185 });
      sfx('foe');
      this.wait = rand(3, 4.4);
      this.off = rand(120, 340) * (Math.random() < 0.5 ? -1 : 1);
    }
    this.touch(world);
  }

  die(world) { super.die(world); this.vx *= 0.6; this.vy = -120; boom(this.x, this.y - 16, { big: 0.6 }); sfx('foedown'); if (this.gift) world.drop(this.gift, this.x, this.y); }

  draw(g) {
    const x = this.x - cam.x;
    const y = this.y - cam.y;
    const f = `${this.skin}${Math.floor(this.t * 16) % 2}`;
    this.atlas.draw(g, f, x, y, { flip: this.dir < 0 && !this.plain, white: this.white * 0.8 });
    const c = this.gift ? '#7cf5d8' : '#ff3a4a';
    glow(g, x + this.dir * 14, y - 16, this.wait < 0.6 && !this.dead ? 20 + 26 * (1 - this.wait / 0.6) : 16, c, 0.8);
  }
}

/** Rolls at you. Jump it, slide it, or make it stop. */
export class Roller extends Foe {
  constructor(o) { super({ hp: 2, w: 54, h: 54, speed: 185, low: true, ...o }); }

  update(world, dt) {
    this.base(dt);
    if (!this.go) { this.go = true; this.dir = world.player.x < this.x ? -1 : 1; }
    this.vx = damp(this.vx, this.dir * this.speed, 2.2, dt);
    this.x += this.vx * dt;
    this.phase += (this.vx * dt) / 27;
    this.vy += GRAV * dt;
    this.y += this.vy * dt;
    const top = floorUnder(world, this.x, this.y - 30);
    if (this.y >= top) { this.y = top; this.vy = 0; }
    this.touch(world);
    if (Math.abs(this.x - world.player.x) > 900 && this.t > 2) this.remove = true;
  }

  die(world) { super.die(world); boom(this.x, this.y - 27, { big: 0.9 }); paper(this.x, this.y - 30, 14, 320); sfx('boom'); this.remove = true; }

  draw(g) {
    const x = this.x - cam.x;
    const y = this.y - cam.y;
    shadow(g, x, y, 28);
    g.save(); g.translate(Math.round(x), Math.round(y - 27)); g.rotate(Math.round(this.phase * 8) / 8);
    this.atlas.draw(g, this.skin, 0, 0, { white: this.white * 0.8 });
    g.restore();
  }
}

/** Bolted down. Sweeps, then a three-shot fan. */
export class Turret extends Foe {
  constructor(o) { super({ hp: 4, w: 50, h: 74, low: true, wait: rand(1.8, 2.6), a: Math.PI, ...o }); }

  update(world, dt) {
    this.base(dt);
    const p = world.player;
    const y = this.y - 44;
    const want = Math.atan2(p.y - 90 - y, p.x - this.x);
    if (this.wait > 0.5) { let d = want - this.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; this.a += clamp(d, -1.8 * dt, 1.8 * dt); }
    if (this.x < cam.x + view.w) this.wait -= dt * EAGER;
    if (this.wait > 0) return;
    for (const f of [-0.16, 0.16]) foeShot(world, this.x + Math.cos(this.a) * 38, y + Math.sin(this.a) * 38, this.a + f, { v: 185 });
    sfx('foe');
    this.wait = 3.4;
  }

  die(world) { super.die(world); boom(this.x, this.y - 34, { big: 1 }); for (let i = 0; i < 6; i++) chunk(this.x, this.y - 40, '#4a5264'); sfx('boom'); this.remove = true; }

  draw(g) {
    const x = Math.round(this.x - cam.x);
    const y = Math.round(this.y - cam.y);
    this.atlas.draw(g, `${this.skin}_base`, x, y, { white: this.white * 0.8 });
    g.save(); g.translate(x, y - 44); g.rotate(this.a);
    if (Math.abs(this.a) > Math.PI / 2) g.scale(1, -1);
    this.atlas.draw(g, `${this.skin}_head`, 0, 0, { white: this.white * 0.8 });
    g.restore();
    const hot = this.wait < 0.5;
    glow(g, x + Math.cos(this.a) * 32, y - 44 + Math.sin(this.a) * 32, hot ? 14 + 40 * (1 - this.wait * 2) : 12, '#ff3a4a', 0.85);
  }
}

export const KINDS = { gunner: Gunner, flyer: Flyer, roller: Roller, turret: Turret };
export { Foe, word };
