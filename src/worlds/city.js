// Universe one: the city. Everybody knows somebody, and nobody reads the pile.
import { cam, glow, view, shake, flash } from '../core/view.js';
import { boom, paper, ring, sparks, chunk } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { clamp, damp, rand, ease, overlap } from '../core/util.js';
import { foeShot } from '../game/weapons.js';
import { shadow } from '../game/player.js';
import { Boss } from '../game/boss.js';

const LENGTH = 6900;
const FLOOR = 514;

/** The Slush Pile: everything ever sent in without an introduction. Fourteen bars of health, one for each day. */
class SlushPile extends Boss {
  constructor(world, end) {
    super(world, { name: 'THE SLUSH PILE', hp: 74, segments: 14, x: end - 215, barC: '#ff5a3a' });
    this.eye = { x: 0, y: 0 };
    this.drawers = [0, 0, 0];
    this.moves = ['planes', 'beam', 'stamp', 'planes', 'ball', 'beam', 'stamp'];
  }

  slots() { const { x, y } = this; return [[x - 98, y - 118], [x - 4, y - 172], [x + 96, y - 126]].map(([a, b]) => [a, b]); }

  hurtboxes() {
    const { x, y } = this;
    if (this.entering) return [];
    const list = [{ x: x - 78, y: y - 384, w: 160, h: 118, armour: this.lid > 0.6 }];
    this.slots().forEach(([a, b], i) => { if (this.drawers[i] > 0.5) list.push({ x: a - 62, y: b - 22, w: 124, h: 66 }); });
    list.push({ x: x - 150, y: y - 262, w: 300, h: 262 });
    return list;
  }

  body() { return { x: this.x - 140, y: this.y - 250, w: 330, h: 250 }; }

  enter(t) {
    const u = ease(t / 2.6);
    this.rise = (1 - u) * 440;
    if (Math.random() < 0.4 && u < 1) { shake(4); chunk(this.x + rand(-150, 150), FLOOR, '#4a4a58', 220); paper(this.x + rand(-140, 140), FLOOR - 20, 2, 260); }
    if (t > 2.6 && !this.roared) { this.roared = true; sfx('roar'); shake(14); paper(this.x, this.y - 200, 26, 420); }
    return t > 3.4;
  }

