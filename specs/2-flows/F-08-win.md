# F-08 — Win

**Satisfies:** R-16, R-27
**Actor:** the child. **Trigger:** a move (F-04 step 6) leaves N−1 points occupied.

## Flowchart

```mermaid
flowchart TD
    a["1 the winning move lands"] --> cel(["play-celebration: ≤ 3 s, win sound"])
    cel -->|"any touch, back, rotation"| cel
    cel --> b["2 back to the level choice by itself"]
    b --> c{"3 level already marked?"}
    c -->|"no"| new(["choice + mark-appearing: new mark"])
    c -->|"yes"| again(["choice + mark-appearing: mark animates again"])
    new --> f03(["F-03"])
    again --> f03
```

## Steps

1. The state is a win from the winning touch on, so touches while that piece is still travelling
   already do nothing, and no finger that lifts from then on — the winning touch's own, or
   another during the travel — asks for full screen (Q14, Q18). The
   piece lands (`moving`, F-04); the celebration's at most 3 seconds count from that landing
   (Q17). The celebration plays on the board
   itself, with the win sound (R-23), for at most 3 seconds (`play-celebration`). No in-level
   control is shown — no undo, start over, back or hint (R-27). Every touch does nothing and does
   not ask for full screen (R-42 as amended — Q11); the game absorbs the system back button too
   (R-48 as amended — Q9). A rotation changes only the layout; the
   celebration keeps its time (R-07). Nothing flashes more than 3 times per second (R-37); with
   reduced motion it has no large movement (R-38).
2. When the celebration ends, the game returns by itself to the level choice — the only thing
   in the game that happens without a touch (R-36). The level's moves are not kept: opening it
   again starts from the empty board (F-03).
3. On the level choice, that level's picture:
   - **was not marked** → its mark appears with an animation (R-16, R-27);
   - **was already marked** this session → its mark animates again, the same way (Q6). Every win
     ends the same.
   (`choice` with `mark-appearing`.) Touches during the animation act at once (F-03). When all
   eight levels are marked, nothing more happens (Q7). The marks last until the reset (F-10) or
   until the file is reloaded or reopened (F-11).

## Screen states

`moving`, `play-celebration`, `choice`, `mark-appearing`.

## Open questions

*(none)*
