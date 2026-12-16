# Increment 6 — Final verification: verification log

Date: 2026-12-09. Build: `game/dist/pentalfa.html`, 42,912 bytes, SHA-256
`bcd0eb1b894566b32a71b97ba44cc7f975a9b239c31da8c858c6990b378c93b4`. Plan: `specs/5-architecture/plan.md`,
§ 6. Methods: `specs/5-architecture/verification.md`.

What the user sees: the finished file, and this log with every requirement's verdict.

## What the final verification found and changed

1. **A freeze during a move (emulator, E5 repeats on build `94f23f9c`).**
   - What happened: in 1 of 13 level plays, the picture stopped at the start of a move and stayed until the next touch. `data-busy` was absent, so the game loop had stopped while the animation was unfinished.
   - Cause: in `motion.js`, a flight whose start was still ahead did not count as playing. A `requestAnimationFrame` timestamp is the frame's start, which can come before the touch handled in that frame. Undo's and start over's flights also start after their touch.
   - Fix: any flight not yet over keeps the loop running.
   - Test: a unit test fails without the fix and passes with it.
   - On the fixed build:
     - 16 back-during-celebration tries: no freeze;
     - 40 quick moves on level 8 with undo and start over: no freeze;
     - E1 in full: every level won.
   - Increment 5's celebration-back stall was probably this too. Its timer fallback stays.
2. **Checks weaker than `verification.md` describes,** found by `spec-reviewer` and now closed (all pass):
   - **R-36 U:** seven waiting states, the whole model compared after five minutes, and no effect.
   - **R-35:** the filter set now includes stuck, the cancel hint, the celebration, the choice with a sunflower and the reset ring.
   - **R-29 B:** every point of every level.
   - **R-33 B and R-19 B:** every in-level state (empty, origin, under way, hint, celebration, stuck) at the four viewports, on levels 1, 5 and 8.
   - **R-37 B:** in addition, the walk on levels 1–7, cancel, change, undo, start over, the cancel hint and the sunflower replay. 20 animations in all, 0 flashes (`increment-6/r37.json`).
   - **R-41 B:** `-webkit-touch-callout: none` in the built file.
3. **Recorded without changing a spec:** ADR 0005 (test hooks, a duplicated pose constant, what `unlanded` covers, how `r37.json` is written).

## Summary

| Check | Result |
|---|---|
| Unit tests (`npm test`, U and F) | **pass**, 160/160 |
| Tool tests (`python3 -m pytest tests/`) | **pass**, 65/65 |
| Browser tests, Google Chrome 158 (B) | **pass**, 126/126 |
| Build (S) | **pass**: target `chrome74`, deny-list clean, 42,912 bytes |
| C1, HeadlessChrome/74.0.3729.0 | **pass**: 57/57 scenarios at the four viewports, no exception, no console error, no request; the lift check passes (see *For the user*, item 1); 76 screenshots match desktop, worst 0 px after erosion, 52 skipped as timing dependent. C1's shots carry the Mac display's colour profile, which changed with a second display; `compare_shots.py` now converts them to sRGB first |
| Performance, 6× (P) | **pass** (run alone; a run beside the emulator timed out waiting for the page to settle): R-44 worst 40 ms on all levels; R-45 moves ≥ 59 fps, celebration L8 and the hint's pulse and glide 60 fps, the 20× rapid win correct; R-47 worst 344 ms, median 126 ms (`increment-6/perf.json`) |
| E1 (R-01, R-02, R-05) | **pass**: airplane mode, `content://`, Chrome 133; levels 1–8 won, with undo and start over; level 1 to stuck. Run on the final build |
| E2 (R-03) | **pass**: a new AVD, Chrome's first run skipped without an account, level 1 won. Run on `94f23f9c` |
| E3 (R-07, R-41, R-42) | **pass**: gestures, full screen, rotation mid-level, mid-move, mid-celebration and mid-mark, on `94f23f9c`. Pinch run by the user, on `94f23f9c` (`increment-5.md`) |
| E4 (R-24, R-38) | **pass** on `94f23f9c`: media volume 0, all works; Remove animations (`animator_duration_scale` 0), `prefers-reduced-motion` reads true, a move shows origin and destination, the celebration has no hop. The emulator has no audio device, so silence was not heard |
| E5 (R-48) | **pass**: every case pinned, on `94f23f9c`; the back-during-celebration case 16 more times on the final build, no freeze |
| `spec-reviewer` on the whole of `game/` | no defect in `src/`; the check gaps above are closed; the spec items are for the user (below) |
| `visual-critic` on every state at the four viewports, and the filters | no clipping, overlap, letter or digit; nothing told by colour alone. Its other points are design points that the specs set (below) |
| Recording of level 1, final build | made: `increment-6/recording/level-1.webm`, frames and touches |

The fix between `94f23f9c` and the final build changes only when the loop rests (`motion.js`,
`busy`). E2–E4 depend on nothing it touches beyond what E1 and E5 re-ran.

## Every requirement

