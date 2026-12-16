# ADR 0001 — Miniature and branch details taken from the stage-3 mockups

Date: 2026-12-01. Increment 1 of the build. Decided by the user on the agent's recommendation
("Yes, all of them"), before code was written.

## Context

Four small drawing values are not written in any spec text. They appear only in the stage-3
mockups, `specs/3-screens/S-01-level-choice.html` and `S-02-level.html`, which `visual-critic`
judged before stage 3 was approved:

| Value | Mockup | Spec text |
|---|---|---|
| Margin between a miniature's point centres and the card's edge | 22 px (`fit(…, 22)`) | C-01 `miniature`: "fitted into what is left, centred" |
| A miniature bed's rim | 2 px | C-02: "same colours" |
| A miniature bud's scale | 0.48 × bed radius / 12 | C-02: "the same, scaled with the bed" |
| A waiting ladybug's scale on the branch | 0.72 (landscape), 0.70 (portrait) of the 40 px ladybug | C-03, C-04: "≈ 30 px" |

## Decision

The build uses the mockups' values: `MINI_PAD` in `game/src/layout.js`, `MINI_RIM` and `MINI_BUD`
in `game/src/view/point.js`, `WAITING` in `game/src/view/ladybug.js`. Each one is consistent with
the spec text it fills in. None of them changes a requirement, a measurement or a decision of
stages 1–5, so no spec is edited.

## Consequences

The level cards and the branch look like the approved mockups. If one of these values is
changed later, this ADR changes with it.
