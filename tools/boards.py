"""Every board of docs/Pentalfa.pdf, enumerated: the numbers specs/1-product/levels.md cites.

Vocabulary follows CONTEXT.md: point, line, origins, state, move, playable, win, stuck, doomed.
Standard library only.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Line:
    """An ordered sequence of points. A closed line (the circle boards) wraps around."""

    points: tuple[int, ...]
    closed: bool = False


@dataclass(frozen=True)
class Board:
    name: str
    n: int
    lines: tuple[Line, ...]
    rule: str  # "slide" (challenge version 1) or "jump" (challenge version 2)


def origins(board: Board, point: int) -> set[int]:
    """The points a piece can arrive at `point` from, under the board's rule."""
    step = 1 if board.rule == "slide" else 2
    found = set()
    for line in board.lines:
        pts = line.points
        size = len(pts)
        for i, p in enumerate(pts):
            if p != point:
                continue
            for j in (i - step, i + step):
                if line.closed:
                    found.add(pts[j % size])
                elif 0 <= j < size:
                    found.add(pts[j])
    return found


State = frozenset  # the set of occupied points (CONTEXT.md: state)


def playable(board: Board, state: State) -> set[int]:
    """Free points with at least one free origin."""
    return {
        p
        for p in range(board.n)
        if p not in state and any(o not in state for o in origins(board, p))
    }


def is_win(board: Board, state: State) -> bool:
    return len(state) == board.n - 1


def is_stuck(board: Board, state: State) -> bool:
    return not is_win(board, state) and not playable(board, state)


def can_win(board: Board, state: State, _memo: dict | None = None) -> bool:
    """Whether some sequence of moves from `state` reaches a win."""
    memo = {} if _memo is None else _memo
    key = (board, state)
    if key not in memo:
        memo[key] = is_win(board, state) or any(
            can_win(board, state | {p}, memo) for p in playable(board, state)
        )
    return memo[key]


def is_doomed(board: Board, state: State) -> bool:
    """Still accepts moves, but can no longer reach a win."""
    return bool(playable(board, state)) and not can_win(board, state)


def free_origins(board: Board, state: State, point: int) -> int:
    return sum(1 for o in origins(board, point) if o not in state)


@dataclass(frozen=True)
class Analysis:
    """Exhaustive facts about one board, from the empty state.

    A *game* is a sequence of destinations from the empty state until no move is left (CONTEXT.md:
    only the destination changes the state). A *move game* counts each (origin, destination)
    pair separately, which is what a child choosing the origin first (R-10) actually picks from.
    *Random play* chooses uniformly among playable destinations (p_win_random) or among legal
    (origin, destination) pairs (p_win_random_move).
    """

    games: int
    winning_games: int
    move_games: int
    winning_move_games: int
    p_win_random: float
    p_win_random_move: float
    states: int
    doomed_states: int
    max_pieces: int
    first_moves: int
    winning_first_moves: int


def analyse(board: Board) -> Analysis:
    memo: dict = {}

    def walk(state):
        # -> (games, wins, move_games, move_wins, p_dest, p_move)
        if state in memo:
            return memo[state]
        moves = playable(board, state)
        if not moves:
            won = is_win(board, state)
            result = (1, int(won), 1, int(won), float(won), float(won))
        else:
            g = w = mg = mw = 0
            p_dest = p_move = 0.0
            total_pairs = sum(free_origins(board, state, p) for p in moves)
            for p in moves:
                k = free_origins(board, state, p)
                cg, cw, cmg, cmw, cpd, cpm = walk(state | {p})
                g, w = g + cg, w + cw
                mg, mw = mg + k * cmg, mw + k * cmw
                p_dest += cpd / len(moves)
                p_move += cpm * k / total_pairs
            result = (g, w, mg, mw, p_dest, p_move)
        memo[state] = result
        return result

    empty = frozenset()
    games, wins, move_games, move_wins, p_dest, p_move = walk(empty)
    reached = list(memo)  # walk visits exactly the states reachable from empty
    win_memo: dict = {}
    first = playable(board, empty)
    return Analysis(
        games=games,
        winning_games=wins,
        move_games=move_games,
        winning_move_games=move_wins,
        p_win_random=p_dest,
        p_win_random_move=p_move,
        states=len(reached),
        doomed_states=sum(
            1
            for s in reached
            if playable(board, s) and not can_win(board, s, win_memo)
        ),
        max_pieces=max(len(s) for s in reached),
        first_moves=len(first),
        winning_first_moves=sum(1 for p in first if can_win(board, frozenset({p}), win_memo)),
    )


def undos_to_escape(board: Board, game: list[int]) -> int:
    """Moves to undo, from the end of `game`, to get back to a state that can still be won."""
    memo: dict = {}
    states = [frozenset(game[:k]) for k in range(len(game) + 1)]
    last_winnable = max(k for k, s in enumerate(states) if can_win(board, s, memo))
    return len(game) - last_winnable


