# F-07 — Get stuck

**Satisfies:** R-26
**Actor:** the child. **Trigger:** a move (F-04 step 6) leaves a state with no playable point
that is not a win (`rules.md`, *Stuck*). Not possible on level 2, the triangle, which no game can
lose (`levels.md`).

## Flowchart

```mermaid
flowchart TD
    a["1 the move lands"] --> b["2 stuck sound; free points shown unreachable"]
    b --> st(["play-stuck: undo and start over draw attention"])
    st --> c{"3 next touch"}
    c -->|"undo"| f06u(["F-06 step 4: play-under-way"])
    c -->|"start over"| f06r(["F-06 step 5: play-empty"])
    c -->|"back"| f09(["F-09: choice"])
    c -->|"hint"| f05(["F-05: hint-undo"]) --> st
    c -->|"any point"| nh(["not-here"]) --> st
    c -->|"nothing"| st
```

## Steps

1. The piece of the last move lands (`moving`, F-04).
2. The stuck sound plays (R-23). The free points left are briefly highlighted as unreachable.
   The board stays fully visible: nothing covers it (R-26). How long the highlight lasts is
   stage 3's.
3. The undo and start-over controls draw attention (`play-stuck`) and keep doing so until undo,
   start over or back is used (R-26). Waiting changes nothing (R-36). The next touch:
   - **Undo** → F-06 step 4: the last move is taken back; the state is no longer stuck.
   - **Start over** → F-06 step 5.
   - **Back** (or the system back button) → F-09.
   - **Hint** → `hint-undo` (R-31, F-05); the stuck attention continues.
   - **Any point** → every free point has no exit and every other point is occupied: `not-here`
     (R-43), still stuck.
   - **Anywhere else** → nothing.

Example (R-26's check): on level 1, the line, occupy the middle point, then an end point, then
the point next to the middle on the other side; the two free points left have no free origin
(`tools/boards.py`, `is_stuck`, verified 2026-11-30).

## Screen states

`moving`, `play-stuck`, `hint-undo`, `not-here`, `play-under-way`, `play-empty`, `choice` (via
F-09).

## Open questions

*(none)*
