# S-02 — Level

**Reached by:** F-03, F-04, F-05, F-06, F-07, F-08, F-09, F-11
**Satisfies:** R-06, R-07, R-09, R-10, R-11, R-12, R-13, R-19, R-20, R-21, R-22, R-23, R-25, R-26,
R-27, R-28, R-29, R-30, R-31, R-32, R-33, R-34, R-35, R-36, R-37, R-38, R-43, R-45
**Mockup:** [S-02-level.html](S-02-level.html) — one hash per state, listed under each state
below (`#s=…`); `&rm=1` for reduced motion; `#s=board-1` … `board-8` for each empty board.

**Purpose, for the child:** "I help the ladybugs into the garden, one by one, along the
trails, until only one flower bed is left."


> **Look revised 2026-12-16.** The drawings described below are the first garden look. What is
> drawn now — stems and leaf rosettes, the twig, candy buttons with white icons (undo a straight
> arrow back, start over a circular arrow round a bud, still a rounded square), and the second,
> river theme — is in `specs/3-screens/index.md` (*Visual revision*, *The river theme*) and
> C-03, C-04, C-05. Layout, states, touches and timings below still hold.

## Layout

Grass background. The board in the middle, as large as fits; the controls split by role (S3-Q3):
leaving and the pieces on one side, help on the other, the two "fix it" controls together.

```
Landscape                                   Portrait
┌──────┬──────────────────────┬──────┐      ┌──────────────────────────┐
│house │                      │ hand │      │house                 hand│
│      │                      │      │      │                          │
│branch│        board         │      │      │          board           │
│with  │                      │ undo │      │                          │
│bugs  │                      │broom │      │branch with bugs undo broom│
└──────┴──────────────────────┴──────┘      └──────────────────────────┘
```

| | Landscape (960×600, 960×470) | Portrait (600×960, 600×830) |
|---|---|---|
| Left / top | a 112 px column: back (house) at the top-left corner; the reserve below it | a 112 px bar: back at the top-left corner, hint at the top-right corner |
| Right / bottom | a 112 px column: hint at the top-right corner; undo above start over at the bottom-right corner | a 112 px bar: the reserve on the left; undo, then start over, at the bottom-right corner |
| Board area | x 112 to W − 112, full height | y 112 to H − 112, full width |
| Controls | 88×88 px, 12 px from the screen edges; undo and start over 24 px apart | the same |

The board's points are scaled to fill the board area, keeping 48 px between every point's centre
and the area's edge (40 px of target plus an 8 px margin), and centred in it.

*Rejected (S3-Q3):* every control in one block — back would sit next to undo, and a slip would leave
the level and lose its moves (R-28).

## Elements

### The board

- **Trail** (a line): earth-brown (`trail`), 12 px wide, round ends; the circle of level 6 is one
  circular trail. On the stars (levels 5 and 7) trails cross with nothing drawn at the crossing:
  it is not a point (`rules.md`, reading 4).
- **Flower bed** (a point): a sand disc of radius 30 px with a 3 px `trail` rim, on the trail. Every
  point always has its bed; what sits in it shows the point's situation:

| Point is | Shows | Told apart by (R-35) |
|---|---|---|
| free | a closed **bud**: a pink teardrop on a short green stem, ≈ 32 px tall | shape |
| occupied | a **ladybug**, wings shut: red round body, black head, six spots, ≈ 40 px | shape |
| chosen origin | the ladybug with **wings open** (red wing cases spread, pale inner wings showing), 1.18× bigger, lifted 6 px | silhouette ≈ 1.6× wider, size |
| reachable destination | the bud **opened into a flower**: six white petals with a yellow centre, ≈ 64 px across, larger than the bed | shape and size |
| hinted | see `hint-*`: a thick ring around it, pulsing; the **hand** on the one to touch now | added shapes and motion |
| "not here" | the touched bed shakes; its rim turns thick and dark for the shake | motion and shape |
| stuck, first ≈ 2 s | each free bud **wilts**: its stem bends over and the bud hangs head-down, faded mauve | shape |

