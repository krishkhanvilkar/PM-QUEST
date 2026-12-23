// Offline play. Every file is listed with a fingerprint, so what is saved is exactly what was published:
// a new version arrives whole, next to the old one, and takes over when nobody is in the middle of a game.
// The list below is written by `node art/build-offline.mjs`. Run it after changing anything the game loads.
const FILES = {"assets/app/apple-180.png":"ngOO4Oaum6TPHCscE3RC7n5NKf1gDkqKhiS1RsJVOI0=","assets/app/icon-192.png":"jaV4F45Zn4h7eOJxnK+IgwKWjWlSHGe7D+L+TM0Cjd0=","assets/app/icon-512.png":"b5ZmOMjIYrulCkyXTOrduAlFyyLRtSgIpIsvutp9q0s=","assets/app/maskable-512.png":"wmbl1W9IlSZW8SyMey+AlJBMR4tFGoiGKy0Juqf0z4g=","assets/cameo.json":"+hz8P2QgD3rjNoVxR8J3FchoLi5NsUouMR7B6t6/6Do=","assets/cameo.png":"4mF1fh26O1N065r7pCdarLViEB6dsg30CLFX8+ClZac=","assets/city/boss.json":"noS5OThLkGV4aDDEa0Sejd6S1CLdvBEACZI7fqPS334=","assets/city/boss.png":"at9UQM/hyPabD4+zsByysptnKon1wDnuw9E4FjH9uys=","assets/city/far.json":"AUGZYdV3yMARv6qZcJ7wAzJxzWyvd8p7Ao277+RnhKs=","assets/city/far.png":"k4MszWoHguSMm5TqxOd9hL3R2AvWeYjLc9bWWm/iljY=","assets/city/foes.json":"VgkBsEyqqr5AQZAjXaRrTJudrTsU8D7zT6lqFveVDSc=","assets/city/foes.png":"wIFBYySD7PTbOrrkGMa94gqpKAfFPN96JDv1Ckk3H80=","assets/city/ground.png":"a1IcsdNImby0lH1Iqy/I3yCvVhp5czUVWD1tPuCVt7I=","assets/city/near.json":"yDsV1gkPr7IFjptCpdsSv9GqlPtkaBw+xUaqcphssyE=","assets/city/near.png":"aLEmSPavitBdQgyHz7VUIzcx3vjjXuc4xM/BZ/vXqu0=","assets/city/props.json":"b8YntgZUORpgyYfUc/r0F8nLmlYwvPwXGHeidGXH7FQ=","assets/city/props.png":"ro5nKH3KtULNaI+dpopvVDuLqJNUKAX9cedrOxDKxD0=","assets/city/sky.png":"Xcqd+z0ISJ+PGtwkYP5JLawH2xgH8ynelNCRinIY3S8=","assets/city/street.json":"mf7nTDmbWU1shTYrCsLEie78cB9zTaX4NyQDsCP2c4c=","assets/city/street.png":"hJAYna1zdg66rRwkMrJV0ywcsrq18qRCJdbaDCyYfm4=","assets/crowd.json":"9K8Be1rHK2ceyA7Apsa40CUaICGRwG1aza8W1lGMwcY=","assets/crowd.png":"0fI38oLOfcY7jsxkhKcYWscOL3jdHQvnAGY7jh4AGxI=","assets/dunes/boss.json":"osDbtZb9IUhruaagXLwRPqf89wgZmOS404Brp/fSYZk=","assets/dunes/boss.png":"B+wK/z8FP4eKRyY2qlq0iwK35SvmZ148ObRxG5RPRTM=","assets/dunes/cameo.json":"ssmeZNU/ciY3O80Jk7Nlx0458uWXDuJ1pJiSCbinTTA=","assets/dunes/cameo.png":"XgvZEsuab6ptFtoloIT17F25QdjKhthq5fCDShXejro=","assets/dunes/far.json":"/lvK6INanhG5oX1qM6HwhtizQbsa4KvWKeBDlAdOGEw=","assets/dunes/far.png":"37uVwpccXScxsX3AbYw4L0PWR0+Fi3n6mFqRU3f55Mg=","assets/dunes/foes.json":"F2Mv/XnFf2X50x05Q/wCRGYqPFa+Fgivef9gDVb18bY=","assets/dunes/foes.png":"GG/WAOkCY3+Z2f7UbPwA+AOSu7KXkmMmP+5f9mt3liI=","assets/dunes/ground.png":"hJ3J2iBIql2SQZqcYQKniN6eOQ2kbvSeGm/2F/EhNw4=","assets/dunes/near.json":"/lvK6INanhG5oX1qM6HwhtizQbsa4KvWKeBDlAdOGEw=","assets/dunes/near.png":"VNGgtwBQa46+Na8bHp93uuGmvE51nO86ozsQ9t++jOw=","assets/dunes/props.json":"5eSOOksFpysNZ34gbDZB+hzb9lW7LMhqSm/LWD44ZgE=","assets/dunes/props.png":"SH1wYHGcGcwRSmM9SbZI1O5lRqCcYQvyYo5Fa9tqbGI=","assets/dunes/sky.png":"5ldc1qCr59IEsAIIlR5xn6dBWL4jH+j3xxAFFH+CevU=","assets/dunes/street.json":"m5K5wch3wdXAt/KlfrG0lHErSop52y13CAw5nbolE4k=","assets/dunes/street.png":"Kssenv0IjJO8p+2vCDwKAKbPuwsIjMZvfmT+ncQqtQw=","assets/font.json":"BY6Lni8BmI83gKa0zXh+0iaUKDnaXfXBIKAWCrYhd2s=","assets/fx.json":"54SfFyPdNDzz1bkcscMJUEdKelhKLI7JqeFZQxNgqqc=","assets/fx.png":"rPtfLlbneo9BO46cUi5Z+DNIQ0Z8DrX0Ll9RRCbyrB0=","assets/grand.json":"FjUNbo9kzcR2xzyzOTxYZeeJyIJQiWnVMFfqlVCpr1k=","assets/grand.png":"w5mpap1YxmtlPStL0W4GBbxp/sl23uAeF80jkrr/bQ0=","assets/hero/fly.json":"+4Vv97MC9FkDS3JYaUy56TuO9crw3kygqiUO5nFBdjc=","assets/hero/fly.png":"Nzx0sB7sCQLucpjzbHYT05835gka4+NDaKkC0xRPkHk=","assets/hero/sharp.json":"6k/YEX5S+/pbgR2gqUxWQjtdzxGwiywxgelMNQgpizk=","assets/hero/sharp.png":"o9D3JzlX0c0nppfvBQjRxTTDYPOUWVhjX6ncSEIUPpE=","assets/hero/suit.json":"loC9AUztpaVtL0lL050zwNVd2Y9UvrepP2WnDABY1l0=","assets/hero/suit.png":"LN1EU4rCdXZ9cn6jGLXWoPDSa8dmYA+yTcdHWxNz14o=","assets/hero/w0.json":"hamoWN2P2tTaZ2Qixi9dnVuzu3fPRMk6Oiisxb7NK2s=","assets/hero/w0.png":"av43eHD7VhnHiikGKhcKZ75JN6mm7WkGmN/AQF93lk8=","assets/hero/w1.json":"hamoWN2P2tTaZ2Qixi9dnVuzu3fPRMk6Oiisxb7NK2s=","assets/hero/w1.png":"WE3YubcC9Edj3Qz/X5FE29RrqkMyBzLdWljRwH5dA88=","assets/hero/w2.json":"hamoWN2P2tTaZ2Qixi9dnVuzu3fPRMk6Oiisxb7NK2s=","assets/hero/w2.png":"nGsZUsNI/OgatW5IC09fwkTNpLukl7YCzX9Pl6T0an8=","assets/hero/w3.json":"hamoWN2P2tTaZ2Qixi9dnVuzu3fPRMk6Oiisxb7NK2s=","assets/hero/w3.png":"CqmbvDaW6wD57rRCjYv8pm7Q59NHMvli2DvJj/V8aN8=","assets/items.json":"nnyY5sqogjylmL51DkKNOiPXzNIJBsqtQVfYvCDRamA=","assets/items.png":"y6rfw0afWBDTuUHk4miwEY+gShBX6mKR0AWuCci1ExY=","assets/night/face.json":"TL6pt8oRn6uuX/LKxrrVExU5JTF24sGOowhpIWhIpS8=","assets/night/face.png":"vGU+ILelgqcJu9Ee5oMW33/0D59h7li08rJq8DRG3bI=","assets/night/station.json":"PVVyvmQnf9pQLlyDFs7lX8JWI4PsMB5k1VwYvx/Hgqo=","assets/night/station.png":"Wp1RCvCQvJZTTlzQWGCG4Q8+JaKbpDs3zxmH7HkdThc=","assets/night/train.json":"f4RtELakYWxxe//EqMLmKsoLR4BsLc46KK1bM2HGffs=","assets/night/train.png":"2wNWfPfxq6cVqQun9iumwWkxrXzssG+/07CroAe7+gU=","assets/office/cabin.png":"3vX6bz+uidqRmI4YNZxf+HE8JXvsQACIcyqbIcIo88o=","assets/office/far.png":"RLOxypFjisZUWsaxbaUjdex74s5V7K2nNwvJXKm1qc0=","assets/office/ground.png":"NQ3CurTq7hmIc5FRxsPjucBjXVBfGFuToOhYjb0ddZg=","assets/office/props.json":"5Lzunk7VqVESLqxtjdSejr8eqoXV8ZaLuIZsPCsGw1k=","assets/office/props.png":"CiQYo0NRQtMg9W+TkHzwt9khWRiFyqS1Lf5zakdN6aw=","assets/office/room.json":"f4AVCG2ZNemeDB0sNvwWhRRynXiY1CeHIk9cVnzuF5o=","assets/office/room.png":"QI4TCMXbeKCmNEHhqnjS0Fo0mdxLaguaQeNS748TDOU=","assets/office/sky.png":"aOOpoIKabDptTlbIVefNo9oZLwqTCus2wA91hTlPVEc=","assets/office/wrist.json":"tXcZNf+N9Lk2qmounbJdbvDKrL7ROBk7X/MZrpA8TcE=","assets/office/wrist.png":"Oh8YUKxiaX/MiqYCG2ohBY/MS59+GKEANVZwms4Q1hc=","assets/pow.ttf":"rJEGX1fwON/160JeBGOd3/ql6yuXtXrXOgD6lFkEp0s=","assets/wall/boss.json":"Ww7T2vocNkElX2RGQD+X2CptNMfby0462gsIw2pJH34=","assets/wall/boss.png":"K1Bg1b3nPvpxgSUxk1LDnKEwRMXtPUqc2FS1P6jON88=","assets/wall/cameo.json":"nxspWMxXQCszw53RHWotZ1Vnnd15YewUr45DBaJMznc=","assets/wall/cameo.png":"VDBGyjex8fbEhEXCIWklrMIGHD7bsL71vWb9PxIdqko=","assets/wall/far.json":"/lvK6INanhG5oX1qM6HwhtizQbsa4KvWKeBDlAdOGEw=","assets/wall/far.png":"igyw2BV56KnOVw9Z5MDaCIpaFKJsjtiEfcWPLhjYf4k=","assets/wall/foes.json":"RkZzxWZjxK40nzh7/A4wqrBy3Vne+NEvGx3zPFGUvFw=","assets/wall/foes.png":"2N2wJve4bDeafXgJ8YpvkeAuQmFEv/LQ8QNU1q/9fEw=","assets/wall/ground.png":"OO12xePVLL3nXYB5og0ZTwVTwiq6wcNCmJ4GJnIwbSM=","assets/wall/near.json":"y71pgyuJ2JXH+9vWO5CAD7UruPiY6LTFP1xMX4iYAIU=","assets/wall/near.png":"6Oppw1b+6BH7p45uHlJyyX8iEcPBLbjX2weMPGujSjY=","assets/wall/props.json":"t494+1cs37rXT17lglY91JHVVv63D9wfEtZLrRGvfP0=","assets/wall/props.png":"WXgO5WF64w4um3jNEskN5xSNZ4kNcX4VR0UbD74CvDY=","assets/wall/sky.png":"Wm5i2ebuCTDq/6WbBAFEUA1rKmXuhlSAs/HaOJrnEBQ=","assets/wall/street.json":"+93k3a44iPoiMf1WuQphJs5S2Cu6eATE/yzwf/bscVM=","assets/wall/street.png":"KjmzVKZZ6MWf2yibWhAe+SAEZUpcXia6LcSaNjTgyfY=","index.html":"YeP2yObVjjrwkbERxbmYDmaLjPfZDUMeaP1cBqzhj/Y=","manifest.webmanifest":"xJocHqhIoxMCbd6mxBmV5Ev6T/GNij1VflvZyG/1mlc=","src/core/app.js":"zF1GxDqsEEvxAu8Y9uEbML3+cGngqqXubxVWlnt7eJo=","src/core/assets.js":"GGrAwZt6tR/nEYh1CkoIVnwkE8mIaD8th47301Zg2nk=","src/core/audio.js":"GpOzsH2YgQiZtkOVeTZcBD7XDJACbjDuxV0m8B/ig6M=","src/core/dom.js":"ND7vtWbtX8deQs9ILjmGhllX9UcEw7UQXVRpcVxsfBw=","src/core/fx.js":"/GT8EA/lbsSoQUeT+oVypFelChB3CtdeV9nKeCqCbOs=","src/core/input.js":"S2FtWgByyPha/CC0/cEHZzeaNjhSVR87pJAIALibGMc=","src/core/kit.js":"zkrgTcJIc8pnr0VOa2CCH3l5PCiELch+r9SJNcq6SGk=","src/core/music.js":"zxWCGGl0a2lSSv3x1YntlVFdQT9elMsnjk36XcTp33I=","src/core/options.js":"PN3BydHTZxqVHTGXVXzOXSDfVMRfteEnLpPwkwlm34w=","src/core/songs.js":"Y+ojh4caAKUbXjOWBMdRMCibnO94HxB+G56X9QmiJ0Q=","src/core/text.js":"2FwHXe0puBr59q4NW3kkFa242HHG5Y9r5JpTVsWdu4I=","src/core/util.js":"V4GchCtrLU6c6miS3CwGTieKLQddH164Lo7A5onE0ck=","src/core/view.js":"9Cxq7gttSDC/A/+RyrcR2LYfAr3V42bXPck+d7jklMk=","src/game/aside.js":"f71+VWlyIoyaLDbPU/6yAFDzVxx4t9pDMKHm/SJFrtQ=","src/game/boss.js":"Tzp6zE4GMU7MR71QIw0+WfIw5hbRurxTfEa2RGEb3Dc=","src/game/cameos-dunes.js":"RFYg1TDkFubcoxjv4i5Wo3ysgLrmnCOtbvtW/1L2Bmc=","src/game/cameos-grand.js":"gvzWj0Rm46GVNBdguD7v8X5nIL0F7+UaTtV37Sz3UmQ=","src/game/cameos-niche.js":"DiOXEMKjx3FWWpX+QOR1pKva+KV8UPdiLcnMitNQ2Fs=","src/game/cameos-wall.js":"SNfvw0O3+MmR8yBvafqysvu0BrVeHaw62FJZLQB3Uic=","src/game/cheats.js":"i/Q/GEIFLo49YlmXVZj55lw0a25JCT6FvnJYkN+OSkQ=","src/game/crowd.js":"IU7S9gyByCXhWPy7dxrQIgAevbF+tlN1vBwU89K72fk=","src/game/director.js":"o+jNsP37cUB8sgLjq8ZHtxEIFuoU7POf2XNXctod1MY=","src/game/flight.js":"2liSpA/6Uav8UqSiUUguWg5q6vIwNAlf1fwd+0w82JQ=","src/game/foes.js":"iqgNaoLU2HiGwRPPv5XGQhhPzl7yDckyaZO8BV3EdnU=","src/game/hud.js":"iplm7FcgEXLmgZVd/WMMdkti3hWJpHFZLeYcnpAmTeM=","src/game/player.js":"+de5mKqBxZCQDc+H42rwZELKkCwa5FkP5iC8gAmxmug=","src/game/props.js":"+c3DqnB3YEg14S8Eu68R9vYTXa7nVngUsityDLT2KHE=","src/game/tricks.js":"CjzDpnHCAczIuut19MyTKJ132OJOEo1jOEA2tCzCjEk=","src/game/weapons.js":"K3GqfNwniA0f2JnroJjL4OBBcJm27s043RpmC38sF2M=","src/game/world.js":"UGCRs5Yx0kKUJU7FLMVvSMni0bkn/9DKOMQe59vKdbU=","src/main.js":"wR508VR2XXffoQwN3wWNaRNnqxcZ77Lv1f4YdSzTJvA=","src/scenes/face.js":"LsRQQwfKM2B1MVbQ295+Fsp+nRYxOn/X5HY/hcXpqQs=","src/scenes/intro.js":"DGF62ilCcGXOplQAcL605YfZk19fvucMRIyjyezVNdo=","src/scenes/outro.js":"1XRAXXm8zmnDbfjmaCS3oDdMtkL2m7owItrImCUHC3Q=","src/scenes/set.js":"WAZVB28bWjQK2K3vpDEQ3W1++gnz0yXJIvKFn1Qobko=","src/scenes/title.js":"CLur6ddXAKn2+iKvBKv9N5Ta7QBanGwZH6F6+A9vjuU=","src/worlds/city.js":"GBkdfFTx+UsqWc+ebik8lPxmSVG0lOpvRs9a9xpYltU=","src/worlds/dunes.js":"TM0TwC9Q97KBJwcN9HW7UT5339Gy8D7vi/t1K0MbA8s=","src/worlds/wall.js":"tmX8Ok6igkQSLlunKiR7ezFC81k3tlOyWWg5baHoBJU=","style.css":"lSXfpJuZcpnokZ9SF1cPGIa+S5i/BuYlTQiKVQv2uXM="}; // generated

