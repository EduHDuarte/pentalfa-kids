# C-09 — Reset control

**Used by:** S-01 (only — R-19).
**Serves:** R-17, R-18, R-19, R-33, R-34, R-35, R-38, R-40, R-41.

## What it shows

The teacher's way to clear every win mark for the next child (F-10): a discreet grey circular
arrow, and while it is held, a ring that fills in 3 s (S3-Q14).

## Anatomy

| Part | Drawn |
|---|---|
| Icon | an eraser (a ⟳ until 2026-12-16) outlined in `reset` `#46523F`, tilted, about 40 px across, no plate behind it, centred 52 px from the top and right edges |
| Target | the 80×80 square around the icon |
| Hold ring | only while held: a ring 8 px wide, radius 34 px, around the icon — a pale track (`ring track` `#E8F3D8`) and over it a `ring ink` arc |

## States

| State | Shows | When |
|---|---|---|
| `idle` | the icon, still | always, except below |
| `holding` | the icon and the ring; the arc fills clockwise from the top, linearly, 3 s | a finger landed on the target and is still down |
| `emptying` | the arc running back to nothing, ≈ 0.2 s | the hold ended before 3 s |
| `completing` | the ring full | 3 s of hold reached |

### Transitions

- `idle` → `holding`: when a finger lands on the target.
- `holding` → `emptying` → `idle`, nothing changes: the finger lifts (a tap included), the browser
  cancels the touch (a rotation, the system interrupting), or the page goes out of sight (flows
  Q16), before 3 s. Sliding the finger, even off the target, does not end the hold (flows Q10).
- `holding` → `completing` → `idle`: at 3 s the ring is full for an instant — one frame suffices,
  no more than ≈ 0.1 s — then the ring and every sunflower (C-08) go at once; the level choice is
  as on first open (R-17). With no marks, the same happens and nothing else visibly changes.
- **Reduced motion:** the same (S-01): the ring is information about the hold, not decoration.
- It runs independently of a mark animating (C-08).

## Interaction

- **Target:** 80×80 (R-33), measured with no overlap (S-01).
- The only control that waits: it acts after a 3 s hold, not at the landing (flows index,
  `CONTEXT.md`, *touch*).
- While its finger is down, every other touch is ignored (R-40): the level cards cannot be opened.
- Holding it must not bring up the browser's long-press menu or select anything (R-41).
- No pressed look besides the ring (C4-Q7); the ring's start is the visible reaction (R-44).

## Sound

None: the reset is silent.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- Exposed as a button named "Apagar os girassóis (segure 3 segundos)" (S-01, S3-Q17).
- No visible focus indicator and no tap highlight (C4-Q12).
- Contrast (R-34): icon against grass 5.67:1.
- Never colour alone (R-35): the hold shows as a ring growing in length; survives greyscale.

## Open questions

*(none)*
