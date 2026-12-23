// One universe: its layers, its floor, everything alive on it, and the rules of the run.
import { cam, view, VH, g, glow, reflect, shake } from '../core/view.js';
import { clamp, damp, rand } from '../core/util.js';
import { image, json, Atlas } from '../core/assets.js';
import { updateFx, drawFx, clearFx, rain } from '../core/fx.js';
import { play, setIntensity } from '../core/audio.js';
import { options } from '../core/options.js';
import { Player } from './player.js';
import { KINDS } from './foes.js';
import { Prop, Pickup } from './props.js';
import { updateShots, drawShots, updateDanger, drawDanger } from './weapons.js';
import { Director } from './director.js';
import { Crowd } from './crowd.js';
import { Aside, afterFall, whileIdle, refuses } from './aside.js';
import { bend, drain, settle, attend } from './cheats.js';
import { drawEcho, noir } from './tricks.js';

const BORED = 24; // seconds of nothing before he says something

/** Two in every three, but anyone carrying something always turns up. */
const thin = (list) => list.filter((e, i) => e.o?.gift || i % 3 !== 2);

export class World {
  static async load(def, shared) {
    const at = (n) => `assets/${def.id}/${n}`;
    const [layers, metas, ground, foes, props, boss, own] = await Promise.all([
      Promise.all(def.layers.map((l) => image(`${at(l.src)}.png`))),
      Promise.all(def.layers.map((l) => (l.glows ? json(`${at(l.src)}.json`) : null))),
      image(`${at('ground')}.png`), Atlas.load(at('foes')), Atlas.load(at('props')), Atlas.load(at('boss')), def.own ? Atlas.load(at('cameo')) : null,
    ]);
    return new World(def, { ...shared, layers, metas, ground, foes, props, boss, own });
  }

  constructor(def, art) {
    this.def = def;
    this.art = art;
    this.floor = def.floor;
    this.t = 0;
    this.time = 0;
    this.stats = { kills: 0, near: 0, shots: 0, hits: 0, pages: 0, falls: 0, taken: new Set() };
    this.director = new Director(this, def.cameos, art);
    this.crowd = def.crowd ? new Crowd(this, def.crowd, art.crowd) : null;
    this.checkpoint = 0;
    this.reset();
  }

  /** Lay the level out from the last checkpoint. */
  reset() {
    const start = this.def.checkpoints[this.checkpoint] ?? 160;
    clearFx();
    settle();
    Object.assign(this, { foes: [], shots: [], danger: [], pickups: [], props: [], solids: [], over: false, bossOn: null, gate: null, freeze: 0, slowT: 0, slowK: 1, script: null, echo: null });
    this.minX = 0;
    this.maxX = this.def.length;
    this.plan = [];
    this.gates = [];
    this.def.build(this);
    this.plan = thin(this.plan.filter((s) => s.x > start + 60).sort((a, b) => a.x - b.x));
    this.gates = this.gates.filter((q) => q.x > start).sort((a, b) => a.x - b.x);
    this.solids = [...this.solids, ...this.props.filter((p) => p.solid || p.oneway)];
    this.player = new Player(this.art.hero, start, this.floor);
    cam.x = clamp(start - view.w * 0.36, 0, this.maxX - view.w);
    cam.y = 80;
    cam.tz = 1;
  }

  // Level-building helpers used by the universe files
  spawn(x, kind, o = {}) { this.plan.push({ x, kind, o }); }
  prop(art, x, o = {}) { const m = this.art.props.meta[art]; const w = o.w ?? m[2]; const h = o.h ?? m[3]; this.props.push(new Prop(this.art.props, { art, x, y: (o.on ?? this.floor) - h, w, h, ...o })); return this.props.at(-1); }
  page(x, y) { const id = `${this.def.id}${x}`; if (!this.stats.taken.has(id)) this.pickups.push(new Pickup(this.art.items, 'page', x, this.floor - y, { still: true, life: 1e9, id })); }
  gateAt(x, waves) { this.gates.push({ x, waves }); }
  drop(kind, x, y) { this.pickups.push(new Pickup(this.art.items, kind, x, y)); }
  add(kind, x, o = {}) { const F = KINDS[kind]; const f = new F({ atlas: this.art.foes, skin: this.def.skins[kind], plain: this.def.plain?.includes(kind), x, y: this.floor - (o.up ?? 0), ...o }); this.foes.push(f); return f; }