*Rejected (S3-Q7):* a dashed ring around lit destinations (an interface sign, outside the garden's
story); a halo around the chosen origin and a colour change for destinations (colour carries
almost everything, weak on R-35).

### The reserve (R-10)

A brown branch — vertical in the left column (landscape), horizontal along the bottom bar
(portrait) — with the pieces not yet played sitting on it as small ladybugs (≈ 30 px), never a
number (R-25). Landscape: two columns, 46 px apart in height, enough for nine. Portrait: one row,
40 px apart. Ladybugs fill the slots in reading order (left to right, top to bottom); the one that
leaves is always the last filled, and one coming back takes the first empty slot. It is not
touchable (R-10): touches on it do nothing (R-43), except that a point target may reach ≈ 8 px
into the column at its edge (960×470, level 8). Landscape is used whenever the viewport is wider
than it is tall.

### Controls

All four: an 88×88 px target, filled `button`, outlined 4 px `button ink`, icon in `button ink`.

| Control | Shape | Icon | Shown |
|---|---|---|---|
| back (R-28) | circle | a little **house**: a roof and a door (S3-Q5) | every in-level state except `play-celebration` and the winning move |
| hint (R-30) | circle | a **pointing hand**, index finger up (S3-Q6) | the same |
| undo (R-20) | circle | a **hook arrow** ↶, curling back to the left (S3-Q4) | the same, while at least one move has been made |
| start over (R-21) | **rounded square** (corner radius 14) | a **broom** (S3-Q4) | the same as undo |

Undo and start over differ in icon family (an arrow, an object) and in outline (circle, square),
not only in colour or an arrow's direction (R-22).

*Rejected (S3-Q4):* ↶ and ⟳ (nearly the same silhouette, and ⟳ means "reload"); ↶ and ⏮ (both still
arrows). *(S3-Q5):* ← for back (a second arrow, with another meaning); a 2×2 grid of pictures
(unreadable at 88 px); a door (close to the broom's square). *(S3-Q6):* a light bulb (an adult
convention); a firefly (lighting up is what destinations do, R-29); a magnifier.

When undo and start over are not offered (`play-empty`, and `play-origin` before the first move)
they are not drawn at all, so nothing visible fails to respond.

## States

The six base states and the six overlays of `specs/2-flows/index.md` that belong to this screen.
In every state the board is fully visible: nothing covers it (R-26).

### `play-empty` — `#s=play-empty`, `#s=board-1` … `board-8`

Every bed holds a bud; the branch holds N−1 ladybugs; back and hint shown; undo and start over
not drawn (R-20, R-21).

### `play-origin` — `#s=play-origin-first`, `#s=play-origin`, `#s=play-origin-1`

The chosen origin holds the open-winged ladybug; every free point reachable from it shows an
open flower, and no other (R-29): its neighbours along the trails on levels 1–7, the points two
steps away over one point on level 8. The branch holds one ladybug fewer. Undo and start over as
in the state it came from (`play-empty` or `play-under-way`).

Getting there (F-04 step 2), the last ladybug on the branch (the last filled, *The reserve*) flies
along a short arc to the touched bed, opening its wings, ≈ 0.3 s, leaving no trace — footprints and
the dotted arc belong to moves only (`#s=placing-1` is a frame of it); the reachable buds open into
flowers as it flies, ≈ 0.2 s. **Reduced motion:** the ladybug leaves the branch and appears on the
bed at once; the buds become flowers at once.

**Cancel** (F-04 step 4, or undo with an origin chosen, F-06 step 3): the ladybug closes its
wings and flies back to the branch, ≈ 0.3 s; the flowers close into buds. **Change** (F-04 step
5): the ladybug flies straight from the old bed to the new one, ≈ 0.3 s; the old flowers close,
the new ones open. **Reduced motion:** each of these happens at once.

### `play-under-way` — `#s=play-under-way`, `#s=play-under-way-1`

