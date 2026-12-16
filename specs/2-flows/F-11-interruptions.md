# F-11 — Interrupted, reopened, rotated

**Satisfies:** R-07, R-17, R-42, R-48
**Actor:** either. **Trigger:** something outside the game's controls happens, in any state: the
tablet is rotated; full screen is left; the screen turns off; the child or teacher leaves Chrome;
the file is reloaded or reopened.

## Flowchart

```mermaid
flowchart TD
    any(["any state"]) --> a{"1 what happens?"}
    a -->|"rotation"| rot["2 layout changes only"] --> same(["the same state"])
    a -->|"full screen left"| fs["3 bars return, play goes on"] --> same
    same -->|"next touch, if not in full screen"| ask["asks for full screen, then acts"] --> same2(["state the touch leads to"])
    a -->|"screen off, home, another app"| out(["outside"])
    out --> b{"4 when Chrome comes back"}
    b -->|"page kept"| same
    b -->|"page kept, celebration was playing"| f08(["F-08 step 3: choice + mark-appearing"])
    b -->|"page reloaded"| f02(["F-02: choice, no marks"])
    b -->|"page gone"| reopen["teacher reopens the file"] --> f02
    a -->|"reload or reopen the file"| f02
```

## Steps

1. Something happens from outside the game.
2. **Rotation** (R-07), at any moment. Only the layout changes. Everything else stays exactly as
   it was: the state, the chosen origin and its lit destinations, a hint showing, the stuck
   attention, the reserve, the marks, the celebration and its time left. A reset hold whose touch
   the browser cancels ends as if the finger lifted (F-10 step 2). End: the same state.
3. **Full screen is left** — a system gesture, or the system back button in full screen (F-09
   step 3). (Leaving full screen because the page went out of sight is step 4.) The browser's
   bars come back; play goes on unchanged
   (R-42). The next touch asks for full screen again and acts as it normally would (Q4). End: the
   same state, then wherever that touch leads.
4. **The page goes out of sight** — screen off, the home button, another app (possible on a
   tablet that is not pinned, Android 4.4, R-48; the screen can go off on any tablet). The person
   is `outside`. When Chrome comes back to the front, one of three things has happened, decided by
   Android and Chrome, not by the game:
   - **The page was kept** → the game is exactly as it was left: the same state, the same marks,
     out of full screen (step 3). If a celebration was playing, it is over: the level choice
     shows, with the won level's mark animating (F-08 step 3) (Q13). A reset hold under way
     when the page went out of sight was cancelled, nothing reset (F-10, Q16).
   - **The page was reloaded** (Chrome discards background tabs on low-memory tablets) → F-02: the
     level choice, no marks (R-17). Whatever was in progress is lost; that is accepted by R-17.
   - **The page is gone** (the tab was closed, Chrome was left from the Files app, or a system
     back press found the game unarmed — F-09, R-48) → the teacher opens the file again from the
     Files app (on a pinned tablet, after unpinning Chrome) → F-02.
5. **The file is reloaded or reopened** by anyone, at any time → F-02: always the same start, the
   level choice with no marks and no level in progress (R-17). Nothing is stored, so nothing
   comes back (R-17). A system back press right after a reload, before any touch, does nothing:
   the screen stays on the level choice and the page stays open (R-48).

## Screen states

Any state (rotation and full screen apply to all), `outside`, `loading`, `choice` (via F-02).

## Open questions

*(none)*
