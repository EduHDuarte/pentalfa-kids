# 0003 — Details of the end of a level and of the hint the specs leave open

**Date:** 2026-12-01 · **Increments:** 3 (undo, start over, stuck, the win) and 4 (hints) ·
**Changes a spec:** no

S-01, S-02, C-03, C-05, C-06 and C-08 set the shapes, durations and sizes. These details they
leave open were decided in the build, from the mockups where they have them. None changes a
decision upstream; the one gap found upstream (the seed colour) is listed last, for the user.

| Detail | Decided | Why |
|---|---|---|
| When the mark starts appearing | exactly at the celebration's end (`celebration.t0 + 2.5 s`), not at the tick that notices it | deterministic in tests; a late tick of Δ ms shortens the mark's 1 s by Δ, never more than a frame in practice |
| The swing's direction | undo swings clockwise first, start over the other way | C-05 sets ±5° every 2 s about a pivot 60 px up, not the direction; opposite phases read as two separate things to look at |
| A celebrating ladybug's shadow | a faint ellipse on its bed while it hops | the S-02 mockup's hop; it shows the hop is up, not a jump in size |
| Petals' module | `view/petals.js` draws them, their poses come from `motion.js` | as architecture.md names it |
| Petals' frame rate (R-45, plan §3) | SVG, no `<canvas>` fallback | measured in `verification/increment-3` (perf, the celebration windows): see that log |
| The hints' random choice | seeded at random at start-up; fixed seeds in tests | R-30: the hint is one good move, not always the same one; tests need it reproducible |
| The hint under reduced motion | rings still, at the top of their pulse (1.15× rest, undo 1.1×); the hand jumps to the destination | C-06: "still"; at their widest so they are no less visible than the moving ones |
| The undo ring while undo swings | the ring stays at undo's resting place | C-06 rings the control; a ring swinging with it would read as a second moving thing |
| The hand's place | on a point: fingertip 4 px right and 6 px below its centre, turned −20°, 0.95×; at undo: 50 px towards the board (left in landscape, above in portrait), turned to point at it, 0.8× | the S-02 mockup's `hand()` calls; off undo's icon (C-06) |
| The hand on a point near the bottom edge | where the hand (≈ 85 px below its fingertip) would leave the screen, it is turned 180° and points down at the point from above, its fingertip still on it | C-06: "the fingertip on the point to touch now"; on level 8's bottom points the hand was clipped by the screen edge (`visual-critic`, increment 4). The portrait undo hand already points down from above |
| Reduced-motion ring size: C-06's text against the S-02 mockup | the text: "at their widest (the radius above plus the pulse's growth)", so 1.15× (undo 1.1×) | the mockup's reduced rings pass the rest radius while its comment says "at its widest"; the approved text is the more precise of the two |
| The undo ring at the screen edge | C-06's figures kept: 48 px growing ≈ 10 %; at the top of the pulse (and always, under reduced motion) the outer 1.3 px of the 9 px ink edge passes the screen edge | "stays clear of start over and the screen edge": start over stays 112 px clear; the edge clip is one dark pixel of ink, invisible. Raised with the user as a spec nit |
| The mockup's faint outer ring at undo (54 px, 0.4 opacity) | not drawn | C-06 does not list it |
| `holdStart` in the touches that end a hint | kept | a hold can start only on the reset control, on S-01, where no hint shows; listed so that every touch type ends the hint |
| Test-only attributes | `data-hint`, `data-ring` (the point or `undo`), `data-hint-origin`, `data-hand`, as `data-point` and `data-state` already are; the marker is `aria-hidden` | the tests must know which ringed point comes first (R-35) without reading the picture |

## Raised with the user: the sunflower's seeds

C-08 asks for "two lighter seeds" on the `sun ink` centre. The approved S-01 mockup draws them
`#A0662A`; the theme table (`specs/3-screens/index.md`, *The theme*) has no token for that colour.
The build uses the mockup's colour, as a constant in `view/art.js` that names the mockup. Adding a
`seed` token to the theme table is a change to stage 3 (rule 4), which would re-open stages 3–5;
it is the user's decision when.
