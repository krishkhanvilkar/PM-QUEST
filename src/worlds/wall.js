// Universe two: the Wall. A border kingdom that will let anything through, provided it is on the form.
import { cam, glow, view, shake, flash, VH } from '../core/view.js';
import { boom, paper, ring, dust, chunk, sparks } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { text, measure } from '../core/text.js';
import { clamp, damp, rand, ease, overlap } from '../core/util.js';
import { foeShot } from '../game/weapons.js';
import { shadow } from '../game/player.js';
import { Boss } from '../game/boss.js';

const LENGTH = 6500;
const FLOOR = 514;
const CLAUSES = ['NOTWITHSTANDING', 'HEREINAFTER', 'SUBJECT TO', 'AS AMENDED', 'WITHOUT PREJUDICE', 'INTER ALIA'];

/** The Grey Zone. It does not say no. It leans over the wall and says it depends. */
class GreyZone extends Boss {
  constructor(world, end) {
    super(world, { name: 'THE GREY ZONE', hp: 80, segments: 10, x: end - 235, barC: '#ffb040', soft: true });
    this.eye = { x: 0, y: 0 };
    this.clauses = [];
    this.hands = [this.rest(0), this.rest(1)];
    this.fog = 0;
    this.moves = ['slap', 'clause', 'seals', 'slap', 'sweep', 'clause', 'summon'];
  }

  rest(i) { return { x: this.x + (i ? 150 : -165), y: FLOOR - 96, art: 'fist', f: !!i, down: 0 }; }

  hurtboxes() {
    if (this.entering) return [];
    const list = [{ x: this.x - 74, y: this.y - 396, w: 148, h: 210 }];
    for (const h of this.hands) list.push({ x: h.x - 58, y: h.y - 108, w: 116, h: 108 });
    return list;
  }

  body() { return { x: this.x - 70, y: this.y - 380, w: 140, h: 200 }; }

  enter(t) {
    this.rise = (1 - ease((t - 0.7) / 2.4)) * 460;
    this.fog = clamp(t / 1.5);
    if (t > 0.6 && t < 3) shake(3);
    if (t > 0.9 && !this.a) { this.a = true; sfx('far'); }
    if (t > 3 && !this.roared) { this.roared = true; sfx('roar'); shake(14); for (let i = 0; i < 8; i++) chunk(this.x + rand(-200, 200), FLOOR - 90, '#8a9296', 380); }
    return t > 3.7;
  }

  near() { const p = this.world.player; return this.hands[Math.abs(p.x - this.hands[0].x) <= Math.abs(p.x - this.hands[1].x) + 60 ? 0 : 1]; }

  strike(h, w = 112, top = 90) {
    const p = this.world.player;
    if (overlap({ x: h.x - w / 2, y: h.y - top, w, h: top }, p.box())) p.hurt(this.world, h.x);
  }

  *back(h, i) { const q = this.rest(i); let t = 0; const [x, y] = [h.x, h.y]; while (t < 0.5) { t += yield; const u = ease(t * 2); h.x = x + (q.x - x) * u; h.y = y + (q.y - y) * u; } h.art = 'fist'; h.mark = 0; }

  *slap() {
    for (let k = 0; k < (this.rage ? 3 : 2); k++) {
      const h = this.near();
      const i = this.hands.indexOf(h);
      h.art = 'palm';
      let t = 0;
      while (t < 0.8) { const dt = yield; t += dt; if (t < 0.6) h.x = damp(h.x, clamp(this.world.player.x + this.world.player.vx * 0.15, this.world.minX + 60, this.x + 120), 9, dt); h.y = damp(h.y, FLOOR - 250, 8, dt); h.mark = t / 0.8; }
      sfx('slide');
      while (h.y < FLOOR) { h.y = Math.min(FLOOR, h.y + 1700 * (yield)); this.strike(h); }
      h.mark = 0;
      sfx('boom');
      shake(13);
      dust(h.x, FLOOR, 16, { v: 260, r: 14 });
      ring(h.x, FLOOR - 8, 120, '#cfd8dc');
      this.strike(h);
      for (const d of [-1, 1]) for (let q = 0; q < (this.rage ? 2 : 1); q++) foeShot(this.world, h.x + d * 60, FLOOR - 16, d > 0 ? 0 : Math.PI, { v: 225 + q * 90, r: 11, c: '#ffb040', life: 1.5 });
      yield* this.wait(0.75);
      yield* this.back(h, i);
    }
    yield* this.wait(0.5);
  }

