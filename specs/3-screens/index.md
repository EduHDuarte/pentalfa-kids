# Screens — index

What is on screen, in every state. Two screens draw every state of `specs/2-flows/index.md`; the
three places outside the game (`loading`, `dead-page`, `outside`) are not drawn (stage 2,
*Outside the game*). Terms are those of `CONTEXT.md`; requirement IDs are
`specs/1-product/requirements.md`.

| ID | Screen | States | Reached by | Mockup |
|---|---|---|---|---|
| S-01 | [Level choice](S-01-level-choice.md) | `choice`; overlays `mark-appearing`, `resetting` | F-01, F-02, F-03, F-08, F-09, F-10, F-11 | [S-01-level-choice.html](S-01-level-choice.html) |
| S-02 | [Level](S-02-level.md) | `play-empty`, `play-origin`, `play-under-way`, `play-stuck`, `play-celebration`; overlays `moving`, `not-here`, `hint-move`, `hint-destination`, `hint-cancel`, `hint-undo` | F-03, F-04, F-05, F-06, F-07, F-08, F-09, F-11 | [S-02-level.html](S-02-level.html) |

The mockups are static sketches: one self-contained HTML file each, a state chosen with the URL
hash (`S-02-level.html#s=play-origin`, `&rm=1` for reduced motion). An animation appears as one
frozen frame; its motion is specified in the screen document. They are not the implementation.

## The theme (R-32)

*Decided by the user, 2026-11-30 (S3-Q2). Rejected: a wooden board with pegs, like the physical
game (most legible, but no story for the move); a night sky with stars (dark, and "lit" would
mean both "occupied" and "reachable", against R-29).*

**A garden with ladybugs.** The background is grass; each line is a trail of earth; each point
is a round flower bed on the trail; a free point is a closed bud in its bed; a piece is a
ladybug. The reserve is a branch with ladybugs waiting on it. The move reads as a story the child
already knows: a ladybug walks along the trail to a flower — or, on level 8, hops over one.

### Visual revision (2026-12-16)

*Asked for by the user, 2026-12-16, after the build: "everything is too bland". Chosen from
mockups: the garden background and candy controls of one proposal, the board and twig of another,
with brown stems.* It supersedes the token table and the contrast table below, which stay as the
record of the first theme. The tokens now live in `game/src/theme.js`; their R-34 ratios are
checked by `game/test/unit/theme.test.js`.

- **Background:** a soft radial grass (lighter in the middle) with grass tufts and small daisies
  scattered where nothing plays: never on the board, the controls, the reserve or the cards.
- **Lines:** brown stems with a dark outline, a light highlight, a soft shadow and small green
  leaves along them, clear of the beds.
- **Points:** a rosette of eight green leaves round a cream heart, with a soft shadow. Bud, flower,
  ladybug and wilted bud sit on the heart. The open flower is pink and fits inside the heart.
- **Ladybug:** redrawn with legs, eyes and a shine; head and body together are centred in the bed.
  The chosen ladybug is no longer lifted, and sits on a yellow glow.
- **Reserve:** a gently waving twig with leaves instead of the straight branch. In landscape the
  ladybugs perch either side of it, tilted outward; in portrait they sit on it, tilted with it.
- **Controls:** round candy buttons, one colour each (back green, hint yellow, undo blue, start
  over coral), with a darker lip under them and a dark outline, and white icons outlined in the
  same ink, centred and of one size. Start over stays a rounded square, so undo and start over
  still differ in shape (R-22), with a new icon: a circular arrow round a bud. Undo is one
  bold arrow straight back, so the two icons differ in silhouette too.
- **Level cards:** each card has its own pale tint, a white edge and a soft shadow; the
  miniatures use the same stems and rosettes.
- **Reset control:** an eraser instead of the ⟳, which looked like the start-over arrow.

### The river theme (2026-12-16)

*Asked for by the user, 2026-12-16; chosen from mockups: the river with trails of small pads and
a log, and the frog seen from above with white eyes.* A second theme, picked on the level choice
(R-32, S-01 *Theme picker*). Same game, same controls, sounds, hint marker and sunflower:

