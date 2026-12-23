// Seven women with places to be, who keep happening to look up. Subtle is the whole brief.
// No two share a cut, a colour or a head of hair, so nobody is ever mistaken for anybody else.
import { woman, OX, OY } from './models/woman.mjs';

const phone = (f, [x, y]) => { f.flat([[x + 3, y + 8], [x + 8, y + 9], [x + 9, y - 1], [x + 4, y - 2]], '#14141c'); f.flat([[x + 3, y + 7], [x + 4.6, y + 7.4], [x + 5.4, y - 0.6], [x + 4, y - 1]], '#8ae8ff'); };
const cup = (f, [x, y]) => { f.flat([[x + 3, y + 7], [x + 10, y + 7], [x + 9, y - 3], [x + 4, y - 3]], '#f4eee4'); f.flat([[x + 3.4, y + 4], [x + 9.6, y + 4], [x + 9.2, y], [x + 4, y]], '#8a5a3a'); f.brush([x + 2.6, y + 7.4], [x + 10.4, y + 7.4], '#3a2a2a', { w: 1.6 }); };
const book = (f, [x, y]) => { f.flat([[x - 3, y + 9], [x + 11, y + 11], [x + 12, y - 5], [x - 2, y - 7]], '#a83a4a'); f.flat([[x - 1, y + 7], [x + 10, y + 9], [x + 10.6, y - 3], [x - 0.4, y - 5]], '#f4ecd8'); f.brush([x + 1, y + 4], [x + 8, y + 5], '#8a8478'); f.brush([x + 1, y + 1], [x + 8, y + 2], '#8a8478'); };
const brolly = (tone, hi) => (f, { handF: [x, y] }) => { f.brush([x + 2, y - 8], [x + 3, y + 64], '#c8c4cc', { w: 1.4 }); const u = f.form([[x - 38, y + 44, 1], [x - 24, y + 60], [x + 3, y + 68], [x + 30, y + 60], [x + 44, y + 44, 1], [x + 30, y + 48], [x + 16, y + 44], [x + 3, y + 48], [x - 10, y + 44], [x - 24, y + 48]], tone); f.form([[x + 3, y + 68], [x + 30, y + 60], [x + 44, y + 44], [x + 26, y + 48], [x + 12, y + 52]], hi, u); };
const tablet = (f, q) => { const [x, y] = q.handF; f.flat([[x - 6, y + 9], [x + 10, y + 11], [x + 11, y - 4], [x - 5, y - 6]], '#1c2230'); f.flat([[x - 4, y + 7], [x + 8.4, y + 9], [x + 9, y - 2], [x - 3, y - 4]], '#bff4e0'); };

