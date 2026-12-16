# C-02 — Point

**Used by:** S-02 (full size, inside C-01); S-01, inside the miniature board of every level card
(C-07).
**Serves:** R-10, R-13, R-23, R-26, R-29, R-34, R-35, R-38, R-43, R-44.

## What it shows

One **point** of the board and its situation: **free**, **occupied**, the **chosen origin**, a
**reachable** destination, the target of a "not here", or a free point while the state is
**stuck** (`CONTEXT.md`). It is drawn as a **flower bed**; what sits in the bed tells the
situation. A ladybug sitting in the bed is a Ladybug (C-03), not part of the Point; the Point
keeps room for it and shakes it with the bed.

## Anatomy

| Part | Drawn (full) | Drawn (miniature) |
|---|---|---|
| Bed | a `sand` `#F6EBC8` disc, radius 30 px, 3 px `trail` rim, centred on the point | radius 12 px or 0.3 × the closest-points distance (C-01), same colours |
| Bud | a `bud` `#C8235F` teardrop outlined `ink`, on a short `leaf` stem with sepals, ≈ 32 px tall | the same, scaled with the bed |
| Open flower | six `petal` white petals outlined `ink` 2.5 px around a `center` `#F2B705` disc, ≈ 64 px across — larger than the bed | not used |
| Wilted bud | the stem (`#6E5A52`) bent over, the bud hanging head-down in `wilt` `#7A5A60` | not used |
| "Not here" rim | the bed's rim drawn 8 px `ink` `#3A0F22` | not used |

## States

| State | Shows | Entered when | Left when |
|---|---|---|---|
| `bud` | bed + bud | the point is free and not reachable; and a destination already occupied whose ladybug has not landed yet (S-02, `moving`) | it becomes reachable, occupied (ladybug landed), chosen, or wilts |
| `flower` | bed + open flower | an origin is chosen and this free point is reachable from it (R-29) | the move is made, cancelled or changed (R-29) |
| `holding` | bed, with a Ladybug (C-03) in it, wings shut | its ladybug lands (move) | its ladybug leaves (undo, start over): the bud is back in the bed at that touch, under the departing ladybug (R-45) |
| `origin` | bed, with the Ladybug lifted and open-winged | the point is chosen (R-10) | cancel, change, or the move made from it |
| `wilted` | bed + wilted bud | the state becomes stuck: when the last ladybug lands, every free point (F-07) | ≈ 2 s later, by itself; or earlier if the state changes (undo, start over, back): then it is a plain bud at once |
| `not-here` (overlay) | the bed and what is in it shake; the rim thick and dark | the point is touched and the touch changes nothing (R-13, R-43) | ≈ 0.4 s later |

A hint over the point is the Hint marker (C-06), drawn on top; the Point does not change for it.
The miniature shows `bud` only.

### Transitions

| From → to | Full motion | Reduced motion (R-38) |
|---|---|---|
| `bud` → `flower` | the bud opens into the flower, ≈ 0.2 s, while the chosen ladybug flies in | at once |
| `flower` → `bud` | the flower closes into the bud, ≈ 0.2 s — on cancel, on change (the old origin's flowers), and for the flowers not chosen, at the move's touch | at once |
| `flower` → `bud` (the destination) | at the move's touch it closes like the others; it shows `bud` until the ladybug lands, then `holding` | the same, at once |
| `bud` → `wilted` → `bud` | the stem bends over and the bud droops, ≈ 0.4 s; it hangs; it straightens back, ≈ 0.4 s, the whole lasting ≈ 2 s (R-26, S3-Q9) | wilted at once, ≈ 2 s, plain bud at once |
| any → `not-here` → same | the bed and its content shake side to side, a few degrees and a few pixels, three times in ≈ 0.4 s; the rim thick and dark for that time; no other mark around it | no shake: the thick dark rim alone, ≈ 0.4 s |

Nothing in it flashes: each change happens once (R-37).

## Interaction

The Point has no target of its own: the Board (C-01) gives each point its target and hands it the
touch. The screen (S-02, F-04) decides what the touch does; the Point shows the result.

- Touching a free point with an exit, no origin chosen → it becomes `origin`.
- Touching a reachable `flower` → the move (F-04 step 6).
- Touching the `origin` → cancel (R-11).
- Touching another free point with an exit, an origin chosen → change: it becomes `origin`, the
  old one `bud` (R-12).
- **Not allowed:** a free point with no exit, or an occupied point, at either step (R-13, R-43) →
  `not-here` on it, with the "not here" sound; nothing else changes. In `play-stuck` every touch
  on a point is this. On the empty board it cannot happen.

The visible reaction starts within 100 ms of the touch (R-44): the bed's shake, or the ladybug
leaving the branch. There is no separate pressed look (C4-Q7).

## Sound

The "not here" sound (soft low double "dum-dum", ≈ 0.3 s, `specs/3-screens/index.md`, *Sounds*)
at the touch that triggers `not-here`. Nothing else.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No accessible name; not exposed (S-02). No focus.
- Contrast (R-34): bed rim on grass 5.09:1 and on sand 6.24:1; bud on sand 4.57:1; open-flower ink
  outline on sand 13.87:1; wilted bud on sand 5.10:1. The sand fill is told from the grass by its
  rim, not its fill (1.23:1).
- Never colour alone (R-35): bud, open flower, wilted bud and the ladybug differ in shape;
  `not-here` adds motion and a thicker rim; `origin` is the Ladybug's open silhouette.
- Survives greyscale: every state above differs by shape or size.

## Open questions

*(none)*
