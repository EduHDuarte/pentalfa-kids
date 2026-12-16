# Stage 5 — Architecture

**Answers:** how the game is built, and how we will know it matches the specs. It comes last so
that the design drives the technology; the constraints it must respect are in stage 1.

**Inputs:** the approved stages 1–4.

## Documents

- `architecture.md` — the stack and why, against stage 1's constraints; the structure of
  `game/`; how the rules and the game state are modelled; how levels are defined (as data, not
  code); where each component lives; theming; how to build, run and distribute.
- `verification.md` — for every requirement ID, how it is verified: unit test, browser test,
  visual review, a session with a child. The test seams, and what each one covers.
- `plan.md` — the build as increments, smallest first. Each ends in something the user can see
  and has its own exit check.

Every choice with a real alternative is argued in the document: context, decision,
consequences, the alternative rejected and why. `docs/adr/` is for decisions taken later,
during the build, that do not change a spec — one that does goes back through stage 5.

## Done when

- Every requirement ID has a verification method.
- Every component has a home in the structure.
- Every increment in the plan ends in something the user can see.
- `## Open questions` is empty, or each entry is deferred by the user.
