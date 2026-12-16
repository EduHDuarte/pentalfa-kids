# Stage 2 — Flows

**Answers:** how a person moves through the game, step by step — including every way it can go
wrong, and every way out.

**Inputs:** the approved stage 1.

## Documents

- `index.md` — the map: how the flows connect, and the list of **screen states** they pass
  through. That list becomes stage 3's table of contents.
- One document per flow, `F-xx-<name>.md`. Candidates: first launch, choosing a level, playing,
  winning, getting stuck, restarting, leaving in the middle, coming back later, and whatever the
  adult who sets the game up has to do.

Each flow states:

- ID, name, and `Satisfies:` the requirement IDs it serves.
- Who acts, and what triggers it.
- The steps — a Mermaid flowchart plus a numbered list. Every branch ends somewhere named.
- What the person perceives at each step, in words, not layout. Layout is stage 3.
- The screen states it passes through, by name.

## Done when

- Every requirement about interaction is satisfied by at least one flow.
- Every branch of every flow ends, and every screen state named appears in `index.md`.
- `## Open questions` is empty, or each entry is deferred by the user.
