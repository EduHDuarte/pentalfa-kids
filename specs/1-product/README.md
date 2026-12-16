# Stage 1 — Product

**Answers:** what the game is, for whom, on what, under which constraints — and what is out.

**Inputs:** the user, above all; run this stage as an interview (the `grilling` skill). The
original challenge document, `docs/Pentalfa.pdf`, for the rules of the puzzle.

## Documents

Suggested split; merge or divide as the content demands.

- `product.md` — vision; who plays and who sets the game up; where, on what device, for how
  long; how we will know it works with a child.
- `rules.md` — the puzzle: board, pieces, the move rule or rules, win, stuck. These are facts
  from the challenge — cite them, do not redesign them.
- `levels.md` — which boards, in which order, and why. Every board is small enough to enumerate
  every possible game, so difficulty can be measured; argue the order from numbers, not
  intuition.
- `requirements.md` — functional requirements (`R-xx`), and the constraints: platform and
  browsers, offline, distribution, accessibility, touch, motion, sound, persistence.
- `scope.md` — what is out, and what is explicitly a non-goal.

Domain terms go in `/CONTEXT.md`, changed in the same edit that introduces them.

## Decisions this stage must take explicitly

None has a default. Each is the user's call, put to them with a recommendation.

- **Technology constraints.** Must it run offline, from a single file, with nothing to install?
  Is JavaScript allowed? Each answer rules things in or out — sound, saved progress, undo.
- **The move gesture.** The challenge places a piece on a free point and moves it to another.
  Only the destination changes the state of the game (see *state* in `CONTEXT.md`), so the
  gesture can be one tap on the destination, or the full two-step move.
- **Levels.** Which boards, in which order; whether the jump-rule boards are in.
- **Losing.** Can the child lose? Undo, removing a piece, restart.
- **Help.** A hint or not; what it shows; how long it stays.
- **Stuck and win.** What the child experiences at each.
- **Themes.** How many, and whether the child can switch.
- **Progress.** Marks across levels; persistence across sessions.
- **Devices.** Orientation; which tablets and browsers — iPads run Safari, whatever the
  development machine runs.
- **Accessibility floor.** Contrast, minimum touch target, reduced motion, keyboard.

## Done when

- Every requirement has an ID and could be checked by someone who did not write it.
- Every rule cites the challenge document.
- Every decision above is taken, or explicitly deferred by the user.
- `## Open questions` is empty in every document, or each entry is deferred by the user.
