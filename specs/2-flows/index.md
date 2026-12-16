# Flows — index

How a person moves through Pentalfa Kids. Two actors: the **child** (4–6, cannot read) and the
**teacher** (an adult who can read, `product.md`). Terms are those of `CONTEXT.md`; requirement
IDs are `specs/1-product/requirements.md`.

## Flows

| ID | Flow | Actor | Satisfies |
|---|---|---|---|
| F-01 | [Prepare a tablet](F-01-prepare-tablet.md) | teacher | R-01, R-03, R-05, R-48 |
| F-02 | [Open the game](F-02-open-game.md) | teacher or child | R-17, R-42, R-47 |
| F-03 | [Choose a level](F-03-choose-level.md) | child | R-14, R-16 |
| F-04 | [Make a move](F-04-make-move.md) | child | R-09, R-10, R-11, R-12, R-13, R-29, R-43 |
| F-05 | [Ask for a hint](F-05-hint.md) | child | R-30, R-31 |
| F-06 | [Undo and start over](F-06-undo-start-over.md) | child | R-20, R-21 |
| F-07 | [Get stuck](F-07-stuck.md) | child | R-26 |
| F-08 | [Win](F-08-win.md) | child | R-16, R-27 |
| F-09 | [Leave a level](F-09-leave-level.md) | child | R-28, R-48 |
| F-10 | [Reset for the next child](F-10-reset.md) | teacher | R-18, R-19 |
| F-11 | [Interrupted, reopened, rotated](F-11-interruptions.md) | either | R-07, R-17, R-42, R-48 |
| — | [Rules that hold in every flow](#rules-that-hold-in-every-flow) | either | R-23, R-24, R-25, R-36, R-40, R-41, R-42, R-45 |

## Map

```mermaid
flowchart TD
    prep["F-01 prepare a tablet"] --> open["F-02 open the game"]
    open --> choice(["choice"])
    choice -->|"touch a level picture"| choose["F-03 choose a level"]
    choose --> play(["play-empty"])
    play --> move["F-04 make a move"]
    move --> play
    play --> hint["F-05 hint"] --> play
    play --> undo["F-06 undo / start over"] --> play
    move -->|"no playable point, not a win"| stuck["F-07 stuck"]
    stuck --> undo
    move -->|"N−1 occupied"| win["F-08 win"]
    win --> choice
    play --> leave["F-09 leave a level"] --> choice
    choice --> reset["F-10 reset"] --> choice
    choice -. "any moment" .-> inter["F-11 interrupted, reopened, rotated"]
    play -. "any moment" .-> inter
    inter --> open
```

## Rules that hold in every flow

These apply everywhere and are not repeated in each flow.

- **A touch counts where the finger lands** (decided by the user, 2026-11-30, Q5). A touch on a
  point, a level picture or a control acts at the moment the finger lands; what the finger does
  afterwards — sliding, lifting elsewhere — is ignored. The only exception is the reset control,
  which acts after a 3-second hold (F-10). *Rejected:* acting when the finger lifts (a child who
  lands on one point and lifts on another would lose the touch or hit the wrong point, and the
  response would wait for the lift, against R-44).
- **One finger counts** (R-40). From the moment a finger lands until it lifts, every other touch
  is ignored.
- **Touches away from any point, level picture or control do nothing** (R-43) — except that a
  hint showing ends (R-30, F-05).
- **No browser gesture happens** over the game (R-41): no pull-to-refresh, zoom, long-press menu
  or text selection, in any flow.
- **Full screen on touch** (R-42). Every touch while the game is not in full screen also asks for
  full screen, and still acts as it normally would. The touch acts when the finger lands; the
  request goes out when that finger lifts, the only moment browsers grant it (R-42). It is judged
  at the lift: a finger that lifts during `loading`, or from the winning move to the end of the
  celebration (travel included), does not ask, wherever it landed (Q11, Q14, Q18) — so the
  winning touch does not ask; nor does an ignored or cancelled touch
  (Q15). Granted or
  refused, every flow is the same; only the room available changes (R-06).
- **Animations never hold the state** (R-45). A move, a shake, a hint pulse, a mark appearing: the
  state changes at the touch, and a touch made while an animation plays acts on the new state at
  once. The only time touches are refused is from the winning touch to the end of the
  celebration, the winning piece's travel included (R-27, F-08).
- **Nothing happens on its own** (R-36), except the celebration's return to the level choice
  (F-08). Attention animations (stuck, hint) may keep playing; no state changes by waiting.
- **Rotation changes only the layout** (R-07, F-11), in every state below.
- **Sounds** (R-23): a completed move, "not here", stuck and win. No speech (R-24), no words to
  read (R-25).

## Screen states

The list stage 3 designs. A **base state** is what the screen is; an **overlay** is something
shown on top of a base state for a while. Every state appears in portrait and landscape (R-07),
with and without full screen (R-06, R-42).

### Base states

| State | What the person perceives | Reached by |
|---|---|---|
| `choice` | The eight level pictures in order (R-14), won ones marked (R-16), the discreet reset control (R-18). | F-02, F-03, F-08, F-09, F-10, F-11 |
| `play-empty` | A level's board, every point free, the reserve full. Back and hint available; undo and start over not (R-20, R-21). | F-03, F-04, F-06 |
| `play-origin` | A piece sits on the chosen origin, the reserve one piece shorter; every reachable free point lit, no other (R-29). | F-04 |
| `play-under-way` | At least one move made, no origin chosen. Back, hint, undo and start over available. | F-04, F-05, F-06 |
| `play-stuck` | `play-under-way` with no playable point: stuck sound, free points briefly shown unreachable, undo and start over drawing attention (R-26). | F-04, F-07 |
| `play-celebration` | The board celebrating, with the win sound, at most 3 s. No in-level control shown; touches do nothing (R-27). | F-08 |

`play-origin` exists with and without moves made (undo and start over follow `play-empty` or
`play-under-way` accordingly). A doomed state looks exactly like `play-under-way` or
`play-origin`: being doomed is not shown (R-29, R-31).

### Overlays

| Overlay | Over | What the person perceives | Reached by |
|---|---|---|---|
| `moving` | `play-origin` becoming `play-under-way`, `play-stuck` or `play-celebration` | The piece travelling along the line from origin to destination (R-10), passing through crossings (`rules.md`), or over the jumped point (level 8); the move sound. | F-04 |
| `not-here` | any `play-*` but `play-celebration` | The touched point shaking gently, the "not here" sound (R-43). | F-04 |
| `hint-move` | `play-empty`, `play-under-way` | One free point and one destination pulsing (R-30). | F-05 |
| `hint-destination` | `play-origin` | The hinted destination pulsing among the lit ones, told apart from them (R-30). | F-05 |
| `hint-cancel` | `play-origin` | The chosen origin pulsing, as a sign to touch it again (R-30). | F-05 |
| `hint-undo` | `play-under-way`, `play-origin`, `play-stuck` | The undo control pulsing (R-31). | F-05 |
| `mark-appearing` | `choice` | The just-won level's mark appearing — or, if it was already marked, animating again (F-08). | F-08 |
| `resetting` | `choice` | The circular indicator on the reset control filling while it is held (R-18). | F-10 |

### Outside the game

Not designed in stage 3 — named so every branch ends somewhere.

| Place | What it is | Reached by |
|---|---|---|
| `loading` | The file opening, before the level choice accepts touches (≤ 3 s, R-47). | F-02 |
| `dead-page` | What the browser shows when the game cannot run: the file opened in Android's "HTML Viewer" (JavaScript off), or a Chrome below the floor of R-05. Nothing specific is shown (decided by the user, 2026-11-30, Q8). | F-01, F-02 |
| `outside` | Anywhere that is not the game's page: the Files app, the home screen, another app or tab. | F-01, F-09, F-11 |

## Decisions taken in this stage

| # | Decision | Rejected | Where |
|---|---|---|---|
| Q1 | Touching the hinted origin keeps the hinted destination pulsing until the move is made. | The hint ends at that touch (the good destination is lost among the lit ones); a one-step hint (contradicts R-09). | R-30 amended; F-05 |
| Q2 | Inside a level the system back button does what the back control does. *(Its rejected "catch it on every screen" was taken up for the level choice in Q19.)* | Leave it to the browser everywhere; catch it on every screen. | R-48 amended; F-09 |
| Q3 | The touch that asks for full screen also acts. | A first touch that only asks. | F-02 |
| Q4 | Every touch outside full screen asks for it again. | Only the first touch after opening. | R-42 amended; F-11 |
| Q5 | A touch counts where the finger lands. | Counting at lift. | this index |
| Q6 | Every win replays the mark's animation, new mark or not. | Only the first win of a level animates. | F-08 |
| Q7 | Nothing special when all eight levels are marked. | An extra celebration on the level choice. | F-08 |
| Q8 | Nothing specific is shown when the game cannot run. | A pt-BR sentence for the teacher (would need an exception to R-25); a wordless picture. | F-01, F-02 |
| Q9 | During the celebration the game absorbs the system back button. | Leaving it to the browser (a stray press at the win could leave the page). | R-48 amended; F-08, F-09 |
| Q10 | A finger sliding off the reset control does not cancel the hold. | Leaving the control cancels (a child's finger drifts). | F-10 |
| Q11 | Touches during `loading` and the celebration do not ask for full screen. | Every touch asks (the request would fire at the moment of the win). | R-42 amended; F-02, F-08 |
| Q12 | Touching the pulsing destination before the hinted origin has no special case. | Treating it as the hinted origin (one more rule; stage 3 makes the origin read as first). | F-05 |
| Q13 | A celebration hidden by the page going out of sight is over when the page is seen again. | Resuming its remaining time. | F-11 |
| Q14 | Whether a touch asks for full screen is judged at the lift: none during `loading` or the celebration, the winning touch included. | Judging by where it landed (the winning touch would ask at the win). | R-42 amended; F-02, F-08 |
| Q15 | Ignored (R-40) and cancelled touches do not ask for full screen. | Every finger asks. | R-42 amended; this index |
| Q16 | The page going out of sight cancels a reset hold; nothing is reset. | Letting the 3 s run while hidden. | F-10, F-11 |
| Q17 | The celebration's at most 3 s count from the landing of the winning piece. | From the winning touch (the travel would eat into it). | F-08 |
| Q18 | No finger that lifts from the winning move on, the travel included, asks for full screen. | A second finger lifting during the travel asks. | R-42 amended; F-08, this index |
| Q19 | On the level choice the game also absorbs the system back button, one press per touch (2026-12-01, after the emulator probe showed a press there closes the game even when pinned). | Keep stage 2's rule (the browser handles it); absorb only inside a level. | R-48 changed; F-09, F-11 |

## Open questions

*(none)* — the questions of the three `spec-reviewer` passes were decided by the user as Q9–Q18.
The device test once deferred in `requirements.md` (items 1–3) was replaced on 2026-12-01 by an
emulator probe and the change to R-48; its outcomes are in F-01, F-02, F-09 and F-11.
