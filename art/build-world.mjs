// Bakes one layer of one world. `node art/build-world.mjs city street`. Layers are independent, so
// run them side by side; `node art/build-world.mjs city` lists what there is.
import { mkdirSync, writeFileSync } from 'node:fs';

const [world, layer] = process.argv.slice(2);
const { LAYERS } = await import(`./worlds/${world}.mjs`);
if (!layer) { console.log(Object.keys(LAYERS).join(' ')); process.exit(); }
mkdirSync(`assets/${world}`, { recursive: true });
const made = LAYERS[layer]();
if (!made) process.exit(); // it packed its own atlas
const { img, ...meta } = made;
const bytes = img.save(`assets/${world}/${layer}.png`);
if (Object.keys(meta).length) writeFileSync(`assets/${world}/${layer}.json`, JSON.stringify(meta));
console.log(`${world}/${layer} ${img.w}x${img.h} ${Math.ceil(bytes / 1024)} KB`);
