# F-06 — Undo and start over

**Satisfies:** R-20, R-21
**Actor:** the child. **Trigger:** the child touches the undo or the start-over control.

Both controls are available only while at least one move has been made, and never during the
celebration (R-20, R-21, R-27). In `play-empty` — and in `play-origin` before the first move —
neither is offered: the only way back is touching the chosen origin again (R-11, F-04 step 4).
The two are told apart by shape (R-22, stage 3).

## Flowchart

```mermaid
flowchart TD
    s(["play-under-way / play-origin / play-stuck, ≥ 1 move"]) --> a{"1 which control?"}
    a -->|"undo"| o{"2 origin chosen?"}
    o -->|"yes"| c["3 only the choice is cancelled"] --> under(["play-under-way"])
    o -->|"no"| u["4 last move taken back"] --> m{"moves left?"}
    m -->|"yes"| under2(["play-under-way"])
    m -->|"no"| empty(["play-empty"])
    a -->|"start over"| r["5 board emptied, reserve full"] --> empty
```

## Steps

1. The child touches undo or start over.
2. **Undo, is an origin chosen?**
   - **Yes** → step 3.
   - **No** → step 4.
3. **Undo with an origin chosen** cancels only that choice, as touching the origin again would
   (R-11, R-20): the piece goes back to the reserve and the lights go out. The state is
   unchanged (`play-under-way`). (A stuck state never has an origin chosen: F-04 step 1.)
4. **Undo with no origin chosen** takes back the last move: its destination becomes free and the
   reserve gains one piece (R-20). If moves remain → `play-under-way`; if that was the only move →
   `play-empty`, and undo and start over are no longer offered. Undo can be used again and
   again, back to the empty board. Undoing from `play-stuck` ends the stuck attention (R-26): the
   state is no longer stuck.
5. **Start over** empties the board, clears any chosen origin and fills the reserve, in one touch
   (R-21) → `play-empty`. It also ends the stuck attention.

Any hint showing ends at the touch (F-05). Neither control changes the win marks (R-16).

## Screen states

`play-under-way`, `play-origin`, `play-stuck`, `play-empty`.

## Open questions

*(none)*
