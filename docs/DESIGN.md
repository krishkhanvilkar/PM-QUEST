# Design notes

**Idea.** A cold start is the hardest kind: no users, no network, nobody vouching for you. Each world is one version of that problem, its boss is the constraint, and beating it opens one short card: how it used to work, how it works now, and a link.

**Shape.** Opening in a suit, then the City, the Wall and the Dunes in a yellow henley that gets dirtier and more torn. Then a wait for a lift, a suit off a coat stand, and the Seedr office. "Straight to the work" starts at the lift. Twenty-five loose pages stand for the 25-page Campus Connect PRD.

**Look.** 540 native lines, a hero about 180 pixels tall and a little taller than everyone else, layered backdrops in which something is always happening. The largest nods are staged in open gaps in the skyline. Homages are by mood, motif and joke: no copied sprites, logos or names.

**People.** Bystanders watch, flinch, duck, film and cheer according to what just happened near them. A few keep noticing him. When nobody is playing, he has better things to do than stand still.

**Falling.** Six shirts, two hits each. Bosses keep some of their damage after each fall, so nobody stays stuck. Fall often enough and he stops accepting the game over.

**Music.** One tune runs through the whole score, in minor until the office. Each song has a calm, a full and a boss arrangement, and changes on the bar.

**Speed.** Fixed 60 Hz simulation. If a device stays below 40 fps for about two seconds, reflections, rain and faint glows get lighter.

**Rules.** Only sourced facts, positive framing, finished beats large.

**Code.** `src/core` engine and score, `src/game` play, `src/worlds` levels, `src/scenes` cutscenes, `art` the offline art pipeline (`node art/build-world.mjs <world> <layer>`, `node art/crowd.mjs`, `node art/grand.mjs`, `node art/build-press.mjs` for the images here).