const CACHE = 'cold-start';
const BASE = new URL('./', self.location).pathname;
const SAVED = `${BASE}__all-saved`; // present once somebody asked to keep the whole game
const AT_ONCE = 6;
const key = (path) => `${BASE}${path}?v=${encodeURIComponent(FILES[path].slice(0, 12))}`;
/** Small, and enough to draw the first screen's frame. The pictures follow when they are asked for. */
const shell = Object.keys(FILES).filter((p) => !p.startsWith('assets/') || p.endsWith('.ttf'));

/** The file exactly as published: from the browser's own cache if that copy is right, else fresh. */
async function published(path) {
  const integrity = `sha256-${FILES[path]}`;
  try { return await fetch(BASE + path, { cache: 'force-cache', integrity }); } catch { return fetch(key(path), { cache: 'no-store', integrity }); }
}
async function save(path, cache) {
  if (await cache.match(key(path))) return;
  const r = await published(path);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  await cache.put(key(path), r);
}
async function saveEach(list, tell = () => {}) {
  const cache = await caches.open(CACHE);
  const left = [...list];
  let done = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (left.length) { await save(left.pop(), cache); tell(++done / list.length); } }));
}

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const whole = await (await caches.open(CACHE)).match(SAVED);
  await saveEach(whole ? Object.keys(FILES) : shell);
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const keep = new Set([...Object.keys(FILES).map((p) => new URL(key(p), self.location).href), new URL(SAVED, self.location).href]);
  await Promise.all((await cache.keys()).filter((r) => !keep.has(r.url)).map((r) => cache.delete(r)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const path = decodeURIComponent(url.pathname.slice(BASE.length)) || 'index.html';
  if (!Object.hasOwn(FILES, path)) return;
  e.respondWith(serve(path, e));
});
async function serve(path, e) {
  const cache = await caches.open(CACHE);
  const have = await cache.match(key(path));
  if (have) return have;
  try {
    const r = await published(path);
    if (r.ok) e.waitUntil(cache.put(key(path), r.clone()).catch(() => {})); // a full disk must not stop the game
    return r;
  } catch { return fetch(e.request); }
}

self.addEventListener('message', (e) => {
  if (e.data === 'take over') self.skipWaiting();
  if (e.data === 'save all') e.waitUntil(saveAll(e.source));
});
async function saveAll(who) {
  try {
    await saveEach(Object.keys(FILES), (part) => who?.postMessage({ saving: part }));
    await (await caches.open(CACHE)).put(SAVED, new Response('yes'));
    who?.postMessage({ saved: true });
  } catch (err) { who?.postMessage({ failed: String(err) }); }
}
