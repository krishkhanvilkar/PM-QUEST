// What every boss shares: an entrance, a repeating script of moves, a rage below half, a long goodbye.
import { cam, view, shake } from '../core/view.js';
import { sfx } from '../core/audio.js';
import { overlap } from '../core/util.js';
import { setIntensity } from '../core/audio.js';

export class Boss {
  constructor(world, o) {
    Object.assign(this, { boss: true, world, t: 0, white: 0, y: world.floor, entering: true, et: 0, n: 0, dead: 0, dir: -1, h: 300, w: 200, ...o });
    this.hp = Math.round(this.hp * 1.05);
    this.max = this.hp;
    this.atlas = world.art.boss;
    this.hideBar = true;
    world.player.locked = true;
    cam.tbars = 44;
  }

  *wait(s) { while (s > 0) s -= yield; }
  /** The gap between moves is where the player gets to be good at this. */
  *breathe() { yield* this.wait(this.rage ? 0.65 : 1.02); }
  get rage() { return this.hp < this.max * 0.5; }
  box() { return this.body(); }
  hurtboxes() { return [this.body()]; }

  update(world, dt) {
    this.t += dt;
    this.white = Math.max(0, this.white - dt * 9);
    if (this.dying) { this.perish(dt); return; }
    this.think?.(dt);
    if (this.entering) {
      this.et += dt;
      if (this.enter(this.et)) { this.entering = false; this.rise = 0; this.hideBar = false; world.player.locked = false; cam.tbars = 0; setIntensity(2); }
      return;
    }
    if (world.player.dead) return;
    if (!this.move) { this.move = this[this.moves[this.n++ % this.moves.length]](); this.move.next(); }
    if (this.move.next(dt).done) {
      this.resting = !this.resting;
      this.move = this.resting ? this.breathe() : null;
      this.move?.next();
    }
    if (!this.soft && overlap(this.body(), world.player.box())) world.player.hurt(world, this.x);
  }

  hurt(n, s, world) {
    if (this.entering || this.dying) return;
    this.hp -= n;
    this.white = 1;
    sfx('hit');
    if (this.hp > 0) return;
    this.hp = 0;
    this.dying = 0.001;
    this.ghost = true;
    this.move = null;
    this.ray = null;
    this.press = null;
    world.over = true;
    world.danger.length = 0;
    world.foes.filter((f) => f !== this && !f.dead).forEach((f) => f.die(world));
    world.slow(0.25, 1.1);
    world.react('won', this.x);
    world.player.inv = 99;
    shake(20);
    sfx('boom');
  }

  perish(dt) {
    const before = this.dying;
    this.dying += dt;
    if (Math.floor(before * 7) !== Math.floor(this.dying * 7) && this.dying < 2.6) { this.burst(); sfx('boom'); }
    if (before < 2.6 && this.dying >= 2.6) { this.finale(); sfx('boom'); sfx('win'); this.gone_ = true; }
    if (this.dying > 2.7) { this.remove = true; this.world.won = true; }
  }

  die() { this.hurt(1e9, {}, this.world); }
}
export { view };
