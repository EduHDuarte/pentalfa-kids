"""tools/export_rules_fixture.py: the fixture rules.js is compared against (verification.md, F)."""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

import boards  # noqa: E402
import export_rules_fixture as ex  # noqa: E402

GAME_ORDER = ["line5", "triangle", "square", "pentagon", "star5", "circle8", "star8", "pentalfa"]


def fixture():
    return ex.build_fixture()


def board_named(name):
    return next(e.board for e in boards.CATALOGUE if e.board.name == name)


def test_levels_in_game_order():
    # specs/1-product/levels.md, *Order*: game levels 1-8; challenge level 7 is out.
    levels = fixture()["levels"]
    assert [lv["board"] for lv in levels] == GAME_ORDER
    assert [lv["id"] for lv in levels] == list(range(1, 9))


def test_lines_and_rule_copied_from_catalogue():
    for lv in fixture()["levels"]:
        b = board_named(lv["board"])
        assert lv["n"] == b.n
        assert lv["rule"] == b.rule
        assert lv["lines"] == [{"points": list(l.points), "closed": l.closed} for l in b.lines]


def test_states_are_exactly_the_reachable_ones():
    for lv in fixture()["levels"]:
        b = board_named(lv["board"])
        assert len(lv["states"]) == boards.analyse(b).states


def test_every_state_matches_boards_py():
    for lv in fixture()["levels"]:
        b = board_named(lv["board"])
        memo = {}
        for key, facts in lv["states"].items():
            mask = int(key)
            state = frozenset(p for p in range(b.n) if mask >> p & 1)
            assert facts["playable"] == sorted(boards.playable(b, state))
            assert facts["win"] == boards.is_win(b, state)
            assert facts["stuck"] == boards.is_stuck(b, state)
            assert facts["canWin"] == boards.can_win(b, state, memo)
            assert facts["doomed"] == boards.is_doomed(b, state)


def test_reachable_sets_follow_the_rule():
    # R-29: from a chosen origin, the free points one move away. Origins are symmetric, so the
    # points reachable from o are the free points among origins(o).
    for lv in fixture()["levels"]:
        b = board_named(lv["board"])
        for key, facts in lv["states"].items():
            mask = int(key)
            state = frozenset(p for p in range(b.n) if mask >> p & 1)
            free = [p for p in range(b.n) if p not in state]
            assert sorted(int(o) for o in facts["reachable"]) == free
            for o, dests in facts["reachable"].items():
                assert dests == sorted(p for p in boards.origins(b, int(o)) if p not in state)
            assert facts["exits"] == sorted(int(o) for o, d in facts["reachable"].items() if d)


def test_committed_fixture_is_up_to_date():
    committed = json.loads((ROOT / "game/test/fixtures/rules.json").read_text())
    assert committed == fixture()