  /** One hand along the ground, wall to wall. Over it, or slide through. */
  *sweep() {
    const h = this.hands[1];
    h.art = 'fist';
    let t = 0;
    const edge = this.world.maxX - 40;
    while (t < 0.9) { const dt = yield; t += dt; h.x = damp(h.x, edge, 6, dt); h.y = damp(h.y, FLOOR, 6, dt); h.shiver = t > 0.4 ? 3 : 0; }
    h.shiver = 0;
    sfx('train');
    while (h.x > this.world.minX - 120) { h.x -= (this.rage ? 620 : 520) * (yield); this.strike(h, 96, 74); shake(3); if (Math.random() < 0.5) dust(h.x + 50, FLOOR, 2, { v: 90, r: 12 }); }
    h.x = this.world.maxX + 140;
    yield* this.back(h, 1);
    yield* this.wait(0.5);
  }

  /** Language, at speed. Low ones to jump, high ones to duck. */
  *clause() {
    const n = this.rage ? 6 : 4;
    for (let k = 0; k < n; k++) {
      const high = k % 2 === (this.n % 2);
      const str = CLAUSES[Math.floor(rand(CLAUSES.length))];
      this.clauses.push({ str, w: measure(str, 2) + 20, x: this.x - 60, y: FLOOR - (high ? 132 : 32), v: this.rage ? 390 : 330, t: 0 });
      sfx('warn');
      yield* this.wait(this.rage ? 1 : 1.25);
    }
    yield* this.wait(1);
  }

  *seals() {
    const n = this.rage ? 9 : 6;
    const { minX } = this.world;
    const span = this.x - 60 - minX;
    this.drops = Array.from({ length: n }, (_, i) => ({ x: minX + 40 + (span * (i + rand(0.2, 0.8))) / n, t: -i * 0.13 }));
    sfx('warn');
    while (this.drops.some((d) => !d.gone)) {
      const dt = yield;
      for (const d of this.drops) {
        d.t += dt;
        if (d.gone || d.t < 0.8) continue;
        d.gone = true;
        foeShot(this.world, d.x, cam.y - 20, Math.PI / 2, { v: 480, r: 12, c: '#ff4a3a' });
        sfx('foe');
      }
    }
    this.drops = null;
    yield* this.wait(1.1);
  }

  *summon() {
    for (let i = 0; i < (this.rage ? 3 : 2); i++) { this.world.add('flyer', this.x - 60 - i * 60, { up: 330, gift: i === 0 && this.world.player.hp < 5 ? 'chai' : undefined }); yield* this.wait(0.35); }
    yield* this.wait(1.6);
  }

  think(dt) {
    const p = this.world.player;
    this.eye.x = damp(this.eye.x, clamp((p.x - this.x) / 40, -8, 8), 5, dt);
    this.eye.y = damp(this.eye.y, clamp((p.y - 90 - (this.y - 350)) / 60, -4, 6), 5, dt);
    this.fog = damp(this.fog, this.rage ? 1.6 : 1, 1, dt);
    for (const c of this.clauses) {
      c.t += dt;
      c.x -= c.v * dt * clamp(c.t * 3);
      if (overlap({ x: c.x - c.w / 2 + 6, y: c.y - 9, w: c.w - 12, h: 18 }, p.box())) p.hurt(this.world, c.x);
    }
    this.clauses = this.clauses.filter((c) => c.x > this.world.minX - 200);
  }

