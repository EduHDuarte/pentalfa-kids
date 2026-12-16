# Stage 3 — Screens

**Answers:** exactly what is on screen, in every state, at the target device size.

**Inputs:** the approved stages 1–2. The screen states listed in `specs/2-flows/index.md` are
this stage's table of contents.

## Documents

One document per screen, `S-xx-<name>.md`, usually with a mockup beside it
(`S-xx-<name>.html` or `.svg`). Each states:

- ID, `Reached by:` flow IDs, `Satisfies:` requirement IDs.
- Its purpose in one sentence, from the child's point of view.
- Layout in the orientation stage 1 designs for — what is where, and relative sizes.
- Every state it can be in, and what changes between them.
- Everything tappable: what it does, and its size against the minimum in stage 1.
- Every visible or audible string, verbatim in pt-BR. For a pre-literate audience this should
  be close to none.
- Motion, its reduced-motion version, and sound if stage 1 allows it.

## Mockups

Static and self-contained — no network, no build step. They exist to make the document
reviewable; they are not the implementation, and the build does not copy them.

Before showing the user: screenshot each state at the target viewport, give the screenshots to
`visual-critic` (which must not see the document), and fix every defect it raises. Taste notes
may stand; mention them.

## Done when

- Every flow step lands on a named state of some screen.
- `visual-critic` raises no defect on any state of any screen.
- `## Open questions` is empty, or each entry is deferred by the user.
