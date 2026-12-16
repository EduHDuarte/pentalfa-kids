# F-05 — Ask for a hint

**Satisfies:** R-30, R-31
**Actor:** the child. **Trigger:** the child touches the hint control. It is available in every
in-level state except the celebration (R-30, R-27): `play-empty`, `play-under-way`,
`play-origin`, `play-stuck`.

What the hint shows depends on whether the state can still be won (`tools/boards.py`,
`can_win`) and on whether an origin is chosen. The empty board can be won on every level of the
game (`python3 tools/boards.py`, *Safe first move* ≥ 2 on each), so the very first hint always
shows a move.

## Flowchart

```mermaid
flowchart TD
    a["1 child touches hint"] --> w{"2 can the state still be won?"}
    w -->|"no: doomed or stuck"| hu(["hint-undo"])
    w -->|"yes"| o{"3 origin chosen?"}
    o -->|"no"| hm(["hint-move"])
    o -->|"yes, it has a good destination"| hd(["hint-destination"])
    o -->|"yes, it has none"| hc(["hint-cancel"])
    hm --> t1{"4 next touch"}
    t1 -->|"the hinted origin"| hd
    t1 -->|"anything else"| end1(["hint ends; touch acts normally"])
    end1 -->|"if it was the hint control"| a
    hd --> t2{"5 next touch"}
    t2 -->|"the hinted destination"| mv(["F-04 step 6: moving"])
    t2 -->|"anything else"| end1
    hc --> t3{"6 next touch"}
    t3 -->|"the chosen origin"| cancel(["F-04 step 4: cancel"])
    t3 -->|"anything else"| end1
    hu --> t4{"7 next touch"}
    t4 -->|"undo"| f06(["F-06: undo"])
    t4 -->|"anything else"| end1
```

## Steps

1. The child touches the hint control.
2. **Can the state still be won?** The state is the set of occupied points; a chosen origin is
   not part of it (`CONTEXT.md`), so the piece sitting on it is not counted.
   - **No — doomed or stuck** (R-31) → the undo control pulses (`hint-undo`) → step 7. This holds
     with or without an origin chosen. The state always has at least one move made here (the
     empty board is never doomed), so undo is available.
   - **Yes** → step 3.
3. **Is an origin chosen?**
   - **No** → one free point and one of its destinations pulse, such that making that move keeps
     a win reachable (`hint-move`) → step 4. When several moves would do, any may be shown;
     asking again in the same state may show another (R-30).
   - **Yes, and the chosen origin has a destination that keeps a win reachable** → that
     destination pulses among the lit ones, told apart from them (`hint-destination`) → step 5.
   - **Yes, but no destination of the chosen origin keeps a win reachable** → the chosen origin
     pulses, as a sign to touch it again (`hint-cancel`) → step 6. This is common on the big
     boards: on level 8, for 290 of the 450 (winnable state, origin with an exit) pairs, no
     destination of that origin keeps the win (computed with `tools/boards.py`, 2026-11-30).
4. **After `hint-move`**, the next touch:
   - **The hinted origin** → it becomes the chosen origin as in F-04 step 2, and the hinted
     destination keeps pulsing among the lit ones (`hint-destination`, R-30 as amended — Q1) →
     step 5.
   - **Anything else** → the hint ends and the touch acts as it normally would: another point
     (F-04), a control (F-05, F-06, F-09), or nothing (background). This includes touching the
     pulsing destination first: it becomes a chosen origin like any free point with an exit, with
     no special case (Q12); making the hinted origin read as the one to touch first is stage 3's.
5. **After `hint-destination`**, the next touch:
   - **The hinted destination** → the move is made (F-04 step 6), and the hint ends.
   - **Anything else** → the hint ends and the touch acts as it normally would — another lit
     destination still makes that move (F-04 step 6); the chosen origin cancels (F-04 step 4).
6. **After `hint-cancel`**, the next touch:
   - **The chosen origin** → cancel (F-04 step 4); the hint ends. Asking again now shows a good
     move (step 3, first branch).
   - **Anything else** → the hint ends and the touch acts as it normally would.
7. **After `hint-undo`**, the next touch:
   - **Undo** → F-06. If an origin was chosen, this undo only cancels it (R-20) and the state is
     still not winnable: asking again points at undo again. Otherwise it takes back the last
     move; asking again points at undo for as long as the state cannot be won, and at a good move
     once it can (R-31).
   - **Anything else** → the hint ends and the touch acts as it normally would.

In every branch, touching the hint control again while a hint shows ends it and asks again
(step 1). No hint changes the state by itself, and no hint ends by waiting (R-36). If the state
was stuck, the stuck attention on undo and start over (F-07) continues under `hint-undo`.

## Screen states

`play-empty`, `play-under-way`, `play-origin`, `play-stuck`, `hint-move`, `hint-destination`,
`hint-cancel`, `hint-undo`, `moving` (via F-04).

## Open questions

*(none)*