  *planes() {
    const p = this.world.player;
    this.drawers = [1, 1, 1];
    yield* this.wait(0.55);
    const n = this.rage ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const [x, y] = this.slots()[k % 3];
      const a = Math.atan2(p.y - 90 - y, p.x - x);
      for (const f of this.rage ? [-0.24, 0.24] : [0]) foeShot(this.world, x - 40, y, a + f, { v: 200, kind: 'paper', c: '#ff8a5a', r: 9 });
      sfx('foe');
      yield* this.wait(0.42);
    }
    yield* this.wait(1.2);
    this.drawers = [0, 0, 0];
  }

  /** One line across the street. High: get under it. Low: get over it. */
  *beam() {
    for (let k = 0; k < 2; k++) {
      const high = Math.random() < 0.5;
      this.ray = { y: FLOOR - (high ? 128 : 34), t: 0, on: false };
      sfx('warn');
      yield* this.wait(1.1);
      this.ray.on = true;
      sfx('laser');
      shake(6);
      yield* this.wait(0.42);
      this.ray = null;
      yield* this.wait(0.35);
    }
    yield* this.wait(0.6);
  }

  *stamp() {
    for (let k = 0; k < (this.rage ? 3 : 2); k++) {
      const s = { x: clamp(this.world.player.x + this.world.player.vx * 0.25, this.world.minX + 70, this.x - 210), y: -200, t: 0 };
      this.press = s;
      while (s.t < 1) { s.t += yield; s.y = FLOOR - 330 - 60 * (1 - ease(s.t * 3)); }
      sfx('slide');
      while (s.y < FLOOR) s.y += 1500 * (yield);
      s.y = FLOOR;
      sfx('boom');
      shake(12);
      paper(s.x, FLOOR - 20, 10, 300);
      ring(s.x, FLOOR - 10, 110, '#ffd9a0');
      s.hit = 0.1;
      for (const d of [-1, 1]) foeShot(this.world, s.x + d * 70, FLOOR - 16, d > 0 ? 0 : Math.PI, { v: 245, kind: 'paper', c: '#ff8a5a', r: 10, life: 1.3 });
      while (s.t < 1.8) s.t += yield;
      while (s.y > -200) s.y -= 900 * (yield);
      this.press = null;
    }
    yield* this.wait(0.7);
  }

  *ball() {
    for (let k = 0; k < (this.rage ? 3 : 2); k++) {
      this.drawers[0] = 1;
      yield* this.wait(0.45);
      this.world.add('roller', this.x - 180, { up: 60, speed: 190 + k * 20 });
      sfx('foe');
      yield* this.wait(0.8);
    }
    this.drawers[0] = 0;
    yield* this.wait(1);
  }

  think(dt) {
    const p = this.world.player;
    this.eye.x = damp(this.eye.x, clamp((p.x - this.x) / 9, -30, 30), 5, dt);
    this.eye.y = damp(this.eye.y, clamp((p.y - 90 - (this.y - 330)) / 12, -10, 14), 5, dt);
    this.lid = damp(this.lid ?? 0, this.white > 0.5 ? 0.3 : 0, 12, dt);
    this.slide = (this.slide ?? [0, 0, 0]).map((v, i) => damp(v, this.drawers[i], 9, dt));
    if (this.ray) {
      this.ray.t += dt;
      const b = p.box();
      if (this.ray.on && overlap({ x: this.world.minX, y: this.ray.y - 9, w: this.x - this.world.minX, h: 18 }, b)) p.hurt(this.world, this.x);
    }
    if (this.press) {
      this.press.hit = (this.press.hit ?? 0) - dt;
      if (this.press.y > FLOOR - 170 && this.press.t < 1.45 && overlap({ x: this.press.x - 62, y: this.press.y - 90, w: 124, h: 90 }, p.box())) p.hurt(this.world, this.press.x);
    }
    if (this.hp / this.max < 0.45 && Math.random() < dt * 9) sparks(this.x + rand(-140, 140), this.y - rand(60, 300), 3);
  }

  draw(g) {
    const x = Math.round(this.x - cam.x + (this.dying ? rand(-4, 4) : 0));
    const breathe = Math.sin(this.t * 1.7) * 2;
    const y = Math.round(this.y - cam.y + (this.rise ?? 0));
    const A = this.atlas;
    if (this.rise > 0) { g.save(); g.beginPath(); g.rect(0, 0, view.w, FLOOR - cam.y + 4); g.clip(); }
    A.draw(g, 'body', x, y + breathe * 0.4, { white: this.white * 0.35 });
    this.slide?.forEach((v, i) => {
      if (v < 0.04) return;
      const [a, b] = this.slots()[i];
      A.draw(g, 'drawer', a - cam.x - v * 26, b - cam.y + v * 6 + (this.rise ?? 0), { sx: 0.72 + v * 0.14, sy: 0.72 + v * 0.14, white: this.white * 0.5 });
      if (v > 0.5) glow(g, a - cam.x - 30, b - cam.y, 60, '#ff8a4a', 0.5);
    });
    const ey = y - 328 + breathe * 0.4;
    if (this.dying) A.draw(g, 'pain', x + 1, ey);
    else {
      A.draw(g, 'iris', x + 1 + this.eye.x, ey + this.eye.y);
      A.draw(g, this.t % 4 > 3.86 || this.lid > 0.6 ? 'shut' : 'lids', x + 1, ey);
    }
    glow(g, x, ey, 170, '#ff3a2a', 0.45 + 0.1 * Math.sin(this.t * 4));
    if (this.rise > 0) g.restore();
    if (this.ray) this.drawRay(g, x, ey);
    if (this.press) {
      const s = this.press;
      shadow(g, s.x - cam.x, FLOOR - cam.y, 30 + 44 * clamp(s.t * 1.4));
      if (s.t < 0.75) { g.strokeStyle = Math.floor(s.t * 14) % 2 ? '#ff5a4a' : '#ffd0c0'; g.lineWidth = 2; g.strokeRect(Math.round(s.x - cam.x - 66), Math.round(FLOOR - cam.y - 5), 132, 7); }
      A.draw(g, 'stamp', s.x - cam.x, s.y - cam.y);
    }
  }

  drawRay(g, x, ey) {
    const { ray } = this;
    const y = Math.round(ray.y - cam.y);
    if (!ray.on) {
      g.globalAlpha = 0.35 + 0.3 * Math.sin(ray.t * 40);
      g.fillStyle = '#ff4a4a';
      g.fillRect(0, y - 1, x, 2);
      g.globalAlpha = 0.16;
      g.fillRect(0, y - 9, x, 18);
      g.globalAlpha = 1;
      glow(g, x, ey, 60 + ray.t * 90, '#ffb0a0', ray.t);
      return;
    }
    for (const [h, c] of [[22, 'rgba(255,60,50,.4)'], [13, '#ff6a50'], [6, '#fff4e4']]) { const w = h + Math.sin(this.t * 70) * 2; g.fillStyle = c; g.fillRect(0, Math.round(y - w / 2), x - 60, Math.round(w)); }
    for (let i = 0; i < 6; i++) glow(g, (x * i) / 6, y, 70, '#ff4a3a', 0.4);
  }

  burst() { boom(this.x + rand(-150, 150), this.y - rand(20, 380), { big: rand(0.8, 1.5), quake: 7 }); paper(this.x, this.y - 220, 6, 420); }

  finale() { boom(this.x, this.y - 200, { big: 2.6, quake: 22 }); for (let i = 0; i < 5; i++) paper(this.x + rand(-120, 120), this.y - rand(80, 380), 22, 560); flash(0.8, '#fff0dc'); }
}

