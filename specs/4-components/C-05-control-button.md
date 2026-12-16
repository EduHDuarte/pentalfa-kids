# C-05 — Control button

**Used by:** S-02.
**Serves:** R-20, R-21, R-22, R-26, R-27, R-28, R-30, R-31, R-33, R-34, R-35, R-37, R-38, R-44.

## What it shows

One in-level control. Four of them, the same component with a different shape and icon:

| Control | Shape | Icon (S3-Q4–Q6) | Does (flow) | Accessible name |
|---|---|---|---|---|
| back (R-28) | circle | a little **house**: roof and door | back to the level choice, discarding the moves (F-09) | "Voltar aos níveis" |
| hint (R-30) | circle | a **pointing hand**, index finger up | shows a hint (F-05) | "Dica" |
| undo (R-20) | circle | a **hook arrow** ↶ curling back to the left | takes back the last move, or cancels a chosen origin (F-06) | "Desfazer" |
| start over (R-21) | **rounded square** | a **circular arrow round a bud** (a broom until 2026-12-16); undo is a bold straight arrow back | empties the board, fills the reserve (F-06) | "Recomeçar" |

Undo and start over differ in icon family (an arrow, an object) and outline (circle, square), not
only in colour or an arrow's direction (R-22).

## Anatomy

| Part | Drawn |
|---|---|
| Target | an 88×88 px square, 12 px from the screen edges (S-02, *Layout*) |
| Plate | since 2026-12-16 (S-03 index, *Visual revision*): a candy button, a circle of radius 40 or (start over) an 80 px rounded square, in the control's own colour with a darker lip under it and a 3 px outline in its ink; a white icon outlined in that ink |
| Icon (before 2026-12-16; now white, outlined in the control's ink — see Plate) | in `button ink`, centred |

Places (S-02, *Layout*): landscape — back top-left; hint top-right; undo above start over at the
bottom-right, 24 px apart. Portrait — back top-left; hint top-right; undo then start over at the
bottom-right.

## States

| State | Shows | Which controls, when |
|---|---|---|
| `hidden` | nothing is drawn; no target | undo and start over in `play-empty` and in `play-origin` before the first move; all four in `play-celebration` |
| `shown` | plate and icon, still | back and hint in every in-level state but the celebration; undo and start over once a move has been made |
| `swinging` | the plate swings like a sign hanging from a hook: ±5° about a pivot 60 px above its centre, one full swing every 2 s, smooth (C4-Q9) | undo and start over in `play-stuck`, until undo, start over or back is used (R-26) |
| `emphasised` | still, drawn 1.06× bigger with an 8 px outline | `swinging` under reduced motion (S-02) |
| `fading` | fades out in ≈ 0.15 s, then `hidden` | all four, at the winning touch (S3-Q10) |

A hint on undo is the Hint marker (C-06) drawn beside it; undo keeps swinging under it (S-02,
`hint-undo`).

### Transitions

- `hidden` → `shown` (undo, start over): at once, at the touch of the first move — not at its
  landing (S-02, *Combinations*).
- `shown` → `hidden` (undo, start over): at once, at the touch of an undo that empties the board.
  After start over the board is empty too: both go `hidden` at that touch.
- `shown` → `swinging` / `emphasised`: when the move that leaves the state stuck lands.
- `swinging` / `emphasised` → `shown` or `hidden`: at the touch of undo, start over or back.
  Undo from stuck leaves a move made, so both go `shown`, unless that undo empties the board.
- `shown` / `swinging` → `fading` → `hidden`: at the winning touch.
- **Reduced motion:** `swinging` is replaced by `emphasised`; `fading` is at once.
- Rotation or the bars changing: every state continues unchanged in the new place, a swing
  included (S-02, *Rotation and bars*).
- Nothing flashes (R-37): the swing is smooth, and slower than the hint's pulse, so the two never
  look alike.

## Interaction

- **Target:** the fixed 88×88 square — it does not swing or grow with the plate (C4-Q9). ≥ 80×80
  (R-33); measured with no overlap and no point target reaching it (S-02).
- **A touch acts when the finger lands** (flows index), at once; while that finger is down, every
  other touch is ignored (R-40).
- **No pressed look** (C4-Q7): the effect of the touch is the visible reaction, and it starts within
  100 ms (R-44): the screen changes (back), a hint appears (hint), a ladybug leaves (undo, start
  over).
- **Not allowed:** a `hidden` control has no target, so nothing visible fails to respond. From the
  winning touch on, `fading` and `hidden` controls take no touch (R-27).
- Touching the hint control while a hint shows ends it and asks again (F-05).

## Sound

None: undo, start over, back and the hint are silent (S-02).

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- Exposed as a button with its pt-BR name (table above, S3-Q17), not a promise of screen-reader
  play (`scope.md`).
- No visible focus indicator is designed, and a touch shows none: no focus ring, no browser tap
  highlight (C4-Q12). Keyboard play is out (`scope.md`).
- Contrast (R-34): outline and icon against grass 8.43:1, against the plate 11.23:1.
- Never colour alone (R-35, R-22): four distinct icons, two outline shapes; stuck attention is
  motion (or size and outline under reduced motion).

## Open questions

*(none)*
