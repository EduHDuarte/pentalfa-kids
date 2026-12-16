# C-01 — Board

**Used by:** S-02 (full size); S-01, inside every level card (C-07), as the miniature.
**Serves:** R-14, R-15, R-29, R-33, R-34, R-43, R-45; `rules.md` (lines, crossings, rules).

## What it shows

One level's board (`levels.md`, `rules.md`): its **lines**, drawn as trails, and its **points**,
each drawn by a Point (C-02). It knows the level's rule (slide or jump) and so which points are
reachable from which. It does not hold the state; it is told which points are occupied, which is
the chosen origin, and which are reachable, and passes that to each Point.

## Anatomy

| Part | What it is | Drawn |
|---|---|---|
| Trail | one per line: a straight band from the line's first to its last point; on level 6, one circular band (a closed line) | full: 12 px wide, `trail` `#7A4A1E`, round ends. Miniature: half the miniature bed radius, between 3 and 6 px (as the S-01 mockup draws it) |
| Crossing | where two trails cross without a point (levels 5 and 7) | nothing: the trails simply overlap (`rules.md`, reading 4) |
| Point slots | one Point (C-02) at each point's position | over the trails |
| Point targets | the touch region of each point (below) | not drawn |

Trails are drawn first, then the Points, then anything travelling over the board (C-03).

## Variants

| Variant | Where | Fit | Points |
|---|---|---|---|
| `full` | S-02 board area: x 112 to W − 112 (landscape) or y 112 to H − 112 (portrait) | points scaled, keeping the board's proportions, so every point's centre is at least 48 px from the area's edge; centred | Point, `full` variant |
| `miniature` | S-01 level card, minus the win-mark corner: a 50 px band along the top of a tall card, a 56 px strip on the right of a wide card (width > 1.25 × height) | the same proportions, fitted into what is left, centred | Point, `miniature` variant: bed radius 12 px, or 0.3 × the distance between the board's two closest points if smaller; always a closed bud |

Both variants draw from the same board geometry (C4-Q2), so the picture on a card is the board
the child gets (R-15).

## States

The Board itself has no visual states: every visible change happens in its Points, in the
Ladybugs (C-03) and the Hint marker (C-06) over it. Layout changes only with the viewport:
rotating, or the browser bars coming and going, re-fits the points at once, with no animation,
and every Point and travelling Ladybug keeps its state (R-07, F-11).

## Interaction

**`full` only.** A touch landing on the board area counts for the point whose target contains
it, and is handed to the screen as a touch on that point; what the point does is in C-02 and
S-02.

- **Point target** (R-33 as amended, S3-Q18): the part of the board area closer to that point than
  to any other point, within **56 px** of the point's centre. Every two points are at least 80 px
  apart, so each target contains a circle of 80 px diameter centred on the point. No two targets
  overlap; no target reaches a control (S-02, *Touch targets*, measured).
- A touch beyond 56 px from every point, on a trail, a crossing or the grass, touches nothing and
  gives no response (R-43).
- A target is fixed to the point's resting position: a Point shaking, a Ladybug lifted or
  travelling, or a Hint marker over the board never moves or blocks a target. The hand of a hint
  is not touchable (S-02).
- Touches act when the finger lands; one finger counts (flows index, R-40).

**`miniature`:** not touchable on its own; a touch on it is a touch on its level card (C-07).

## Order of the points for the celebration

The celebration's wave (C-03, `celebrating`) follows the points' order **along the trails**
(S-02, `play-celebration`), starting at the point where the winning ladybug landed (C4-Q10):

- **Levels 2–8:** every one of these drawings is a single closed stroke — the polygons, the
  circle, and the stars, five-pointed and eight-pointed (`tools/boards.py`: `_sides(8, 3)`), the
  pentalfa included. The wave walks that stroke from the winning point; each occupied point hops
  the first time the walk reaches it (on the stars of levels 5 and 7 the walk passes crossings
  without stopping; on level 8 each intersection is reached twice and hops the first time).
  Either direction along the stroke will do, the same one at every win of a level; the child cannot
  tell them apart, so this spec leaves it to the build.
- **Level 1, the line:** an open stroke, walked from the end nearer the winning point to the other
  end.
- The one free point is skipped; the wave keeps 0.2 s between consecutive ladybugs.

## Motion and reduced motion

None of its own.

## Sound

None of its own.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No accessible name; not exposed to assistive technology. Points, board and reserve have none
  (S-02, *What is seen and heard*). Keyboard and screen-reader play are out (`scope.md`).
- Contrast (R-34): trail against grass 5.09:1 (`specs/3-screens/index.md`, *Contrast*).
- No text (R-25).

## Open questions

*(none)*
