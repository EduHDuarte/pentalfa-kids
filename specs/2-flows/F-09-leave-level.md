# F-09 — Leave a level

**Satisfies:** R-28, R-48
**Actor:** the child. **Trigger:** in a level, outside the celebration, the child touches the
back control or presses the system back button; or, during the celebration or on the level
choice, presses the system back button.

## Flowchart

```mermaid
flowchart TD
    p(["any play-* but play-celebration"]) --> a{"1 how?"}
    a -->|"back control"| d["2 moves discarded"] --> choice(["choice"])
    a -->|"system back"| fs{"3 in full screen?"}
    fs -->|"yes"| x["Chrome leaves full screen only"] --> p
    fs -->|"no, armed"| d
    fs -->|"no, unarmed"| out(["outside: F-11"])
    cel(["play-celebration"]) -->|"system back, armed or in full screen"| cel
    cel -->|"system back, unarmed"| out
    choice -->|"system back"| b{"4 in full screen? armed?"}
    b -->|"full screen: leaves it only"| choice
    b -->|"armed: absorbed"| choice
    b -->|"unarmed: page closes"| out
```

## Steps

1. In a level — `play-empty`, `play-origin`, `play-under-way` or `play-stuck`, with or without an
   overlay — the child leaves:
   - **Back control** → step 2.
   - **System back button** → step 3.
2. One touch returns to the level choice (`choice`). The level's moves and any chosen origin are
   discarded (R-28): opening the level again starts it empty (F-03). Win marks are unchanged.
3. **System back button inside a level** does what the back control does (R-48).
   - **In full screen** → Chrome uses the press to leave full screen, without reaching the game
     (emulator probe, `requirements.md`, Open questions, item 3); the level is unchanged, and the
     next touch asks for full screen again (R-42, F-11). A second press is handled as below.
   - **Not in full screen** → the game absorbs the press if it is *armed* (`CONTEXT.md`): the
     lift of every touch arms it once, and a press that reaches the game uses it up (R-48). Armed → step 2. Unarmed (a second
     press with no touch in between) → the browser closes the page → `outside`, F-11.
   - **During the celebration** the game absorbs the button (R-48): it has no effect and the
     celebration continues (F-08). In full screen the first press only leaves full screen. Since
     touches do nothing during the celebration, nothing re-arms it: a press that finds it
     unarmed closes the page → `outside`, F-11 (accepted by R-48).
4. **System back button on the level choice**: the game absorbs it too (R-48, as changed on
   2026-12-01).
   - **In full screen** → Chrome leaves full screen only: `choice`.
   - **Armed** (there has been a touch since the last press reached the game) → nothing
     happens: `choice`.
   - **Unarmed** (before the first touch after the file was opened, or a second press with no
     touch in between) → the browser closes the page, pinned or not → `outside`; F-11 says how
     the game comes back.

## Screen states

`play-empty`, `play-origin`, `play-under-way`, `play-stuck`, `play-celebration`, `choice`,
`outside`.

## Open questions

*(none)* — step 4's outcome, once deferred to a device test, was settled by the emulator probe and
by the change to R-48 (`requirements.md`, Open questions, item 3; 2026-12-01).
