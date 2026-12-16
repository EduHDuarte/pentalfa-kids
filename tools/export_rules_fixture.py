"""Write game/test/fixtures/rules.json from tools/boards.py.

For every level of the game (specs/1-product/levels.md, *Order*) and every state reachable from
the empty board: the playable points, win, stuck, can_win, doomed, and for every free point the
points reachable from it as a chosen origin (R-29) and whether it has an exit (R-13). The unit
tests of game/src/rules.js compare against it (specs/5-architecture/verification.md, F).

    python3 tools/export_rules_fixture.py
"""

from __future__ import annotations

import json
from pathlib import Path

import boards

# Game levels 1-8 as challenge levels (specs/1-product/levels.md, *Order*).
GAME_LEVELS = (0, 1, 2, 3, 4, 5, 6, 8)

OUT = Path(__file__).resolve().parent.parent / "game" / "test" / "fixtures" / "rules.json"


def _mask(state) -> int:
    return sum(1 << p for p in state)


def _reachable_states(board: boards.Board) -> list[frozenset]:
    seen = {frozenset()}
    todo = [frozenset()]
    while todo:
        s = todo.pop()
        for p in boards.playable(board, s):
            t = s | {p}
            if t not in seen:
                seen.add(t)
                todo.append(t)
    return sorted(seen, key=_mask)


def _facts(board: boards.Board, state: frozenset, memo: dict) -> dict:
    free = [p for p in range(board.n) if p not in state]
    reachable = {
        str(o): sorted(p for p in boards.origins(board, o) if p not in state) for o in free
    }
    return {
        "playable": sorted(boards.playable(board, state)),
        "win": boards.is_win(board, state),
        "stuck": boards.is_stuck(board, state),
        "canWin": boards.can_win(board, state, memo),
        "doomed": boards.is_doomed(board, state),
        "reachable": reachable,
        "exits": sorted(int(o) for o, d in reachable.items() if d),
    }


def build_fixture() -> dict:
    by_level = {e.level: e.board for e in boards.CATALOGUE}
    levels = []
    for game_id, ch in enumerate(GAME_LEVELS, start=1):
        b = by_level[ch]
        memo: dict = {}
        levels.append(
            {
                "id": game_id,
                "challengeLevel": ch,
                "board": b.name,
                "rule": b.rule,
                "n": b.n,
                "lines": [{"points": list(l.points), "closed": l.closed} for l in b.lines],
                "states": {str(_mask(s)): _facts(b, s, memo) for s in _reachable_states(b)},
            }
        )
    return {"source": "tools/boards.py", "levels": levels}


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(build_fixture(), separators=(",", ":")) + "\n")
    print(f"wrote {OUT.relative_to(OUT.parents[3])} ({OUT.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
