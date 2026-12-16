# Pentalfa Kids

The Pentalfa puzzle as a game for **4–6 year olds** — Brazilian children who cannot read yet —
played on a tablet.

## Working mode (changed 2026-12-16 by the user)

**The stage-by-stage approval pipeline described below is no longer followed.** Stages 1–5 stay
as the reference for what the game should be, but nothing waits for approval any more:

- Implement only what the user asks for in the session. Do not start work they did not ask for.
- The user validates **visually** (screenshots or the running game). There is no real-tablet test.
- Edit specs, code and tests wherever the request needs. Keep specs in step with a change when
  that is cheap, but do not block on reviews, approvals or `sdd.py status`.
- The hooks in `.claude/settings.json` are removed. Leave the approvals record under `specs/`
  as it is. Known open contradiction, accepted by the user: R-48 (a back press after a reload
  does nothing) against F-09 (an unarmed press closes the page).
- The rules of the puzzle still come from `docs/Pentalfa.pdf`. The language rule below still
  holds: docs, code and commits in English, everything the player sees in pt-BR.

Everything below describes the old pipeline: background, not rules to wait on.

---

This repository was built **spec-first**. The game is generated from specs the user has
approved, stage by stage, and from nothing else. The rules of the puzzle come from the original
challenge document, `docs/Pentalfa.pdf`.

(Old pipeline: `python3 tools/sdd.py status` said which stage was open.)

## The pipeline

| # | Stage | Folder | Answers |
|---|---|---|---|
| 1 | product | `specs/1-product/` | What is the game, for whom, under which constraints, and what is out? |
| 2 | flows | `specs/2-flows/` | How does a person move through it, every branch included? |
| 3 | screens | `specs/3-screens/` | What is on screen, in every state? |
| 4 | components | `specs/4-components/` | Which reusable pieces make the screens, and how does each behave? |
| 5 | architecture | `specs/5-architecture/` | How is it built, and how do we know it matches the specs? |
| 6 | build | `game/` | The game. |

The loop each stage follows, the approval mechanics and the conventions (IDs, open questions,
mockups) are in `specs/README.md`. What a stage must contain, and when it is done, is in the
README of its folder.

## Rules of engagement

1. **The user validates every stage. Wait for it.** Draft, self-review, present, stop. Never
   start the next stage in the turn that asks for approval. Silence, an "ok" to something else,
   or a go-ahead on one document is not approval of a stage.
2. **You never approve.** Approval is recorded by `python3 tools/sdd.py approve <path>`, run only
   after the user says, in their own words, that they approve — and the hook then makes them
   confirm it. They may also run it themselves. Never edit `specs/approvals.json`.
3. **Ask, don't assume.** Whatever the approved upstream does not settle becomes an open
   question for the user, with your recommendation — never a quiet default.
4. **Upstream wins.** When later work exposes a gap or a mistake upstream, fix the upstream
   document and tell the user. That un-approves it and re-locks every stage after it, by
   design. Never patch around it downstream.
5. **The challenge defines the puzzle; the specs decide everything else.** The rules come from
   `docs/Pentalfa.pdf`, and the product spec cites them rather than redesigning them.
   Technology, gesture, levels, look and feel are decided in the specs, with the user.
6. **The build implements the specs, nothing more.** It follows the increments planned in
   stage 5, each shown to the user before the next starts. Anything the specs do not cover
   goes back through rule 4.

## Language

**Documentation, specs, code, comments and commit messages are English. Everything a player
sees is Portuguese (pt-BR):** `<title>`, `lang`, screen-reader text, alt text, level and theme
names, any word that ever reaches the screen. Specs quote those strings verbatim, in pt-BR.

A Portuguese identifier and an English button label are both defects. `spec-reviewer` checks
this.

## Automatic gates

Two hooks in `.claude/settings.json`. They are right when they stop you:

- **PreToolUse** (`tools/hooks/stage_gate.py`) denies writing into a stage whose upstream is not
  approved — through Write and Edit, and through shell redirections. It denies any change to
  `specs/approvals.json`, and turns `sdd.py approve` into a permission prompt the user answers.
- **Stop** (`tools/hooks/on_stop.py`) shows the user any file changed in a locked stage that got
  past the first hook. It warns; it does not block.

Paths no stage owns are never gated: `docs/`, `tools/`, `tests/`, `.claude/`, `.agents/`,
root-level `*.md`, `specs/README.md` and each stage's `README.md`. Every other path outside
`specs/` belongs to the build stage.

`python3 -m pytest tests/ -q` tests the pipeline tooling.

## Subagents

- **`spec-reviewer`** — reviews a stage against the approved upstream: gaps, orphans,
  contradictions, ambiguity, silent decisions, language. Run it before every approval request,
  so the user's time goes to judgment rather than proofreading. In the build, it reviews code
  against the specs.
- **`visual-critic`** — judges screenshots without having seen the code or the design
  rationale. Its value is that it cannot rationalize what it helped make. Run it on stage-3
  mockups before the user sees them, and on the built game after any visual change.

## Skills

- `grilling` — interview the user decision by decision. The natural way to run stage 1, and to
  stress-test any draft before asking for approval.
- `research` — check a fact against primary sources (browser support on the target tablet, a
  platform limit) instead of assuming it.
- `frontend-design` — visual quality in stages 3 and 4, remembering that the 4–6 constraints
  are harder than adult UI practice and take precedence.
- `tdd` — the build stage and `tools/`, test-first, at the seams stage 5 agrees.
- `handoff` — only for passing on an unfinished conversation. Between stages, the approved
  specs and `sdd.py status` are the handoff.

## Layout

```
specs/            the source of truth: one folder per stage, and approvals.json
game/             the build (stage 6) — does not exist until stages 1–5 are approved
docs/Pentalfa.pdf the original challenge: the rules of the puzzle
docs/adr/         decisions taken during the build that do not change a spec
tools/sdd.py      pipeline status and approvals
tools/hooks/      the gates
tests/            tests for tools/
CONTEXT.md        domain vocabulary
```
