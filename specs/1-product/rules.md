# Rules

The puzzle as the challenge defines it, `docs/Pentalfa.pdf` (cited as *Ch. p. n*). These are
facts, not design. Where the document is ambiguous, the reading used is stated and put to the
user under Open questions. Terms are those of `CONTEXT.md`.

## Goal

A board has **N points**. The goal is to have **N−1 of them occupied** (*Ch. p. 1, p. 6*: "colocar
nos N pontos do tabuleiro N-1 peças"). That is a **win**.

## The move

Every move places one piece on a free point and moves it along a line to a free point; the
piece then never moves again (*Ch. p. 1, p. 6*: "Uma vez a peça foi colocada, ela não pode mais
ser mexida"). The challenge has two rules for the second half of the move:

- **Slide rule** (*Ch. p. 1*, version 1): the piece moves to a **neighbouring** free point on the
  line ("movida (por sobre a linha reta do tabuleiro) para uma posição vizinha livre").
- **Jump rule** (*Ch. p. 6*, version 2): the piece **jumps over one neighbouring point**, free or
  occupied, and lands on the next point on the line, which must be free ("saltando uma posição
  vizinha (livre ou ocupada) para a posição seguinte (que deve estar livre)").

The origin is free before and after a move, and a jumped-over point does not change; only the
destination becomes occupied. A move to a point is possible only when that point is free and at
least one of its origins is free (`CONTEXT.md`: *playable*).

## Stuck

The challenge does not name it, but it follows from the rules: when no free point is playable
and fewer than N−1 points are occupied, no move exists and the puzzle cannot be won from there
(`CONTEXT.md`: *stuck*). A state can also be **doomed** — moves remain but none leads to a win.

## Boards

As drawn in the challenge, with the four readings below (accepted by the user, 2026-11-30).

| Level (Ch.) | Page | Board | N | Pieces (N−1) | Rule |
|---|---|---|---|---|---|
| 0 | 2 | 5 points on one straight line | 5 | 4 | slide |
| 1 | 3 | triangle | 3 | 2 | slide |
| 2 | 3 | square | 4 | 3 | slide |
| 3 | 4 | pentagon | 5 | 4 | slide |
| 4 | 4 | 5-pointed star, crossings are not points | 5 | 4 (drawn: 5 — reading 1) | slide |
| 5 | 5 | circle with 8 points | 8 | 7 | slide |
| 6 | 5 | 8-pointed star {8/3}, crossings are not points | 8 | 7 | slide |
| 7 | 7 | circle with 8 points | 8 | 7 | jump |
| 8 | 7 | classic pentalfa: 5-pointed star whose 5 tips and 5 crossings are points; 5 lines of 4 points | 10 | 9 | jump |

The board definitions used for computation are in `tools/boards.py` (`CATALOGUE`); the numbers
derived from them are in `levels.md`.

## Facts derived from the rules

Computed by `python3 tools/boards.py`, tested in `tests/test_boards.py`:

- **Challenge level 7 cannot be won.** On the circle under the jump rule each point reaches only the
  points two away, so the even and the odd points form two groups that never interact. Each
  group always keeps at least one free point, so at most 6 of 8 points can be occupied; a win
  needs 7. Enumeration confirms: 0 winning games of 6 496.
- **Challenge level 4's "(5)" cannot be right.** N = 5 needs 4 pieces; the last point filled always leaves
  its origin free, so all N points can never be occupied on any board.
- **Same puzzle, different drawing.** Under the slide rule the 5-pointed star plays exactly like
  the pentagon (both are a ring of 5), and the 8-pointed star exactly like the circle of 8. Under
  the jump rule the classic pentalfa plays exactly like a ring of 10. Every number in
  `levels.md` is identical within each pair; only how hard it is to *see* the ring differs.

## Readings of the challenge

The document is ambiguous on four points. The user accepted these readings on 2026-11-30.

1. **Level 4 has 4 pieces.** The "(5)" on *Ch. p. 4* is a typo for N−1 = 4; 5 is impossible
   (see above).
2. **Rule per level.** Levels 0–6 use the slide rule (they follow version 1, *Ch. p. 1*); levels
   7–8 use the jump rule (they follow version 2, *Ch. p. 6*). The document never states it.
3. **The circle is one closed line** (`CONTEXT.md`: *closed line*), although the rule says "linha
   reta". Read as eight separate arcs, challenge level 7 would allow no move at all.
4. **Crossings are not points** (challenge levels 4 and 6, `CONTEXT.md`: *crossing*): no dot is drawn there.
   A piece passes through, never stops.

## Open questions

*(none)*
