# Components — index

The reusable pieces the two screens of `specs/3-screens/` are made of, and how each behaves.
Terms are those of `CONTEXT.md`; requirement IDs are `specs/1-product/requirements.md`; screen
states are `specs/2-flows/index.md`. This stage organises what stage 3 decided — look, timing,
sound, targets — into pieces; it reopens none of it, except where noted in *Decisions*.

| ID | Component | Shows | Used by |
|---|---|---|---|
| C-01 | [Board](C-01-board.md) | a level's lines and points; the point targets; `full` and `miniature` | S-02; S-01 (in C-07) |
| C-02 | [Point](C-02-point.md) | a point as a flower bed: bud, open flower, wilted bud, "not here" | S-02; S-01 (in C-01 miniature) |
| C-03 | [Ladybug](C-03-ladybug.md) | a piece: resting, chosen, waiting, every travel, the celebration hop | S-02 |
| C-04 | [Reserve](C-04-reserve.md) | the branch with the pieces not yet played | S-02 |
| C-05 | [Control button](C-05-control-button.md) | back, hint, undo, start over | S-02 |
| C-06 | [Hint marker](C-06-hint-marker.md) | the pulsing ring and the hand | S-02 |
| C-07 | [Level card](C-07-level-card.md) | one level's picture on the level choice | S-01 |
| C-08 | [Win mark](C-08-win-mark.md) | the sunflower | S-01 (in C-07) |
| C-09 | [Reset control](C-09-reset-control.md) | the ⟳ and its hold ring | S-01 |

```mermaid
flowchart TD
    S01["S-01 Level choice"] --> C07["C-07 Level card"] --> C01m["C-01 Board (miniature)"] --> C02m["C-02 Point (miniature)"]
    C07 --> C08["C-08 Win mark"]
    S01 --> C09["C-09 Reset control"]
    S02["S-02 Level"] --> C01["C-01 Board"] --> C02["C-02 Point"]
    S02 --> C03["C-03 Ladybug"]
    S02 --> C04["C-04 Reserve"] --> C03
    S02 --> C05["C-05 Control button"]
    S02 --> C06["C-06 Hint marker"]
```

## Every element of every screen

### S-01 — Level choice

| Element (S-01) | Component |
|---|---|
| Grass background | one-off: a plain `grass` fill behind everything |
| The 4×2 / 2×4 grid and the reset strip | one-off: the screen's layout (S-01, *Layout*) |
| Level card, ×8 | C-07 |
| The board in miniature on each card: trails, small beds, closed buds | C-01 `miniature`, with C-02 `miniature` |
| Win mark (sunflower) | C-08 |
| Reset control ⟳ | C-09 |
| The hold ring (`resetting`) | C-09 |
| Page title "Pentalfa" | one-off: not on screen, only in the browser's tab list (R-39) |

### S-02 — Level

| Element (S-02) | Component |
|---|---|
| Grass background | one-off, as on S-01 |
| The columns or bars and the board area | one-off: the screen's layout (S-02, *Layout*) |
| Trail (a line), crossings | C-01 |
| Flower bed; bud; open flower; wilted bud; the "not here" shake and rim | C-02 |
| Ladybug on a bed, chosen, travelling, celebrating | C-03 |
| Footprints, dotted arc (its trace), hop shadow | C-03 |
| Branch and the waiting ladybugs | C-04, holding C-03 |
| Back, hint, undo, start over | C-05 |
| Hint ring and hint hand | C-06 |
| Falling petals of the celebration | one-off: ≈ 70 petals in four colours outlined in ink, falling slowly over the board area for the whole celebration; reduced motion: still, scattered, fading out with the end (S-02, `play-celebration`) |
| Page title | one-off, as on S-01 |

## Every component state appears on some screen

