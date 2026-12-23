// Things that stand in the street: cover, platforms, barrels, and what falls out of them.
import { cam, glow } from '../core/view.js';
import { boom, chunk, paper, sparks, word, ring } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { overlap, rand, pickOne } from '../core/util.js';
import { blast, WEAPONS } from './weapons.js';
import { FULL } from './player.js';

export class Prop {
  constructor(atlas, o) { Object.assign(this, { white: 0, t: rand(9) }, o, { atlas }); }

  hit(n, world) {
    this.hp -= n;
    this.white = 1;
    if (this.hp > 0) return;
    this.gone = true;
    const x = this.x + this.w / 2;
    const y = this.y + this.h / 2;
    if (this.blows) { blast(world, x, y, 130, 5); if (Math.hypot(world.player.x - x, world.player.y - 80 - y) < 95) world.player.hurt(world, x); } else { sfx('foedown'); for (let i = 0; i < 9; i++) chunk(x, y, this.c ?? '#8a5a34', 240); paper(x, y, this.paper ?? 5); boom(x, y, { big: 0.45, quake: 2 }); }
    if (this.gift) world.drop(this.gift, x, y);
    else if (Math.random() < 0.3) world.drop('chai', x, y);
  }

  update(dt) { this.white = Math.max(0, this.white - dt * 9); this.t += dt; }

  draw(g) { if (!this.gone) this.atlas.draw(g, this.art, this.x - cam.x, this.y - cam.y, { white: this.white * 0.6 }); }
}

export const SHIRTS = ['BUG OR FEATURE', '404: SLEEP', 'SHIP HAPPENS', 'CTRL Z', 'IT DEPENDS', 'NOT A BOT', 'WORKS ON MINE', 'PLAN B WAS A'];

/** Pickups: a page, a glass of chai, a clean shirt, or a new way of making a point. */
export class Pickup {
  constructor(atlas, kind, x, y, o = {}) { Object.assign(this, { atlas, kind, x, y, vy: -300, vx: rand(-40, 40), t: rand(9), life: 14 }, o); if (kind === 'shirt') this.label = pickOne(SHIRTS); }

  update(world, dt) {
    this.t += dt;
    const p = world.player;
    if (!this.still) {
      this.life -= dt;
      this.vy += 1100 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.y > world.floor - 24) { this.y = world.floor - 24; this.vy *= -0.3; this.vx *= 0.7; }
    }
    const d = Math.hypot(p.x - this.x, p.y - 80 - this.y);
    if (this.kind === 'page' && (d < 130 || this.called) && !p.dead) { this.x += (p.x - this.x) * 9 * dt; this.y += (p.y - 90 - this.y) * 9 * dt; }
    if (!p.dead && overlap({ x: this.x - 20, y: this.y - 20, w: 40, h: 40 }, { x: p.x - 24, y: p.y - 172, w: 48, h: 174 })) this.take(world, p);
    if (this.life < 0) this.gone = true;
  }

  take(world, p) {
    this.gone = true;
    if (this.kind === 'page') { world.stats.pages++; sfx('page'); sparks(this.x, this.y, 6, { c: '#fff0c8', v: 160 }); return; }
    ring(this.x, this.y, 60, '#ffffff');
    if (this.kind === 'chai') { p.hp = Math.max(p.hp, Math.min(FULL, p.hp + 2)); sfx('heal'); word('CUTTING CHAI', p.x, p.y - 196, '#ffcf8a', 2); return; }
    if (this.kind === 'shirt') { p.hp = Math.max(p.hp, FULL); sfx('heal'); word(`FRESH SHIRT: ${this.label}`, p.x, p.y - 200, '#ffe07a', 2); return; }
    p.weapon = this.kind;
    p.ammo = WEAPONS[this.kind].time;
    sfx('pick');
    word(WEAPONS[this.kind].name, p.x, p.y - 200, WEAPONS[this.kind].c, 3);
  }

  draw(g) {
    if (this.life < 3 && !this.still && Math.floor(this.t * 12) % 2) return;
    const x = this.x - cam.x;
    const y = this.y - cam.y + Math.sin(this.t * 3) * 4;
    const c = { page: '#ffe9b0', chai: '#ffb060', shirt: '#ffd84a' }[this.kind] ?? WEAPONS[this.kind].c;
    glow(g, x, y, this.kind === 'page' ? 30 : 48, c, 0.5 + 0.15 * Math.sin(this.t * 5));
    this.atlas.draw(g, this.kind, x, y);
  }
}
