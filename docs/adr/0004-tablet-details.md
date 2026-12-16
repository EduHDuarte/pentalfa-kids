# 0004 — Details of the tablet increment the specs leave open

**Date:** 2026-12-08 · **Increment:** 5 (the tablet) · **Changes a spec:** no

R-18, R-40–R-42, R-48, F-09–F-11, C-09 and architecture.md (*Input and the browser*) set the
reset hold, one finger, full screen, the system back and visibility. The build decided these
details, which those specs leave open. None changes a decision upstream.

| Detail | Decided | Why |
|---|---|---|
| How long `completing` lasts | 50 ms, then the ring and every mark go | C-09: "one frame suffices, no more than ≈ 0.1 s"; a fixed time keeps it testable without depending on the frame rate |
| Where a hold ends | the shell ends a hold through `lift` (lifted or cancelled) and `hidden`; `holdEnd` is accepted as well | the lift already carries "cancelled"; one path for every end of a touch |
| `shown` with a win in progress | the level choice shows at once with the mark appearing from `shown`, whether the celebration was playing or the winning ladybug was still travelling | F-11 step 4: "if a celebration was playing, it is over"; the travel is part of the win (R-42, R-27) |
| "While loading" (R-42) | no state in the model: the listeners attach after the first draw, so a finger that landed while loading is one the game never saw land (next row) | the file loads in one synchronous script |
| `touchcancel` | merged like `touchend`, and it lifts *cancelled* | a cancelled touch ends with either; the pointer id keeps it to one lift; cancelled, it neither arms nor asks (R-42) |
| A finger that landed before the game listened | its lift is `unlanded`: it unlocks the sound and does nothing else | architecture.md: no first touch made while loading may leave the sound locked; "not while loading" for arming and full screen (R-42) |
| An unarmed system back | no effect | architecture.md: "at start-up any `history.state` left by a reload is ignored". An unarmed `popstate` can only come from such an entry, so the game ignores it rather than leaving a level |
| `shown` | acts only after a `hidden` the game saw | F-11 step 4 is about coming back from out of sight; a stray visibility event must not cut a celebration short |
| A hold during `completing` | ignored | the 50 ms of a full ring must end in the clear (C-09) |
| `holdEnd` | kept in the event list (architecture.md), and handled; the shell sends `lift` and `hidden` instead | it is in the approved list of events |
| C1's full-screen check | the lift makes the history entry, then the request, with `navigator.userActivation.isActive` true at that moment. Once that activation has lapsed (C1 polls for it: about 5 s under Rosetta), the same request is made at `isActive` false, as a control | headless Chromium 74 has no screen to go full on, so it refuses both requests in the end. The proof that the lift passes the activation check is the activation itself at the request; the emulator shows the request granted (E3) |
| Frame callbacks that stop | while the loop should run and no frame has come for 0.5 s with the page in sight, a 250 ms timer runs the loop instead | seen on the emulator after a system back during the celebration: no frame callback until the next touch, which froze the game; architecture.md's one loop stays, and the timer only stands in for missing frames |

## Seen on the emulator (E5), as R-48 describes

Out of full screen "after a tap" cannot be reached by touch, because every touch asks for full
screen again (R-42). So E5's out-of-full-screen and in-full-screen variants are the same
sequence: the first press leaves full screen, the next acts. The celebration case was run truly
out of full screen, because the winning touch asks for nothing.
