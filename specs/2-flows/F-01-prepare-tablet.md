# F-01 — Prepare a tablet

**Satisfies:** R-01, R-03, R-05, R-48
**Actor:** the teacher. **Trigger:** a tablet is to be used with the game for the first time.
Once per tablet; afterwards each session starts at F-02.

The steps are `product.md`, *Preparing the tablets*, steps 1–2, with every branch carried to an
end. The game itself does nothing in this flow but load.

## Flowchart

```mermaid
flowchart TD
    a["1 copy the file to the tablet"] --> b["2 open it from the Files app (Android 4.4: file manager or file:// address)"]
    b --> c{"3 which app opens it?"}
    c -->|"Chrome"| d{"4 does the game run?"}
    c -->|"HTML Viewer or another app"| dead1(["dead-page"])
    dead1 --> b2["back to step 2, choose Chrome"] --> b
    d -->|"yes"| choice(["choice"])
    choice --> n["touch an empty spot; dismiss a full-screen notice if shown"]
    d -->|"no: Chrome below 74"| dead2(["dead-page"])
    dead2 --> stop["tablet outside the target (R-05)"]
    n --> e{"5 Android 5.0 or later?"}
    e -->|"yes"| f["6 pin Chrome with the game open"] --> pinned(["choice, pinned"])
    e -->|"no: Android 4.4"| unpinned(["choice, not pinned"])
```

## Steps

1. The teacher copies the single game file (R-01) to the tablet's storage. Nothing is installed
   (R-03).
2. The teacher opens the file from the Files app. On Android 4.4, which has no Files app of its
   own, the teacher opens it with the tablet's file manager or types its `file://` address in
   Chrome (`product.md`, step 1; untested, R-05).
3. Android may ask which app to use.
   - **Chrome** → step 4.
   - **"HTML Viewer"** or any other app → the page shows without the game running (`dead-page`;
     `product.md`, step 1: the HTML Viewer has JavaScript off). Nothing specific is shown (Q8).
     The teacher goes back to step 2 and chooses Chrome.
4. Chrome loads the file (`loading`, F-02).
   - **The game runs** → the level choice appears (`choice`). The teacher touches an empty spot of
     it once; if Android shows a notice about full screen (the first time, on the emulated Android
     16), the teacher dismisses it (`product.md`, step 1; R-42) → step 5.
   - **The game does not run** → `dead-page`. The only expected cause is a Chrome below 74
     (R-05); any other cause takes the same path, since nothing specific is shown either way
     (Q8). A tablet whose Chrome is below 74 is outside the target (R-05, final since
     2026-12-01): the game makes no fallback for it, and the flow ends here for that tablet.
5. Does the tablet have app pinning (Android 5.0 or later, R-48)?
   - **Yes** → step 6.
   - **No (Android 4.4)** → the tablet stays usable but not pinned: the child can leave the game
     with the system home or back buttons (accepted by R-48; what follows is F-11). End:
     `choice`, not pinned.
6. The teacher turns on app pinning in Android's settings and pins Chrome with the game open
   (`product.md`, step 2). End: `choice`, pinned. From here the system home button cannot leave
   Chrome; the system back button is absorbed by the game as far as the browser allows (R-48,
   F-09).

## Screen states

`loading`, `dead-page`, `choice`.

## Open questions

*(none)*
