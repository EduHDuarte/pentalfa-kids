# Increment 5 — The tablet: verification log

Date: 2026-12-08. Build: `game/dist/pentalfa.html`, 42,883 bytes, SHA-256
`94f23f9c24bde8af4f0eb7116c5a1c86d44ab4fe873603b4f1052d426e575164`. Plan: `specs/5-architecture/plan.md`,
§ 5. Methods: `specs/5-architecture/verification.md`.

What the user sees:
- **Reset:** holding the reset control on the level choice fills a ring in 3 s, and then every
  sunflower goes. A shorter hold empties the ring and changes nothing, and so does a tap.
- **Full screen:** the first touch that lifts goes full screen. After the system back leaves full
  screen, the next touch goes full screen again, and the touch still acts.
- **The system back:**
  - in a level, it returns to the level choice;
  - on the level choice, it is absorbed once;
  - during the celebration, it is absorbed, and the celebration ends normally.
- **One finger:** a second finger, or a resting palm, is ignored while one finger is down.
- **No browser gestures:** no zoom, pull-to-refresh, text selection or long-press menu.
- **Rotation:** turning the tablet in the middle of a move, a hint, a celebration, a sunflower
  appearing or a reset hold keeps everything.
- **Hidden:** leaving the page (home, another app) cancels a reset hold. Coming back during a
  celebration shows the level choice with the new sunflower (F-11).

## Summary

| Check | Requirement | Result |
|---|---|---|
| Unit tests (`npm test`) | U: R-18, R-40, R-42, R-48, F-09–F-11, C-09; the pointer filter's merge of `pointerup` and `touchend` | **pass**, 159/159 |
| Tool tests (`python3 -m pytest tests/`) | | **pass**, 65/65 |
| Browser tests (`python3 -m pytest game/test/browser`), Google Chrome | B: all of increments 1–5, incl. `test_tablet.py` and `test_r37_reset_hold_and_empty` | **pass**, 111/111 |
| Build | S: R-05 (2), R-46 | **pass**: target `chrome74`, deny-list clean, 42,883 bytes |
| Script C1 in Chromium 74 (HeadlessChrome/74.0.3729.0) | C: R-05, and the lift (R-42) | **pass**: 57/57 scenarios, no exception, no console error, no request; the lift check passes (below); 76 screenshots match desktop, worst 3 px after erosion; 52 skipped as timing dependent |
| Performance, 6× CPU throttle | P: R-44, R-45, R-47 | **pass**: R-44 worst 40 ms (Event Timing, all levels); R-45 moves ≥ 59 fps, celebration L8 and the hint's pulse and glide 60 fps; 20× rapid win correct; R-47 worst 348 ms, median 126 ms (`increment-5/perf.json`) |
| R-37 at 60 Hz | B | **pass**: 0 flashes per second on the reset ring's fill and emptying, as on every earlier animation (`increment-5/r37.json`) |
| R-38, reduced motion | B | **pass**: the reset ring is the same with reduced motion (C-09) |
| Script E3 on the emulator | R-07, R-41, R-42 | **pass**; the pinch was run by the user (below) |
| Script E5 on the emulator | R-48, pinned | **pass**. Runs 1–3 were on earlier builds; run 4, on this build, re-tested the one failure they found, the stall (below) |
| R-18 on the emulator | R-18 | **pass**: a tap and a 1.5 s hold leave the marks; a 3.5 s hold clears them at about 3 s |
| `spec-reviewer` | | fixed, each with a test: a reused pointer id swallowed every second lift; `touchcancel` lifted as a plain lift; a stray `popstate` while unarmed left a level; a finger that landed while loading left the sound locked; the 50 ms `completing` frame could be skipped; a hold during `completing` cancelled the clear; `shown` acted without a `hidden` before it. Recorded in ADR 0004 |
| `visual-critic` on the reset ring and the tablet shots | V | the reset ring reads faint, which C-09 sets (below). Separately, emulator run 1 caught two stale compositor frames after a rotation back: the page state was right, and a screenshot a few seconds later was too |
| R-15: an adult who has not seen the game | H | **pending: the user** (from increment 4) |

The emulator is the AVD `pentalfa-probe`: Android 16, Chrome 133, headless, real `adb` input.
Its four runs are in `increment-5/emulator/notes.md`, with their screenshots.

## Pinch: run by the user

`adb` gives one finger only, so the emulator runs could not pinch. The user pinched by hand on
2026-12-09, in the windowed emulator (`pentalfa-probe`, Chrome 133, this build, hash checked on
the device), with ⌘-drag, on the level choice and in a level: no zoom, and the game unchanged.
The desktop browser test checks what stops it (`touch-action: none`, the viewport meta), and the
game ignores a second finger (R-40).

## The stall after the system back during the celebration

**Found** on the emulator (run 2): after a system back during the celebration, the picture froze
mid-celebration in 2 of 5 tries. The model had already moved on, and any touch redrew it.
It could not be reproduced in desktop Chrome.

**First fix (run 3, not enough):** the loop always reschedules, and a watchdog asks for a new
frame. It still froze in 1 of 8 tries, for about 16 s, until the next touch. The page was alive
and answering DevTools, but the browser had stopped delivering frame callbacks. A watchdog that
only asks for another frame waits on the same dead callback.

**Fix:** while the loop should run and no frame has come for 0.5 s with the page in sight, a
250 ms timer runs the loop itself (ADR 0004).
- A browser test drops every frame callback after the back. It failed on the first fix and
  passes on this one.
- Run 4 on the emulator, on this build: 0 stalls in 12 tries, the choice showing 0.5–1.4 s
  after the back. No error and no console message.

The stall was intermittent, so 12 clean tries are strong but not certain evidence: at run 3's
rate, they would still happen by chance about 1 time in 5. Final verification (increment 6) runs
E5 again.

## C1: the lift's full-screen request

Headless Chromium 74 has no screen to go full on, and refuses every request in the end. So C1
checks the order and the activation, not the result:
- the lift makes the history entry first;
- the request then comes with the touch's user activation still live
  (`navigator.userActivation.isActive`);
- once that activation has lapsed, the same request is made again as a control, at
  `isActive` false.

Under Rosetta the activation lasts about 5 s, so C1 polls for it to lapse rather than waiting a
fixed time. The emulator shows the request granted (E3).

## For the user: points the specs set

These are not build defects. Changing either reopens stage 3 or 4 (rule 4).

1. **The reset ring is faint.** Its track is light, and the 8 px ring reads as thin on the
   tablet (C-09: its colours and width). An adult sees it filling; whether it holds a child's
   eye is open.
2. **"Out of full screen" is reached only by the system back.** Every touch asks for full screen
   again (R-42), so E5's out-of-full-screen and in-full-screen variants are the same sequence
   (ADR 0004). This is as specified, recorded here for clarity.

## Decisions

See `docs/adr/0004-tablet-details.md`.
