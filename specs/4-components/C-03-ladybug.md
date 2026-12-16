# C-03 — Ladybug

**Used by:** S-02.
**Serves:** R-09, R-10, R-11, R-12, R-20, R-21, R-23, R-25, R-27, R-34, R-35, R-37, R-38, R-45.

## What it shows

A **piece**. Resting in a bed: the point is **occupied**. Lifted with its wings open: the
**chosen origin**. Small on the branch: a piece of the **reserve**. Travelling: a **move** (along
a trail, or over the jumped point on level 8), or a piece going to or from the reserve. There are
N−1 ladybugs per level; every one is the same (R-10).

## Anatomy

| Part | Drawn |
|---|---|
| Body | `red` `#D3212C` round wing cases outlined `black` `#1B1B1B`, a black line down the middle, six black spots |
| Head | black, two small white eyes, two antennae |
| Open wings | the wing cases spread out from the head, `wing` `#E9EEF2` inner wings showing, the black body between |
| Shadow | a soft dark ellipse on the trail below, only while hopping |
| Trace | footprints (slide) or a dotted arc (jump): small white dots with dark `ink` rims along the path, only for a move |

Arcs, as the S-02 mockup draws them: a flight to or from the branch is a curve whose highest point
is ≈ 35 px above the higher of its two ends; the jump's high arc peaks ≈ 95 px above the line
between origin and destination, its reduced-motion low arc ≈ 30 px.

Size: ≈ 42 px on a bed, head and body centred on it; 1.18× and centred as the chosen origin (no lift since 2026-12-16); ≈ 30 px on the branch (C-04).
It faces the top of the screen when resting in a bed (C4-Q8); on the twig (C-04), in landscape
the left column tilts 30° left and the right column 30° right, in portrait they tilt ±20° in turn.

## States

| State | Shows | Where |
|---|---|---|
| `waiting` | small, wings shut | a slot of the branch (C-04) |
| `resting` | wings shut, facing up | an occupied bed (Point `holding`) |
| `chosen` | wings open, 1.18×, centred | the chosen origin (Point `origin`) |
| `placing` | wings opening, in flight | branch → bed |
| `returning` | wings shut, in flight | bed → branch |
| `changing` | wings open, in flight | old origin → new origin |
| `walking` | wings shut, facing the way it goes, leaving footprints | along a trail, levels 1–7 |
| `hopping` | wings open, high over the jumped point, shadow below, dotted arc | over one point, level 8 |
| `celebrating` | wings open, one small hop in its turn | its bed, during `play-celebration` |

### Transitions

All travel is on top of the board; no Point target moves with it (C-01). Paths are measured in the
current layout: if the screen rotates or the bars change mid-travel, the ladybug continues from
the same fraction of its path in the new layout (R-07).

| Transition | Trigger | Full motion | Reduced motion (R-38) |
|---|---|---|---|
| `waiting` → `placing` → `chosen` | first touch on a free point with an exit (R-10) | the last ladybug on the branch (C4-Q3) flies on a short arc up and over to the bed, opening its wings, ≈ 0.3 s; no trace (C4-Q4) | leaves the branch and appears on the bed at once |
| `chosen` → `returning` → `waiting` | cancel: the origin touched again (R-11), or undo with an origin chosen (R-20) | closes its wings, flies the same kind of arc back to the first empty slot, ≈ 0.3 s | at once |
| `chosen` → `changing` → `chosen` | change (R-12) | flies straight from the old bed to the new one, wings open, ≈ 0.3 s | at once |
| `chosen` → `walking` → `resting` | a reachable destination touched, slide rule | closes its wings as it leaves; walks along the trail, through any crossing, turned to face the way it goes, leaving footprints; ≈ 0.4 s for the one step | the same path in ≈ 0.15 s, no wing movement; footprints stay ≈ 0.5 s after landing |
| `chosen` → `hopping` → `resting` | a reachable destination touched, jump rule | hops in a high arc over the jumped point, wings open, its shadow moving along the trail below, the dotted arc marking the path; ≈ 0.5 s | the same path in ≈ 0.15 s on a low arc, no wing movement; the dotted arc stays ≈ 0.5 s after landing |
| landing | the end of `walking` or `hopping` | folds its wings in the bed and turns to face up; the trace fades, ≈ 0.2 s; the landing sound | the same, at once; the trace stays ≈ 0.5 s, then goes at once |
| `resting` → `returning` → `waiting` | undo (R-20) on the last move's ladybug | flies the arc back to the first empty slot of the branch, wings shut, ≈ 0.3 s (C4-Q11) | at once |
| all → `returning` → `waiting` | start over (R-21) | every ladybug on the board and a chosen one fly back together, ≈ 0.4 s, filling the branch in reading order | at once |
| `walking` / `hopping` → `returning` | undo or start over touched while that ladybug travels (S-02, *Combinations*) | turns from where it is and flies an arc to the branch, wings shut, ≈ 0.3 s (≈ 0.4 s for start over); its trace goes at once | at once |
| `resting` → `celebrating` | the winning ladybug lands (`play-celebration`) | in the wave order of C-01, one after another 0.2 s apart, each opens its wings and hops ≈ 16 px up and back in 0.3 s, then stays open-winged until the screen changes | every ladybug opens its wings at once; no hop |

The winning ladybug travels like any other; the celebration starts at its landing (flows Q17).

**The game never waits on these motions** (R-45). The state changes at the touch; a touch made
while a ladybug travels acts at once on the new state, and the travelling ladybug finishes its
path — except for undo and start over, above. A dropped frame changes how a travel looks, never
where the ladybug ends.

## Interaction

Not touchable. A touch on a ladybug in a bed is a touch on its point (C-01, C-02); a touch on the
branch does nothing (R-10, R-43). A travelling ladybug never takes a touch.

## Sound

At landing, one sound (`specs/3-screens/index.md`, *Sounds*): the move sound ("plink", ≈ 0.2 s);
instead, when the landing leaves the state stuck, the stuck sound (three falling notes, ≈ 0.8 s);
when it leaves the state won, the win sound (rising arpeggio and bell, ≈ 1.5 s). The screen says
which; the Ladybug only marks the moment. Placing, cancel, change, undo and start over are silent.

## Theme

Two themes (R-32): the garden of `specs/3-screens/index.md`, and since 2026-12-16 the river (index, *The river theme*), drawn by `game/src/view/skin-river.js`.

## Accessibility

- No accessible name; not exposed (S-02).
- Contrast (R-34): red against sand 4.38:1 and against grass (on the branch) 3.58:1; black against
  red 3.30:1.
- Never colour alone (R-35): the chosen ladybug's silhouette is ≈ 1.6× wider than a resting one,
  and bigger; it reads differently from every occupied point in greyscale (S3-Q7).
- No flashing (R-37): in the celebration each ladybug changes once.

## Open questions

*(none)*