def undo_profile(board: Board) -> dict[int, int]:
    """For every losing game: how many undos it needs. Returns {undos: number of games}."""
    memo: dict = {}
    profile: dict[int, int] = {}

    def walk(state, depth_since_winnable):
        moves = playable(board, state)
        if not moves:
            if not is_win(board, state):
                profile[depth_since_winnable] = profile.get(depth_since_winnable, 0) + 1
            return
        for p in moves:
            nxt = state | {p}
            walk(nxt, 0 if can_win(board, nxt, memo) else depth_since_winnable + 1)

    walk(frozenset(), 0)
    return dict(sorted(profile.items()))


def _sides(n: int, step: int = 1) -> tuple[Line, ...]:
    """Straight segments joining point i to point i+step, around n points (polygon or star)."""
    return tuple(Line((i, (i + step) % n)) for i in range(n))


def _classic_pentalfa_lines() -> tuple[Line, ...]:
    # Tips T0..T4 are points 0..4, intersections I0..I4 are points 5..9. Line k runs
    # T_k, I_k, I_{k+1}, T_{k+2}: every two lines share exactly one point, as in a pentagram.
    tip = lambda k: k % 5  # noqa: E731
    inner = lambda k: 5 + k % 5  # noqa: E731
    return tuple(Line((tip(k), inner(k), inner(k + 1), tip(k + 2))) for k in range(5))


@dataclass(frozen=True)
class Entry:
    level: int  # the challenge's own "nível" number
    page: int  # page of docs/Pentalfa.pdf
    board: Board
    pieces_drawn: int  # the "(k)" next to the drawing


CATALOGUE: tuple[Entry, ...] = (
    Entry(0, 2, Board("line5", 5, (Line((0, 1, 2, 3, 4)),), "slide"), 4),
    Entry(1, 3, Board("triangle", 3, _sides(3), "slide"), 2),
    Entry(2, 3, Board("square", 4, _sides(4), "slide"), 3),
    Entry(3, 4, Board("pentagon", 5, _sides(5), "slide"), 4),
    Entry(4, 4, Board("star5", 5, _sides(5, 2), "slide"), 5),
    Entry(5, 5, Board("circle8", 8, (Line(tuple(range(8)), closed=True),), "slide"), 7),
    Entry(6, 5, Board("star8", 8, _sides(8, 3), "slide"), 7),
    Entry(7, 7, Board("circle8-jump", 8, (Line(tuple(range(8)), closed=True),), "jump"), 7),
    Entry(8, 7, Board("pentalfa", 10, _classic_pentalfa_lines(), "jump"), 9),
)


COLUMNS = (
    "Level", "Page", "Board", "Rule", "N", "Drawn", "Max", "States", "Games", "Won",
    "Won %", "Random win (dest)", "Random win (move)", "Doomed states", "Safe first",
)


def row(entry: Entry) -> list[str]:
    b, a = entry.board, analyse(entry.board)
    return [
        str(entry.level), str(entry.page), b.name, b.rule, str(b.n), str(entry.pieces_drawn),
        str(a.max_pieces), str(a.states), str(a.games), str(a.winning_games),
        f"{100 * a.winning_games / a.games:.1f}", f"{100 * a.p_win_random:.1f}%",
        f"{100 * a.p_win_random_move:.1f}%", str(a.doomed_states),
        f"{a.winning_first_moves}/{a.first_moves}",
    ]


def print_undo_table() -> None:
    print("| Level | Board | Losing games | Mean undos | 1 undo | 2 | 3 | 4 | 5 | 6 | 7 |")
    print("|" + "---|" * 11)
    for entry in CATALOGUE:
        profile = undo_profile(entry.board)
        total = sum(profile.values())
        mean = f"{sum(k * v for k, v in profile.items()) / total:.2f}" if total else "-"
        shares = [
            f"{100 * profile.get(k, 0) / total:.1f}%" if total else "-" for k in range(1, 8)
        ]
        print(f"| {entry.level} | {entry.board.name} | {total} | {mean} | " + " | ".join(shares) + " |")
    print()
    print("For every losing game: how many moves must be undone, from the end, to reach a state")
    print("that can still be won. Shares are of the board's losing games.")


def main(argv: list[str] | None = None) -> int:
    if argv and "--undo" in argv:
        print_undo_table()
        return 0
    print("| " + " | ".join(COLUMNS) + " |")
    print("|" + "---|" * len(COLUMNS))
    for entry in CATALOGUE:
        print("| " + " | ".join(row(entry)) + " |")
    print()
    print("Drawn: pieces drawn next to the board. Max: most pieces any game reaches (a win needs")
    print("N-1). Games: destination sequences from empty to no-move-left. Random win: chance a")
    print("player choosing uniformly among playable destinations (dest) or among legal")
    print("(origin, destination) pairs (move) wins. Doomed states: reachable states that still")
    print("accept moves but cannot reach a win. Safe first: first moves after which a win is")
    print("still reachable / all first moves.")
    return 0


if __name__ == "__main__":
    import sys

    raise SystemExit(main(sys.argv[1:]))