At least one move made, no origin chosen: ladybugs (wings shut) on the occupied beds, buds on the
free ones, the branch shorter; all four controls shown. A doomed state looks exactly like this
(stage 2, *Screen states*).

**Undo** (F-06 step 4): the ladybug of the last move flies back to the branch, ≈ 0.3 s, and a bud
appears in its bed. **Start over** (F-06 step 5): every ladybug on the board, and a chosen origin's,
flies back to the branch together, ≈ 0.4 s, and every bed shows a bud. **Reduced motion:** at
once.

### `play-stuck` — `#s=play-stuck`, `#s=play-stuck-later`, `#s=play-stuck-8`

`play-under-way` with no playable point (F-07). Reached when the last move's ladybug lands:

- **The free points** — every free bud **wilts** (stem bent over, bud hanging, `wilt`) for
  **≈ 2 s** with the stuck sound, then straightens back into a plain bud (R-26: "briefly"; S3-Q9).
- **Undo and start over** **swing** like signs hanging from a hook above them — ±5°, one full
  swing every 2 s, smooth, no flashing — and keep swinging until undo, start over or back is used
  (R-26). The swing is a different motion from the hint's pulse, so the two never look alike
  (`hint-undo` can show over this state).
- **Reduced motion:** the buds change to wilted and back without the bending in between; undo and
  start over are drawn 1.06× bigger with an 8 px outline, still, until used (`&rm=1`).

*Rejected (S3-Q9):* enlarging the two controls without motion, in every case (draws little
attention); a cross over the free points (a letter, R-25).

### `play-celebration` — `#s=play-celebration`

The state is a win (F-08). It starts when the winning ladybug lands and lasts **≈ 2.5 s**, within
R-27's 3 s; then the screen becomes S-01 with `mark-appearing`.

- Every ladybug opens its wings and gives a small hop (≈ 16 px up and back, 0.3 s), one after the
  other **around the board** — a wave, 0.2 s apart, following the points' order along the trails
  (around the ring for the closed boards; along the line on level 1; along the star's trails on
  levels 5, 7 and 8).
- Petals in four soft colours (pink, yellow, white, lilac) fall slowly over the whole board area,
  ≈ 70 of them, drifting, for the whole celebration.
- The last free bed keeps its bud.
- No control and no reserve piece is shown (R-27); the empty branch stays.
- Nothing flashes: no element changes brightness more than once in the 2.5 s (R-37).
- **Reduced motion:** every ladybug opens its wings at once, without hopping; petals appear still,
  scattered over the board, and fade out with the end (R-38: no large movement).

*Rejected (S3-Q11):* the ladybugs flying a lap around the board (large movement, the board hidden for
2 s); a still golden glow (too close to "nothing happened").

### Overlays

#### `moving` — `#s=moving`, `#s=moving-1`, `#s=moving-win`

At the second touch the destination is occupied at once (R-45); the ladybug is seen travelling
there from the chosen origin, closing its wings as it leaves (F-04 step 6). The destination keeps
its bud until the ladybug lands; the other flowers close at the touch.

- **Slide (levels 1–7):** it walks along the trail, through any crossing, leaving a row of small
  white footprints with dark rims behind it that fade when it lands. ≈ 0.4 s for one step.
- **Jump (level 8):** it hops in a high arc, wings open, over the jumped point, its shadow moving
  along the trail below; a dotted arc (white dots, dark rims) marks the path. ≈ 0.5 s.
- **Landing:** the move sound — or, when the landing leaves the state stuck or won, the stuck or
  win sound instead (`index.md`, *Sounds*); the ladybug folds its wings in the destination bed.
- **Reduced motion:** the same path, in ≈ 0.15 s, without wing movement or hop height beyond a
  low arc; the footprints or dotted arc stay ≈ 0.5 s after it lands, so where it came from and
  where it went can still be read (R-38).
- **The winning move** (`#s=moving-win`): at the winning touch the four controls fade out in
  ≈ 0.15 s, while the ladybug still travels (S3-Q10); touches already do nothing (F-08).