  tell(p) {
    const o = {};
    const near = this.clauses.find((c) => c.x > p.x - 60 && c.x - c.w / 2 - p.x < 120);
    if (near) { if (near.y < FLOOR - 80) o.down = true; else o.jump = true; }
    for (const h of this.hands) { if (h.mark > 0.3 && Math.abs(h.x - p.x) < 110) o.mx = p.x > h.x ? 1 : -1; if (h.y > FLOOR - 40 && h.x > p.x && h.x - p.x < 190) o.dash = true; }
    const d = this.drops?.find((q) => Math.abs(q.x - p.x) < 46); if (d) o.mx = p.x > d.x ? 1 : -1;
    return o;
  }
  get stand() { return this.x - 330; }

  hurt(n, s, world) { super.hurt(n, s, world); if (this.dying) { this.clauses = []; this.drops = null; this.hands.forEach((h) => { h.mark = 0; }); } }

  draw(g) {
    const A = this.atlas;
    const x = Math.round(this.x - cam.x + (this.dying ? rand(-4, 4) : 0));
    const breathe = Math.sin(this.t * 1.1) * 4;
    const sink = this.dying ? ease(this.dying / 2.6) * 60 : 0;
    const y = Math.round(this.y - cam.y + (this.rise ?? 0) + breathe + sink);
    if (this.fog > 0) for (let i = 0; i < 5; i++) A.draw(g, `fog${i % 3}`, x - 170 + i * 90 + Math.sin(this.t * 0.5 + i) * 26, FLOOR - cam.y - 90 - (i % 2) * 70, { alpha: Math.min(0.8, this.fog * 0.6), sx: 1.3, sy: 1.3 });
    g.save(); g.beginPath(); g.rect(0, 0, view.w, FLOOR - cam.y - 14); g.clip();
    A.draw(g, 'body', x, y, { white: this.white * 0.3 });
    if (this.dying && this.dying > 1.4) glow(g, x, y - 352, 300, '#ffe0a0', (this.dying - 1.4) * 0.8);
    A.draw(g, 'iris', x + this.eye.x, y - 352 + this.eye.y);
    glow(g, x, y - 352, 120 + (this.rage ? 60 : 0), '#ffa030', 0.55 + 0.12 * Math.sin(this.t * 3));
    g.restore();
    for (const h of this.hands) {
      const hx = h.x - cam.x + (h.shiver ? rand(-h.shiver, h.shiver) : 0);
      const hy = h.y - cam.y + (this.rise ?? 0) * 0.5 + sink * 2;
      if (h.mark > 0) { shadow(g, hx, FLOOR - cam.y, 30 + 40 * h.mark); g.strokeStyle = Math.floor(h.mark * 12) % 2 ? '#ffb040' : '#fff0c8'; g.lineWidth = 2; g.strokeRect(Math.round(hx - 62), Math.round(FLOOR - cam.y - 5), 124, 7); }
      A.draw(g, h.art, hx, hy + 4, { flip: h.f, white: this.white * 0.35 });
    }
    for (const d of this.drops ?? []) if (d.t > 0 && !d.gone) { g.globalAlpha = 0.25 + 0.35 * (d.t / 0.8); g.fillStyle = '#ff4a3a'; g.fillRect(Math.round(d.x - cam.x - 2), 0, 4, FLOOR - cam.y); g.fillRect(Math.round(d.x - cam.x - 16), Math.round(FLOOR - cam.y - 3), 32, 4); g.globalAlpha = 1; }
    for (const c of this.clauses) this.plate(g, c);
    if (this.fog > 0) for (let i = 0; i < 6; i++) { const q = ((i * 190 - this.t * (22 + i * 5)) % (view.w + 300) + view.w + 300) % (view.w + 300) - 150; A.draw(g, `fog${i % 3}`, q, FLOOR - cam.y - 6 + (i % 2) * 16, { alpha: Math.min(0.62, this.fog * 0.34), sx: 1.4 }); }
  }

