// Packs trimmed sprites into one sheet and records where each frame's pivot and anchors are.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { Img } from './image.mjs';

/** frames: [{ name, img, pts, ox, oy }] with ox,oy the pivot inside the untrimmed image. */
export function packAtlas(path, frames, { width = 512, variants = null } = {}) {
  const items = frames.map((f) => ({ ...f, b: f.img.bounds() }));
  const seen = new Map();
  for (const it of items) {
    it.img = it.img.crop(it.b.x, it.b.y, it.b.w, it.b.h);
    const key = `${it.b.w}x${it.b.h}:${Buffer.from(it.img.px.buffer).toString('base64')}`;
    if (seen.has(key)) it.same = seen.get(key);
    else seen.set(key, it);
  }
  let x = 0;
  let y = 0;
  let row = 0;
  for (const it of items.filter((i) => !i.same).sort((a, b) => b.b.h - a.b.h || b.b.w - a.b.w)) {
    if (x + it.b.w > width) {
      x = 0;
      y += row;
      row = 0;
    }
    it.x = x;
    it.y = y;
    x += it.b.w;
    row = Math.max(row, it.b.h);
  }
  const sheet = new Img(width, y + row);
  const meta = {};
  for (const it of items) {
    const s = it.same ?? it;
    if (!it.same) sheet.draw(it.img, it.x, it.y);
    const e = [s.x, s.y, it.b.w, it.b.h, it.b.x - it.ox, it.b.y - it.oy];
    if (it.pts) e.push(Object.fromEntries(Object.entries(it.pts).map(([k, p]) => [k, [Math.round(p[0] - it.ox), Math.round(p[1] - it.oy)]])));
    meta[it.name] = e;
  }
  mkdirSync(dirname(path), { recursive: true });
  const kb = [sheet.save(`${path}.png`)];
  // Recoloured variants share the layout: same trim boxes, different paint
  variants?.forEach((make, n) => {
    const v = new Img(width, y + row);
    for (const it of items) if (!it.same) v.draw(make(it.name).crop(it.b.x, it.b.y, it.b.w, it.b.h), it.x, it.y);
    kb.push(v.save(`${path}${n + 1}.png`));
  });
  writeFileSync(`${path}.json`, JSON.stringify(meta));
  console.log(`${path}: ${items.length} frames, ${width}x${y + row}, ${kb.map((n) => `${Math.ceil(n / 1024)} KB`).join(' + ')}`);
}
