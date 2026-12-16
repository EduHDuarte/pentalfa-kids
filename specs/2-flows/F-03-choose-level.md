# F-03 — Choose a level

**Satisfies:** R-14, R-16
**Actor:** the child. **Trigger:** the level choice is on screen (`choice`, with or without
`mark-appearing`).

## Flowchart

```mermaid
flowchart TD
    choice(["choice"]) --> a{"1 what does the child touch?"}
    a -->|"a level picture, marked or not"| b["2 that level opens, empty"] --> empty(["play-empty"])
    a -->|"the reset control"| f10(["F-10: resetting"])
    a -->|"anything else"| choice
```

## Steps

1. The child sees the eight level pictures, each a drawing of its board (R-15), in the order of
   `levels.md`, all available (R-14). The levels won this session carry a mark (R-16). If the
   child has just won a level, its mark is still animating (`mark-appearing`, F-08); touching
   during that animation works the same.
   - **A level picture** → step 2.
   - **The reset control** → F-10.
   - **Anything else** → nothing happens (`choice`).
2. One touch opens that level, every time from the empty board: no piece placed, the reserve
   full with N−1 pieces (`play-empty`). A marked level opens exactly like an unmarked one and can
   be played again; its mark stays whatever happens in the level. Nothing about a level is
   locked or carried over from a previous visit (R-28: leaving discards the moves).

## Screen states

`choice`, `mark-appearing`, `play-empty`, `resetting` (via F-10).

## Open questions

*(none)*
