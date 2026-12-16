"""The shared scenarios (game/test/scenarios.mjs) in desktop Chrome: R-06, R-07, R-14, R-19, R-28,
R-32. The same steps are replayed in Chromium 74 by game/test/c1/run-c1.mjs."""

import pytest

from conftest import SCENARIOS


@pytest.mark.parametrize("scenario", SCENARIOS, ids=[s["name"] for s in SCENARIOS])
def test_scenario(game, scenario):
    g = game(tuple(scenario["viewport"]))
    g.run(scenario["steps"])
    # R-01, R-02: nothing loaded but the file itself
    assert g.requests == [g.page.url.split("#")[0]], g.requests
