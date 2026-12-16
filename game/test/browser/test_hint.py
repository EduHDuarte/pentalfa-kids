"""The hint marker in the page (F-05, C-06; R-30, R-31, R-37, R-38), under Playwright's fake clock
so a frame of the pulse or the glide can be frozen. Increment 4."""

from conftest import SHOTS

P = '[data-board="full"] [data-point="{}"]'
RINGS = ("Array.prototype.map.call(document.querySelectorAll('[data-ring]'),"
         " (r) => [r.getAttribute('data-ring'), Number(r.getAttribute('r'))])")
HAND = "document.querySelector('[data-hand]').getAttribute('transform')"
HINT = "(document.querySelector('[data-hint]') || {getAttribute: () => null}).getAttribute('data-hint')"
ORIGIN = "document.querySelector('[data-hint]').getAttribute('data-hint-origin')"


def test_r30_hint_move_then_the_hinted_origin_glides_to_its_destination(game):
    g = game((960, 600), clock=True)
    g.tap('[data-card="8"]')
    g.page.clock.run_for(100)
    g.tap('[data-control="hint"]')
    g.page.clock.run_for(16)
    assert g.page.evaluate(HINT) == "move"
    rings = g.page.evaluate(RINGS)
    assert len(rings) == 2 and all(abs(r - 38) < 0.5 for _, r in rings)
    origin, dest = rings[0][0], rings[1][0]
    assert g.page.evaluate(ORIGIN) == origin, "the hand is on the first ring: the origin (R-35)"
    g.shot("frame-hint-move-L8")
    g.page.clock.run_for(600)  # the top of the beat
    peak = g.page.evaluate(RINGS)
    assert all(abs(r - 38 * 1.15) < 1.0 for _, r in peak), peak
    g.shot("frame-hint-move-peak-L8")
    before = g.page.evaluate(HAND)
    g.tap(P.format(origin))
    g.page.clock.run_for(150)  # half the glide
    assert g.page.evaluate(HINT) == "destination"
    assert [r[0] for r in g.page.evaluate(RINGS)] == [dest]
    mid = g.page.evaluate(HAND)
    assert mid != before
    g.shot("frame-hint-glide-L8")
    g.page.clock.run_for(400)
    states = g.page.evaluate(
        "Array.prototype.map.call(document.querySelectorAll('[data-board=\"full\"] [data-point]'), (p) => p.getAttribute('data-state'))")
    assert states[int(origin)] == "origin" and states[int(dest)] == "flower"
    g.tap(P.format(dest))
    g.page.clock.run_for(16)
    assert g.page.evaluate(HINT) is None, "the touch ends the hint and makes the move"
    g.page.clock.run_for(800)
    assert g.page.evaluate(
        f"document.querySelector('[data-board=\"full\"] [data-point=\"{dest}\"]').getAttribute('data-state')") == "holding"


def test_r30_a_hint_asked_again_shows_again(game):
    g = game((960, 600), clock=True)
    g.tap('[data-card="5"]')
    g.page.clock.run_for(100)
    for _ in range(3):
        g.tap('[data-control="hint"]')
        g.page.clock.run_for(16)
        assert g.page.evaluate(HINT) == "move"
        g.tap('[data-reserve]')
        g.page.clock.run_for(16)
        assert g.page.evaluate(HINT) is None


def test_r38_reduced_hint_is_still_and_the_page_rests(game):
    g = game((960, 600), clock=True, reduced_motion="reduce")
    g.tap('[data-card="1"]')
    g.page.clock.run_for(100)
    g.tap('[data-control="hint"]')
    seen = set()
    for _ in range(5):
        g.page.clock.run_for(250)
        seen.add(tuple(r for _, r in g.page.evaluate(RINGS)))
    assert len(seen) == 1, "no pulse"
    assert g.page.evaluate("document.getElementById('game').hasAttribute('data-busy')") is False
    g.shot("frame-reduced-hint-move-L1")


def test_hint_undo_portrait_beside_undo(game):
    g = game((600, 960), clock=True)
    g.tap('[data-card="1"]')
    g.page.clock.run_for(100)
    for o, d in [(1, 2), (1, 0), (4, 3)]:
        g.tap(P.format(o))
        g.page.clock.run_for(400)
        g.tap(P.format(d))
        g.page.clock.run_for(800)
    g.page.clock.run_for(1200)
    g.tap('[data-control="hint"]')
    g.page.clock.run_for(16)
    assert g.page.evaluate(HINT) == "undo"
    assert [r[0] for r in g.page.evaluate(RINGS)] == ["undo"]
    g.shot("frame-hint-undo-L1")


def test_c06_the_marker_follows_its_targets_into_the_new_layout(game):
    g = game((960, 600), clock=True)
    g.tap('[data-card="5"]')
    g.page.clock.run_for(100)
    g.tap('[data-control="hint"]')
    g.page.clock.run_for(16)
    before = g.page.evaluate(RINGS)
    g.resize(600, 960)
    g.page.clock.run_for(16)
    assert g.page.evaluate(HINT) == "move", "a rotation is not a touch: the hint stays"
    after = g.page.evaluate(RINGS)
    assert [a for a, _ in after] == [a for a, _ in before]
    centres = ("Array.prototype.map.call(document.querySelectorAll('[data-ring]'), (r) =>"
               " [Number(r.getAttribute('cx')), Number(r.getAttribute('cy'))])")
    points = ("(ids) => ids.map((i) => { const c = document.querySelector("
              "'[data-board=\"full\"] [data-point=\"' + i + '\"] circle').getBoundingClientRect();"
              " return [c.x + c.width / 2, c.y + c.height / 2]; })")
    for (rx, ry), (px, py) in zip(g.page.evaluate(centres), g.page.evaluate(points, [a for a, _ in after])):
        assert abs(rx - px) < 2 and abs(ry - py) < 2, "each ring on its point in the new layout"
    g.shot("frame-hint-move-rotated-L5")