export default {
  id: 'city',
  title: 'THE CITY',
  line: 'Everyone here knows someone. He knows a shortcut: doing the work.',
  song: 'city',
  length: LENGTH,
  floor: FLOOR,
  groundY: 500,
  arena: LENGTH - 850,
  checkpoints: [170, 1500, 2900, 4300, 5500],
  layers: [{ src: 'sky', p: 0.03, drift: 5 }, { src: 'far', p: 0.1, glows: true }, { src: 'near', p: 0.26, glows: true }, { src: 'street', p: 0.82, glows: true }],
  vistas: { period: 4080, p: 0.82, list: [[380, 1260], [2340, 3340]] },
  cameos: ['code', 'kaiju', 'hover', 'errand', 'regent', 'exit', 'barrel', 'swinger', 'bolt', 'home', 'cycle', 'saucer', 'watcher', 'portal', 'train', 'taxis', 'bombers', 'timecar', 'incursion', 'lightning'],
  crowd: { layer: 3, y: 503, list: [
    [300, 'uncle', 2, 0.6], [440, 'rhea', 2, 0.7], [560, 'twin1', 2, 1.6], [655, 'twin2', 2, 1.4, true], [755, 'leela', 4, 0.9], [860, 'pink', 2, 1.2], [1010, 'sleuth', 2, 0.7, true],
    [1190, 'rider', 2, 2.2], [1330, 'tux', 2, 0.4], [1450, 'zara', 4, 1, true], [1580, 'rocker', 4, 7, true, 0], [1730, 'maya', 2, 0.6], [1880, 'cat', 2, 0.9, true], [2010, 'sweet', 2, 0.5], [2120, 'sheet', 2, 2], [2290, 'astro', 2, 1], [2400, 'leela', 4, 0.9, true],
    [2520, 'guest', 4, 4.5], [2680, 'guest', 4, 4.1, true], [2780, 'noor', 2, 0.6, true], [2870, 'sword', 2, 0.5], [3060, 'bag', 2, 3.4], [3240, 'marine', 2, 1.1, true], [3330, 'zara', 4, 1], [3420, 'turban', 4, 6], [3560, 'pink', 2, 1, true],
    [3720, 'chef', 2, 1.4], [3900, 'twin3', 2, 1.3, true], [4040, 'tara', 2, 0.5], [4180, 'uncle', 2, 0.6], [4285, 'leela', 4, 0.9], [4390, 'cat', 2, 1], [4550, 'chemist', 2, 0.6], [4700, 'turban', 4, 6.4, true], [4840, 'sheet', 2, 2.4, true], [4950, 'bag', 2, 3], [5080, 'rhea', 2, 0.6, true], [5200, 'sleuth', 2, 0.7], [5340, 'straw', 2, 2], [5480, 'rider', 2, 2]] },
  skins: { gunner: 'suit', flyer: 'drone', roller: 'ball', turret: 'printer' },
  wet: { y: 516, alpha: 0.42, wave: 2.4, squash: 1.35, tint: 'rgba(8,10,26,.3)' },
  rain: { heavy: 0.9, wind: 0.2, floor: 430 },
  Boss: SlushPile,
  hints: [
    { x: 180, keys: 'A AND D TO MOVE   SPACE TO JUMP   J OR CLICK TO SHOOT', touch: 'LEFT THUMB MOVES AND AIMS   RIGHT THUMB DOES THE REST', pad: 'STICK TO MOVE   X TO SHOOT   A TO JUMP' },
    { x: 1080, keys: 'HOLD W TO AIM UP', touch: 'PUSH THE STICK UP TO AIM UP', pad: 'STICK UP TO AIM UP' },
    { x: 1640, keys: 'S AND D TOGETHER: SLIDE THROUGH ANYTHING', touch: 'THE SMALL BUTTON SLIDES THROUGH ANYTHING', pad: 'B TO SLIDE THROUGH ANYTHING' },
  ],
  build(w) {
    const taxi = (x) => { w.prop('taxi', x); w.solids.push({ x: x + 84, y: FLOOR - 119, w: 142, h: 8, oneway: true }, { x: x + 12, y: FLOOR - 80, w: 288, h: 8, oneway: true }); };
    const deck = (x) => { w.prop('scaffold', x); w.solids.push({ x, y: FLOOR - 162, w: 276, h: 8, oneway: true }); };
    const tower = (x) => { w.prop('tower', x); w.solids.push({ x, y: FLOOR - 312, w: 276, h: 8, oneway: true }, { x, y: FLOOR - 162, w: 276, h: 8, oneway: true }); };
    const crates = (x, n = 2, o = {}) => w.prop(n > 1 ? 'stack' : 'crate', x, { solid: true, hp: n > 1 ? 5 : 3, paper: 12, ...o });
    const gas = (x) => w.prop('gas', x, { hp: 2, blows: true });

    // Street level: say hello
    w.spawn(1000, 'gunner');
    w.spawn(1260, 'gunner');
    taxi(1180); w.page(1330, 190);
    crates(1560, 2, { gift: 'pivot' });
    w.spawn(1760, 'gunner');
    w.spawn(1900, 'flyer');
    w.spawn(1980, 'gunner');
    gas(2060);
    w.spawn(2140, 'gunner', { post: true });
    // Up the bamboo
    deck(2260); w.page(2400, 260);
    w.spawn(2380, 'gunner', { post: true, up: 162 });
    w.prop('bin', 2620);
    w.spawn(2650, 'roller'); w.spawn(2760, 'flyer', { gift: 'chai' }); w.spawn(2800, 'gunner');
    // First stand
    w.gateAt(3080, [[['gunner', 1], ['gunner', -1]], [['flyer', 1], ['flyer', -1], ['roller', 1]], [['gunner', 1, { burst: 2 }], ['gunner', 1], ['gunner', -1]]]);
    crates(3420, 2, { gift: 'first' });
    tower(3560); w.page(3690, 410); w.page(3640, 260);
    w.spawn(3640, 'gunner', { post: true, up: 162 }); w.spawn(3720, 'gunner', { post: true, up: 312 });
    w.spawn(3800, 'roller'); w.spawn(3900, 'roller'); w.spawn(3860, 'flyer');
    w.prop('bus', 3960); w.solids.push({ x: 3966, y: FLOOR - 258, w: 452, h: 8, oneway: true }); w.page(4300, 350);
    w.spawn(4200, 'gunner', { post: true, up: 258 }); w.spawn(4330, 'gunner'); w.spawn(4420, 'gunner', { burst: 2 });
    gas(4540); crates(4640, 2, { gift: 'shirt' });
    w.spawn(4700, 'turret'); w.spawn(4760, 'flyer', { gift: 'ship' });
    taxi(4860); w.page(5010, 200);
    w.spawn(5000, 'gunner', { post: true, up: 119 }); w.spawn(5140, 'gunner', { burst: 2 }); w.spawn(5060, 'gunner', { behind: true });
    // Second stand
    w.gateAt(5420, [[['roller', 1], ['roller', -1], ['flyer', 1]], [['gunner', 1, { burst: 2 }], ['gunner', -1, { burst: 2 }], ['flyer', -1]], [['flyer', 1, { fan: true }], ['gunner', 1], ['gunner', -1], ['roller', 1]]]);
    crates(5830, 2, { gift: 'ship' }); w.page(5960, 60);
    w.drop('chai', 6010, FLOOR - 40); w.pickups.at(-1).still = true; w.pickups.at(-1).life = 1e9;
  },
  card: {
    kicker: 'SUMMER 2025  /  RECRUIT AI',
    title: 'The pile gets read now.',
    text: 'I had fourteen days. The pipeline I shipped reads every application, scores it, and answers both ways. A rejected applicant gets a reason, not silence.',
    was: ['Form', 'Inbox', 'Silence'],
    now: ['Form', 'Extract', 'Score', 'A ranked list, and a reply to everyone'],
    proof: '100+ applications scored. n8n and Gemini. In production on day 14.',
    link: ['How it works', 'https://krishkhanvilkar.vercel.app/recruit-ai'],
  },
};
