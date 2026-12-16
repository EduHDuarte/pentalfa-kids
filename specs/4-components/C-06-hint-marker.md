# C-06 — Hint marker

**Used by:** S-02.
**Serves:** R-30, R-31, R-35, R-36, R-37, R-38.

## What it shows

A **hint** (`CONTEXT.md`): which point or control to touch now, and — for a move — where the
piece will go next. It marks a **hinted origin**, a **hinted destination**, the **chosen origin**
(touch it again), or the **undo** control.

## Anatomy

| Part | Drawn |
|---|---|
| Ring | a thick ring, dark `ink` 9 px with a white 4 px core, around its target, pulsing |
| Hand | the hint control's pointing hand, ≈ 54 px, white fill outlined `hand ink` `#2B1B0E` 3.5 px |

Ring sizes (S-02, as corrected in stage 4, C4-Q5) — the radius at rest; the pulse grows it and
brings it back:

| Around | Radius | Pulse |
|---|---|---|
| a free point (bud): the hinted origin, or the hinted destination under `hint-move` | 38 px | grows ≈ 15 % and back |
| a hinted destination shown as an open flower | 42 px | ≈ 15 % |
| the chosen origin (open-winged ladybug) | 40 px | ≈ 15 % |
| the undo control | 48 px | ≈ 7 %, so it stays clear of start over and the screen edge (at 10 % its ink would cross the edge, 56 px from the undo's centre) |

The hand rests with its fingertip on the point to touch now. On undo it sits beside the button,
never covering the icon: in landscape pointing at it from the left, in portrait pointing down at it
from above.

## States

| State | Rings | Hand | Screen state |
|---|---|---|---|
| `absent` | none | none | no hint |
| `move` | hinted origin and hinted destination (38 px each) | on the hinted **origin** (S3-Q8) | `hint-move` |
| `destination` | the hinted destination (42 px) | on it | `hint-destination` |
| `cancel` | the chosen origin (40 px) | on it | `hint-cancel` |
| `undo` | the undo control (48 px) | beside undo | `hint-undo` |

### Transitions

- `absent` → any: **at once**, at the touch on the hint control (C4-Q6, R-44).
- any → `absent`: **at once**, at the next touch, which then acts (F-05). Never by waiting (R-36).
- `move` → `destination` (the hinted origin touched, flows Q1): the origin's ring goes at once; the
  hand **glides straight** from the origin to the destination, ≈ 0.3 s; the destination's ring
  goes on pulsing and grows from 38 to 42 px as its bud opens into a flower, ≈ 0.2 s (C-02).
- the hint control touched again while a hint shows: the old marker goes at once, the new one
  appears at once (it may be the same).
- **The pulse:** one beat every ≈ 1.2 s, smooth, until the marker goes. It never flashes (R-37).
- **Reduced motion:** the rings are drawn still, at their widest (the radius above plus the pulse's
  growth); the hand is unchanged and jumps at once from origin to destination, so the order stays
  readable without motion (R-38).
- Over `play-stuck`, undo keeps swinging (C-05); the ring and the hand stay still around undo's
  resting place.
- Rotation: the marker follows its target into the new layout, unchanged (F-11).

## Interaction

Not touchable: the ring and the hand let a touch through to the point target or control under
them (S-02, *Touch targets*). What that touch does is F-05.

## Sound

None: the hint is silent (S-02).

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No accessible name; not exposed. The hint control's name is "Dica" (C-05).
- Contrast (R-34, S-02): ring ink against sand 13.87:1 and grass 11.31:1; hand outline against sand
  13.93:1 and grass 11.36:1.
- Never colour alone (R-35): ring and hand are added shapes; the hand says which point comes
  first, without motion.

## Open questions

*(none)*
