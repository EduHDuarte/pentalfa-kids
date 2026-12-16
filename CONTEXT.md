# Domain vocabulary

A closed vocabulary, for the puzzle and for the process that builds it. Use these terms in
specs, code, tests, commits and conversation. Stage 1 may add, sharpen or replace a term; when
it does, this file changes in the same edit.

Identifiers are English. Only strings the player sees are Portuguese — see `CLAUDE.md`.

## Board

**point** — a board position where a piece can rest. Never a cell, a slot, a vertex or a square.

**line** — an ordered sequence of points along one drawn stroke: straight, or the circle of
challenge levels 5 and 7. A board is a set of lines; lines, not edges, are the primitive, because the jump
rule and boards with three or more points on a line need them.

**closed line** — a line whose last point is followed by its first: the circle boards. Never a
loop or a ring when the line itself is meant.

**crossing** — where two lines cross without a point there (the stars of challenge levels 4 and 6). A
piece passes through a crossing and can never stop on it. Contrast *intersection*.

**edge** — a pair of immediately neighbouring points on a line. Derived, never declared.

**origins(B)** — the points a piece can arrive at B from. Immediate neighbours under the slide
rule; neighbour-of-a-neighbour under the jump rule.

**intersection** — a point born from two lines crossing rather than from a vertex (the classic
pentalfa, challenge level 8). Contrast *crossing*.

**slide rule / jump rule** — the two move rules of the challenge: to a neighbouring point
(version 1), or over one neighbouring point to the next (version 2). Each board has exactly one.

**ring** — a board whose origins link every point to exactly two others in one cycle. Analysis
term only: every board of the challenge except challenge level 0 (a path) and challenge level 7 (two rings of 4)
is a ring, however it is drawn.

## Levels

**level** — one board of the game, as the child meets it: levels 1–8, in the order of
`specs/1-product/levels.md`. Bare "level N" always means this numbering.

**challenge level** — a board's number in `docs/Pentalfa.pdf` ("nível 0" to "nível 8"), written
"challenge level N" or "Ch. level N". Challenge level 7 is not in the game; game level 1 is
challenge level 0.

## State and play

**occupied / free** — the state of a point. Never full/empty, active/inactive, on/off.

**state** — the set of occupied points. Under both rules this is the whole information content
of the game: the origin is free before a move and free after it, and the point a jump passes
over does not change either. Only the destination does.

**move** — occupying a free point that has at least one free origin. How the player performs a
move is a product decision, not part of this definition.

**playable** — a free point with at least one free origin.

**chosen origin** — the free point the child touched first, where the piece now sits before its
second step (R-10). Not part of the state: cancelling or changing it changes nothing.

**reserve** — the pieces not yet played, shown beside the board as pieces in a row or a column,
never as a number (R-25). Never touched to play.

**game** — one play of a board from the empty state until no move is left. In `tools/boards.py`
counted as a sequence of destinations.

**win** — N−1 of the N points occupied.

**stuck** — no playable point, and not a win.

**doomed** — a state that still accepts moves but can no longer reach a win. Distinct from
stuck: a doomed state is a mistake the child cannot see yet.

## Moving through the game

**touch** — a finger landing on the screen. It acts where and when it lands; what the finger
does afterwards is ignored. Only the reset control waits, for a 3-second hold (R-18).

**level choice** — the screen with the eight level pictures, where every session starts and
every level ends. Never a menu or a home screen.

**armed** — the game can absorb the next system back press: a touch, at its lift, has made a
history entry that no back press has used yet (R-48). *Unarmed* otherwise; a press then leaves
the page.

**celebration** — the at-most-3-second animation on the board after a win, during which touches
do nothing (R-27). The only time the game changes screen without a touch.

**exit** — a free point *has an exit* when at least one free point is reachable from it under the
level's rule; one without (R-13: "reaches no free point") cannot be a chosen origin.