  stop(s) { this.freeze = Math.max(this.freeze, options.calm ? 0 : s); }
  slow(k, s) { this.slowK = k; this.slowT = s; }

  update(dt) {
    this.t += dt;
    if (this.aside) { this.aside.update(dt); updateFx(dt); return; }
    if (this.freeze > 0) { this.freeze -= dt; return; }
    if (this.slowT > 0) { this.slowT -= dt; dt *= this.slowK; }
    if (bend(this, dt)) { this.waitFor(dt); return; }
    if (!this.over && !this.player.locked) this.time += dt;
    this.tips();
    this.script?.(dt);
    this.player.update(this, dt);
    attend(this, dt);
    this.schedule();
    for (const f of this.foes) f.update(this, dt);
    this.foes = this.foes.filter((f) => !f.remove && !(f.x < cam.x - 700 && !f.boss));
    for (const p of this.props) p.update(dt, this);
    this.solids = this.solids.filter((s) => !s.gone);
    for (const p of this.pickups) { p.update(this, dt); if (p.gone && p.id) this.stats.taken.add(p.id); }
    this.pickups = this.pickups.filter((p) => !p.gone);
    updateShots(this, dt);
    updateDanger(this, dt);
    updateFx(dt);
    this.director.update(dt);
    this.crowd?.update(dt);
    this.chat(dt);
    this.follow(dt);
  }

  /** Only he moves. What he fires hangs in the air until everyone else is allowed to notice it. */
  waitFor(dt) {
    this.player.update(this, dt);
    attend(this, dt);
    const all = this.shots;
    for (const s of all) { s.fly ??= rand(0.05, 0.24); s.fly -= dt; }
    this.shots = all.filter((s) => s.fly > 0);
    updateShots(this, dt);
    this.shots.push(...all.filter((s) => s.fly <= 0));
    updateFx(dt);
    this.chat(dt);
    this.follow(dt);
  }

  /** The street sees everything. x is in world units. */
  react(kind, x) { this.crowd?.react(kind, x - cam.x); }

  speak(str, life = 2.2) { this.line = { str, t: 0, life }; }
  chat(dt) {
    if (this.line) { this.line.t += dt; if (this.line.t > this.line.life) this.line = null; }
    if (this.player.idle > BORED && !this.gate && !this.bossOn) { this.speak(whileIdle(this.bored = (this.bored ?? -1) + 1), 2.8); this.player.idle = 1; }
  }

  tips() {
    if (this.hint) this.hint.t -= 1 / 60;
    this.told ??= new Set();
    for (const h of this.def.hints ?? []) if (this.player.x >= h.x && !this.told.has(h.x)) { this.told.add(h.x); if (this.player.x < h.x + 500) this.hint = { ...h, t: 5.5 }; }
  }

  schedule() {
    const px = this.player.x;
    const edge = cam.x + view.w;
    while (this.plan.length && this.plan[0].x < edge + 50 && !this.gate) { const s = this.plan.shift(); this.add(s.kind, s.o.behind ? cam.x - 50 : s.o.post || s.kind === 'turret' ? s.x : Math.max(s.x, edge + 40), s.o); }
    const cps = this.def.checkpoints;
    while (this.checkpoint < cps.length - 1 && px > cps[this.checkpoint + 1]) this.checkpoint++;
    if (!this.gate && this.gates.length && px > this.gates[0].x) {
      this.gate = { ...this.gates.shift(), n: 0, wait: 0.2 };
      this.gate.l = clamp(px - view.w * 0.42, 0, this.maxX - view.w);
      this.minX = this.gate.l;
      this.maxX = this.gate.l + view.w;
      setIntensity(2);
    }
    if (this.gate) this.runGate();
    if (!this.bossOn && !this.gate && px > this.def.arena && !this.player.dead) this.startBoss();
  }

  runGate() {
    const q = this.gate;
    if (this.foes.some((f) => f.gated && !f.dead)) return;
    q.wait -= 1 / 60;
    if (q.wait > 0) return;
    if (q.n < q.waves.length) { for (const [kind, side, o] of thin(q.waves[q.n].map((e) => Object.assign([...e], { o: e[2] })))) this.add(kind, side < 0 ? this.minX - 50 : this.maxX + 50, { ...o, gated: true }); q.n++; q.wait = 0.8; return; }
    this.gate = null;
    this.minX = 0;
    this.maxX = this.def.length;
    this.go = 2.2;
    setIntensity(1);
  }

