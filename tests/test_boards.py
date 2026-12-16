"""The boards of docs/Pentalfa.pdf, and the numbers stage 1 argues the levels from.

Expected values come from hand-worked examples and from proofs written next to each test,
never from re-running the code's own logic.
"""

import boards
from boards import Board, Line

LINE5 = Board("line5", 5, (Line((0, 1, 2, 3, 4)),), "slide")


# --- seam 1: board and rule -> origins -------------------------------------------------------


def test_slide_origins_are_immediate_neighbours_on_the_line():
    assert boards.origins(LINE5, 0) == {1}
    assert boards.origins(LINE5, 2) == {1, 3}
    assert boards.origins(LINE5, 4) == {3}


def test_jump_origins_skip_exactly_one_point_on_the_line():
    # A line of four, as on the classic pentalfa: A<->C and B<->D (challenge p. 6).
    board = Board("line4-jump", 4, (Line((0, 1, 2, 3)),), "jump")
    assert boards.origins(board, 0) == {2}
    assert boards.origins(board, 1) == {3}
    assert boards.origins(board, 2) == {0}
    assert boards.origins(board, 3) == {1}


def test_jump_on_a_closed_circle_reaches_the_points_two_away():
    circle = Board("circle8-jump", 8, (Line(tuple(range(8)), closed=True),), "jump")
    assert boards.origins(circle, 0) == {2, 6}
    assert boards.origins(circle, 7) == {1, 5}


# --- seam 2: state -> playable, win, stuck, doomed --------------------------------------------


def test_a_free_point_is_playable_only_if_one_of_its_origins_is_free():
    # Line 0-1-2-3-4 with 1 and 3 occupied: 0's only origin (1) is occupied; 2's origins (1, 3)
    # are both occupied; 4's only origin (3) is occupied.
    assert boards.playable(LINE5, frozenset({1, 3})) == set()
    assert boards.playable(LINE5, frozenset({3})) == {0, 1, 2}


def test_line_of_five_can_be_stuck_with_three_pieces():
    # Occupy 2 (from 1), then 0 (from 1), then 3 (from 4): free 1 and 4, both with all origins
    # occupied. Three of the four pieces placed, no move left.
    state = frozenset({0, 2, 3})
    assert boards.is_stuck(LINE5, state)
    assert not boards.is_win(LINE5, state)


def test_win_is_n_minus_one_points_occupied():
    assert boards.is_win(LINE5, frozenset({0, 1, 2, 3}))
    assert not boards.is_stuck(LINE5, frozenset({0, 1, 2, 3}))


def test_filling_the_middle_of_the_line_first_is_doomed():
    # Line 0-1-2-3-4 with only 2 occupied. On each side of 2 the pair (0,1) / (3,4) can take at
    # most one piece: the second would need a free origin, and its only candidates are the
    # other point of the pair (already taken) or 2 (occupied). So at most 3 pieces: no win, yet
    # moves remain.
    assert boards.playable(LINE5, frozenset({2}))
    assert boards.is_doomed(LINE5, frozenset({2}))


def test_filling_from_an_end_is_not_doomed():
    # 0 (from 1), 1 (from 2), 2 (from 3), 3 (from 4) wins.
    assert not boards.is_doomed(LINE5, frozenset({0}))
    assert not boards.is_doomed(LINE5, frozenset())


# --- seam 3: analyse(board) by exhaustive enumeration ----------------------------------------

TRIANGLE = Board("triangle", 3, (Line((0, 1)), Line((1, 2)), Line((2, 0))), "slide")


def test_triangle_every_game_is_won():
    # By hand: any first point (3 choices) has two free neighbours; then of the two free points
    # each has the other as a free origin, so either can be taken (2 choices) -> win.
    # 3 * 2 = 6 games counted as destination sequences, all won.
    # As (origin, destination) moves: first move 3 destinations x 2 free origins = 6; second
    # move 2 destinations x 1 free origin = 2; 12 games, all won.
    a = boards.analyse(TRIANGLE)
    assert (a.games, a.winning_games) == (6, 6)
    assert (a.move_games, a.winning_move_games) == (12, 12)
    assert a.p_win_random == 1.0
    assert a.p_win_random_move == 1.0
    assert a.max_pieces == 2
    assert a.doomed_states == 0
    assert (a.first_moves, a.winning_first_moves) == (3, 3)


# --- the catalogue: the nine boards of docs/Pentalfa.pdf -------------------------------------


def by_level(level):
    return next(entry.board for entry in boards.CATALOGUE if entry.level == level)


