// Everyone who is not fighting. They have opinions about the people who are.
import { cam, view } from '../core/view.js';
import { rand } from '../core/util.js';

const HOLD = { duck: 1.3, gasp: 1.5, cheer: 1.6, film: 3.2 };
const RANK = { film: 0, cheer: 1, gasp: 2, duck: 3 };
const RIPPLE = 900; // pixels a second that news travels down the street
const NOTICE = 330;

/** A steady number from 0 to 1 for each bystander, so everyone keeps their own temperament. */
const nature = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;

export class Crowd {
  constructor(world, { list, y, drop = 0, layer }, atlas) {
    Object.assign(this, { world, y, drop, atlas });
    this.p = world.def.layers[layer].p;
    this.folk = list.map(([x, name, n = 2, rate = 1, flip = false, up = 0], i) => ({ x, name, n, rate, flip, up, i, nature: nature(i + x), t: 0, act: null, fan: !!atlas.meta[`${name}_see0`] }));
    // Nobody is the same height twice. The ones who are being looked at keep their exact pixels
    for (const f of this.folk) f.tall = f.fan ? 1 : 0.94 + 0.06 * nature(f.i * 3 + 1);
  }

  has(f, act) { return !!this.atlas.meta[`${f.name}_${act}0`]; }

  /** Something happened at screen position x. */
  react(kind, x) {
    for (const f of this.folk) {
      const d = Math.abs(f.x - cam.x * this.p - x);
      if (d > view.w * 0.8 || f.next) continue;
      const act = this.answer(kind, f, d);
      if (!act || !this.has(f, act)) continue;
      if (f.act && RANK[act] < RANK[f.act.name]) continue;
      f.next = { name: act, wait: d / RIPPLE + f.nature * 0.12 };
    }
  }

  answer(kind, f, d) {
    if (kind === 'boom') return d < 420 ? 'duck' : f.nature > 0.5 ? 'gasp' : null;
    if (kind === 'hurt') return f.nature > 0.25 ? 'gasp' : null;
    if (kind === 'boss') return f.nature > 0.7 ? 'film' : 'gasp';
    if (kind === 'won') return 'cheer';
    return f.nature > 0.72 ? 'film' : f.nature > 0.34 && Math.random() < 0.5 ? 'cheer' : null; // one down
  }

  update(dt) {
    const hero = this.world.player;
    const hx = hero.x - cam.x;
    for (const f of this.folk) {
      f.t += dt;
      if (f.next) { f.next.wait -= dt; if (f.next.wait <= 0) { f.act = { name: f.next.name, t: 0, life: HOLD[f.next.name] * rand(0.8, 1.2) }; f.next = null; } }
      if (f.act) { f.act.t += dt; if (f.act.t > f.act.life) f.act = null; }
      if (f.fan && !f.act && !f.next) this.notice(f, f.x - cam.x * this.p, hx);
    }
  }

  /** A few people on this street have noticed him, and are being very normal about it. */
  notice(f, x, hx) {
    f.rest = (f.rest ?? rand(0.2, 1.2)) - 1 / 60;
    if (f.rest > 0 || Math.abs(x - hx) > NOTICE || x < 20 || x > view.w - 20) return;
    if (Math.random() < 0.3) { f.rest = rand(2, 4); return; } // not every time
    f.act = { name: 'see', t: 0, life: rand(2.6, 4.2), n: f.n2 ?? this.count(f, 'see') };
    f.rest = rand(5, 10);
  }

  count(f, act) { let n = 0; while (this.atlas.meta[`${f.name}_${act}${n}`]) n++; return n; }

  draw(g) {
    const ox = -cam.x * this.p;
    const hx = this.world.player.x - cam.x;
    for (const f of this.folk) {
      const X = Math.round(f.x + ox);
      if (X < -120 || X > view.w + 120) continue;
      const y = this.y - f.up - cam.y + this.drop;
      const a = f.act;
      if (!a) { this.atlas.draw(g, `${f.name}${Math.floor(f.t * f.rate + f.x) % f.n}`, X, y, { flip: f.flip, sx: f.tall, sy: f.tall }); continue; }
      const n = f.counts?.[a.name] ?? ((f.counts ??= {})[a.name] = this.count(f, a.name));
      // A look unfolds once, slowly; everything else is a quick back-and-forth
      const k = a.name === 'see' ? Math.min(n - 1, Math.floor((a.t / a.life) * (n + 0.6))) : Math.floor(a.t * (a.name === 'cheer' ? 6 : 3)) % n;
      this.atlas.draw(g, `${f.name}_${a.name}${k}`, X, y, { flip: hx < X, sx: f.tall, sy: f.tall });
    }
  }
}