**good** — a destination, or a move, is *good* when the state after it can still be won
(`can_win`). The hint shows only good moves (R-30).

**hint** — what the hint control shows: a move (*hinted origin* and *hinted destination*), a
destination for the chosen origin, the chosen origin itself (touch it again), or the undo
control (R-30, R-31).

**screen state** — a named situation of the screen, listed in `specs/2-flows/index.md`. A
**base state** is what the screen is; an **overlay** is shown over a base state for a while.

## Process

**stage** — one step of the pipeline in `specs/README.md`: product, flows, screens, components,
architecture, build.

**upstream / downstream** — the stages before / after a given one.

**approved / changed / stale / pending** — the status of a spec document, computed by
`tools/sdd.py` from `specs/approvals.json`. Never a field anyone edits.

**gate** — the rule that a stage is written only once everything upstream is approved.

## Look (stage 3)

The garden theme of `specs/3-screens/index.md` (and since 2026-12-16 the river theme: see below). These name what is drawn, never the puzzle's
terms: a *flower bed* is how a *point* looks, a *ladybug* how a piece looks.

**flower bed** — the round sand patch on a trail that draws a point. Every point always has one.

**bud / open flower** — a free point is drawn as a closed bud in its bed; a reachable destination
(R-29) as the bud opened into a flower. Never "lit point" in screen specs.

**ladybug** — a piece. Wings shut: occupied. Wings open, bigger: the chosen origin.

**trail** — how a line is drawn: a band of earth.

**branch** — how the reserve is drawn: the ladybugs not yet played wait on it (drawn as a twig).

River theme: **water lily** (vitória-régia) — how a point looks; its **bud** and **open
flower** as in the garden. **frog** — a piece; legs folded: occupied; legs stretched, bigger:
the chosen origin. **pad trail** — how a line looks: small lily pads on a lane of calm water.
**log** — how the reserve looks.

**hint hand / hint ring** — the pointing hand that rests on the point (or control) to touch now,
and the pulsing ring around each point or control a hint shows.

**wilting** — the stuck highlight: the free buds droop for about 2 s (R-26).

**swinging** — the stuck attention on undo and start over, until one of them or back is used.

**sunflower** — the win mark on a level card (R-16).

**level card** — one level's picture on the level choice: a card with the board in miniature.

**point target** — the touch target of a point: the part of the board nearer to it than to any
other point, within 56 px of it (R-33).

## Pieces (stage 4)

**component** — a reusable piece of the screens, `C-xx` in `specs/4-components/`. A screen element
is drawn by a component or marked *one-off*.

**miniature** — the board drawn small on a level card: the same geometry as the level's board, its
beds holding closed buds only (C-01, C-02).

**trace** — what a move leaves behind it while the piece travels: *footprints* along the trail
(slide rule) or a *dotted arc* over the jumped point (jump rule). Only moves leave one.

**wave** — the celebration's order: the ladybugs hop one after another along the trails,
starting where the winning ladybug landed.

**hold ring** — the reset control's ring that fills while it is held (`resetting`).

## Building (stage 5)

**increment** — one step of the build in `specs/5-architecture/plan.md`: it ends in a file the
user opens, and has its own exit check. Never a sprint, milestone or phase.

**pure core / shell** — the modules that decide (rules, game model, hint, layout, motion) and take
no browser API, against the modules that only translate between them and the browser (input,
history, full screen, audio, drawing). `specs/5-architecture/architecture.md`.

**event / effect** — what the shell tells the game model happened (a touch on a point, a system
back press, a tick of the clock), and what the model asks the shell to do in return (play a
sound, arm the back press). Data, never callbacks.

**pose** — where and how a drawn thing is at one instant: position, angle, scale, opacity. Computed
by `motion.js` from the model, the layout and the time; never stored.

**seam** — a boundary where a test checks the game: the pure modules, the fixture against
`tools/boards.py`, the browser, the emulator. `specs/5-architecture/verification.md`.
