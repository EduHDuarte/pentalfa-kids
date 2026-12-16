"""Increment 2 evidence for R-35 (never colour alone): the same states in plain, greyscale and a
deuteranopia simulation.

    python3 test/record/filters.py

Writes verification/increment-{N}/filters/<state>-<plain|grey|deutan>.png at 960x600.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(GAME / "test" / "browser"))
from conftest import CHROME, Game, _node_eval  # noqa: E402

INCREMENT = re.search(r"INCREMENT = (\d+)", (GAME / "test" / "scenarios.mjs").read_text()).group(1)
OUT = GAME / "verification" / f"increment-{INCREMENT}" / "filters"
P = '[data-board="full"] [data-point="{}"]'

DEUTAN = (
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" id="deutan-svg">'
    '<filter id="deutan"><feColorMatrix type="matrix" '
    'values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"/></filter></svg>'
)
FILTERS = {
    "plain": None,
    "grey": "html { filter: grayscale(1) }",
    "deutan": "html { filter: url(#deutan) }",
}


def snap(g: Game, state: str):
    for name, css in FILTERS.items():
        handle = None
        if name == "deutan":
            g.page.evaluate("(h) => document.body.insertAdjacentHTML('beforeend', h)", DEUTAN)
        if css:
            handle = g.page.add_style_tag(content=css)
        g.page.screenshot(path=str(OUT / f"{state}-{name}.png"))
        if handle:
            handle.evaluate("(e) => e.remove()")
        if name == "deutan":
            g.page.evaluate("() => document.getElementById('deutan-svg').remove()")


def tap(g: Game, sel: str, ms: int):
    g.tap(sel)
    g.page.clock.run_for(ms)


def level(browser, n: int) -> Game:
    g = Game(browser, (960, 600), clock=True)
    tap(g, f'[data-card="{n}"]', 300)
    return g


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)

        g = level(b, 1)
        snap(g, "level-1-empty")
        tap(g, P.format(2), 1000)
        snap(g, "level-1-origin-chosen")
        tap(g, P.format(3), 1500)
        snap(g, "level-1-under-way")
        tap(g, P.format(4), 80)
        snap(g, "level-1-not-here")
        assert g.errors == [], g.errors
        g.close()

        o, d = _node_eval("m.solution(8).moves[0]")
        nxt = _node_eval("m.solution(8).moves[1][0]")
        g = level(b, 8)
        tap(g, P.format(o), 1000)
        tap(g, P.format(d), 2000)
        tap(g, P.format(nxt), 1000)
        snap(g, "level-8-origin-chosen-one-resting")
        assert g.errors == [], g.errors
        g.close()

        # increment 4: the hints (R-35: which ringed point is first must not depend on colour)
        g = level(b, 8)
        tap(g, '[data-control="hint"]', 16)
        snap(g, "level-8-hint-move")
        tap(g, P.format(g.page.evaluate("document.querySelector('[data-hint]').getAttribute('data-hint-origin')")), 400)
        snap(g, "level-8-hint-destination")
        assert g.errors == [], g.errors
        g.close()
        g = level(b, 1)
        for o, d in [(1, 2), (1, 0), (4, 3)]:
            tap(g, P.format(o), 400)
            tap(g, P.format(d), 800)
        snap(g, "level-1-stuck")
        tap(g, '[data-control="hint"]', 1200)
        snap(g, "level-1-hint-undo")
        assert g.errors == [], g.errors
        g.close()

        # increment 6: the rest of the states R-35 names (stuck above, the cancel hint, the
        # celebration, the choice with a mark, the reset ring)
        g = level(b, 1)
        tap(g, P.format(0), 1000)
        tap(g, '[data-control="hint"]', 16)
        snap(g, "level-1-hint-cancel")
        tap(g, P.format(0), 1000)
        for o, d in _node_eval("m.solution(1).moves"):
            tap(g, P.format(o), 400)
            tap(g, P.format(d), 1500)
        g.page.clock.run_for(900)
        snap(g, "level-1-celebration")
        g.page.clock.run_for(3000)
        snap(g, "choice-marked")
        box = g.page.locator('[data-reset]').bounding_box()
        x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        g.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        g.page.clock.run_for(1500)
        snap(g, "choice-reset-holding")
        g.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        assert g.errors == [], g.errors
        g.close()
        b.close()


if __name__ == "__main__":
    main()
