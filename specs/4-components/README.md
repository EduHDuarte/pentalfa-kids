# Stage 4 — Components

**Answers:** which reusable pieces the screens are made of, and exactly how each behaves.

**Inputs:** the approved stages 1–3.

## Documents

One document per component, `C-xx-<name>.md` — a point, a piece, a line, a board, a level
marker, a restart control, whatever the screens actually use. Each states:

- ID, and `Used by:` the screen IDs.
- Anatomy: its parts.
- What it shows, in the domain terms of `/CONTEXT.md`.
- Every visual state, what triggers each, and the transitions between them. Together they must
  cover every state the screens show.
- Interaction: what a tap does, the target size, and what happens when a tap is not allowed.
- Motion and its reduced-motion version; sound if stage 1 allows it.
- What varies per theme, if stage 1 has themes.
- Accessibility: its pt-BR label, focus, contrast.

`index.md` maps every element of every screen to its component, or marks it one-off.

## Done when

- Every element of every screen maps to a component or is marked one-off.
- Every state of every component appears on some screen.
- `## Open questions` is empty, or each entry is deferred by the user.
