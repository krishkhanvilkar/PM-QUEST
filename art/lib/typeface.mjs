// The game's own typeface: 5x7 capitals, 5x5 lower case with descenders. One drawing, two outputs:
// a bitmap for the canvas and a real TrueType file for the HTML cards.
const G = `
A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01110 10001 10000 10000 10000 10001 01110
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01110 10001 10000 10111 10001 10001 01110
H 10001 10001 10001 11111 10001 10001 10001
I 111 010 010 010 010 010 111
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 11001 10101 10101 10011 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 01010 01010 00100
W 10001 10001 10001 10101 10101 11011 10001
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
a 0000 0000 0110 0001 0111 1001 0111
b 1000 1000 1110 1001 1001 1001 1110
c 000 000 011 100 100 100 011
d 0001 0001 0111 1001 1001 1001 0111
e 0000 0000 0110 1001 1111 1000 0111
f 011 100 111 100 100 100 100
g 0000 0000 0111 1001 1001 0111 0001 0110
h 1000 1000 1110 1001 1001 1001 1001
i 1 0 1 1 1 1 1
j 01 00 01 01 01 01 01 10
k 1000 1000 1001 1010 1100 1010 1001
l 10 10 10 10 10 10 01
m 00000 00000 11110 10101 10101 10101 10101
n 0000 0000 1110 1001 1001 1001 1001
o 0000 0000 0110 1001 1001 1001 0110
p 0000 0000 1110 1001 1001 1110 1000 1000
q 0000 0000 0111 1001 1001 0111 0001 0001
r 000 000 101 110 100 100 100
s 0000 0000 0111 1000 0110 0001 1110
t 010 010 111 010 010 010 001
u 0000 0000 1001 1001 1001 1001 0111
v 00000 00000 10001 10001 01010 01010 00100
w 00000 00000 10001 10101 10101 10101 01010
x 0000 0000 1001 1001 0110 1001 1001
y 0000 0000 1001 1001 1001 0111 0001 0110
z 0000 0000 1111 0001 0010 0100 1111
0 01110 10001 10011 10101 11001 10001 01110
1 010 110 010 010 010 010 111
2 01110 10001 00001 00110 01000 10000 11111
3 11110 00001 00001 01110 00001 00001 11110
4 00010 00110 01010 10010 11111 00010 00010
5 11111 10000 11110 00001 00001 10001 01110
6 01110 10000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 00100 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00001 01110
. 0 0 0 0 0 0 1
, 00 00 00 00 00 01 01 10
: 0 0 1 0 0 1 0
; 00 00 01 00 00 01 01 10
! 1 1 1 1 1 0 1
? 01110 10001 00001 00110 00100 00000 00100
' 1 1 0 0 0 0 0
" 101 101 000 000 000 000 000
- 000 000 000 111 000 000 000
+ 00000 00100 00100 11111 00100 00100 00000
/ 00001 00001 00010 00100 01000 10000 10000
( 01 10 10 10 10 10 01
) 10 01 01 01 01 01 10
% 11001 11001 00010 00100 01000 10011 10011
& 01100 10010 10100 01000 10101 10010 01101
= 000 000 111 000 111 000 000
_ 0000 0000 0000 0000 0000 0000 1111
* 000 101 010 101 000 000 000
# 01010 11111 01010 01010 11111 01010 00000
@ 01110 10001 10111 10101 10111 10000 01110
< 001 010 100 100 100 010 001
> 100 010 001 001 001 010 100
[ 11 10 10 10 10 10 11
] 11 01 01 01 01 01 11
| 1 1 1 1 1 1 1
· 0 0 0 1 0 0 0
× 000 000 101 010 101 000 000
→ 00000 00100 00010 11111 00010 00100 00000
← 00000 00100 01000 11111 01000 00100 00000
↑ 00100 01110 10101 00100 00100 00100 00000
↓ 00100 00100 00100 10101 01110 00100 00000
♥ 01010 11111 11111 11111 01110 00100 00000
`;
/** { char: [rows as strings] } */
export const GLYPHS = Object.fromEntries(G.trim().split('\n').map((l) => { const [c, ...r] = l.split(' '); return [c, r]; }));

const U = 128; // font units per pixel
class Buf {
  constructor() { this.b = []; }
  u8(v) { this.b.push(v & 255); return this; }
  u16(v) { return this.u8(v >> 8).u8(v); }
  u32(v) { return this.u16(Math.floor(v / 65536)).u16(v & 65535); }
  tag(s) { for (const c of s) this.u8(c.charCodeAt(0)); return this; }
}

