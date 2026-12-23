# Design notes

**Idea.** Seedr's thesis is proof of work, so the portfolio is one. Each world is a problem, its boss is the constraint, and beating it opens one short card of true facts with a link.

**Shape.** Opening in a suit, then the City, the Wall and the Dunes in a yellow henley that gets dirtier and more torn, then a lift ride back into the suit and the office. Twenty-five loose pages stand for the 25-page Campus Connect PRD.

**Look.** 540 native lines, a hero about 174 pixels tall, layered backdrops in which something is always happening. Homages are by mood, motif and joke: no copied sprites, logos or names.

**Feel.** Coyote time, input buffering, variable jump, eight-way aim, slide. Bosses lose health after each defeat of the player, so nobody stays stuck.

**Speed.** Fixed 60 Hz simulation. If a device stays below 40 fps for about two seconds, reflections, rain and faint glows get lighter.

**Rules.** Only sourced facts, positive framing, finished beats large.

**Code.** `src/core` engine, `src/game` play, `src/worlds` levels, `src/scenes` cutscenes, `art` the offline art pipeline (`node art/build-world.mjs <world> <layer>`, `node art/build-press.mjs` for the images here).
