# Pentalfa Kids

The Pentalfa peg puzzle as a tablet game for **4–6 year olds who cannot read yet**. There are no
words on screen: pictures, motion and sound carry everything. Everything the player meets is in
Brazilian Portuguese (screen-reader names included).

**[▶ Play it in the browser](https://eduhduarte.github.io/pentalfa-kids/)**. It works best on a
tablet, either way up. The game is one self-contained HTML file, so it also runs offline.

![Demo: level 5 in the garden, then level 8 in the river](docs/media/demo.gif)

[Full-quality video (MP4)](docs/media/demo.mp4)

## The puzzle

A board has **N points** joined by straight lines, and you have **N − 1 pieces**. To play a
piece, you put it on a free point and then slide it along a line to a free neighbouring point.
On level 8, the pentalfa, it may also hop over one point to the free point beyond. Once a piece
lands it stays there. You win when every point but one is filled.

In the game:
1. Touch a free point. A piece flies over from the reserve, and the points it can reach open
   into flowers.
2. Touch a flower. The piece walks (or hops) there.

Eight levels lead up to the pentalfa: line, triangle, square, pentagon, five-pointed star, circle,
eight-pointed star and pentalfa. Each level you win earns a sunflower on the level choice.

## Two themes

The two picture buttons on the level choice switch every screen between the themes:

| Garden | River |
|---|---|
| Ladybugs on leaf rosettes, joined by brown stems, waiting on a twig | Frogs on giant water lilies (vitórias-régias), joined by trails of small pads, waiting on a log |
| ![Garden level choice](docs/media/garden-choice.png) | ![River level choice](docs/media/river-choice.png) |
| ![Garden: a ladybug chosen, the flowers it can reach](docs/media/garden-chosen.png) | ![River: a frog ready to leap](docs/media/river-chosen.png) |
| ![Garden: the hint](docs/media/garden-hint.png) | ![River: level 8 under way](docs/media/river-under-way.png) |
| ![Garden: the win](docs/media/garden-celebration.png) | ![River: the win](docs/media/river-celebration.png) |

Both themes have the same four buttons: **back** to the levels (house), **hint** (hand),
**undo** one move (a straight arrow back) and **start over** (a circular arrow round a bud, on a
square button so it is never confused with undo). When no move is left, the free points wilt
and the undo and start-over buttons swing to draw attention. On the level choice, holding the
eraser for 3 seconds clears the sunflowers. It is meant for a teacher passing the tablet to the
next child.

## Build and test

```sh
cd game
npm ci
npm run build          # writes game/dist/pentalfa.html (targets Chrome 74)
npm test               # unit tests (node:test)
cd ..
python3 -m pytest game/test/browser -q   # browser tests: Playwright + desktop Chrome, 4 viewports
python3 game/test/record/demo.py         # re-records docs/media (video, GIF, screenshots)
```

## How it was made

The game was built **spec-first**. `specs/` holds the product, the user flows, the screens, the
components and the architecture, in that order. Each stage was approved before the next one
started, and the code in `game/` implements those specs. `CONTEXT.md` is the domain vocabulary,
`docs/adr/` holds decisions taken during the build, and `game/verification/` holds each build
increment's evidence: screenshots, recordings and performance runs.

The puzzle's rules come from the challenge document *Desafio Pentalfa e similares*, which is not
included in this repository. The rules are summarised above.