const WHO = {
  // Red dress, an umbrella, no hurry whatsoever. Dark waves
  rhea: { cut: 'dress', neck: 'v', top: '#c8203a', skin: '#c98e66', hair: '#2a141a', lit: '#a8604a', style: 'wave', earring: '#ffd86a', chain: '#ffd86a', lip: '#d02840', prop: brolly('#2a3a6a', '#4a62a0'), handF: [13, -15], bendF: -1,
    see: [{ nod: 0.03, brow: 1 }, { handN: [0, 15], bendN: 1, nod: -0.04, smile: 1 }, { handN: [-2, 19], bendN: 1, nod: -0.12, smile: 1, lid: 1 }, { nod: 0.06, smile: 2 }] },
  // Denim, white sneakers, a high auburn ponytail, reading, or pretending to
  tara: { cut: 'denim', neck: 'round', top: '#4a78b0', bottom: '#2a3550', skin: '#e0ac88', hair: '#6a2c18', lit: '#e08a50', style: 'tail', lip: '#d8606a', eye: '#2a5a4a', eyeLit: '#6ac09a', shoe: '#e8e8ee', flat: true, earring: '#fff4e0', handF: [17, -14], bendF: -1, handN: [18, -18], bendN: -1, prop: (f, q) => book(f, q.handF), nod: -0.1,
    see: [{ nod: 0.04, brow: 1 }, { nod: -0.1, smile: 1, handF: [16, -4], handN: [20, -10] }, { nod: 0.05, smile: 2, handF: [16, -2], handN: [20, -8] }, { nod: -0.14, lid: 1, smile: 1 }] },
  // Emerald and gold, jasmine, sunglasses after dark
  noor: { cut: 'saree', neck: 'v', top: '#b01e5a', bottom: '#127a68', skin: '#b87850', hair: '#1a1018', lit: '#7a5a6a', style: 'side', lip: '#c82a50', flower: '#fff8ec', glasses: '#15121c', earring: '#ffd86a', hoops: true, handN: [-7, -34], bendN: -1,
    see: [{ nod: 0.03 }, { handF: [6, 8], bendF: -1, nod: -0.05, peek: true, brow: 1 }, { handF: [6, 8], bendF: -1, nod: -0.05, peek: true, smile: 1, brow: 1.4 }, { smile: 2, nod: 0.05 }] },
  // Camel coat over black, a copper lob, and a coffee she has forgotten about
  maya: { cut: 'coat', top: '#d8a868', under: '#2a2430', skin: '#ecc0a0', hair: '#a03c18', lit: '#ffa860', lip: '#d23c44', style: 'lob', bangs: true, eye: '#2a4a5a', eyeLit: '#6ab0c8', shoe: '#2a1a1c', earring: '#ffe6a0', handF: [15, -13], bendF: -1, prop: (f, q) => cup(f, q.handF),
    see: [{ brow: 1, nod: 0.02 }, { brow: 1.6, nod: 0.05, handF: [17, -17] }, { smile: 2, nod: -0.05, handN: [13, 2], bendN: -1 }, { smile: 1, nod: 0.02, handN: [28, 13], bendN: -1 }, { smile: 1, nod: 0.02, handN: [25, 16], bendN: -1 }] },
  // Black gown with a little starlight in it, dressed for an evening the lift has no floor for
  leela: { cut: 'gown', neck: 'halter', top: '#2c2648', skin: '#c0825a', hair: '#1e1016', lit: '#8a5648', style: 'long', earring: '#ffe08a', lip: '#d01c3a', shoe: '#c8a050', handN: [-2, -26], bendN: -1,
    see: [{ nod: 0.04, brow: 1 }, { handN: [0, 15], bendN: 1, nod: -0.04, smile: 1 }, { handN: [-2, 19], bendN: 1, nod: -0.1, smile: 1, lid: 1 }, { handN: [-2, -26], nod: 0.06, smile: 1, brow: 1 }, { smile: 2, nod: 0.03 }] },
  // Ivory suit, honey-blonde waves, on the phone, no longer listening to it
  zara: { cut: 'suit', neck: 'v', top: '#e8dcc8', bottom: '#e0d2bc', under: '#1c1a26', skin: '#e4b08a', hair: '#9a6428', lit: '#ffe090', style: 'wave', bangs: true, earring: '#ffd86a', hoops: true, chain: '#ffd86a', lip: '#d84a58', shoe: '#c89a5a', eye: '#3a5a2c', eyeLit: '#9ac060', handF: [14, -10], bendF: -1, prop: (f, q) => phone(f, [q.handF[0] + 1, q.handF[1]]),
    see: [{ nod: 0.03, brow: 1 }, { handF: [14, -14], brow: 1.4, nod: 0.02 }, { handF: [12, -22], smile: 1, nod: -0.05 }, { handF: [12, -24], handN: [-2, 19], bendN: 1, smile: 2, nod: 0.04 }] },
  // Works at Seedr. Has a badge, a tablet, and a professional interest
  isha: { cut: 'office', neck: 'v', top: '#1e8a7c', bottom: '#28323e', skin: '#c98a62', hair: '#241418', lit: '#9a6048', style: 'bun', lip: '#c84456', glasses: '#2a2028', clear: true, chain: '#e8f0ff', shoe: '#14101a', earring: '#e8f0ff', handF: [15, -15], bendF: -1, handN: [17, -20], bendN: -1, prop: tablet,
    see: [{ nod: 0.03, brow: 1 }, { smile: 1, nod: 0.03 }, { handN: [0, 14], bendN: 1, smile: 1, nod: -0.06 }, { smile: 2, nod: 0.05 }] },
};

/** Every frame of every one of them. */
export function women() {
  const F = [];
  const add = (name, p) => { const r = woman(p); F.push({ name, img: r.img, ox: OX, oy: OY }); };
  for (const [id, { see, ...b }] of Object.entries(WHO)) {
    add(`${id}0`, b);
    add(`${id}1`, { ...b, sway: 1.2, hip: [0.4, 87.8], nod: (b.nod ?? 0) - 0.015 });
    add(`${id}2`, { ...b, sway: 2.2, hip: [0.9, 87.4], nod: (b.nod ?? 0) - 0.03 });
    add(`${id}3`, { ...b, sway: 1, hip: [0.4, 87.8], nod: (b.nod ?? 0) - 0.01, lid: 1 });
    see.forEach((p, i) => add(`${id}_see${i}`, { ...b, sway: i & 1 ? 1.4 : 0.4, ...p }));
    for (const i of [0, 1]) {
      const { prop, ...empty } = b;
      add(`${id}_gasp${i}`, { ...empty, handN: [13, 3 + i], bendN: -1, handF: [-4, 4 - i], bendF: 1, gasp: true, brow: 2, lean: -0.05 - i * 0.02, nod: 0.05 });
      add(`${id}_cheer${i}`, { ...empty, handN: [12, 0 + i * 3], bendN: -1, handF: [-1, -1 + i * 3], bendF: 1, smile: 2, lid: i, hip: [0, 88 + i * 2], footN: [-5, i * 2], footF: [9, i * 2], sway: i * 2 });
      add(`${id}_duck${i}`, { ...empty, hip: [-3, 60 + i], lean: 0.3, footN: [-14, 0], footF: [9, 0], handN: [10, 18], bendN: 1, handF: [4, 18], bendF: -1, nod: -0.25, lid: 1, brow: 1 });
    }
  }
  return F;
}
export { phone, WHO };
