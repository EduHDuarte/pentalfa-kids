# 0005 — Details recorded in the final verification

**Date:** 2026-12-09 · **Increment:** 6 (final verification) · **Changes a spec:** no

The final review of `game/` against the specs found these details, which no earlier ADR named.
None changes a decision upstream. The items that do touch a spec were raised with the user, and
are listed in `game/verification/increment-6.md`.

| Detail | Decided | Why |
|---|---|---|
| Test hooks in the player's file | `data-sounds`, `data-audio` (main.js), `data-busy` (the loop), `data-error` (the last page error's message), alongside ADR 0003's `data-hint`, `data-ring`, `data-hint-origin`, `data-hand` and ADR 0004's `data-reset`, `data-reset-fill` | the browser tests, C1 and the emulator runs read state through them (verification.md, B, C, E); they are attributes, never drawn, and no assistive technology reads them; `data-error` carries the browser's message, which is English, but never reaches the screen or an accessible name |
| `WAITING` in two modules | `motion.js` and `view/ladybug.js` each define the waiting ladybug's pose; both must stay equal | ADR 0001 names the view's; unifying them changes code without changing behaviour and is left for the next change to either module |
| `unlanded` lifts | a lift whose pointer the filter did not see land, when no pointer is active: a finger down before the game listened, or a resting second finger lifting after the first finger's touch has ended | both only unlock the sound (ADR 0004); neither may arm, ask for full screen or act (R-40, R-42) |
| `r37.json` | each run of the R-37 tests merges its entries into the increment's file | the series are recorded by several test files and runs |
