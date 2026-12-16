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

The rules come from the challenge *Desafio Pentalfa e similares*.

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

## Put it on a tablet

The whole game is one self-contained file, [`game/dist/pentalfa.html`](game/dist/pentalfa.html).
The code, the drawings (SVG, drawn by the code) and the sounds (made by the browser) are all
inside it, and it loads nothing from the internet. Downloading that file is downloading the
whole game.

**With internet: open the link** (the most reliable way)
1. On the tablet, open **https://eduhduarte.github.io/pentalfa-kids/** in Chrome. On an iPad,
   use Safari.
2. Add it to the home screen. In Chrome: ⋮ → *Add to Home screen*. In Safari: Share → *Add to
   Home Screen*.
3. The game goes full screen at the first touch.

**Without internet: download the file**
1. On GitHub, open [`game/dist/pentalfa.html`](game/dist/pentalfa.html) and press **Download raw
   file**. Do not use the browser's "Save page", which can save GitHub's page instead of the
   game.
2. On the tablet, open the file and choose **Chrome**. You can open it from the Files app, or
   from Chrome's own ⋮ → *Downloads*.
3. Some Android file apps show HTML in a plain viewer or refuse local files. If that happens, open
   it from Chrome's Downloads list, or use another file manager that offers *Open with… Chrome*.

**Keep the child in the game.** On Android, turn on *App pinning* (Settings → Security). With the
game open, pin it from the recent-apps screen; leaving it takes a gesture and the adult's PIN. On
an iPad, use *Guided Access*.

Won levels (sunflowers) and the chosen theme last while the game is open. Closing it starts
again from the beginning.

The game targets Chrome 74 and later. It was tested in desktop Chrome, Chromium 74 and an
Android emulator, not yet on a real tablet.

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