- **Background:** a light radial river with gentle current lines, ripples, fish shadows and bubbles
  where nothing plays (never small pads, which would read as a trail).
- **Lines:** trails of small lily pads, each with its notch; on the level cards, a dotted line.
- **Points:** giant water lilies (vitórias-régias): green with veins, the upturned red rim, a
  pale centre. The free point is the lily's cream-pink bud; a reachable one, its open flower
  (white petals round pink ones); stuck, the bud browns and droops.
- **Piece:** a green frog seen from above, snout up, white eyes with round pupils, a pale stripe
  and spots. At rest its legs are folded; chosen or in the air they are stretched, leaping.
- **Reserve:** a floating log along the branch, bark grain and a cut end.
- The water was made lighter than the mockup so the controls' outlines keep 3:1 at its edges
  (R-34). Tokens: `THEME.river` in `game/src/theme.js`; ratios in `game/test/unit/theme.test.js`.

| Token | Hex | Used for |
|---|---|---|
| grass | `#BFE0A0` | background, both screens |
| trail | `#7A4A1E` | lines; flower-bed rim; level-card mini trails |
| sand | `#F6EBC8` | flower bed (the point) |
| bud | `#C8235F` | closed bud (free point) |
| ink | `#3A0F22` | outlines of bud, open flower, petals |
| petal / center | `#FFFFFF` / `#F2B705` | open flower (reachable destination) |
| leaf | `#3F7A2E` | bud stem and sepals |
| wing | `#E9EEF2` | a ladybug's inner wings, when open |
| hand ink | `#2B1B0E` | the hint hand's outline (hand fill white) |
| ring track | `#E8F3D8` | the empty part of the reset ring |
| petals (celebration) | `#F48FB1`, `#FFD54F`, `#FFFFFF`, `#CE93D8` | falling petals, outlined in ink |
| red / black | `#D3212C` / `#1B1B1B` | ladybug |
| wilt | `#7A5A60`, stem `#6E5A52` | wilted bud (stuck) |
| button / button ink | `#FFF4D6` / `#4A2F12` | the four in-level controls; level cards' outline |
| card | `#EAF5D9` | level cards |
| sun / sun ink / sun seed | `#FFC21A` / `#6B3A12` / `#A0662A` | sunflower (win mark): petals, centre, the two seeds on the centre |
| reset | `#46523F` | the reset control |

### Contrast (R-34)

WCAG 2.2 relative-luminance ratios, computed from the hex values above (2026-11-30, with
`docs/research/screens-measurements/contrast.py`; formula of WCAG 2.2, *contrast ratio*). R-34 needs ≥ 3:1 for free
point, piece, line, background and controls against what they sit on.

| Element | Against | Ratio |
|---|---|---|
| trail (line) | grass | 5.09 |
| flower-bed rim (trail colour) | grass / sand | 5.09 / 6.24 |
| bud (free point) | sand | 4.57 |
| ladybug red (piece) | sand / grass (reserve) | 4.38 / 3.58 |
| ladybug black | red | 3.30 |
| open-flower outline (ink) | sand / petal | 13.87 / 16.52 |
| wilted bud | sand | 5.10 |
| button outline and icon | grass / button fill | 8.43 / 11.23 |
| hint hand outline `#2B1B0E` | sand / grass | 13.93 / 11.36 |
| hint ring and "not here" rim (ink) | sand / grass | 13.87 / 11.31 |
| level-card outline | grass / card | 8.43 / 10.88 |
| mini bud | card | 4.81 |
| sunflower outline | card / grass | 8.29 / 6.42 |
| reset icon | grass | 5.67 |
| sunflower seeds (sun seed), decoration | sun ink | 1.98 |

The flower bed's fill (sand) is close to the grass (1.23): the bed is told from the grass by its
rim, not its fill. Petals (white on sand, 1.19) are told by their ink outline. The sunflower's
seeds are decoration on its centre, not an element R-34 names; the sunflower is told by its outline.

## Sounds (R-23, R-24)

