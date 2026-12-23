# PROOF OF WORK

A playable portfolio by Krish Khanvilkar: a short, cinematic pixel-art run-and-gun where every boss is a real product constraint.

![Clips from the opening, the three worlds and the ending](docs/film.gif)

**[Play it in the browser](https://krishkhanvilkar.github.io/PM-QUEST/)**, on desktop or phone. No time to play? "Straight to the work" is on the title screen.

## The worlds

| World | Boss | The work behind it |
|---|---|---|
| The City | The Backlog | [Recruit AI](https://krishkhanvilkar.vercel.app/recruit-ai): problem to production in 14 days |
| The Wall | The rules | [Seedr's first pivot](https://krishkhanvilkar.vercel.app/decisions/regulation-pivot): the rules became the design |
| The Dunes | The Install | [Seedr's second pivot](https://krishkhanvilkar.vercel.app/decisions/android-to-web): Android to web |

![The City](docs/shots/city.png)
![The Wall](docs/shots/wall.png)

## Controls

| | Keyboard | Touch |
|---|---|---|
| Move and aim | Arrows or WASD | Left stick |
| Shoot | J, Z, F or Ctrl | FIRE |
| Jump | K, X or Space | JUMP |
| Slide | L, C or Shift | SLIDE |
| Pause / mute | Esc or P / M | Top of the screen |

Gamepads work too. Options include story mode, screen shake, calmer effects and lighter graphics.

## How it is made

Plain JavaScript modules and Canvas 2D. No framework, no runtime dependencies, no build step to play. All art is drawn by the code in `art/` and baked to `assets/`; all music and sound is synthesised in the browser. The nods to films, games and books are original drawings.

Run it with any static file server from this folder. Design notes: [docs/DESIGN.md](docs/DESIGN.md).
