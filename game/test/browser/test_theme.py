"""The theme picker (2026-12-16): two picture buttons on the level choice switch every screen
between the garden (ladybugs) and the river (frogs). Screenshots of the river go with the rest."""

import pytest

from conftest import VIEWPORTS

THEME = "document.getElementById('game').getAttribute('data-theme')"
RECTS = """(() => Array.prototype.map.call(document.querySelectorAll('[data-theme-button] [data-target], [data-card] [data-target], [data-reset] [data-target]'),
  (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }))()"""
PRESSED = "Array.prototype.map.call(document.querySelectorAll('[data-theme-button]'), (b) => [b.getAttribute('data-theme-button'), b.getAttribute('aria-pressed'), b.getAttribute('aria-label')])"
P = '[data-board="full"] [data-point="{}"]'


def overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


@pytest.mark.parametrize("viewport", VIEWPORTS, ids=lambda v: f"{v[0]}x{v[1]}")
def test_the_picker_switches_every_screen_to_the_river_and_back(game, viewport):
    w, h = viewport
    g = game(viewport, clock=True)
    assert g.page.evaluate(THEME) == "garden"
    assert g.page.evaluate(PRESSED) == [["garden", "true", "Joaninhas no jardim"], ["river", "false", "Sapos no rio"]]
    rects = g.page.evaluate(RECTS)
    assert len(rects) == 11
    for i, r in enumerate(rects):
        assert r[2] >= 80 and r[3] >= 80 and r[0] >= 0 and r[1] >= 0 and r[0] + r[2] <= w and r[1] + r[3] <= h
        for s in rects[i + 1:]:
            assert not overlap(r, s)
    g.tap('[data-theme-button="river"]')
    g.page.clock.run_for(50)
    assert g.page.evaluate(THEME) == "river"
    assert g.page.evaluate(PRESSED)[1][1] == "true"
    g.shot("river-choice")
    g.tap('[data-card="1"]')
    g.page.clock.run_for(50)
    assert g.page.evaluate(THEME) == "river", "the level is drawn in the theme picked"
    g.shot("river-play-empty-L1")
    for i in [1, 2, 1, 0, 4, 3]:
        g.tap(P.format(i))
        g.page.clock.run_for(400)
    g.page.clock.run_for(1600)
    states = g.page.evaluate("Array.prototype.map.call(document.querySelectorAll('[data-board=\"full\"] [data-point]'), (p) => p.getAttribute('data-state'))")
    assert states == ["holding", "wilted", "holding", "holding", "wilted"], "the same game, drawn as frogs"
    g.shot("river-play-stuck-L1")
    g.tap('[data-control="back"]')
    g.page.clock.run_for(50)
    g.tap('[data-theme-button="garden"]')
    g.page.clock.run_for(50)
    assert g.page.evaluate(THEME) == "garden"
