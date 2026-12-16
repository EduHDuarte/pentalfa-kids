# Levels

Which boards of the challenge are in the game, in which order, and why. Board definitions and
rules are in `rules.md`. "Level (Ch.)" is the challenge's own numbering (`CONTEXT.md`:
*challenge level*). The game keeps the challenge's order but numbers its levels 1–8
(`CONTEXT.md`: *level*), decided below.

## The numbers

Exhaustive enumeration of every possible game on every board: `python3 tools/boards.py`
(`tools/boards.py`, tested by `tests/test_boards.py`). Output on 2026-11-30:

| Level (Ch.) | Board | Rule | N | Games | Won | Random win (dest) | Random win (move) | Doomed states | Safe first move |
|---|---|---|---|---|---|---|---|---|---|
| 1 | triangle | slide | 3 | 6 | 6 | 100.0% | 100.0% | 0 | 3/3 |
| 2 | square | slide | 4 | 20 | 16 | 66.7% | 50.0% | 0 | 4/4 |
| 3 | pentagon | slide | 5 | 70 | 40 | 33.3% | 16.7% | 5 | 5/5 |
| 4 | star5 | slide | 5 | 70 | 40 | 33.3% | 16.7% | 5 | 5/5 |
| 0 | line5 | slide | 5 | 46 | 16 | 13.3% | 4.2% | 9 | 2/5 |
| 5 | circle8 | slide | 8 | 6 128 | 512 | 1.3% | 0.1% | 160 | 8/8 |
| 6 | star8 | slide | 8 | 6 128 | 512 | 1.3% | 0.1% | 160 | 8/8 |
| 8 | pentalfa | jump | 10 | 196 000 | 2 560 | 0.1% | 0.0% | 820 | 10/10 |
| 7 | circle8-jump | jump | 8 | 6 496 | 0 | 0.0% | 0.0% | 189 | 0/8 |

- *Games*: every sequence of destinations from the empty board until no move is left.
- *Random win*: the chance that a player choosing uniformly at random wins — among playable
  destinations (*dest*), or among legal (origin, destination) pairs (*move*), which is what the
  two-step gesture (R-10) offers. The measure of how much the board punishes not thinking.
- *Doomed states*: reachable states that still accept moves but can no longer be won.
- *Safe first move*: first moves after which a win is still reachable.

### How deep a loss goes

`python3 tools/boards.py --undo`: for every losing game, how many moves must be undone, from the
end, to get back to a state that can still be won. Output on 2026-11-30 (boards in the game):

| Ch. level | Board | Losing games | Mean undos | Lost games escaped by 1 undo |
|---|---|---|---|---|
| 0 | line5 | 30 | 2.40 | 13.3% |
| 1 | triangle | 0 | – | – |
| 2 | square | 4 | 1.00 | 100.0% |
| 3 | pentagon | 30 | 1.67 | 33.3% |
| 4 | star5 | 30 | 1.67 | 33.3% |
| 5 | circle8 | 5 616 | 4.03 | 2.3% |
| 6 | star8 | 5 616 | 4.03 | 2.3% |
| 8 | pentalfa | 193 440 | 5.72 | 0.3% |

The mistake that loses a game is usually made well before the child is stuck. On the 8- and
10-point boards one undo almost never helps: a loss is typically 4–6 moves deep, close to the
whole game.

## Which boards

*Decided by the user, 2026-11-30.*

**Eight boards: every board of the challenge except challenge level 7.**

- **Challenge level 7 is out:** it cannot be won (`rules.md`, *Facts derived from the rules*). See
  `scope.md`.
- **The stars (Ch. levels 4 and 6) are in,** although each plays exactly like the polygon before
  it: the logic is the same, but the ring is harder to *see* when lines cross without points.
  They also soften the steepest step in the list, from 5 points to 8.
- **The classic pentalfa (Ch. level 8) is in,** as the only jump-rule board. Its jump links
  form a single ring of ten (`tests/test_boards.py`), so the reasoning the child built on the
  slide boards still applies.

*Rejected:* slide rule only, five boards without repeats (drops the namesake board and the step
before the circle); six boards without the stars (no step between 5 and 8 points); replacing
challenge level 7 with a winnable jump circle of 7 (not in the challenge, and it plays exactly like a
slide circle of 7 — it would add only the jump animation).

## Order

*Decided by the user, 2026-11-30.*

**The challenge's own order.** The game's levels 1–8 are:

| Game level | Ch. level | Board | Random win (dest) |
|---|---|---|---|
| 1 | 0 | line5 | 13.3% |
| 2 | 1 | triangle | 100.0% |
| 3 | 2 | square | 66.7% |
| 4 | 3 | pentagon | 33.3% |
| 5 | 4 | star5 | 33.3% |
| 6 | 5 | circle8 | 1.3% |
| 7 | 6 | star8 | 1.3% |
| 8 | 8 | pentalfa | 0.1% |

Known consequence, accepted: the first board is not the easiest. The line has the most traps of
the small boards (only 2 of 5 first moves keep a win reachable; a random player loses 86.7% of
the time), so a child playing without a plan will usually lose the first game; levels 2
and 3 are then easier than level 1. From level 2 on, difficulty measured by random-win rate never
decreases (levels 4–5 and 6–7 are equal pairs).

*Rejected:* order by measured difficulty (triangle, square, pentagon, star5, line5, circle8,
star8, pentalfa — monotone, and the first board cannot be lost); difficulty order with the line
moved after the square.

## Open questions

*(none)*