def test_catalogue_matches_the_challenge_document():
    # (level, page, N, rule) as read from docs/Pentalfa.pdf pp. 2-7.
    expected = [
        (0, 2, 5, "slide"), (1, 3, 3, "slide"), (2, 3, 4, "slide"), (3, 4, 5, "slide"),
        (4, 4, 5, "slide"), (5, 5, 8, "slide"), (6, 5, 8, "slide"), (7, 7, 8, "jump"),
        (8, 7, 10, "jump"),
    ]
    got = [(e.level, e.page, e.board.n, e.board.rule) for e in boards.CATALOGUE]
    assert got == expected


def test_level_7_circle_with_jump_cannot_be_won():
    # Parity proof: jumping on a circle of 8 links only points 2 apart, so {0,2,4,6} and
    # {1,3,5,7} never interact. Filling a point needs a free origin in its own group, and that
    # origin stays free; so each group ends with at least one free point: at most 6 pieces,
    # and a win needs 7.
    a = boards.analyse(by_level(7))
    assert a.max_pieces == 6
    assert a.winning_games == 0


def test_star_boards_without_intersection_points_play_exactly_like_their_polygons():
    # Under the slide rule the 5-point star {5/2} is a cycle of 5, like the pentagon; the 8-point
    # star {8/3} is a cycle of 8 (gcd(8,3) = 1), like the circle. Same graph, same numbers.
    assert boards.analyse(by_level(3)) == boards.analyse(by_level(4))
    assert boards.analyse(by_level(5)) == boards.analyse(by_level(6))


def test_classic_pentalfa_can_be_won():
    # The traditional Pentalfa (10 points, 9 pieces, jump rule) is a known solvable puzzle.
    a = boards.analyse(by_level(8))
    assert a.max_pieces == 9
    assert a.winning_games > 0


def test_every_point_of_the_classic_pentalfa_has_two_origins():
    # Each point lies on two lines of four, either as an end (jumps inward) or as an inner
    # point (jumps outward): one origin per line.
    board = by_level(8)
    assert all(len(boards.origins(board, p)) == 2 for p in range(10))


# --- seam 4: the CLI table levels.md cites ---------------------------------------------------


def test_cli_prints_one_markdown_row_per_level(capsys):
    boards.main([])
    lines = capsys.readouterr().out.splitlines()
    rows = [line for line in lines if line.startswith("| ") and line[2].isdigit()]
    assert [int(row.split("|")[1]) for row in rows] == list(range(9))
    level7 = [cell.strip() for cell in rows[7].split("|")]
    assert "circle8-jump" in level7


def test_classic_pentalfa_jump_links_form_one_cycle_of_ten():
    # Following origins from any point visits all ten points before returning: the classic
    # puzzle is, as a graph, a ring of ten. That is why "move from where the last piece came
    # to" is its well-known solution.
    board = by_level(8)
    path, prev = [0], None
    while True:
        nxt = [o for o in boards.origins(board, path[-1]) if o != prev and o not in path]
        if not nxt:
            break
        prev = path[-1]
        path.append(nxt[0])
    assert sorted(path) == list(range(10))
    assert 0 in boards.origins(board, path[-1])


# --- seam 3, continued: how far back a loss starts --------------------------------------------


def test_undos_to_escape_count_back_to_the_last_winnable_state():
    # Line 0-1-2-3-4, game 2, 0, 3 ends stuck. {2} is already doomed (see above), so the last
    # winnable state is the empty board: all 3 moves must be undone.
    assert boards.undos_to_escape(LINE5, [2, 0, 3]) == 3


def test_square_losses_are_always_one_move_deep():
    # Square 0-1-2-3: every first move is safe (Safe first 4/4). A loss happens only by filling
    # the point opposite the first one: the two remaining points then have both origins
    # occupied. 4 first moves x 1 opposite = 4 losing games, each undone by 1 move.
    assert boards.undo_profile(by_level(2)) == {1: 4}


def test_triangle_has_no_losing_games():
    assert boards.undo_profile(TRIANGLE) == {}


def test_cli_undo_table_has_one_row_per_board_with_the_mean_undos(capsys):
    boards.main(["--undo"])
    rows = [l for l in capsys.readouterr().out.splitlines() if l.startswith("| ") and l[2].isdigit()]
    assert [int(r.split("|")[1]) for r in rows] == list(range(9))
    square = [c.strip() for c in rows[2].split("|")]
    assert "1.00" in square  # every square loss is one move deep (see above)