*Decided by the user, 2026-11-30 (S3-Q16). Rejected: garden sounds — wings, a twig, birds (natural
sounds resemble each other, weigh more, and sound poor on cheap speakers).*

Four short musical sounds, no speech, nothing else makes a sound. Each has a distinct contour,
so they can be told apart in random order (R-23's check).

| Event | Sound | Length | When |
|---|---|---|---|
| move | a short high "plink", like a drop or a xylophone note | ≈ 0.2 s | when the travelling ladybug lands |
| "not here" | a soft low double "dum-dum", like a muffled drum — never a buzzer | ≈ 0.3 s | at the touch |
| stuck | three notes going down slowly | ≈ 0.8 s | when the move that leaves the state stuck lands, with the wilting |
| win | a rising arpeggio ending on a small bell | ≈ 1.5 s | when the winning ladybug lands, with the celebration |

One sound per landing: when a landing leaves the state stuck or won, the stuck or win sound
**replaces** the move sound, so the two never overlap and each event keeps its own sound (R-23).

The level choice makes no sound: opening a level, a mark appearing and the reset are silent.

## Reduced motion (R-38)

*Decided by the user, 2026-11-30 (S3-Q15). Rejected: removing all motion (a ladybug that vanishes
and reappears no longer shows the trail it took, nor the hop of level 8).*

When the tablet asks for `prefers-reduced-motion: reduce`, every animation is shortened and
simplified, and each state keeps a shape that tells it apart (R-35). The per-animation versions
are in each screen document.

## Decisions taken in this stage

*All decided by the user, 2026-11-30, one by one in the stage-3 interview. Numbered S3-Q* so
they are not confused with the stage-2 decisions (`specs/2-flows/index.md`), cited here as
"flows Q*".*

| # | Decision | Rejected | Where |
|---|---|---|---|
| S3-Q1 | R-35 names the chosen origin and the hint's order. | Handling it in S-02 only. | R-35 amended |
| S3-Q2 | Garden with ladybugs. | Wooden board; night sky. | this index |
| S3-Q3 | Controls split by role: back and reserve on one side, hint on the other, undo and start over together. | All controls in one block (back next to undo). | S-02 |
| S3-Q4 | Undo: a hook arrow in a round button. Start over: a broom in a rounded-square button. | ↶ with ⟳; ↶ with ⏮ (two arrows, against R-22). | S-02 |
| S3-Q5 | Back: a little house. | A 2×2 grid; ←; a door. | S-02 |
| S3-Q6 | Hint: a pointing hand. | Light bulb; firefly; magnifier. | S-02 |
| S3-Q7 | Free: a closed bud. Occupied: a ladybug, wings shut. Chosen origin: the ladybug with wings open. Reachable destination: the bud opens into a flower. | A dashed ring; a halo and colour. | S-02 |
| S3-Q8 | The hand rests on the point to touch now; the other point of the move pulses without it. | Pulses in sequence; a ghost ladybug. | S-02 |
| S3-Q9 | Stuck: the free buds wilt for ≈ 2 s; undo and start over swing until used. | Enlarging them, static; an X (a letter). | S-02 |
| S3-Q10 | The in-level controls go away at the winning touch. | Keeping them until the landing. | S-02 |
| S3-Q11 | Celebration: a wave of ladybugs hopping, petals falling, ≈ 2.5 s. | Ladybugs flying round; a static glow. | S-02 |
| S3-Q12 | Win mark: a sunflower at the card's corner. | A gold star (clashes with the star boards); a ladybug (is the piece). | S-01 |
| S3-Q13 | Level choice: a plain 4×2 / 2×4 grid in reading order. | A winding trail. | S-01 |
| S3-Q14 | Reset: a grey ⟳, top right. | The broom (the child knows it); a gear. | S-01 |
| S3-Q15 | Reduced motion shortens and simplifies. | Removing all motion. | this index |
| S3-Q16 | Musical sounds. | Garden sounds. | this index |
| S3-Q17 | Short pt-BR accessible names on controls and level cards. | The title only. | S-01, S-02 |
| S3-Q18 | A point's target is its nearest-point region, capped, containing an 80 px circle. | 80 px circles with dead space; 80×80 squares (do not fit level 8 at 960×470). | R-33 amended; S-02 |

## Every flow step lands on a named state

| Flow | Step → screen state |
|---|---|
| F-01 | 1–3 `outside` / `dead-page` (not drawn) · 4 `loading` → S-01 `choice` · 5–6 S-01 `choice` |
| F-02 | 1 `loading` · 2 `dead-page` or S-01 `choice` (no marks) · 3–4 the state the touch led to, its layout at 960×600 or 960×470 · 5 S-01 `choice`, S-02 `play-empty` or S-01 `resetting` |
| F-03 | 1 S-01 `choice`, with or without `mark-appearing` · 2 S-02 `play-empty` |
| F-04 | 1 S-02 `play-empty` / `play-under-way` / `play-stuck`, or `not-here` over them · 2 `play-origin` · 3 `play-origin`, or `not-here` over it · 4 `play-empty` / `play-under-way` · 5 `play-origin` · 6 `moving`, then `play-under-way`, `play-stuck` or `play-celebration` |
| F-05 | 1–3 `hint-undo`, `hint-move`, `hint-destination` or `hint-cancel`, by the state; the hint control touched again while a hint shows replaces it with a new one · 4 `hint-destination`, or the hint ends and the touch acts (F-04, F-06, F-09 states) · 5 `moving` · 6 `play-empty` / `play-under-way` · 7 F-06 states |
| F-06 | 1–5 `play-under-way` or `play-empty` (an origin cancelled: `play-under-way`) |
| F-07 | 1 `moving` · 2 `play-stuck` (wilting) · 3 `play-stuck`; `hint-undo` over it; `not-here` over it; then `play-under-way`, `play-empty` or S-01 `choice` |
| F-08 | 1 `moving` (controls gone) → `play-celebration` · 2 S-01 `choice` · 3 S-01 `mark-appearing` |
| F-09 | 1–3 S-01 `choice`; in full screen the same `play-*` state with the browser bars back · celebration: `play-celebration` continues · 4 S-01 `choice` (full screen: the bars come back; armed: unchanged) or `outside` |
| F-10 | 1 S-01 `resetting` · 2 S-01 `choice`, marks kept · 3 S-01 `choice`, no marks |
| F-11 | 2 the same state, laid out for the new orientation · 3 the same state at 960×470 / 600×830 · 4 `outside`, then the same state, S-01 `mark-appearing`, or `loading` · 5 `loading` → S-01 `choice` |

## Full screen and the bars

Whether Chrome grants full screen to the file opened from the Files app decides whether the
common layout is 960×600 or 960×470. It does (emulator probe, `requirements.md`, Open questions,
item 2, 2026-12-01), so 960×600 is the common case. Both screens are designed and measured at
960×600, 600×960, 960×470 and 600×830 (portrait with the bars, about 130 px less tall — not named
in R-06, measured anyway); nothing in them changes with the answer.

## Open questions

*(none)* — the two questions raised after review were decided by the user on 2026-11-30:

- **One sound per landing:** when a landing leaves the state stuck or won, the stuck or win sound
  replaces the move sound (*Sounds* above). *Rejected:* the move sound followed by the other.
- **Details added after review, confirmed:** undo or start over touched while a ladybug travels
  turns it back from where it is (S-02, *Combinations*); with reduced motion the footprints and
  dotted arc stay ≈ 0.5 s after landing (S-02, `moving`); the reserve fills and empties in
  reading order (S-02, *The reserve*); a marked card's accessible name ends in ", concluído"
  (S-01).

S-02's one open question is deferred by the user to stage 6 (see there).

**Corrected from stage 4, 2026-11-30** (rule 4; C4-Q3–C4-Q5, taken by the user on the agent's
recommendation in each,
`specs/4-components/index.md`): in S-02 the ladybug placed on an origin leaves from the *last*
filled slot of the branch, not the top one, matching *The reserve*, and leaves no trace; the hint
ring's radius is 42 px on a hinted destination and 40 px on the chosen origin, as the mockup
already drew them. The mockup's `placing-1` frame now starts from that slot and draws no dotted
arc.