| ID | Verdict | Evidence |
|---|---|---|
| R-01 One file | pass | S; B (no request but the file); E1 |
| R-02 Offline | pass | B (no request over a full play); E1 in airplane mode |
| R-03 Nothing to install | pass | E2 |
| R-04 JavaScript only | pass | B (one inline script, no external reference) |
| R-05 Chrome 74+ | pass | S (target `chrome74`, deny-list); C1 in Chromium 74 at the four viewports; E1 |
| R-06 Screen size | pass | U `layout`; B screenshots at the four; V |
| R-07 Both orientations | pass | U; B mid-move, mid-hint, mid-celebration, mid-mark, mid-hold; E3 |
| R-08 | retired | — |
| R-09 Two-step move | pass | U; B |
| R-10 First touch | pass | U; B |
| R-11 Cancel | pass | U; B |
| R-12 Change | pass | U; B |
| R-13 No-exit origin | pass | U |
| R-43 "Not here" | pass | U; B (shake, sound) |
| R-14 Free choice | pass | U; B |
| R-15 Recognisable without reading | **pending: the user** | an adult who has not seen the game, found by the user |
| R-16 Win marks, this session | pass | U; B |
| R-17 Nothing is stored | pass | B |
| R-18 Hold to reset | pass | U; B; emulator (increment 5) |
| R-19 Reset only from the choice | pass | U; B on every play state |
| R-20 Undo | pass | U; E1 |
| R-21 Start over | pass | U; E1 |
| R-22 Undo and start over told apart | pass | V (increments 3, 6) |
| R-23 Sound effects | pass | U; B; H (the user, 2026-12-08) |
| R-24 No speech, no mute | pass | B; E4 |
| R-25 No words to read | pass | B (no text node); V (no letter or digit, every state); H (the user, 2026-12-08) |
| R-26 Stuck stays on the board | pass | U; B; V |
| R-27 Win, then back | pass | U; B |
| R-28 Back to the choice | pass | U; B; E5 |
| R-29 Destinations light up | pass | F; U; B on every point of every level |
| R-30 Hint on request | pass | U (exhaustive); B; V |
| R-31 Hint when the mistake is behind | pass | U |
| R-44 Touch ≤ 100 ms | pass | P |
| R-45 ≥ 30 fps | pass | U; P |
| R-46 ≤ 1 MB | pass | S: 42,912 bytes |
| R-47 Ready ≤ 3 s | pass | P |
| R-32 One theme | pass | B; V |
| R-40 One finger | pass | U; B |
| R-41 No browser gestures | pass | B; E3 (pinch by the user) |
| R-42 Full screen on touch | pass | U; B; C1 (activation at the request; see below); E3 |
| R-48 Staying in the game | pass | U; B; E5 pinned |
| R-33 Targets ≥ 80 px | pass | U; B on every state |
| R-34 Contrast ≥ 3:1 | pass, with a gap | U on `theme.js`'s pairs; the sunflower's seed colour sits outside the theme and has no ratio (below) |
| R-35 Never colour alone | pass | B filters on every state; V |
| R-36 No time pressure | pass | U (seven states, whole model); B |
| R-37 No flashing | pass | B: 20 animations, 0 flashes |
| R-38 Reduced motion | pass | U; B; E4 |
| R-39 Language and title | pass | B |

## For the user: what touches a spec

These are not build defects. Each one asks for a decision, because the fix belongs upstream
(rule 4), and editing a spec un-approves its stage and the stages after it.

1. **C1's full-screen line (stage 5, `verification.md`):** it says "a tap's lift asks for full screen (the request resolves)". Headless Chromium 74 has no screen and refuses every full-screen request, so C1 checks that the request is made while the touch's activation is live, and that the same request without it is refused. The emulator shows the request granted. Fix: amend the line.
2. **The undo hint's ring at the screen edge (stage 3, S-02):**
   - S-02 says the undo ring pulses "≈ 10 % … so it stays clear of start over and of the screen edge".
   - At 10 %, 1.3 px of its ink crosses the edge. Under reduced motion that is its permanent state.
   - The spec's two numbers cannot both hold. Fix either the pulse (≈ 7 %) or the wording.
3. **The sunflower's seed colour (stage 3, theme):** `#A0662A` is the one colour with no theme token, and so no contrast ratio (R-34).
4. **The Chrome translate bar (stage 1 or 3):**
   - On the online emulator, Chrome offered "Translate page? Portuguese to English" over the level choice, and a child could tap it.
   - It is likely only on a browser set to English. It never appeared offline.
   - No spec covers it. Marking the page not to be translated (`translate="no"`) would need a spec line.
5. **Where the win mark's code lives (stage 5, architecture.md):** the spec names `view/win-mark.js`; the code is in `view/level-card.js`. Either the spec or the file moves.
6. **R-48's wording against the architecture:** R-48 says an unarmed back "goes to the browser, which closes the page". The game ignores an unarmed `popstate`, as architecture.md says (ADR 0004). Both describe the same behaviour, but the wording differs.
7. **A move touched while the ladybug flies in (ADR 0002):** the walk waits for the flight to land, up to 0.3 s. S-02 says the response "starts at once". The flowers close and the controls change at the touch (R-44 holds), but the walk itself starts late.
8. **Design points the specs set** (stage 3 or 4), from the blind critics:
   - **The daisies are not read as "go here".** Increment 2's critic said so, and this one read them as points jumped over.
   - **The hint's two rings are identical,** so only the hand marks the first point (C-06). With reduced motion there is no glide either.
   - **The reset ring is faint (C-09).**
   - **The rest of increment 4's list:** "not here" can read as "selected", the cancel hint looks like "touch this ladybug", and the hand covers part of the point it marks.
9. **R-15** is still to be run by an adult the user finds.

## Decisions

`docs/adr/0005-final-verification.md`.
