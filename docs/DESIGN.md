# PROOF OF WORK

*A playable film in five worlds, starring Krish Khanvilkar.*

Repo: PM-QUEST. This is the design the build follows; it is short on purpose.

## The idea

Seedr's thesis is that **proof of work**, not a pitch, should open the door. So this portfolio is
one: a run-and-gun where each world is a problem worth solving and each boss is the *constraint*
that made it hard. Beating a boss does not "kill" it. It opens a way through, then shows one short
card with what really happened and a link to the full story.

## The motif: the tie

Krish drops from the sky in a suit, lands, and tears it apart. Only the tie survives. It streams
behind him for the whole game, in Seedr's blue-to-green, as the one bright thing you can always
find on screen. In the last scene it is knotted again. The suit was never a disguise; it was where
the story was going.

## Structure

| # | World | Light | Constraint (boss) | What it unlocks |
|---|-------|-------|-------------------|-----------------|
| 0 | The Drop | night above the clouds into first sun | (cutscene) | Who he is |
| 1 | The Wall | gold dawn, green valley | **The Grey Zone**, a colossus of stone and seals | Pivot one: designed around SEBI and the IT Act |
| 2 | The Long Sand | white noon to violet dusk, two moons | **The Install**, something vast under the dunes | Pivot two: Android to web |
| 3 | The Foundry | furnace red, cyan sparks | **The Backlog**, a machine fed on applications, fought over 14 "days" | Recruit AI, 14 days, 100+ applications |
| - | The Hill | an eclipse, one great sword | none; a quiet walk | A breath |
| 4 | The Archive | ivory, teal, stained glass | **The Old Way**, keeper of the paper | The hospital pilot: workflow fit decides adoption |
| 5 | The Rooftops | rain, magenta and cyan, then sunrise | the climb | The AI drafts, a person presses send |
| 6 | The Office | morning | (cutscene) | Links, and the next seat |

Twenty-five loose pages are scattered through the worlds. Together they are Campus Connect, a
25-page PRD.

Homages are by mood and motif only. No names, characters, symbols, music or likenesses from any
other work appear anywhere.

## Look

- **Real pixels.** The scene is drawn at about 270 lines and scaled by whole numbers.
- **Sculpted, then pixelled.** Characters are modelled in code as signed-distance fields, posed on a
  skeleton, lit, then reduced to hand-picked colour ramps. Normals are kept, so muzzle flashes
  really light the figure.
- **Painted worlds.** Every backdrop and every metre of ground is generated once, offline, as a
  unique painting. No repeating tiles.
- **Light last.** A small WebGL pass adds coloured lights, bloom, haze and the grade. Without WebGL
  the game still runs, unlit.

## Feel

Coyote time, input buffering, variable jump, eight-way aim, crouch, a dash with brief safety,
hit-stop on heavy hits, slow motion on the last blow. Story mode is the default: generous health,
instant restarts, no lives. Arcade mode is there for those who want it. "Skip to the work" is one
press away on every screen.

## Rules

1. Only true, sourced facts. No user numbers, no company names under stealth, no invented metrics.
2. Positive framing. Constraints are what the work was designed around.
3. Finished beats large.
