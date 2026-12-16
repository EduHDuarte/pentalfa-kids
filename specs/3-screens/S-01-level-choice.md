# S-01 — Level choice

**Reached by:** F-01, F-02, F-03, F-08, F-09, F-10, F-11
**Satisfies:** R-06, R-07, R-14, R-15, R-16, R-17, R-18, R-19, R-25, R-32, R-33, R-34, R-35, R-36,
R-37, R-38, R-39
**Mockup:** [S-01-level-choice.html](S-01-level-choice.html) — `#s=choice`, `choice-marked`,
`choice-all-marked`, `mark-appearing`, `mark-appearing-again`, `resetting`; `&rm=1` for reduced
motion.

**Purpose, for the child:** "Here are all the gardens. I touch one to play it; a sunflower shows
the ones I finished."

## Layout

Grass background (`index.md`, *The theme*), eight **level cards** in a grid, the **reset
control** in the top-right corner. Nothing else: no title, no number, no word.

| | Landscape (960×600, 960×470) | Portrait (600×960, 600×830) |
|---|---|---|
| Grid | 4 columns × 2 rows, reading order: levels 1–4 on top, 5–8 below (S3-Q13) | 2 columns × 4 rows, reading order: 1–2, 3–4, 5–6, 7–8 |
| Grid area | x 16 to W − 112, y 16 to H − 16; gaps 16 | x 16 to W − 16, y 104 to H − 16; gaps 16 |
| Reset strip | the 96 px on the right of the grid | the 88 px above the grid |
| Card size, measured | 196×276 (960×600), 196×211 (960×470) | 276×198 (600×960), 276×166 (600×830) |

*Rejected (S3-Q13):* the cards joined by a winding trail like a game map — it shrinks the cards and
says "start at the first and follow", when the first board, the line, is the trickiest small one
(`levels.md`) and no level is locked (R-14).

## Elements

### Level card (one per level, R-14, R-15)

A rounded rectangle (corner radius 22) filled `card`, outlined 3 px `button ink`. Inside, the
level's board in miniature, drawn the way S-02 draws it: the trails, and on each point a small
flower bed with a closed bud — no ladybugs, so every card shows the board as it opens, empty
(F-03). The miniature keeps the board's proportions and is fitted into the card minus the mark's
corner: on a tall card (landscape) minus a 50 px band along the top; on a wide card (portrait,
width > 1.25 × height) minus a 56 px strip on the right. The beds' radius is 12 px, or 0.3 × the
distance between the board's two closest points if that is smaller, so the 10-point board stays
legible on the smallest card (600×830).

The whole card is the touch target. Touching it opens its level (F-03).

### Win mark (R-16, S3-Q12)

A **sunflower** — twelve yellow petals outlined `sun ink` around a brown centre — about 50 px
across, sitting in the card's top-right corner, inside the space the miniature keeps clear. It
is drawn in a different style from the board (yellow, larger, never on a trail), so it cannot be
read as a point or a piece. It is not touchable on its own: a touch on it is a touch on the card.

