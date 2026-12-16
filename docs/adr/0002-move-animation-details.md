# 0002 — Details of the move's animation the specs leave open

**Date:** 2026-12-01 · **Increment:** 2 (the animated move) · **Changes a spec:** no

S-02, C-02 and C-03 set the move's shapes, durations and arcs. These details they leave open
("a few degrees", "small dots", or not at all) were decided in the build, from the S-02 mockup
where it has them. None changes a decision upstream.

| Detail | Decided | Why |
|---|---|---|
| Reduced motion in the model | `game.step` takes a `reducedMotion` event and keeps the value in the model, as `initialModel({ reducedMotion })` does at start | `step` stamps each flight's duration and decides when it ends (architecture.md, *Pure core*); the event list there did not name it. A flight already in the air when the setting changes keeps the durations it was launched with. |
| A move touched while the chosen ladybug is still flying in | it finishes its flight, then makes the move | C-03: the travelling ladybug finishes its path; the state changes at the touch (R-45). The rejected alternatives: the ladybug vanishing mid-air and starting from the bed; walking from mid-air, off the trail. |
| Cancel or change while the chosen ladybug flies | it turns from where it is | as undo and start over turn a travelling ladybug (S-02, *Combinations*); never two copies of one ladybug. |
| Choosing again while a cancelled ladybug flies back | that ladybug is taken where it is and flies to the new bed | it is the last one on the branch (C-04); otherwise the branch would show one ladybug fewer and two would fly. |
| A flower opening or closing when its point's status changes again | it turns back from where it is | no jump. |
| The hop's heading | the ladybug faces the way it flies, as a walker does, and turns upright during the 0.2 s landing (C-03 *landing*), drawn by its flight while the bed already holds it | C-03 sets a heading for walking only; a hop facing back up the arc read as flying backwards (`visual-critic`, increment 2). |
| Footprints | dots every 14 px, ±4 px either side of the trail, only between the beds (not within 30 px of either centre) | the mockup draws a row of dots; on the bud they read as clutter (`visual-critic`, increment 2). |
| Leaving | the wings close, the 1.18× and the 6 px lift go in the first quarter of a walk | C-03: "closes its wings as it leaves". |
| Hop wings | open for the whole hop, folded during the 0.2 s landing (at once under reduced motion) | C-03: "wings open"; reduced: "no wing movement". |
| "Not here" shake | ±5 px and ±8°, three swings in 0.4 s, easing to half | "a few degrees and a few pixels" (S-02); the mockup's frame shows 12° and 6 px. |
| Flights to or from the branch | a quadratic arc whose highest point is exactly 35 px above the higher end | C-03 (≈ 35 px); the mockup's fixed control point gives less when the ends differ in height. |
| Under reduced motion after a landing | the ladybug is in its bed at once; only the trace stays its 0.5 s | S-02: the ladybug lands in ≈ 0.15 s; the trace is what stays. |
