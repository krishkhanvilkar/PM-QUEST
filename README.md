# COLD START

A founder story you can play, by Krish Khanvilkar: a short, cinematic pixel-art run-and-gun about building something with no introductions and no shortcuts. Every boss was a real problem.

![Clips from the opening, the three worlds and the ending](docs/film.gif)

**[Play it in the browser](https://krishkhanvilkar.github.io/PM-QUEST/)**, on desktop or phone. In a hurry? "Straight to the work" drops you at the lift, at the end of the road.

## The worlds

| World | Boss | What it was really about |
|---|---|---|
| The City | The Slush Pile | [Recruit AI](https://krishkhanvilkar.vercel.app/recruit-ai): problem to production in 14 days |
| The Wall | The Grey Zone | [Seedr's first pivot](https://krishkhanvilkar.vercel.app/decisions/regulation-pivot): the regulation is part of the spec |
| The Dunes | The Install | [Seedr's second pivot](https://krishkhanvilkar.vercel.app/decisions/android-to-web): Android to web |

![The City](docs/shots/city.png)
![The Wall](docs/shots/wall.png)

## Controls

| | Keyboard and mouse | Touch |
|---|---|---|
| Move | A and D, or arrows | Left stick |
| Aim up | W | Stick up |
| Crouch | S | Stick down |
| Slide | S with A or D, or Shift | Slide button |
| Jump | Space | Jump button |
| Shoot | J or left mouse button | Fire button, or automatic |
| Pause, mute | Esc or P, M | Top of the screen |

Gamepads work too. Options include story mode, screen shake, calmer effects and lighter graphics.

## How it is made

Plain JavaScript modules and Canvas 2D. No framework, no runtime dependencies, no build step to play. All art is drawn by the code in `art/` and baked to `assets/`. The score is written as text in `src/core/songs.js` and performed live in the browser. The nods to films, games and books are original drawings.

Run it with any static file server from this folder. Design notes: [docs/DESIGN.md](docs/DESIGN.md).
