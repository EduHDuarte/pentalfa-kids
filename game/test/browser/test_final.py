"""Increment 6, final verification (verification.md, B): the checks the review found weaker than
written. R-33 and R-19 on every board state, not only the empty one; R-29 on every point of every
level; R-37 over the remaining animations; R-41's touch callout."""

import json
import subprocess

import pytest

from conftest import GAME, VIEWPORTS
from test_end import _record, _solution, board_clip, capture, play, run
from test_page import RENDERED, inside, overlap, rect_dist

P = '[data-board="full"] [data-point="{}"]'
STUCK = [(1, 2), (1, 0), (4, 3)]  # R-26's check on level 1


def _reachable_all():
    """For every level and every point of its empty board, the points R-29 lights."""
    code = """Promise.all([import('./src/rules.js'), import('./src/levels.js')]).then(([r, l]) => {
      const out = {};
      for (let lv = 1; lv <= 8; lv++) {
        const b = l.level(lv); out[lv] = [];
        for (let p = 0; p < b.n; p++) {
          const x = r.reachable(b, 0, p);
          out[lv].push(Array.isArray(x) ? x.slice().sort((a, c) => a - c) : r.bits(x));
        }
      }
      process.stdout.write(JSON.stringify(out));
    })"""
    out = subprocess.run(["node", "--input-type=module", "-e", code], cwd=GAME, check=True,
                         capture_output=True, text=True)
    return json.loads(out.stdout)


# R-29 -----------------------------------------------------------------------------------------

def test_r29_open_flowers_exactly_on_the_reachable_points_of_every_level(game):
    expected = _reachable_all()
    g = game((960, 600), clock=True)
    for lv in range(1, 9):
        g.tap(f'[data-card="{lv}"]')
        run(g, 300)
        for p, lit in enumerate(expected[str(lv)]):
            g.tap(P.format(p))
            run(g, 700)
            pts = g.probe()["points"]
            flowers = [i for i, s in enumerate(pts) if s == "flower"]
            assert flowers == lit, (lv, p, pts)
            g.tap(P.format(p))  # cancel (R-11)
            run(g, 700)
        g.tap('[data-control="back"]')
        run(g, 300)


# R-33, R-19 -----------------------------------------------------------------------------------

def _states(g, lv):
    """Yield (name) after bringing the level to each play-* state that draws something new."""
    moves = _solution(lv)
    g.tap(f'[data-card="{lv}"]')
    run(g, 300)
    yield "play-empty"
    g.tap(P.format(moves[0][0]))
    run(g, 700)
    yield "play-origin"
    g.tap(P.format(moves[0][1]))
    run(g, 1500)
    yield "play-under-way"
    g.tap('[data-control="hint"]')
    run(g, 100)
    yield "hint"
    g.tap('[data-control="startOver"]')
    run(g, 1500)
    play(g, moves)
    run(g, 200)
    yield "celebration"
    run(g, 4000)


@pytest.mark.parametrize("viewport", VIEWPORTS, ids=lambda v: f"{v[0]}x{v[1]}")
def test_r33_r19_every_play_state_targets_and_no_reset(game, viewport):
    w, h = viewport
    g = game(viewport, clock=True)
    seen = set()
    for lv in (1, 5, 8):
        for name in _states(g, lv):
            p = g.probe()
            assert p["reset"] == 0, f"R-19: a reset node in {name}, level {lv}"
            geo = g.page.evaluate(RENDERED)
            controls, pts = geo["controls"], geo["points"]
            if name == "play-under-way":
                assert len(controls) == 4, (lv, name, p["controls"])  # back, hint, undo, start over
            for i, r in enumerate(controls):
                assert r[2] >= 80 and r[3] >= 80 and inside(r, w, h), (lv, name, r)
                for s in controls[i + 1:]:
                    assert not overlap(r, s), (lv, name, r, s)
            for q in pts:
                for r in controls:
                    assert rect_dist(q, r) > 56, (lv, name, q, r)
            seen.add(name)
        assert g.probe()["screen"] == "choice"
    # stuck, on level 1
    g.tap('[data-card="1"]')
    run(g, 300)
    play(g, STUCK)
    run(g, 2500)
    p = g.probe()
    assert p["reset"] == 0 and p["controls"] == ["back", "hint", "undo", "startOver"], p
    geo = g.page.evaluate(RENDERED)
    for i, r in enumerate(geo["controls"]):
        assert r[2] >= 80 and r[3] >= 80 and inside(r, w, h)
        for s in geo["controls"][i + 1:]:
            assert not overlap(r, s)
    assert seen == {"play-empty", "play-origin", "play-under-way", "hint", "celebration"}


# R-37: the animations not covered by test_end.py -----------------------------------------------

def _level(game, lv):
    g = game((960, 600), clock=True)
    g.tap(f'[data-card="{lv}"]')
    run(g, 300)
    return g


@pytest.mark.parametrize("lv", range(1, 8))
def test_r37_walk_with_footprints(game, lv):
    g = _level(game, lv)
    clip = board_clip(g)
    o, d = _solution(lv)[0]
    s = []
    g.tap(P.format(o))
    capture(g, 700, s, clip)
    g.tap(P.format(d))
    capture(g, 1500, s, clip)
    _record(f"walk-L{lv}", s)


def test_r37_cancel_change_undo_start_over_and_hint_cancel(game):
    g = _level(game, 1)
    clip = board_clip(g)
    s = []
    g.tap(P.format(0))
    capture(g, 700, s, clip)
    g.tap(P.format(0))  # cancel
    capture(g, 700, s, clip)
    _record("cancel", s)
    s = []
    g.tap(P.format(0))
    capture(g, 700, s, clip)
    g.tap(P.format(2))  # change
    capture(g, 700, s, clip)
    _record("change", s)
    g.tap(P.format(2))
    run(g, 700)
    moves = _solution(1)[:2]
    play(g, moves)
    s = []
    g.tap('[data-control="undo"]')
    capture(g, 1200, s, clip)
    _record("undo-return", s)
    s = []
    g.tap('[data-control="startOver"]')
    capture(g, 1500, s, clip)
    _record("start-over-return", s)
    s = []
    g.tap(P.format(0))
    run(g, 700)
    g.tap('[data-control="hint"]')
    capture(g, 3000, s, clip)
    _record("hint-cancel", s)


def test_r37_mark_replay(game):
    g = _level(game, 1)
    moves = _solution(1)
    play(g, moves)
    run(g, 5000)
    g.tap('[data-card="1"]')
    run(g, 300)
    play(g, moves)
    run(g, 2600)  # the celebration ends; the choice shows the mark again
    s = []
    capture(g, 1500, s)
    _record("mark-replay", s)


# R-41 -----------------------------------------------------------------------------------------

def test_r41_touch_callout_in_the_page_css(game):
    # desktop Chrome does not compute -webkit-touch-callout (WebKit-only), so read the rule itself
    g = game((960, 600))
    rules = g.page.evaluate("""Array.prototype.map.call(document.styleSheets, (s) =>
      Array.prototype.map.call(s.cssRules, (r) => r.cssText).join('\\n')).join('\\n')""")
    built = (GAME / "dist" / "pentalfa.html").read_text()
    assert "-webkit-touch-callout:none" in built.replace(" ", "")
    assert "touch-action: none" in rules and "user-select: none" in rules
