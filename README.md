# COLD START

A mostly true story you can play, by Krish Khanvilkar: a short, cinematic pixel-art run-and-gun about building things with no introductions and no shortcuts. Every boss was a real problem. The explosions are metaphors.

![Clips from the opening, the three worlds and the ending](docs/film.gif)

**[Play it in the browser](https://krishkhanvilkar.github.io/PM-QUEST/)**, on desktop or phone. In a hurry? "Straight to the work" drops you at the lift, at the end of the road.

## Install it on a phone

Open the link and tap **Install the game** on the title screen. It gets its own icon, opens full screen and plays offline. On iPhone the button shows the three taps Apple requires (Share, Add to Home Screen, Add).

## The worlds

| World | Boss | What it was really about |
|---|---|---|
| The City | The Slush Pile | [Recruit AI](https://krishkhanvilkar.vercel.app/recruit-ai): problem to production in 14 days |
| The Wall | The Grey Zone | A hospital pilot and [a regulatory pivot](https://krishkhanvilkar.vercel.app/decisions/regulation-pivot): the constraint is part of the spec |
| The Dunes | The Install | [The last step](https://krishkhanvilkar.vercel.app/decisions/android-to-web): Android to web |

![The City](docs/shots/city.png)
![The Wall](docs/shots/wall.png)

## Controls

| | Keyboard and mouse | Touch |
|---|---|---|
| Move | A and D, or arrows | Left stick |
| Aim up | W | Stick up |
| Crouch | S | Stick down |
| Slide | S with A or D, or Shift | Slide button only |
| Jump | Space | Jump button |
| Shoot | J or left mouse button | Fire button |
| Pause, mute | Esc or P, M | Top of the screen |

Gamepads work too. Aiming is assisted on touch; automatic fire is off, and can be switched on in Options. Options also include story mode, screen shake, calmer effects and lighter graphics.

## Cheats

Options, then Cheats, on the title screen or while paused. Each one is a switch, they all work together, and on a keyboard they can be typed at any time. Try `THINK` for a cape, no rifle and a very direct look; `BABAYAGA` to change into the suit mid-stride and back; `SHADOWCLONE` for a co-founder half a second behind; `CHINATOWN` for the director's cut.

## How it is made

Plain JavaScript modules and Canvas 2D. No framework, no runtime dependencies, no build step to play. All art is drawn by the code in `art/` and baked to `assets/`. The score is written as text in `src/core/songs.js` and performed live in the browser. The nods to films, games and books are original drawings.

Run it with any static file server from this folder. After changing anything the game loads, run `node art/build-offline.mjs`, which lists every file and its fingerprint in `sw.js`. Design notes: [docs/DESIGN.md](docs/DESIGN.md).