  plate(g, c) {
    const x = Math.round(c.x - cam.x - c.w / 2);
    const y = Math.round(c.y - cam.y - 13);
    g.fillStyle = '#e8dcb8'; g.fillRect(x, y, c.w, 26);
    g.fillStyle = '#b8a878'; g.fillRect(x, y + 23, c.w, 3);
    g.fillStyle = '#c4241c'; g.fillRect(x - 7, y - 2, 7, 30); g.fillRect(x + c.w, y - 2, 7, 30);
    text(g, c.str, x + 10, y + 6, { k: 2, c: '#5a1410' });
    glow(g, x, y + 13, 46, '#ff6a4a', 0.5);
  }

  burst() { boom(this.x + rand(-120, 120), this.y - rand(60, 400), { big: rand(0.8, 1.5), quake: 7, debris: '#8a9296' }); for (let i = 0; i < 5; i++) chunk(this.x + rand(-80, 80), this.y - 260, '#9aa2a4', 420); }

  finale() {
    boom(this.x, this.y - 260, { big: 2.8, quake: 22, debris: '#9aa2a4' });
    for (let i = 0; i < 4; i++) paper(this.x + rand(-120, 120), this.y - rand(120, 380), 18, 560);
    sparks(this.x, this.y - 350, 40, { v: 700, life: 1, c: '#ffd080' });
    flash(0.9, '#fff4d8');
    this.world.dawn = 0.01; // the fog was the only thing between here and morning
  }
}

/** Loose masonry: a marked spot, then the masonry. */
function barrage(w, from, to) {
  const list = [];
  let wait = 1.2;
  w.script = (dt) => {
    const p = w.player;
    if (p.x > from && p.x < to && !w.gate && !p.dead) {
      wait -= dt;
      if (wait <= 0) { list.push({ x: p.x + p.vx * 0.7 + rand(-70, 150), t: 0 }); wait = rand(0.9, 1.5); sfx('warn'); }
    }
    for (const b of list) {
      b.t += dt;
      if (b.t < 1 || b.done) continue;
      b.done = true;
      boom(b.x, w.floor - 26, { big: 1.2, quake: 8, debris: '#7a868a' });
      for (let i = 0; i < 6; i++) chunk(b.x, w.floor - 20, '#7a868a', 360);
      sfx('boom');
      if (overlap({ x: b.x - 52, y: w.floor - 90, w: 104, h: 90 }, p.box())) p.hurt(w, b.x);
      for (const f of w.foes) if (!f.dead && Math.abs(f.x - b.x) < 60 && f.y > w.floor - 60) f.hurt(4, { vx: 0 }, w);
    }
    while (list.length && list[0].done) list.shift();
  };
  w.extra = (g) => {
    for (const b of list) {
      const x = Math.round(b.x - cam.x); const y = w.floor - cam.y;
      shadow(g, x, y, 14 + 40 * b.t);
      g.strokeStyle = Math.floor(b.t * 12) % 2 ? '#ff8a3a' : '#ffe0b0'; g.lineWidth = 2; g.strokeRect(x - 50, y - 5, 100, 7);
      if (b.t > 0.55) { const u = (b.t - 0.55) / 0.45; const by = y - 26 - (1 - u) * 560; const bx = x + (1 - u) * 190; g.fillStyle = '#6a7478'; g.beginPath(); g.arc(bx, by, 19, 0, 7); g.fill(); g.fillStyle = '#a8b4b8'; g.beginPath(); g.arc(bx + 5, by - 6, 9, 0, 7); g.fill(); glow(g, bx, by, 70, '#ff8a2a', 0.8); }
    }
  };
}

