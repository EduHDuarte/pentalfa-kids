# F-04 — Make a move

**Satisfies:** R-09, R-10, R-11, R-12, R-13, R-29, R-43
**Actor:** the child. **Trigger:** a level is open, outside the celebration (`play-empty`,
`play-under-way`, `play-stuck` or `play-origin`), and the child touches a point.

A move takes two touches (R-09): a free point that becomes the **chosen origin**, then a lit
destination. Only the second touch changes the state. Below, a free point **has an exit** when at
least one free point is reachable from it under the level's rule (`rules.md`); reachability is
symmetric under both rules, so a point reachable from the chosen origin is always a destination,
never a change.

## Flowchart

```mermaid
flowchart TD
    noorig(["play-empty / play-under-way / play-stuck"]) --> a{"1 touched point?"}
    a -->|"free, has an exit"| place["2 piece leaves the reserve, sits on it"] --> orig(["play-origin: destinations lit"])
    a -->|"free, no exit"| nh1(["not-here"]) --> noorig
    a -->|"occupied"| nh1
    orig --> b{"3 touched point?"}
    b -->|"a lit destination"| mv(["moving"])
    b -->|"the chosen origin"| cancel["4 piece back to the reserve"] --> noorig
    b -->|"another free point with an exit"| change["5 piece moves its choice there"] --> orig
    b -->|"free, no exit"| nh2(["not-here, origin kept"]) --> orig
    b -->|"occupied"| nh2
    mv --> c{"6 new state?"}
    c -->|"N−1 occupied"| f08(["F-08: play-celebration"])
    c -->|"no playable point"| f07(["F-07: play-stuck"])
    c -->|"otherwise"| under(["play-under-way"])
```

Touches on controls are other flows: hint F-05, undo and start over F-06, back F-09. Touching
the reserve, a line or the background does nothing (R-10: the reserve is never touched to play;
R-43).

## Steps

1. **No origin chosen.** The child touches a point.
   - **A free point that has an exit** → step 2.
   - **A free point with no exit** (R-13) or **an occupied point** (R-43) → the point shakes
     gently and the "not here" sound plays (`not-here`). Nothing else changes. On the empty
     board every point has an exit, so this cannot happen there.
   - In `play-stuck` no free point has an exit: every touch on a point is a "not here" (F-07).
2. **Choosing the origin** (R-10). A piece visibly leaves the reserve — one piece fewer — and
   sits on the touched point, the chosen origin. Every free point reachable from it lights up,
   and no other (R-29): on levels 1–7 its free neighbours along the lines; on level 8 the free
   points two steps away, over one point. The state has not changed (`play-origin`).
3. **Origin chosen.** The child touches a point.
   - **A lit destination** → step 6.
   - **The chosen origin** → step 4.
   - **Another free point that has an exit** → step 5.
   - **A free point with no exit**, or **an occupied point** → `not-here` on the touched point;
     the chosen origin and its lit destinations stay as they were (R-13, R-43).
4. **Cancel** (R-11). The piece goes back to the reserve; the lights go out. The board and the
   reserve are exactly as before step 2 (`play-empty` or `play-under-way`).
5. **Change** (R-12). The piece leaves the old point, which is free again, and sits on the newly
   touched point; the old lights go out and the new origin's destinations light up
   (`play-origin`). The reserve does not change.
6. **The move** (R-09, R-10). The touched destination becomes occupied at once; the piece is seen
   travelling there from the chosen origin along the line (`moving`) — through crossings on the
   stars, over the jumped point on level 8 — with the move sound (R-23). The origin is free again,
   the lights go out, the reserve does not change. Then, by the new state:
   - **N−1 points occupied** → win, F-08.
   - **No playable point** → stuck, F-07.
   - **Otherwise** → `play-under-way`. If the move doomed the state, nothing shows it (R-29): the
     child finds out by getting stuck, or by asking for a hint (F-05).

A touch made while the piece is still travelling, or while a point shakes, acts at once on the
state already reached (index, *Animations never hold the state*).

## Screen states

`play-empty`, `play-under-way`, `play-stuck`, `play-origin`, `moving`, `not-here`,
`play-celebration` (via F-08).

## Open questions

*(none)*
