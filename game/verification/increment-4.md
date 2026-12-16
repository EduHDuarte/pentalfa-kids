# Increment 4 — Hints, and the final run of increments 2–4: verification log

Date: 2026-12-01. Build: `game/dist/pentalfa.html`, 38,795 bytes, SHA-256
`53bb05ff9b430f6b11665673843b340e0aff38cff103ac34f62e6b2b714dc9b1`. Every check in the summary
ran on this build. Plan: `specs/5-architecture/plan.md`, § 4. Methods: `specs/5-architecture/verification.md`.

Increments 2–4 were built in one run at the user's request. This is the final run for all three.

What the user sees:
- Touching the hand shows at once what to do now, with thick pulsing rings and a pointing hand:
  - with no ladybug chosen, one good move: a ring on the point to touch first, with the hand on
    it, and a ring on its destination;
  - with a ladybug chosen, the good destination;
  - when the chosen point has no good destination, a ring on the chosen ladybug, so it is put back;
  - when the board can no longer be won, undo.
- The next touch ends the hint and does what it would do anyway. Touching the hinted first point
  keeps its destination ringed: the hand glides there.

## Summary

| Check | Requirement | Result |
|---|---|---|
| Unit tests (`npm test`) | U: R-30 over every state of every level, R-31, R-38; the marker's poses | **pass**, 136/136 |
| Tool tests (`python3 -m pytest tests/`) | | **pass**, 65/65 |
| Browser tests (`python3 -m pytest game/test/browser`), Google Chrome 158 | B: all of increments 1–4, incl. `hints-level-1` at four viewports, `test_hint.py` (glide, asked again, reduced still, undo portrait, rotation follows) | **pass**, 99/99 |
| Build | S: R-05 (2), R-46 | **pass**: target `chrome74`, deny-list clean, 38,795 bytes |
| Script C1 in Chromium 74 (HeadlessChrome/74.0.3729.0) | C: R-05 | **pass**: 57/57 scenarios, no exception, no console error, no request. What is in the air (40 checks) is recorded only, not asserted (see below); 76 screenshots match desktop, worst 3 px after erosion; 52 skipped as timing dependent (stuck, celebration, hints: pulse and random choice) |
| Performance, 6× CPU throttle | P: R-44, R-45, R-47 | **pass**: R-44 worst 40 ms (Event Timing, all levels); R-45 moves ≥ 59 fps; celebration L8 60 fps; **hint pulse and glide L8 60 fps, worst frame 16.8 ms**; 20× rapid win correct; R-47 worst 267 ms (`perf.json`) |
| R-37 at 60 Hz | B | **pass**: 0 flashes per second on every animation, **the hint's pulse and glide included** (`r37.json`) |
| Grey and deuteranopia filters | V: R-35 | **pass**: nothing lost in any state (`filters/`, now including hint-move, hint-destination and hint-undo). In hint-move, the hand alone says which point is first, as C-06 sets |
| `visual-critic` on the hint shots | V: R-35 | fixed: the hand was clipped at the bottom edge on level 8, so it now points down from above there (ADR 0003). The rest are design points C-06 sets; they are for the user (below) |
| `spec-reviewer` | | no contradiction. Evidence gaps closed: R-37 and R-45 on the hint, rotation with a hint, this log. Recorded: the reduced ring size, the undo ring's 1.3 px at the edge, the mockup's omitted outer ring (ADR 0003) |
| Recording of level 1, final build | R-25 | `recording/level-1.webm`, 128 frames, `touches.json` |
| R-25: a person watches the recording | H, **increment 2's gate** | **pass**: the user, 2026-12-08 |
| R-23: the sound page | H | **pass**: the user, 2026-12-08 |
| R-15: an adult who has not seen the game | H | **pending: the user** |

## C1: what is in the air

Under Rosetta, Chromium 74 takes about 125 ms to deliver each CDP touch. A 0.3 s flight
(changing, returning) can therefore be over before the probe reads it, while the same tap passes
in desktop Chrome. The game draws at the touch: `render` calls `frame` synchronously. The C1
runner therefore records `air` expectations without asserting them. Desktop B under the fake
clock asserts them frame by frame. Every other expectation may take up to 1.5 s to hold, since
C1 has no fake clock. The browser-side fake clock also flowed in real time until paused, which
made one hint test flaky. `conftest.py` now pauses it at load.

## For the user: points found by `visual-critic` that the specs set

These are not build defects. They are what the approved specs ask for, and changing any of them
reopens stage 3 or stage 4 (rule 4).

1. **"Not here" reads as "selected"** (from the blind critic on the recording). In still frames,
   the dark rim looks like a selection mark. The shake (S-02, C-02) is motion and gets lost in
   stills, so the recording itself is the better judge.
2. **In hint-move, the two rings are identical.** Only the hand marks the first point (C-06:
   "the hand says which point comes first"). A child may touch the ringed point without the hand.
3. **The cancel hint looks like "touch this ladybug"**, which it is: touching it puts it back. No
   cue says "back".
4. **The hand covers part of the point it marks**, because its fingertip rests on the point
   (C-06).

## Decisions

See `docs/adr/0003-end-and-hint-details.md`.
