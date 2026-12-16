# C-07 — Level card

**Used by:** S-01.
**Serves:** R-14, R-15, R-16, R-33, R-34, R-35, R-40, R-44.

## What it shows

One **level** (`CONTEXT.md`), by the picture of its board as it opens — empty (R-15, F-03) — and,
if it was won this session, its **win mark**. Eight of them, levels 1–8 in the order of
`levels.md`.

## Anatomy

| Part | Drawn |
|---|---|
| Card | a rounded rectangle, corner radius 22, `card` `#EAF5D9` fill, 3 px `button ink` outline; its size is its cell of the grid (S-01, *Layout*) |
| Miniature | the level's Board (C-01), `miniature` variant: trails and small beds with closed buds, no ladybugs |
| Mark corner | the top-right corner the miniature keeps clear: a 50 px band along the top of a tall card (landscape), a 56 px strip on the right of a wide card (portrait) |
| Win mark | a Win mark (C-08) in that corner, when the level is marked |

## States

| State | Shows | When |
|---|---|---|
| `unmarked` | card and miniature | the level has not been won this session; after a reset (R-17) |
| `marked` | card, miniature and the sunflower | the level was won this session (R-16) |

The mark's own animations (appearing, replaying, cleared) are C-08's. The card itself never
moves or changes colour. Rotating or the bars changing resize and re-place it at once (F-11).

## Interaction

- **Target:** the whole card (S-01). Measured smallest: 196×211 at 960×470, 276×166 at 600×830; no
  overlap (S-01, *Touch targets*). The sunflower is part of it.
- **A touch** opens its level at the landing of the finger (F-03): the screen becomes S-02
  `play-empty`, within 100 ms (R-44). There is no pressed look (C4-Q7).
- Touches act during a mark's animation; it is not waited for (S-01, `mark-appearing`).
- While a finger holds the reset control (C-09), the cards ignore every touch (R-40).

## Motion and sound

None of its own (the mark animates, C-08). Silent: opening a level makes no sound.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- Exposed as a button named, in pt-BR (S-01, S3-Q17): "Nível 1, linha", "Nível 2, triângulo",
  "Nível 3, quadrado", "Nível 4, pentágono", "Nível 5, estrela de cinco pontas", "Nível 6,
  círculo", "Nível 7, estrela de oito pontas", "Nível 8, pentalfa". When marked, the same followed
  by ", concluído" — e.g. "Nível 2, triângulo, concluído".
- No visible focus indicator and no tap highlight (C4-Q12).
- Contrast (R-34): outline against grass 8.43:1 and against the card 10.88:1; mini bud against the
  card 4.81:1.
- No text on it (R-25): the level is told by its picture (R-15).

## Open questions

*(none)*
