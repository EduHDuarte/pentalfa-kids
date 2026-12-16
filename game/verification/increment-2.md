# Increment 2 — The animated move: verification log

Date: 2026-12-01. Plan: `specs/5-architecture/plan.md`, § 2. Methods: `specs/5-architecture/verification.md`.

Increments 2–4 were built in one run at the user's request ("em sequência, sem parar"): the user
waived the stop between increments for 2 → 4 and reviews them together. The checks below ran on
a frozen snapshot of increment 2 before its spec-review fixes. Every automated check runs again
on the final build of increment 4, recorded in `increment-4.md`, and that build is the one the
user sees.

What the user sees: touching a bud brings a ladybug off the branch in an arc, and the reachable
destinations open into flowers. Touching a flower walks the ladybug along the trail, leaving
footprints, or hops it over a neighbour on level 8 along a dotted arc. A wrong touch shakes that
bed and darkens its rim ("not here"). Touching the chosen ladybug again sends it back. Touching
another bud changes the choice.

## Summary

| Check | Requirement | Result |
|---|---|---|
| Unit tests | U: R-09–R-13, R-29, R-38, R-43, R-45 (state at the touch) | **pass** (since merged into the increment-4 run: 135/135) |
| Browser tests, fake clock (`test_motion.py`) | B: frames of placing, moving, hopping, not here; R-38 reduced; R-43 shake | **pass** |
| Script C1 in Chromium 74 (HeadlessChrome/74.0.3729.0) | C: R-05 | **pass**: 49/49 scenarios, no exception, no console error; 76 screenshots match desktop (worst 3 px after erosion), in `increment-2/c1.json` and `c1-compare.json` |
| Performance, 6× CPU throttle | P: R-44, R-45, R-47 | **pass**: R-44 worst 40 ms (Event Timing, all 8 levels); R-45 60 fps, worst frame 16.8 ms; 20× level-8 win correct; R-47 worst 84 ms (`perf.json`) |
| Recording of level 1 | R-25 (the increment's gate) | made: `increment-2/recording/level-1.webm`, its 110 frames and touches; **remade on the final build** (see `increment-4.md`) |
| `visual-critic`, blind, on the recording's frames | R-25 (V), R-35 | inferred "touch a bud, then the flower" at ≈ 75–85 % confidence. Its caveats: the daisies' meaning is not self-evident; cancel is subtle; the end looked static because increment 2 has no celebration |
| `visual-critic` on the frames | V | fixed: the hop faced backwards; footprints on the bud. Kept by spec: the shadow; the heavy not-here rim |
| `spec-reviewer` | | fixed and tested: a move during fly-in made the ladybug vanish; cancel then re-choose drew two ladybugs; the bloom jumped; the reduced landing. The rest went into ADR 0002 |
| R-25, a person watches the recording | H, **the gate** | **pass**: the user watched the final build's recording (`increment-4/recording/level-1.webm`) on 2026-12-08 and found it reads right. S-02 and C-03 stay as they are |

## Decisions

`docs/adr/0002-move-animation-details.md` (changes no spec).
