# F-10 — Reset for the next child

**Satisfies:** R-18, R-19
**Actor:** the teacher (a child may find it too). **Trigger:** the tablet passes to another child;
the teacher holds the reset control on the level choice (`product.md`, *Preparing the tablets*,
step 3).

The reset control exists only on the level choice (R-19). From inside a level, the teacher first
leaves it (F-09); the level's moves are discarded anyway.

## Flowchart

```mermaid
flowchart TD
    choice(["choice"]) --> a["1 finger lands on the reset control"]
    a --> r(["resetting: indicator fills"])
    r --> b{"2 before 3 s?"}
    b -->|"finger lifts, touch cancelled, or page out of sight"| e["indicator empties, nothing changes"] --> choice
    b -->|"held 3 s"| c["3 every mark cleared"] --> fresh(["choice: as on first open"])
```

## Steps

1. A finger lands on the reset control. A circular indicator around it starts filling
   (`resetting`). While that finger is down, every other touch is ignored (R-40) — the level
   pictures cannot be opened during the hold.
2. **Before 3 seconds:**
   - **The finger lifts** — a tap, or a hold given up → the indicator empties and nothing
     changes (R-18). End: `choice`, marks as they were.
   - **The browser cancels the touch** (a rotation, the system interrupting) → treated as a lift:
     nothing changes.
   - **The page goes out of sight** (screen off, home button — F-11) → the hold is cancelled as
     if the finger lifted; nothing is reset (Q16).
   - Sliding the finger while holding, even off the control, changes nothing: the hold counts
     where it landed and goes on until the finger lifts (Q10, from Q5).
3. **Held for 3 seconds:** the indicator completes and every win mark is cleared. The game is as
   on first open (R-17): the level choice, no marks, no level in progress. End: `choice`.

With no marks, a full hold looks the same and changes nothing visible. The same fresh start is
also reached by reloading or reopening the file (F-02, F-11), which needs the browser's bars or
the Files app and so is the teacher's fallback, not the intended way.

## Screen states

`choice`, `resetting`.

## Open questions

*(none)*