| Component | State | Screen state(s) |
|---|---|---|
| C-01 | `full` | every `play-*` state and overlay (S-02) |
| C-01 | `miniature` | `choice`, `mark-appearing`, `resetting` (S-01) |
| C-02 | `bud` | every `play-*` state; S-01 miniatures |
| C-02 | `flower` | `play-origin`, `hint-destination`, `hint-cancel`, `not-here` over `play-origin` |
| C-02 | `holding` | `play-under-way`, `play-stuck`, `play-celebration`, `moving` |
| C-02 | `origin` | `play-origin`, `hint-destination`, `hint-cancel` |
| C-02 | `wilted` | `play-stuck`, its first ≈ 2 s |
| C-02 | `not-here` | `not-here` |
| C-03 | `waiting` | `play-empty`, `play-origin`, `play-under-way`, `play-stuck` |
| C-03 | `resting` | `play-under-way`, `play-stuck`, `play-origin` after a move |
| C-03 | `chosen` | `play-origin`, `hint-destination`, `hint-cancel` |
| C-03 | `placing` | entering `play-origin` (`#s=placing-1`) |
| C-03 | `returning` | leaving `play-origin` (cancel, undo); undo and start over from `play-under-way` / `play-stuck` |
| C-03 | `changing` | `play-origin` → `play-origin` (change) |
| C-03 | `walking` | `moving`, levels 1–7 |
| C-03 | `hopping` | `moving`, level 8 |
| C-03 | `celebrating` | `play-celebration` |
| C-04 | `full` | `play-empty` |
| C-04 | `partial` | `play-origin`, `play-under-way`, `play-stuck` |
| C-04 | `empty` | `play-celebration`; `play-origin` with the last piece chosen; `moving` of the winning move |
| C-05 | `hidden` | undo and start over in `play-empty` and the first `play-origin`; all four in `play-celebration` |
| C-05 | `shown` | every `play-*` state but the celebration |
| C-05 | `swinging` | `play-stuck`, `hint-undo` over it |
| C-05 | `emphasised` | `play-stuck` with reduced motion |
| C-05 | `fading` | `moving` of the winning move (`#s=moving-win`) |
| C-06 | `absent` | every `play-*` state without a hint |
| C-06 | `move` | `hint-move` |
| C-06 | `destination` | `hint-destination` |
| C-06 | `cancel` | `hint-cancel` |
| C-06 | `undo` | `hint-undo` |
| C-07 | `unmarked` | `choice` |
| C-07 | `marked` | `choice`, `mark-appearing` |
| C-08 | `absent` | `choice` |
| C-08 | `appearing` | `mark-appearing`, first win |
| C-08 | `replaying` | `mark-appearing`, a marked level won again |
| C-08 | `shown` | `choice` |
| C-09 | `idle` | `choice`, `mark-appearing` |
| C-09 | `holding`, `emptying`, `completing` | `resetting` |

## Decisions taken in this stage

*Numbered C4-Q* to keep them apart from S3-Q* and flows Q*. Q1 and Q2 were answered by the user one
by one on 2026-11-30; for Q3–Q12 the user said, the same day, to take the recommendation in each
("vá com as suas recomendações em tudo"). Each is listed so none is a silent default.*

| # | Decision | Rejected | Where |
|---|---|---|---|
| C4-Q1 | Nine components; the trail is part of the Board, a move's trace part of the Ladybug. | Finer: Trail, Move trace and Icon as their own components; coarser: Point and Ladybug inside the Board, the Win mark inside the Level card. | this index |
| C4-Q2 | The level card's picture is the Board and the Point in a `miniature` variant. | A separate thumbnail component. | C-01, C-02, C-07 |
| C4-Q3 | The ladybug that leaves the branch is the last filled one (S-02 corrected: it said "the top ladybug"). | The first one in reading order. | C-03, C-04; S-02 |
| C4-Q4 | Placing a ladybug on an origin leaves no trace; the mockup's dotted arc on `placing-1` is removed. | Keeping the dotted arc for placing too. | C-03; S-02 and its mockup |
| C4-Q5 | The hint ring's radius is 38 px on a bud, 42 px on an open flower, 40 px on the chosen origin, 48 px on undo (S-02 corrected: it gave 38 px only). | 38 px everywhere (the ring would touch the flower's petals and the open wings). | C-06; S-02 |
| C4-Q6 | A hint appears and ends at once; from `hint-move` to `hint-destination` the hand glides straight in ≈ 0.3 s (at once with reduced motion). | Fading in and out; the hand jumping at once in every case. | C-06 |
| C4-Q7 | No pressed look on any control or card: the touch's own effect is the visible reaction within 100 ms (R-44). | A brief press-down on every touchable thing. | C-02, C-05, C-07, C-09 |
| C4-Q8 | A ladybug faces the top of the screen in a bed; turns to face the way it walks and back at landing; on the branch, as the mockup draws it. | Keeping the heading of its last walk. | C-03, C-04 |
| C4-Q9 | A swinging control pivots 60 px above its centre; its target stays the fixed 88×88 square, as does the enlarged one. | A target that swings and grows with the plate. | C-05 |
| C4-Q10 | The celebration wave starts at the winning point and walks the board's drawing along the trails, a single stroke on every board. | Starting at a fixed point of each board. | C-01, C-03 |
| C4-Q11 | Every flight back to the branch is an arc with the wings shut — cancel, undo, start over, and a ladybug turned back mid-travel (≈ 0.3 s; ≈ 0.4 s for start over). | Straight flights; wings open. | C-03 |
| C4-Q12 | Buttons carry their pt-BR names; no visible focus indicator is designed and a touch shows none (no focus ring, no tap highlight). | Designing a focus style for keyboard play, which is out (`scope.md`). | C-05, C-07, C-09 |

