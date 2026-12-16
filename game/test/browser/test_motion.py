"""The move's animations under Playwright's fake clock (verification.md, B): frames frozen at known
times for screenshots (V, R-35), and the reduced variants (R-38). Increment 2."""

import pytest

from conftest import SHOTS

P = '[data-board="full"] [data-point="{}"]'

AIR = "Array.prototype.map.call(document.querySelectorAll('[data-air] [data-ladybug]'), (l) => l.getAttribute('data-ladybug'))"
TRACES = "Array.prototype.map.call(document.querySelectorAll('[data-trace]'), (t) => t.getAttribute('data-trace'))"
STATES = "Array.prototype.map.call(document.querySelectorAll('[data-board=\"full\"] [data-point]'), (p) => p.getAttribute('data-state'))"


def clocked(game, viewport=(960, 600), **kw):
    g = game(viewport, clock=True, **kw)
    return g


def test_frames_of_the_move_level_1(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    g.page.clock.run_for(100)
    g.tap(P.format(2))
    g.page.clock.run_for(180)  # placing, ≈ 0.6 of 0.3 s
    assert g.page.evaluate(AIR) == ["placing"]
    assert g.page.evaluate(TRACES) == [], "placing leaves no trace (C4-Q4)"
    g.shot("frame-placing-L1")
    g.page.clock.run_for(400)
    assert g.page.evaluate(STATES) == ["bud", "flower", "origin", "flower", "bud"]
    g.shot("frame-play-origin-L1")
    g.tap(P.format(3))
    g.page.clock.run_for(200)  # half the walk
    assert g.page.evaluate(AIR) == ["walking"]
    assert g.page.evaluate(TRACES) == ["footprints"]
    assert g.page.evaluate(STATES)[3] == "bud", "the destination keeps its bud until the landing"
    g.shot("frame-moving-L1")
    g.page.clock.run_for(300)  # landed, the trace fading
    g.page.clock.run_for(200)
    assert g.page.evaluate(AIR) == [] and g.page.evaluate(TRACES) == []
    assert g.page.evaluate(STATES)[3] == "holding"
    g.tap(P.format(4))
    g.page.clock.run_for(70)
    g.shot("frame-not-here-L1")


def test_frames_of_the_hop_level_8(game):
    g = clocked(game)
    g.tap('[data-card="8"]')
    g.page.clock.run_for(100)
    g.tap(P.format(0))
    g.page.clock.run_for(500)
    g.shot("frame-play-origin-L8")
    g.tap(P.format(6))
    g.page.clock.run_for(250)
    assert g.page.evaluate(AIR) == ["hopping"]
    assert g.page.evaluate(TRACES) == ["arc"]
    g.shot("frame-moving-L8")


@pytest.mark.parametrize("viewport", [(600, 960)], ids=["600x960"])
def test_frames_portrait(game, viewport):
    g = clocked(game, viewport)
    g.tap('[data-card="5"]')
    g.page.clock.run_for(100)
    g.tap(P.format(0))
    g.page.clock.run_for(150)
    g.shot("frame-placing-L5")
    g.page.clock.run_for(400)
    g.tap(P.format(2))
    g.page.clock.run_for(200)
    g.shot("frame-moving-L5")


def test_r38_reduced_motion_at_once_and_the_trace_stays(game):
    g = clocked(game, reduced_motion="reduce")
    g.tap('[data-card="1"]')
    g.page.clock.run_for(50)
    g.tap(P.format(2))
    g.page.clock.run_for(20)
    assert g.page.evaluate(AIR) == [], "the ladybug appears on the bed at once"
    assert g.page.evaluate(STATES) == ["bud", "flower", "origin", "flower", "bud"], "flowers at once"
    g.tap(P.format(3))
    g.page.clock.run_for(400)  # landed at 0.15 s; the footprints stay until 0.65 s
    assert g.page.evaluate(TRACES) == ["footprints"]
    g.shot("frame-reduced-after-landing-L1")
    g.page.clock.run_for(400)
    assert g.page.evaluate(TRACES) == []
    g.tap(P.format(4))
    g.page.clock.run_for(100)
    g.shot("frame-reduced-not-here-L1")
    shaken = g.page.evaluate(
        "document.querySelector('[data-not-here]').getAttribute('transform')")
    assert "rotate" not in shaken, "no shake under reduced motion: the dark rim alone"


def test_r43_not_here_shakes_the_bed_and_darkens_its_rim(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    g.page.clock.run_for(50)
    g.tap(P.format(2))
    g.page.clock.run_for(400)
    g.tap(P.format(3))
    g.page.clock.run_for(1000)
    g.tap(P.format(4))  # no exit: "not here"
    seen = set()
    for _ in range(6):
        g.page.clock.run_for(30)
        node = g.page.evaluate(
            "(() => { const n = document.querySelector('[data-not-here]');"
            " return n && [n.getAttribute('data-point'), n.getAttribute('transform'),"
            " n.querySelector('circle').getAttribute('stroke-width')]; })()")
        assert node is not None and node[0] == "4" and node[2] == "8"
        seen.add(node[1])
    assert any("rotate" in t for t in seen) and len(seen) > 2, "the bed shakes side to side"
    g.page.clock.run_for(400)
    assert g.page.evaluate("document.querySelectorAll('[data-not-here]').length") == 0