/** Compile the drawings to a TrueType font. Each run of pixels in a row becomes one box. */
export function ttf(family) {
  const chars = [' ', ...Object.keys(GLYPHS)].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
  const outlines = [{ boxes: [[0, 0, 4, 7]], adv: 5 }];
  for (const c of chars) {
    if (c === ' ') { outlines.push({ boxes: [], adv: 3 }); continue; }
    const rows = GLYPHS[c];
    const boxes = [];
    rows.forEach((r, y) => { for (const m of r.matchAll(/1+/g)) boxes.push([m.index, 6 - y, m.index + m[0].length, 7 - y]); });
    outlines.push({ boxes, adv: rows[0].length + 1 });
  }
  const glyf = new Buf();
  const loca = [];
  let maxPts = 0;
  let maxC = 0;
  for (const o of outlines) {
    loca.push(glyf.b.length);
    if (!o.boxes.length) continue;
    const xs = o.boxes.flatMap((b) => [b[0], b[2]]);
    const ys = o.boxes.flatMap((b) => [b[1], b[3]]);
    o.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => v * U);
    glyf.u16(o.boxes.length);
    o.box.forEach((v) => glyf.u16(v));
    o.boxes.forEach((_, i) => glyf.u16(i * 4 + 3));
    glyf.u16(0);
    const pts = o.boxes.flatMap(([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]]);
    pts.forEach(() => glyf.u8(1));
    let p = 0;
    pts.forEach(([x]) => { glyf.u16((x - p) * U); p = x; });
    p = 0;
    pts.forEach(([, y]) => { glyf.u16((y - p) * U); p = y; });
    while (glyf.b.length & 3) glyf.u8(0);
    maxPts = Math.max(maxPts, pts.length);
    maxC = Math.max(maxC, o.boxes.length);
  }
  loca.push(glyf.b.length);
  const asc = 8 * U;
  const desc = 2 * U;
  const n = outlines.length;
  const T = {};
  T.glyf = glyf;
  T.loca = new Buf();
  loca.forEach((v) => T.loca.u32(v));
  const all = outlines.filter((o) => o.box);
  const bb = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...all.map((o) => o.box[k])));
  T.head = new Buf().u32(0x10000).u32(0x10000).u32(0).u32(0x5f0f3cf5).u16(3).u16(1024).u32(0).u32(0).u32(0).u32(0);
  bb.forEach((v) => T.head.u16(v));
  T.head.u16(0).u16(8).u16(2).u16(1).u16(0);
  const advs = outlines.map((o) => o.adv * U);
  T.hhea = new Buf().u32(0x10000).u16(asc).u16(-desc).u16(0).u16(Math.max(...advs)).u16(0).u16(0).u16(bb[2]).u16(1).u16(0).u16(0);
  for (let i = 0; i < 5; i++) T.hhea.u16(0);
  T.hhea.u16(n);
  T.hmtx = new Buf();
  outlines.forEach((o, i) => T.hmtx.u16(advs[i]).u16(o.box ? o.box[0] : 0));
  T.maxp = new Buf().u32(0x10000).u16(n).u16(maxPts).u16(maxC);
  for (const v of [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0]) T.maxp.u16(v);
  // cmap format 4, one segment per character
  const codes = chars.map((c) => c.codePointAt(0));
  const seg = codes.length + 1;
  const pow = 2 ** Math.floor(Math.log2(seg));
  const cm = new Buf().u16(4).u16(16 + seg * 8).u16(0).u16(seg * 2).u16(pow * 2).u16(Math.log2(pow)).u16(seg * 2 - pow * 2);
  codes.forEach((c) => cm.u16(c));
  cm.u16(0xffff).u16(0);
  codes.forEach((c) => cm.u16(c));
  cm.u16(0xffff);
  codes.forEach((c, i) => cm.u16(i + 1 - c));
  cm.u16(1);
  for (let i = 0; i < seg; i++) cm.u16(0);
  T.cmap = new Buf().u16(0).u16(1).u16(3).u16(1).u32(12);
  T.cmap.b.push(...cm.b);
  const names = { 1: family, 2: 'Regular', 3: `${family} 1`, 4: family, 5: 'Version 1.0', 6: family.replace(/ /g, '') };
  T.name = new Buf().u16(0).u16(6).u16(6 + 72);
  let off = 0;
  for (const [id, s] of Object.entries(names)) { T.name.u16(3).u16(1).u16(0x409).u16(id).u16(s.length * 2).u16(off); off += s.length * 2; }
  for (const s of Object.values(names)) for (const c of s) T.name.u16(c.charCodeAt(0));
  T.post = new Buf().u32(0x30000).u32(0).u16(0).u16(U).u32(0).u32(0).u32(0).u32(0).u32(0);
  const os = new Buf().u16(4).u16(5 * U).u16(400).u16(5).u16(0);
  for (let i = 0; i < 10; i++) os.u16(i === 9 ? 300 : 200);
  os.u16(0);
  for (let i = 0; i < 10; i++) os.u8(0);
  os.u32(1).u32(0).u32(0).u32(0).tag('KRSH').u16(0x40).u16(32).u16(0x2665).u16(asc).u16(-desc).u16(0).u16(asc).u16(desc).u32(1).u32(0).u16(5 * U).u16(7 * U).u16(0).u16(32).u16(1);
  T['OS/2'] = os;
  // Assemble
  const tags = Object.keys(T).sort();
  const p2 = 2 ** Math.floor(Math.log2(tags.length));
  const out = new Buf().u32(0x10000).u16(tags.length).u16(p2 * 16).u16(Math.log2(p2)).u16(tags.length * 16 - p2 * 16);
  const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) | ((b[i + 1] ?? 0) << 16) | ((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0)) >>> 0)) % 4294967296; return s; };
  let at = 12 + tags.length * 16;
  let headAt = 0;
  for (const t of tags) {
    const b = T[t].b;
    if (t === 'head') headAt = at;
    out.tag(t).u32(sum(b)).u32(at).u32(b.length);
    at += (b.length + 3) & ~3;
  }
  for (const t of tags) { out.b.push(...T[t].b); while (out.b.length & 3) out.u8(0); }
  const adj = (0xb1b0afba - sum(out.b) + 4294967296) % 4294967296;
  new Buf().u32(adj).b.forEach((v, i) => { out.b[headAt + 8 + i] = v; });
  return Buffer.from(out.b);
}
