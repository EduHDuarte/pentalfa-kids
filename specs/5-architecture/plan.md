# Plan

The build (stage 6) as six increments, smallest first (S5-Q8). Each one ends in a file the user
opens — `game/dist/pentalfa.html`, committed (S5-Q10) — and has its own exit check, listed with
the requirements it must pass (`verification.md`, column *From*). An increment is shown to the
user, and the next starts only after the user has seen it (`CLAUDE.md`, rule 6). Code is written
test-first at the seams of `architecture.md` (`tdd`).

Every increment's exit check also includes: all unit and browser tests green; the file builds
for `chrome74` and is under 1 MB; no text node on screen (R-25); `spec-reviewer` on the code
against the specs; `visual-critic` on the new screenshots; the log
`game/verification/increment-N.md` written.

```mermaid
flowchart LR
    I1["1 Still boards"] --> I2["2 The animated move"] --> I3["3 Undo, stuck, win, sound"] --> I4["4 Hints"] --> I5["5 The tablet"] --> I6["6 Final verification"]
```

## 1 — Still boards

**The user sees:** the file opens on the level choice — eight cards in the 4×2 / 2×4 grid, each
with its board in miniature, the reset control drawn (not yet working); touching a card opens
that level's board, still: trails, beds with buds, the branch with its N−1 ladybugs, back and
hint drawn; back returns to the choice. At 960×600, 600×960, 960×470 and 600×830, and on rotation.

**Built:** `game/` skeleton, `package.json`, `build.mjs`, `page.html`/`page.css`; `levels.js`
with the geometry of `architecture.md`; `layout.js` and `hitTest`; `theme.js`; `rules.js` with the
fixture comparison (`tools/export_rules_fixture.py`); `game.js` for opening a level and back;
`main.js`; a first `pointer-filter.js` and `platform.js` (pointer landing → `hitTest` →
`game.step`, viewport changes, `matchMedia` for reduced motion);
`view/` for C-01 (both variants), C-02 `bud`, C-03 `waiting`, C-04, C-05 `shown`/`hidden`, C-07,
C-09 `idle`, the grass and both layouts; the browser harness with screenshots of every state
reached so far, and the performance harness (P). Chromium 74 fetched with the user's permission (S5-Q11).

**Exit check:** R-01, R-02, R-04, R-06, R-07 (layout and rotation), R-14, R-19, R-28 (control),
R-32, R-33, R-34, R-39, R-46, R-47; R-05 by S and by script C1 on what exists (Chromium 74 must
read 74.x); R-15 by an adult who has not seen the game; **V** on the portrait level 8
branch: the ninth ladybug at the branch's end (C-04, *To check in the build*).

## 2 — The animated move

**The user sees:** on every level, the two-touch move as stage 3 designed it — touching a bud
flies the last ladybug from the branch to it, wings opening, and the reachable buds open into
flowers; touching it again flies it back; touching another bud moves the choice; touching a
flower walks the ladybug along the trail with footprints (levels 1–7) or hops it over a point
with a dotted arc (level 8); occupied and no-exit beds shake ("not here", silent for now). Undo
and start over appear at the first move but do nothing yet. Reduced motion versions included.

**Built:** `game.js` for choosing, cancelling, changing, moving and "not here"; `timing.js`;
`motion.js` for placing, returning, changing, walking, hopping, shaking, opening and closing;
`main.js`'s loop; C-02 `flower`/`holding`/`origin`/`not-here`, C-03 `chosen`/`placing`/
`returning`/`changing`/`walking`/`hopping` with traces.

**Exit check:** R-09, R-10, R-11, R-12, R-13, R-43 (without sound), R-29, R-35 (move states),
R-38 (these animations), R-44, R-45 (moves). **The two items deferred to the first animated
increment, before increment 3 is shown:** R-25's reading of the move — `visual-critic` and the
user on a recording of level 1 played (S-02, *Open questions*); and the `placing` frame without
the dotted arc (`specs/4-components/index.md`, *To check in the build*). If either fails, S-02 or
C-03 is reopened (rule 4) before going on.

## 3 — Undo, stuck, win and sound

**The user sees:** undo and start over working (the ladybugs fly back, a travelling one turns
back); getting stuck — the free buds wilt for ≈ 2 s and undo and start over swing until used;
winning — the controls fade, the wave of hopping ladybugs and falling petals for ≈ 2.5 s, then the
level choice with the sunflower growing on that card (replaying when already marked); the four
sounds. Marks are gone on reload.

**Built:** `game.js` for undo, start over, stuck, win, celebration, marks; `motion.js` for wilt,
swing, fade, wave, petals, sunflower; C-02 `wilted`, C-03 `celebrating`, C-05 `swinging`/
`emphasised`/`fading`, C-08, `view/petals.js`; `audio.js`; the `lift` event in `game.js` and
the pointer lift in `pointer-filter.js` and `platform.js`, with the `unlockAudio` effect only.

**Exit check:** R-16, R-17, R-20, R-21, R-22, R-23 (with the user listening), R-24 (B), R-26,
R-27, R-28 (with moves), R-36, R-37 (frame luminance), R-38 (these animations), R-43 (sound), R-45 (celebration;
the petals' fallback to `<canvas>` decided here if needed, S5-Q1).

## 4 — Hints

**The user sees:** the hint control on every level: the hand on the origin and the two pulsing
rings; the hand gliding to the destination after the origin is touched; the chosen origin
pulsing when it has no good destination; undo pulsing when the board can no longer be won, over
a stuck board too.

**Built:** `hint.js`; `game.js` for the four hint overlays and their ending at the next touch;
`motion.js` for pulse and glide; C-06.

**Exit check:** R-30 (exhaustive), R-31, R-35 (hints, `visual-critic` on `hint-move`: which point
first), R-37 (the pulse), R-38 (hints), R-45 (hint animations).

## 5 — The tablet

**The user sees:** the reset control held for 3 s clearing every sunflower (and nothing on a
shorter hold or a tap); full screen at the first touch and again after leaving it; the system
back button returning from a level, absorbed on the choice and during the celebration; a second
finger or a resting palm ignored; no zoom, pull-to-refresh, selection or menu; rotation in the
middle of a move, a hint, a celebration or a mark animation keeping everything. Shown in the
emulator.

**Built:** C-09 `holding`/`emptying`/`completing`; `pointer-filter.js` and `platform.js`
complete (one finger, lift handling — arm, unlock audio, then full screen, once per lift —
`popstate`, cancel, visibility, gestures CSS) — adding the `arm` and `requestFullscreen` effects
to the lift of increment 3;
`game.js` for reset, `systemBack`, `armed`, visibility.

**Exit check:** R-07 (mid-animation), R-18, R-37 and R-38 (the reset's animations), R-40,
R-41, R-42, R-48; scripts E3 and E5 (the armed
back press on the level choice is first seen here); C1 again.

## 6 — Final verification

**The user sees:** the finished file, and `game/verification/increment-6.md` with every
requirement's verdict.

**Done:** every row of `verification.md` run on the final build: the full unit and browser
suites, the performance traces (R-44, R-45, R-47), scripts E1–E5 and C1, the remaining human
checks, `spec-reviewer` on the whole of `game/` against the specs, `visual-critic` on every state
at the four viewports. Anything found goes back to its stage (rule 4) or into `docs/adr/` if it
changes no spec.

**Exit check:** every requirement passes; R-03 (E2), R-05 (S, C1, E1), R-24 (E4), R-38 (E4).

## Open questions

*(none)*
