// Five women with places to be, who keep happening to look up. Subtle is the whole brief.
import { woman, OX, OY } from './models/woman.mjs';

const phone = (f, [x, y]) => { f.flat([[x + 3, y + 7], [x + 8, y + 8], [x + 9, y - 2], [x + 4, y - 3]], '#14141c'); f.flat([[x + 3, y + 6], [x + 4.6, y + 6.4], [x + 5.4, y - 1.6], [x + 4, y - 2]], '#8ae8ff'); };
const cup = (f, [x, y]) => { f.flat([[x + 3, y + 7], [x + 10, y + 7], [x + 9, y - 3], [x + 4, y - 3]], '#f0e8dc'); f.flat([[x + 3.4, y + 4], [x + 9.6, y + 4], [x + 9.2, y], [x + 4, y]], '#8a5a3a'); f.brush([x + 2.6, y + 7.4], [x + 10.4, y + 7.4], '#3a2a2a', { w: 1.6 }); };
const book = (f, [x, y]) => { f.flat([[x - 3, y + 9], [x + 11, y + 11], [x + 12, y - 5], [x - 2, y - 7]], '#2a5a7a'); f.flat([[x - 1, y + 7], [x + 10, y + 9], [x + 10.6, y - 3], [x - 0.4, y - 5]], '#f0e8d4'); f.brush([x + 1, y + 4], [x + 8, y + 5], '#8a8478'); f.brush([x + 1, y + 1], [x + 8, y + 2], '#8a8478'); };
const brolly = (tone, hi) => (f, { handF: [x, y] }) => { f.brush([x + 2, y - 8], [x + 3, y + 66], '#c8c4cc', { w: 1.4 }); const u = f.form([[x - 38, y + 46, 1], [x - 24, y + 62], [x + 3, y + 70], [x + 30, y + 62], [x + 44, y + 46, 1], [x + 30, y + 50], [x + 16, y + 46], [x + 3, y + 50], [x - 10, y + 46], [x - 24, y + 50]], tone); f.form([[x + 3, y + 70], [x + 30, y + 62], [x + 44, y + 46], [x + 26, y + 50], [x + 12, y + 54]], hi, u); };

const WHO = {
  // Red dress, an umbrella, no hurry whatsoever
  rhea: { outfit: 'dress', top: '#b8283a', bottom: '#b8283a', skin: '#b87a52', hair: '#1c121a', style: 'wave', earring: '#ffd86a', prop: brolly('#2a3a6a', '#4a62a0'), handF: [13, -16], bendF: -1,
    see: [{ nod: 0.03, brow: 1 }, { handN: [9, 8], bendN: 1, nod: -0.04, smile: 1 }, { handN: [4, 10], bendN: 1, nod: -0.12, smile: 1, lid: 1 }, { nod: 0.06, smile: 1 }] },
  // On her way somewhere, reading, or pretending to
  tara: { outfit: 'jacket', top: '#3a5a8a', bottom: '#23283a', skin: '#c89068', hair: '#3a2018', style: 'tail', shoe: '#e8e4dc', handF: [17, -14], bendF: -1, handN: [18, -18], bendN: -1, prop: (f, q) => book(f, q.handF), nod: -0.12,
    see: [{ nod: 0.04, brow: 1 }, { nod: -0.14, smile: 1, handF: [16, -4], handN: [20, -10] }, { nod: 0.05, smile: 1, handF: [16, -2], handN: [20, -8] }, { nod: -0.16, lid: 1, smile: 1 }] },
  // Saree, jasmine in her hair, sunglasses after dark
  noor: { outfit: 'saree', top: '#7a1c4a', bottom: '#1f7a72', skin: '#a8683e', hair: '#140e14', style: 'braid', flower: '#fff4e0', glasses: '#15121c', earring: '#ffd86a', handN: [-6, -40],
    see: [{ nod: 0.03 }, { handF: [6, 6], bendF: -1, nod: -0.05, peek: true, brow: 1 }, { handF: [6, 6], bendF: -1, nod: -0.05, peek: true, smile: 1, brow: 1.4 }, { smile: 1, nod: 0.05 }] },
  // Trench coat and a coffee she has forgotten about
  maya: { outfit: 'coat', top: '#c8a070', bottom: '#2a2430', skin: '#d8a480', hair: '#5a2a1a', style: 'bob', shoe: '#2a1a1c', handF: [15, -13], bendF: -1, prop: (f, q) => cup(f, q.handF),
    see: [{ brow: 1, nod: 0.02 }, { brow: 1.6, nod: 0.05, handF: [17, -17] }, { smile: 2, nod: -0.05, handN: [11, 2], bendN: -1 }, { smile: 1, nod: 0.02, handN: [28, 14], bendN: -1 }, { smile: 1, nod: 0.02, handN: [25, 17], bendN: -1 }] },
  // Works at Seedr. Has a badge, a tablet, and a professional interest
  isha: { outfit: 'office', top: '#2f6a66', bottom: '#23303a', skin: '#b87a52', hair: '#1a1218', style: 'bun', shoe: '#14101a', glasses: null, earring: '#e8f0ff', handF: [15, -15], bendF: -1, handN: [17, -20], bendN: -1, prop: (f, q) => { const [x, y] = q.handF; f.flat([[x - 6, y + 9], [x + 10, y + 11], [x + 11, y - 4], [x - 5, y - 6]], '#1c2230'); f.flat([[x - 4, y + 7], [x + 8.4, y + 9], [x + 9, y - 2], [x - 3, y - 4]], '#bff4e0'); f.flat([q.T(-7, 26), q.T(-3, 26), q.T(-3, 20), q.T(-7, 20)], '#f4f8ff'); },
    see: [{ nod: 0.03, brow: 1 }, { smile: 1, nod: 0.03 }, { handN: [9, 8], bendN: 1, smile: 1, nod: -0.06 }, { smile: 1, nod: 0.05 }] },
};

/** Every frame of every one of them. */
export function women() {
  const F = [];
  const add = (name, p) => { const r = woman(p); F.push({ name, img: r.img, ox: OX, oy: OY }); };
  for (const [id, { see, ...b }] of Object.entries(WHO)) {
    add(`${id}0`, b);
    add(`${id}1`, { ...b, sway: 1.6, hip: [0.8, 81.4], nod: (b.nod ?? 0) - 0.03 });
    see.forEach((p, i) => add(`${id}_see${i}`, { ...b, sway: i & 1 ? 1.4 : 0.4, ...p }));
    for (const i of [0, 1]) {
      const { prop, ...empty } = b;
      add(`${id}_gasp${i}`, { ...empty, handN: [13, 3 + i], bendN: -1, handF: [-4, 4 - i], bendF: 1, gasp: true, brow: 2, lean: -0.05 - i * 0.02, nod: 0.05 });
      add(`${id}_cheer${i}`, { ...empty, handN: [12, 0 + i * 3], bendN: -1, handF: [-1, -1 + i * 3], bendF: 1, smile: 2, lid: i, hip: [0, 82 + i * 2], footN: [-5, i * 2], footF: [7, i * 2], sway: i * 2 });
      add(`${id}_duck${i}`, { ...empty, hip: [-3, 56 + i], lean: 0.3, footN: [-14, 0], footF: [9, 0], handN: [10, 18], bendN: 1, handF: [4, 18], bendF: -1, nod: -0.25, lid: 1, brow: 1 });
    }
  }
  return F;
}
export { phone, WHO };
