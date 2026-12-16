# C-04 — Reserve

**Used by:** S-02.
**Serves:** R-10, R-20, R-21, R-25, R-27, R-34, R-43.

## What it shows

The **reserve** (`CONTEXT.md`): the pieces not yet played, as ladybugs (C-03, `waiting`) on a
**branch** — never as a number (R-25). How long the row is says how many are left.

## Anatomy

| Part | Landscape (left column) | Portrait (bottom bar) |
|---|---|---|
| Branch | along x 56, from y 118 to H − 16. Garden: a gently waving brown twig with leaves (amplitude 7 px, wave 120 px). River: a floating log 72 px wide | along y H − 56, from x 16 to W − 232. Garden: a twig waving through every slot (amplitude 4 px, wave 80 px), one leaf at its end. River: a log 50 px wide |
| Slots | two columns, x 36 and x 76, rows 46 px apart from y 146 — room for nine | one row at y H − 56, 40 px apart from x 36 — room for nine |
| Ladybugs | one Ladybug (C-03), ≈ 30 px, in each filled slot, perched either side of the twig; the left column tilted 30° left, the right one 30° right | on the twig, tilted ±20° in turn |

Slots are numbered in reading order: left to right, then top to bottom.

## States

| State | Shows | When |
|---|---|---|
| `full` | N−1 ladybugs, slots 1 to N−1 | `play-empty`; after start over |
| `partial` | k ladybugs, slots 1 to k, 0 < k < N−1 | while some are on the board or chosen |
| `empty` | the branch alone | the last piece is chosen or on the board; and throughout `play-celebration` (R-27) |

### Transitions

- **A ladybug leaves** (the first touch, R-10): the one in the **last filled** slot (C4-Q3); its slot
  is empty from the touch. The flight is C-03 `placing`.
- **A ladybug comes back** (cancel, undo, start over): it takes the **first empty** slot; several
  coming back together fill the empty slots in reading order. The slot is counted filled from the
  touch (R-45); the ladybug settles in it when its flight ends (C-03 `returning`).
- **Reduced motion:** the ladybug leaves and arrives at once (C-03).

The branch never moves or changes.

## Interaction

Not touchable (R-10): a touch on the branch or its ladybugs does nothing and gives no response
(R-43). At 960×470 on level 8 a point target may reach ≈ 8 px into the column at its edge (S-02);
there the touch is the point's.

## Motion and sound

None of its own; the ladybugs move (C-03). Silent.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No accessible name; not exposed (S-02).
- Contrast (R-34): a waiting ladybug's red against grass 3.58:1. The branch is not one of R-34's
  elements; it is drawn darker than the grass.
- Never a number (R-25).

## Open questions

*(none)*