  startBoss() {
    this.minX = this.def.length - Math.max(view.w, 900);
    this.maxX = this.def.length;
    this.bossOn = new this.def.Boss(this, this.def.length);
    // Every loss teaches both sides something
    this.bossOn.hp *= 1 - Math.min(0.6, 0.25 * (this.bossFalls ?? 0));
    this.foes = this.foes.filter((f) => f.dead);
    this.plan = [];
    this.foes.push(this.bossOn);
    this.react('boss', this.def.length);
    play(this.def.song, 2);
  }

  /** He is down. Usually that means again from the last flag; twice in a run he simply declines. */
  fell() {
    if (!refuses(this.stats.falls + 1)) { this.retry(); this.speak(afterFall(this.stats.falls), 2.4); return; }
    this.stats.falls++;
    if (this.bossOn) this.bossOn.hp *= 0.75;
    this.shots.length = 0;
    this.aside = new Aside(this, this.stats.falls);
  }

  retry() { this.stats.falls++; cam.fade = 1; this.fadeIn = true; const b = this.bossOn; if (b) this.bossFalls = (this.bossFalls ?? 0) + 1; this.reset(); play(this.def.song, 1); if (b) setIntensity(1); }

  follow(dt) {
    const p = this.player;
    if (this.fadeIn) { cam.fade = damp(cam.fade, 0, 5, dt); if (cam.fade < 0.01) { cam.fade = 0; this.fadeIn = false; } }
    if (this.camLock) return;
    this.look = damp(this.look ?? 0, p.dir * view.w * 0.09 + p.vx * 0.12, 2.2, dt);
    const lo = this.gate || this.bossOn ? this.minX : 0;
    const hi = (this.gate || this.bossOn ? this.maxX : this.def.length) - view.w;
    cam.x = damp(cam.x, clamp(p.x - view.w * 0.42 + this.look, lo, Math.max(lo, hi)), 6, dt);
    const lift = Math.max(0, this.floor - 170 - p.y);
    cam.y = damp(cam.y, clamp(80 - lift * 0.55, 0, 80), 5, dt);
    cam.fx = p.x - cam.x;
    cam.fy = p.y - cam.y - 90;
  }

  draw() {
    const { layers, metas } = this.art;
    const { def } = this;
    def.layers.forEach((l, i) => {
      const im = layers[i];
      const y = -80 + Math.round((80 - cam.y) * l.p);
      const w = im.width;
      const x0 = -(((cam.x * l.p + (l.drift ?? 0) * this.t) % w) + w) % w;
      for (let x = Math.round(x0); x < view.w; x += w) g.drawImage(im, x, y);
      if (metas[i]) this.lamps(metas[i].glows, x0, y, w);
      this.director.draw(g, i);
      def.after?.(g, this, i);
      if (def.crowd && i === def.crowd.layer) this.crowd.draw(g);
    });
    const gr = this.art.ground;
    const gy = Math.round(def.groundY - cam.y);
    for (let x = -Math.round(cam.x % gr.width); x < view.w; x += gr.width) g.drawImage(gr, x, gy);
    for (const p of this.props) if (p.x - cam.x < view.w + 60 && p.x + p.w - cam.x > -60) p.draw(g);
    for (const p of this.pickups) p.draw(g);
    for (const f of this.foes) f.draw(g, this);
    noir(g);
    drain(g, this);
    drawEcho(g, this);
    this.player.draw(g);
    drawShots(g, this);
    drawDanger(g, this);
    drawFx(g);
    this.extra?.(g);
    if (def.wet) reflect(def.wet.y - cam.y, { ...def.wet, t: this.t });
    def.front?.(g, this);
    if (def.rain) rain(g, this.t, def.rain);
    this.aside?.draw();
  }

  lamps(list, x0, y, w) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < list.length; i++) {
      const [gx, gy, r, c] = list[i];
      const x = x0 + gx + k * w;
      if (x < -r || x > view.w + r) continue;
      const n = Math.sin(this.t * (1.3 + (i % 5) * 0.7) + i * 2.1);
      const buzz = i % 7 === 3 && Math.sin(this.t * 31 + i) > 0.86 ? 0.2 : 1;
      glow(g, x, gy + y, r * 1.5, c, (0.3 + 0.06 * n) * buzz);
    }
  }
}
export { VH, shake };
