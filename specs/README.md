# Specs

The game is built from these documents and from nothing else. A document counts once the user
has approved it, and only for as long as neither it nor anything upstream of it has changed.

## Stages

| # | Folder | Answers | Done when |
|---|---|---|---|
| 1 | `1-product/` | What is the game, for whom, under which constraints, and what is out? | Every requirement has an ID and can be checked by someone who did not write it. Every rule cites the challenge document. |
| 2 | `2-flows/` | How does a person move through it, every branch included? | Every interactive requirement is satisfied by a flow, and every branch of every flow ends somewhere named. |
| 3 | `3-screens/` | What is on screen, in every state? | Every flow step lands on a named screen state. `visual-critic` raises no defect on the mockups. |
| 4 | `4-components/` | Which reusable pieces make the screens, and how does each behave? | Every element of every screen maps to a component, and every component state appears on some screen. |
| 5 | `5-architecture/` | How is it built, and how do we know it matches the specs? | Every requirement has a verification method. The build is planned as increments the user can see. |
| 6 | `../game/` | The game. | Built increment by increment, each shown to the user. |

**Why this order.** Flows decide which screens exist; screens decide which components are
needed; the architecture comes last so that the design drives the technology and not the other
way round. A product constraint about technology — "it must run offline from one file", say —
still belongs in stage 1, because it is something the user decides about the product.

## The loop, every stage

1. **Draft.** Read the approved upstream and this stage's README. Write the documents. Anything
   that would have to be guessed becomes an open question.
2. **Self-review.** Run `spec-reviewer` on the stage — and in stage 3, `visual-critic` on mockup
   screenshots. Fix the defects it finds.
3. **Present.** Tell the user what was produced (paths), which decisions were taken and which
   alternatives rejected, and the open questions, each with a recommendation. **Then stop.**
4. **Iterate** on the user's answers, back through step 2.
5. **Approve.** Only after the user says they approve:
   `python3 tools/sdd.py approve specs/<n>-<stage>` (whole stage) or a single document path.
   When the agent runs it, the hook asks the user to confirm; the user may also run it in a
   terminal.
6. **Next stage** — in a later turn, never the one that asked for approval.

Documents can be approved one at a time as they settle. The next stage opens when **every**
document of this one is approved.

## Approvals

`approvals.json` is a ledger: for each approved document, the SHA-256 of the bytes the user
approved and a fingerprint of the upstream it was approved against. Only `sdd.py approve`
writes it; the hook refuses everything else.

| Status | Meaning |
|---|---|
| `approved` | Unchanged since approval, and so is everything upstream. |
| `changed` | Edited after approval. Needs review again. |
| `stale` | Unchanged, but something upstream changed since. Needs a look in that light. |
| `pending` | Never approved. |

**Going back is normal.** An upstream document may be edited at any time. Doing so turns it
`changed`, everything downstream `stale`, and locks the later stages until the user re-approves
them — in one call if nothing downstream needs to change:
`python3 tools/sdd.py approve specs/2-flows specs/3-screens`.

## Conventions

**IDs.** Anything downstream work must point at gets a stable ID: `R-01` requirement, `F-01`
flow, `S-01` screen, `C-01` component. Assigned once, never reused; a dropped item keeps its ID,
marked retired. Downstream documents cite what they serve — `Satisfies: R-03, R-07`,
`Reached by: F-02`, `Used by: S-01, S-04` — and that is what lets `spec-reviewer` find gaps.

**Visible text.** Specs are English. Every string a player can see or hear is quoted verbatim
in pt-BR where it is specified, so nothing gets translated at build time.

**Open questions.** Each document ends with an `## Open questions` section, empty when there
are none. A document with open questions is not ready for approval, unless the user explicitly
defers a question — then it says so, and by when it must be answered.

**Diagrams** are Mermaid in Markdown. **Mockups** (stage 3) are static, self-contained
HTML or SVG next to their screen document: sketches that make a document reviewable, not the
implementation. The build does not copy them.

**Sources.** The rules of the puzzle come from `docs/Pentalfa.pdf`; a spec that relies on them
cites the section. Any other fact a spec relies on — a browser limit, a measurement — says where
it came from.