export default {
  id: 'wall',
  title: 'THE WALL',
  line: 'You may pass, subject to everything.',
  song: 'wall',
  own: true,
  length: LENGTH,
  floor: FLOOR,
  groundY: 500,
  arena: LENGTH - 850,
  checkpoints: [170, 1450, 2750, 4050, 5150],
  layers: [{ src: 'sky', p: 0.03, drift: 9 }, { src: 'far', p: 0.1 }, { src: 'near', p: 0.26, glows: true }, { src: 'street', p: 0.82, glows: true }],
  vistas: { period: 3620, p: 0.82, list: [[420, 700], [1200, 1720], [2200, 2780]] },
  cameos: ['colossus', 'hover', 'code', 'slab', 'cables', 'regent', 'exit', 'home', 'cycle', 'giant', 'drake', 'boulders', 'couriers', 'charge', 'intern', 'watcher', 'portal', 'incursion', 'saucer', 'timecar', 'sheet', 'lightning'],
  crowd: { layer: 3, y: 503, list: [
    [330, 'tara', 2, 0.5], [470, 'chemist', 2, 0.6], [620, 'straw', 2, 2, true], [760, 'sword', 2, 0.5], [930, 'maya', 2, 0.6, true], [1015, 'zara', 4, 1], [1110, 'uncle', 2, 0.5], [1260, 'stapler', 2, 0.8], [1420, 'cat', 2, 0.9], [1560, 'bag', 2, 3.1, true],
    [1720, 'rhea', 2, 0.6], [1860, 'guest', 4, 4.4], [2030, 'sheet', 2, 2.2, true], [2210, 'tux', 2, 0.4, true], [2380, 'rocker', 4, 7], [2600, 'astro', 2, 0.8, true], [2740, 'noor', 2, 0.5], [2870, 'marine', 2, 0.9], [2975, 'leela', 4, 0.9, true], [3080, 'pink', 2, 1],
    [3240, 'stranger', 2, 0.5], [3400, 'rider', 2, 2, true], [3560, 'chef', 2, 1.4], [3700, 'turban', 4, 6.2], [3860, 'maya', 2, 0.6], [4010, 'sleuth', 2, 0.6], [4230, 'twin2', 2, 1.2, true], [4310, 'twin1', 2, 1.1, true], [4500, 'cat', 2, 1.1, true], [4620, 'tara', 2, 0.5, true], [4720, 'guest', 4, 4], [4865, 'zara', 4, 1, true], [5010, 'sword', 2, 0.6, true], [5160, 'sweet', 2, 0.5]] },
  skins: { gunner: 'guard', flyer: 'seal', roller: 'tape', turret: 'ballista' },
  plain: ['flyer'],
  wet: { y: 516, alpha: 0.3, wave: 1.6, squash: 1.35, tint: 'rgba(10,20,24,.3)' },
  rain: { heavy: 0.55, wind: 0.42, floor: 430 },
  Boss: GreyZone,
  build(w) {
    const wagon = (x) => { w.prop('wagon', x); w.solids.push({ x: x + 12, y: FLOOR - 84, w: 288, h: 8, oneway: true }); };
    const deck = (x) => { w.prop('deck', x); w.solids.push({ x, y: FLOOR - 162, w: 276, h: 8, oneway: true }); };
    const tower = (x) => { w.prop('tower', x); w.solids.push({ x, y: FLOOR - 312, w: 276, h: 8, oneway: true }, { x, y: FLOOR - 162, w: 276, h: 8, oneway: true }); };
    const crates = (x, n = 2, o = {}) => w.prop(n > 1 ? 'stack' : 'crate', x, { solid: true, hp: n > 1 ? 5 : 3, paper: 4, ...o });
    const keg = (x) => w.prop('keg', x, { hp: 2, blows: true });
    w.dawn = 0;
    barrage(w, 2880, 3920);

    // Reception
    w.spawn(900, 'gunner'); w.spawn(1060, 'flyer'); w.spawn(1200, 'gunner', { burst: 2 });
    wagon(1040); w.page(1190, 200);
    crates(1500, 2, { gift: 'first' });
    w.spawn(1620, 'turret'); w.spawn(1700, 'flyer'); w.spawn(1780, 'gunner');
    deck(1820); w.page(1960, 270); w.spawn(1950, 'gunner', { post: true, up: 162, burst: 2 });
    keg(2140); w.spawn(2190, 'gunner', { post: true }); w.spawn(2250, 'gunner', { post: true }); w.spawn(2360, 'roller'); w.page(2340, 60);
    // The guard changes. All at once
    w.gateAt(2520, [[['gunner', 1, { burst: 2 }], ['gunner', -1], ['flyer', 1]], [['roller', 1], ['roller', -1], ['flyer', -1, { fan: true }]], [['gunner', 1, { burst: 2 }], ['gunner', -1, { burst: 2 }], ['gunner', 1], ['flyer', 1]]]);
    // Under fire: keep walking
    crates(2820, 1, { gift: 'shirt' });
    w.spawn(3080, 'gunner'); w.spawn(3240, 'roller'); w.spawn(3400, 'gunner'); w.spawn(3560, 'flyer', { gift: 'pivot' }); w.spawn(3700, 'gunner', { behind: true }); w.spawn(3760, 'roller');
    w.page(3150, 60); w.page(3620, 150);
    tower(3960); w.page(4100, 420); w.page(4180, 60);
    w.spawn(4040, 'gunner', { post: true, up: 162 }); w.spawn(4140, 'gunner', { post: true, up: 312, burst: 2 }); w.spawn(4200, 'flyer', { fan: true });
    w.prop('ram', 4360); w.solids.push({ x: 4368, y: FLOOR - 256, w: 440, h: 8, oneway: true }); w.page(4660, 330);
    w.spawn(4560, 'gunner', { post: true, up: 256 }); w.spawn(4700, 'gunner'); w.spawn(4820, 'turret'); w.spawn(4880, 'flyer', { gift: 'chai' });
    keg(4930); crates(5010, 2, { gift: 'ship' });
    w.gateAt(5230, [[['flyer', 1], ['flyer', -1], ['roller', 1], ['roller', -1]], [['gunner', 1, { burst: 3 }], ['gunner', -1, { burst: 2 }], ['flyer', 1, { fan: true }]], [['gunner', 1, { burst: 2 }], ['gunner', -1], ['roller', 1], ['flyer', -1, { fan: true }], ['gunner', 1]]]);
    w.page(5400, 60); crates(5520, 1, { gift: 'pivot' });
    w.drop('chai', 5610, FLOOR - 40); w.pickups.at(-1).still = true; w.pickups.at(-1).life = 1e9;
  },
  front(g, w) {
    if (!w.dawn) return;
    w.dawn = Math.min(1, w.dawn + 0.012);
    const k = g.createLinearGradient(0, 60, 0, VH);
    k.addColorStop(0, `rgba(255,190,110,${0.34 * w.dawn})`); k.addColorStop(1, `rgba(255,120,60,${0.1 * w.dawn})`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = k; g.fillRect(0, 0, view.w, VH); g.globalCompositeOperation = 'source-over';
  },
  card: {
    kicker: '2025 TO 2026  /  TWO WALLS',
    title: 'I cut my favourite version.',
    text: 'A hospital pilot taught me that software is the easy half: workflow and change management decide who uses it. Then my own startup met SEBI and the IT Act, who had views on it moving money. I gave up the revenue and kept the reason: people found by what they have shipped.',
    was: ['Pitch', 'Transact', 'Take a cut'],
    now: ['Show what you shipped', 'Get found', 'Meet'],
    proof: 'The constraint is part of the spec. It just arrives late, and in PDF.',
    link: ['Why I cut it', 'https://krishkhanvilkar.vercel.app/decisions/regulation-pivot'],
  },
};
