# Increment 3 — Undo, start over, stuck and the win: verification log

Date: 2026-12-01. Plan: `specs/5-architecture/plan.md`, § 3. Methods: `specs/5-architecture/verification.md`.

This increment was built in the same uninterrupted run as increments 2 and 4 (see `increment-2.md`).
The checks below ran on a frozen snapshot of increment 3. Every automated check ran again on the
final build, and those results are recorded in `increment-4.md`.

What the user sees:
- Undo takes back the last move: the ladybug flies back to the branch.
- Start over sends every ladybug home together.
- A board with no move left wilts its free buds for about 2 s, and undo and start over swing
  until one is touched. Every point then answers "not here".
- The winning landing plays the win sound. The ladybugs then hop in a wave along the trails
  while petals fall for 2.5 s.
- The level choice then grows a sunflower on that level's card.
- Each landing has its sound: move, or stuck or win instead.

## Summary

| Check | Requirement | Result |
|---|---|---|
| Unit tests (`game-end.test.js`, `motion.test.js`, `timing.test.js`, `audio.test.js`) | U: R-16, R-20, R-21, R-23, R-24, R-26, R-27, R-36, R-38; C-01 (the wave walks every trail once) | **pass** (in the final run: see `increment-4.md`) |
| Browser tests (`test_end.py`), fake clock | B: R-16, R-17, R-23, R-27, R-36, R-37, R-38 | **pass**, 13/13 (figures below) |
| R-37: flashes per second at 60 Hz | B | **pass**: 0 on placing+move L8, not here, stuck, celebration L4 and the mark (`increment-4/r37.json`, which also holds the hint) |
| Script C1 in Chromium 74 | C: R-05 | the snapshot run failed 2 scenario kinds on `air`, a timing artefact of Rosetta's slow CDP touches. It was fixed in the runner and re-run on the final build (see `increment-4.md`) |
| Performance, 6× | P: R-44, R-45 (celebration, petals in SVG), R-47 | **pass**: R-44 worst 40 ms; R-45 moves ≥ 51 fps; celebration L8 2,496 ms at 60 fps, worst frame 16.8 ms; R-47 worst 291 ms (`increment-3/perf.json`). **So the petals stay SVG, with no `<canvas>` fallback** (plan § 3, S5-Q1) |
| Sound check page | R-23 (H) | **pass**: the user listened to `increment-3/sounds.html` (the four sounds in shuffled order, then the answers) on 2026-12-08 and found they read right |
| `visual-critic` on the stills | V: R-22 (undo and start over told apart), the celebration, the mark | **pass**. Its notes: the stuck swing is motion and cannot show in stills; the start-over broom could read as "reload" (low confidence) |
| `spec-reviewer` | | fixed: the landing now folds and turns for 0.2 s (C-03); the sunflower seeds use the mockup's colour; a failing sound is caught (R-24); `view/petals.js`; the timing table is tested. Recorded in ADR 0003 |

## Browser figures (`test_end.py`)

- **R-23:**
  - Stuck gives 'move', 'move', 'stuck', each at its landing and not at the touch.
  - A win gives exactly one 'win' and no 'move' with it.
  - `speechSynthesis.speak` is never called.
- **R-17:** after three wins, `localStorage`, `sessionStorage`, cookies and IndexedDB are empty.
  A reload shows the level choice with no marks.
- **R-16:** a won card gets the mark and its name ends ", concluído", until the next reload.
- **R-27:**
  - Touches during the celebration change nothing.
  - The level screen still shows at landing + 2.4 s, and the choice at landing + 2.6 s.
- **R-36:**
  - Five minutes of fake time leave the empty board, a board under way and the level choice
    identical to the pixel.
  - On the stuck board, only undo and start over move.
- **R-38:**
  - The reduced celebration does not hop, and its petals stay still.
  - The reduced stuck board emphasises undo and start over without swinging them.

## Decisions

See `docs/adr/0003-end-and-hint-details.md`. One item there is raised with the user: the
sunflower seed colour has no theme token (stage 3).