*Rejected (S3-Q10):* keeping the controls until the landing — buttons that do not respond read as
broken.

#### `not-here` — `#s=not-here`, `#s=not-here-origin`

The touched bed — with its bud or ladybug — shakes side to side, a few degrees and a few pixels,
three times in ≈ 0.4 s, and its rim turns thick and dark (8 px `ink`) for that time — no other mark is drawn around it, with the
"not here" sound (R-43). Nothing else changes: a chosen origin and its flowers stay.
**Reduced motion:** no shake; the thick dark rim alone, ≈ 0.4 s.

#### `hint-move` — `#s=hint-move`, `#s=hint-move-empty`

Over `play-empty` or `play-under-way`. The hinted origin and the hinted destination each get a
thick ring (dark 9 px with a white 4 px core, radius 38 px) that **pulses** — growing ≈ 15 % and
back, one beat every ≈ 1.2 s, smooth — and the **hand** (the hint control's own hand, ≈ 54 px)
rests with its fingertip on the hinted **origin**: the point to touch now (R-30, R-35, S3-Q8). The
destination pulses without the hand.

#### `hint-destination` — `#s=hint-destination`

Over `play-origin`: the hinted destination — one of the open flowers — gets the pulsing ring
(radius 42 px, to clear the flower's petals) and
the hand; the other flowers stay still. Reached directly (asked with an origin chosen) or by
touching the hinted origin under `hint-move`, when the hand moves from the origin to the
destination (flows Q1).

#### `hint-cancel` — `#s=hint-cancel`

Over `play-origin`: the open-winged ladybug on the chosen origin gets the pulsing ring (radius
40 px, to clear its open wings) and the
hand — touch it again.

#### `hint-undo` — `#s=hint-undo`, `#s=hint-undo-stuck`

Over `play-under-way`, `play-origin` or `play-stuck`: the undo control gets the pulsing ring
(radius 48 px, pulsing ≈ 7 % instead of 15 %, so it stays clear of start over and of the screen
edge: its centre is 56 px from the edge, and at 10 % its ink would cross it) and the hand beside
it, never covering its icon — in landscape pointing at it from the
left, in portrait pointing down at it from above. Over `play-stuck`, undo and start over keep swinging.

**All hints:** they end at the next touch, which then acts (F-05); they never end by waiting
(R-36). **Reduced motion:** the rings are drawn still, at their widest; the hand is unchanged, so
the order stays readable without motion.

*Rejected (S3-Q8):* the two points pulsing in turn (the order lives in a rhythm a 4-year-old may miss,
and is lost without motion); a ghost ladybug travelling from origin to destination (a
demonstration of the move, against R-25's spirit, and easy to take for a real move).

### Combinations

- `not-here` can show over every `play-*` state but `play-celebration`, and over a hint (whose
  touch ends the hint first, F-05).
- Over `play-empty` it cannot happen (every point has an exit, F-04 step 1).
- `moving` can be under way when the next touch acts (R-45): the new response starts at once and
  the travelling ladybug finishes its path — except when that touch is undo or start over, which
  take the move back at once: the travelling ladybug turns from where it is and flies to the
  branch (R-45: the state changed at the touch, so the screen follows it).
- `placing` can be under way when the next touch acts (the chosen ladybug still flying in from
  the branch, ≈ 0.3 s). Each touch acts as it would over `play-origin`, at the touch (R-44, R-45):
  - **the move** (a reachable point — reachable from the touch that chose the origin, even while
    its flower is still opening): the flowers close and undo and start over appear at once; the
    ladybug finishes its flight to the chosen bed, and its walk or hop **begins** when that flight
    ends, at most ≈ 0.3 s after the touch. It never vanishes mid-air nor leaves the trail;
  - **cancel** (the chosen point again) and **change** (another free point with an exit): the
    ladybug turns from where it is in the air and flies to the branch, or to the new bed;
  - **"not here"**: the touched bed shakes and darkens its rim, and the ladybug flies on to the
    chosen bed, which stays chosen;
  - **undo** cancels the choice, as over `play-origin` (F-06), and **start over** takes it back
    with every ladybug: the chosen ladybug turns from where it is in the air and flies to the
    branch; **hint**, **back** and a touch on empty ground act as over `play-origin`.

  The move's sound plays at its landing, as for every move (R-23). Under reduced motion `placing`
  takes no time (above), so no touch can land during it.
- Undo and start over appear at the touch of the first move, not at its landing, and go away at
  the touch of an undo that empties the board (R-45).
- The stuck wilting and the stuck sound begin when the last ladybug lands, not at the touch.

## Touch targets (R-33)

- **Controls:** the 88×88 square of each button.
- **Points:** each point's target is the part of the board closer to it than to any other point,
  within **56 px** of its centre (R-33 as amended, S3-Q18). Since every two points are at least 80 px
  apart, each target contains a circle of 80 px diameter centred on the point. A finger landing
  between two points counts for the nearer one; beyond 56 px from every point it touches nothing
  (R-43).
- **Not touchable:** the reserve, the trails, the background, the hand of a hint.

Measured in the mockup with `docs/research/screens-measurements/measure.py`, which reads every
point's centre and every control's rectangle from the rendered page (2026-11-30), over every
state the mockup draws: all of them on levels 1 and 8, and boards 2–7 empty, so with back and
hint only. Undo and start over shown on every level, as after a first move, was measured on the build's layout
(`game/src/layout.js`, `game/test/unit/layout.test.js`, 2026-12-01); it lowers only the
960×600 figure, from 106.5 px (level 1) to 89.0 px (level 2). The table gives the minimum over
every level with all four controls:

| Viewport | Closest two points | Where | Closest point to a control | All circles on screen | Overlaps |
|---|---|---|---|---|---|
| 960×600 | 125.1 px | level 8 | 89.0 px (level 2) | yes | none |
| 960×470 | **92.8 px** | level 8 | 64.3 px (level 1) | yes | none |
| 600×960 | 119.0 px | level 8 | 128.0 px | yes | none |
| 600×830 | 119.0 px | level 8 | 63.0 px (level 3) | yes | none |

Every closest-point-to-control distance exceeds the 56 px cap, so no point target reaches a
control. The tightest case, level 8 at 960×470, matches R-33's feasibility figure (92.8 px).

## What is seen and heard

- **Visible text:** none (R-25).
- **Sounds:** move, "not here", stuck and win, as in `index.md`, *Sounds*. Choosing, cancelling,
  changing an origin, undo, start over and the hint make no sound.
- **Accessible names** (pt-BR, not visible; S3-Q17 — not a promise of screen-reader play,
  `scope.md`): back "Voltar aos níveis"; hint "Dica"; undo "Desfazer"; start over "Recomeçar".
  Points, reserve and board have none.

## Rotation and bars (R-06, R-07, R-42)

Rotating swaps the landscape and portrait layouts at once and rescales the board; the state, the
chosen origin and its flowers, a hint, the stuck swinging, a travelling ladybug and the
celebration's remaining time are unchanged (F-11). The bars appearing or going (960×600 ↔ 960×470,
600×960 ↔ 600×830) only rescale the board. Full screen is the common case (emulator probe,
`requirements.md`, Open questions, item 2; `index.md`).

## Open questions

*Deferred by the user, 2026-11-30, to stage 6: answered on the first animated increment, before
any later increment is shown.*

1. **The two-touch move is not readable from still frames.** Two blind `visual-critic` passes,
   shown `play-under-way-1` → `placing-1` → `play-origin-1` → `moving-1` with no explanation,
   described the ladybug flying in, the flowers and the walk, but not "touch a bud, then touch a
   flower". R-25's check is run on the moving game ("the first level and the move animation"), and
   stills cannot show a touch or the order of events, so this may pass in the build; nothing here
   proves it will. *Decided:* keep the design (R-25 forbids an automatic demonstration; the
   hint's hand already shows "touch here"), and run R-25's check on the first animated increment
   in stage 6, coming back to this screen if it fails.