### Details this stage fills in

Small values stage 3 left implicit, taken as the natural continuation of what it set. Listed so the
user can object to any:

- An open flower closes back into a bud in ≈ 0.2 s, the reverse of opening (C-02).
- Wilting bends over in ≈ 0.4 s and straightens back in ≈ 0.4 s, within the ≈ 2 s (C-02).
- Footprints and the dotted arc fade in ≈ 0.2 s at landing; with reduced motion they stay ≈ 0.5 s
  and then go at once (C-03).
- With reduced motion the replaying sunflower fades to half opacity in ≈ 0.3 s and back in ≈ 0.3 s
  (C-08).
- The reset ring's "full for an instant" is at most ≈ 0.1 s (C-09).
- Celebrating ladybugs stay open-winged until the level choice appears (C-03).
- A travel under way when the screen rotates continues from the same fraction of its path (C-03).
- Over a swinging undo, the hint ring and hand stay still around its resting place (C-06).
- A ladybug turned back mid-travel by undo or start over loses its trace at once (C-03).
- A wilted bud cut short by undo, start over or back is a plain bud at once (C-02).
- After undo or start over, the bud is back in the bed at the touch, under the departing ladybug
  (C-02).
- The hint ring's radii are its size at rest; reduced motion draws it at its widest. The
  destination's ring goes from 38 to 42 px as its bud opens into a flower, ≈ 0.2 s (C-06).
- The wave's direction along the stroke is left to the build, the same at every win of a level
  (C-01).
- Arc heights — ≈ 35 px for flights to and from the branch, ≈ 95 px for the jump, ≈ 30 px for the
  reduced-motion jump — and the start-over plate as an 80 px rounded square inside its 88 px
  target, as the stage-3 mockup draws them (C-03, C-05).
- The miniature trail is half the miniature bed radius, 3 to 6 px, and the branch `#8A6136` 8 px,
  as the stage-3 mockups draw them (C-01, C-04).

## The closed device-test items

Items 1–3 of `requirements.md`, *Open questions*, once deferred to a school-tablet test and closed
on 2026-12-01; none of them changes these documents:

- **Item 1 (Chrome version):** every reduced-motion version here relies on
  `prefers-reduced-motion`, native from Chrome 74 (R-05, R-38). R-05's floor is final since
  2026-12-01, so nothing here needs a fallback.
- **Item 2 (full screen granted — yes, in the emulator):** C-01's `full` fit, C-04's slots and
  C-07's size are specified for 960×600 and 960×470 (and both portraits) alike, so nothing changes
  with the answer.
- **Item 3 (system back — R-48 changed):** no component handles the system back button; it is
  screen behaviour (R-48, F-09).

## To check in the build

- In portrait the ninth slot of the branch (x 356) puts its ladybug at the branch's end: about
  x 366.5 against the branch's x 368 at W = 600, plus its round cap, as in the mockup (C-04).
  *Checked in increment 1 (2026-12-01): `visual-critic` saw it whole on the branch, not a defect.*
- Without the dotted arc, the still frame `placing-1` does not show where the ladybug is flying
  (blind `visual-critic` pass, 2026-11-30); judged with the move's readability on the first
  animated increment, with S-02's deferred open question.

## Open questions

*(none)*
