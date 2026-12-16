# C-08 — Win mark

**Used by:** S-01, inside the level card (C-07).
**Serves:** R-16, R-17, R-18, R-27, R-35, R-37, R-38.

## What it shows

That a level was **won** this session (R-16): a **sunflower** on its card (S3-Q12).

## Anatomy

| Part | Drawn |
|---|---|
| Petals | twelve `sun` `#FFC21A` petals outlined `sun ink` `#6B3A12` |
| Centre | a brown (`sun ink`) disc with two lighter seeds |

About 50 px across, centred about 32 px from the card's top and right edges, inside the corner the
miniature keeps clear (C-07). Drawn in a different style from the board — yellow, larger than a
mini bed, never on a trail — so it is not read as a point or a piece.

## States

| State | Shows | When |
|---|---|---|
| `absent` | nothing | not won this session; after opening, reloading or a completed reset (R-17) |
| `appearing` | grows from nothing to full size while turning half a turn, ≈ 1 s | back on the level choice after the first win of this level (F-08 step 3) |
| `replaying` | shrinks to half size and grows back, with the same half turn, ≈ 1 s | back on the level choice after winning an already marked level (flows Q6) |
| `shown` | the sunflower, still | after `appearing` or `replaying`; whenever the level is marked |

### Transitions

- `absent` → `appearing` → `shown`; `shown` → `replaying` → `shown` — as the level choice appears
  after a celebration. Only the level just won animates.
- `shown` → `absent`: at once, at the instant a reset completes, every sunflower at the same time
  (C-09). A reset completing during `appearing` or `replaying` clears it too.
- Rotation or the bars changing: the animation continues, unchanged, in the new layout (F-11).
- **Reduced motion:** `appearing` fades in over ≈ 0.3 s, no growth or turn; `replaying` fades to
  half opacity and back, ≈ 0.3 s each way. Each happens once, nothing flashes (R-37).

## Interaction

Not touchable on its own: a touch on it is a touch on its card (C-07).

## Sound

None: the level choice is silent.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No name of its own; its card's name ends in ", concluído" when it is shown (C-07).
- Contrast (R-34, S-01): sunflower outline against the card 8.29:1, against grass 6.42:1.
- Never colour alone (R-35): marked differs from unmarked by an added shape; survives greyscale.

## Open questions

*(none)*
