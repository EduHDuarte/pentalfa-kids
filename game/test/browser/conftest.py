"""Browser harness (verification.md, B): pytest + Playwright on dist/pentalfa.html, desktop Chrome,
CDP touch input. The scenarios are game/test/scenarios.mjs, shared with the Chromium 74 run (C1).

    python3 -m pytest game/test/browser -q

Builds the file first. Screenshots go to game/verification/increment-N/shots/, N from
scenarios.mjs (INCREMENT).
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[2]
DIST = GAME / "dist" / "pentalfa.html"
URL = DIST.as_uri()
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def _node_eval(expr: str):
    code = f"import('./test/scenarios.mjs').then((m) => process.stdout.write(JSON.stringify({expr})))"
    out = subprocess.run(
        ["node", "--input-type=module", "-e", code], cwd=GAME, check=True, capture_output=True, text=True
    )
    return json.loads(out.stdout)


SC = _node_eval("{ scenarios: m.scenarios(), probe: m.PROBE, viewports: m.VIEWPORTS, increment: m.INCREMENT }")
PROBE = SC["probe"]
VIEWPORTS = [tuple(v) for v in SC["viewports"]]
SCENARIOS = SC["scenarios"]
INCREMENT = SC["increment"]
SHOTS = GAME / "verification" / f"increment-{INCREMENT}" / "shots"


def target_centre(selector: str) -> str:
    return _target_centre_template.replace("__SEL__", json.dumps(selector))


_target_centre_template = """(() => {
  const e = document.querySelector(__SEL__);
  if (!e) return null;
  const t = e.querySelector('[data-target]') || e;
  const r = t.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
})()"""


@pytest.fixture(scope="session", autouse=True)
def built():
    subprocess.run(["node", "build.mjs"], cwd=GAME, check=True, capture_output=True)
    SHOTS.mkdir(parents=True, exist_ok=True)


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        yield b
        b.close()


class Game:
    """One page of the game, driven by CDP touches, with its requests and errors recorded."""

    def __init__(self, browser, viewport, reduced_motion="no-preference", clock=False, init_script=None):
        w, h = viewport
        self.context = browser.new_context(
            viewport={"width": w, "height": h}, has_touch=True, reduced_motion=reduced_motion
        )
        self.page = self.context.new_page()
        self.requests: list[str] = []
        self.errors: list[str] = []
        self.page.on("request", lambda r: self.requests.append(r.url))
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        self.cdp = self.context.new_cdp_session(self.page)
        if init_script:
            self.page.add_init_script(init_script)
        if clock:
            # Playwright's fake clock: performance.now and requestAnimationFrame advance only
            # by clock.run_for, so a frame of an animation can be frozen (verification.md, B)
            self.page.clock.install(time=0)
        self.page.goto(URL)
        if clock:
            self.page.clock.pause_at(1000)  # an installed clock flows in real time until paused
        self.viewport = (w, h)

    def probe(self) -> dict:
        return self.page.evaluate(PROBE)

    def tap_at(self, x: float, y: float):
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def tap(self, selector: str):
        c = self.page.evaluate(target_centre(selector))
        assert c is not None, f"nothing matches {selector}"
        self.tap_at(*c)

    def resize(self, w: int, h: int):
        self.page.set_viewport_size({"width": w, "height": h})
        self.viewport = (w, h)
        # the page lays itself out on its resize event; wait for it before the next touch
        self.page.wait_for_function(
            f"(() => {{ const s = document.getElementById('game');"
            f" return s.getAttribute('width') == {w} && s.getAttribute('height') == {h}; }})()"
        )

    def settle(self):
        """Wait until every animation has played out (the page drops data-busy)."""
        self.page.wait_for_function("!document.getElementById('game').hasAttribute('data-busy')")

    def shot(self, name: str, folder: Path = SHOTS):
        w, h = self.viewport
        path = folder / f"{name}_{w}x{h}.png"
        self.page.screenshot(path=str(path))
        return path

    def run(self, steps):
        for i, s in enumerate(steps):
            if "tap" in s:
                self.tap(s["tap"])
            elif "hold" in s:
                c = self.page.evaluate(target_centre(s["hold"]))
                self.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": c[0], "y": c[1]}]})
                self.page.wait_for_timeout(s["ms"])
                self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            elif "tapAt" in s:
                self.tap_at(*s["tapAt"])
            elif "resize" in s:
                self.resize(*s["resize"])
            elif "shot" in s:
                self.shot(s["shot"])
            elif "settle" in s:
                self.settle()
            elif "wait" in s:
                self.page.wait_for_timeout(s["wait"])
            elif "expect" in s:
                got = self.probe()
                for k, v in s["expect"].items():
                    assert got[k] == v, f"step {i}: {k} = {got[k]!r}, expected {v!r}"

    def close(self):
        self.context.close()


@pytest.fixture
def game(browser):
    made = []

    def make(viewport=(960, 600), **kw):
        g = Game(browser, viewport, **kw)
        made.append(g)
        return g

    yield make
    for g in made:
        assert g.errors == [], g.errors
        g.close()