*Rejected (S3-Q12):* a gold star (three boards are stars, and a star on a star reads as part of the
drawing); a ladybug (it is the game's piece: "a piece still to place").

### Reset control (R-18, R-19, S3-Q14)

A grey circular arrow ⟳ (`reset`, 5 px stroke, about 40 px across), no button behind it, centred
52 px from the top and right edges. Its touch target is the 80×80 square around it (R-33). It is
sober on purpose: no fill, no colour, no animation until held. It appears on this screen only
(R-19).

*Rejected (S3-Q14):* the broom (the child already knows it as "clean the board", and would hold it);
a gear (the teacher would expect a settings menu). It is at the **top** because a palm resting
on a bottom corner could start a hold and, with R-40 ignoring every other finger, clear the marks
3 s later.

### Theme picker (R-32, added 2026-12-16)

Two round picture buttons: a ladybug on grass (`Joaninhas no jardim`) and a frog on water
(`Sapos no rio`), radius 38 with a `picker ink` outline; the chosen one is 8 % bigger with a thick
yellow ring and `aria-pressed="true"`. Each has an 88×88 target. In landscape they sit in the
right column, 50 px above and below its middle; in portrait at the top left, centred at (56, 52)
and (160, 52). A touch picks the theme at once and redraws the screen; it opens nothing and has
no sound. The pick holds for the session, like the marks.

## States

### `choice` — base

The eight cards; each level won this session carries its sunflower (R-16); the reset control.
After opening or reloading the file, and after a completed reset, no card has a sunflower (R-17).
When all eight are marked, nothing else changes (flows Q7). Nothing moves.

### `mark-appearing` — overlay, over `choice`

Reached after a win (F-08 step 3), on the level just won.

- **Not marked before:** the sunflower grows from nothing to full size while turning one half
  turn, ≈ 1 s, then stays.
- **Already marked:** its sunflower shrinks to half size and grows back with the same half turn,
  ≈ 1 s (flows Q6: every win ends the same).
- Touches act during it (F-03): the animation is not waited for.
- **Reduced motion:** the sunflower fades in over ≈ 0.3 s, no growth or turn; when already
  marked, it fades to half opacity and back.

### `resetting` — overlay, over `choice`

While a finger holds the reset control (F-10).

- A ring 8 px wide, radius 34 px, around the ⟳: a pale track (`#E8F3D8`) and, over it, a
  `button ink` arc that fills clockwise from the top, linearly, in 3 s.
- **Lifted, cancelled or page hidden before 3 s:** the arc empties back in ≈ 0.2 s; nothing else
  changes.
- **3 s reached:** the ring is full for an instant, then disappears with every sunflower at once;
  the screen is `choice` with no marks.
- The level cards do not react while the finger is down (R-40).
- **Reduced motion:** the same: the ring is information about the hold, not decoration (S3-Q15).
- It can coexist with `mark-appearing`: both run independently.

## Touch targets (R-33)

Measured in the mockup with `docs/research/screens-measurements/measure.py`, which reads each
target's rectangle from the rendered page (2026-11-30):

| Viewport | Smallest card | Reset | Overlaps |
|---|---|---|---|
| 960×600 | 196×276 | 80×80 | none |
| 960×470 | 196×211 | 80×80 | none |
| 600×960 | 276×198 | 80×80 | none |
| 600×830 | 276×166 | 80×80 | none |

## What is seen and heard

- **Visible text:** none (R-25). The page title is "Pentalfa" (R-39), seen only in the browser's
  tab list.
- **Sound:** none on this screen (`index.md`, *Sounds*).
- **Accessible names** (pt-BR, not visible; S3-Q17 — not a promise of screen-reader play,
  `scope.md`):

| Element | Name |
|---|---|
| Level card 1 … 8 | "Nível 1, linha", "Nível 2, triângulo", "Nível 3, quadrado", "Nível 4, pentágono", "Nível 5, estrela de cinco pontas", "Nível 6, círculo", "Nível 7, estrela de oito pontas", "Nível 8, pentalfa" |
| A marked card | the same, followed by ", concluído" — e.g. "Nível 2, triângulo, concluído" |
| Reset control | "Apagar os girassóis (segure 3 segundos)" |

## Colour alone (R-35)

A marked level differs from an unmarked one by an added shape (the sunflower), not by a colour
change; the reset hold shows as a ring that grows in length. Both survive greyscale.

## Rotation and bars (R-06, R-07, R-42)

Rotating switches between the two grids at once, with the marks and a mark animating unchanged
(F-11). A reset hold in progress ends as if the finger lifted, because the browser cancels the
touch: the ring empties and nothing is reset (F-10 step 2, F-11 step 2). Landscape is used
whenever the viewport is wider than it is tall. The browser bars appearing or going (960×600 ↔ 960×470) only resize the
cards. Full screen is the common case: Chrome grants it to the file opened from the Files app
(emulator probe, `requirements.md`, Open questions, item 2; `index.md`).

## Open questions

*(none)*
