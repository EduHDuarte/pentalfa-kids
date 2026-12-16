"""What the built page is, and what it draws, in desktop Chrome (verification.md, B):
R-01, R-02, R-04, R-06, R-19, R-25, R-32, R-33, R-39."""

import math
import re
from html.parser import HTMLParser

import pytest

from conftest import DIST, VIEWPORTS


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.attrs = []
        self.style = ""
        self._in_style = False

    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)
        self.attrs.append((tag, dict(attrs)))
        self._in_style = tag == "style"

    def handle_endtag(self, tag):
        self._in_style = False

    def handle_data(self, data):
        if self._in_style:
            self.style += data


def parsed():
    p = Tags()
    p.feed(DIST.read_text())
    return p


def test_r04_one_inline_script_and_no_external_reference():
    p = parsed()
    assert p.tags.count("script") == 1
    for tag, attrs in p.attrs:
        for k in ("src", "href", "data", "srcset"):
            v = attrs.get(k)
            assert v is None or v.startswith("#"), f"<{tag} {k}={v}>"
    assert p.tags.count("link") == 0
    assert not [u for u in re.findall(r"url\(([^)]*)\)", p.style) if not u.strip("'\"").startswith("#")]
    html = DIST.read_text()
    assert "http://" not in html.replace("http://www.w3.org/2000/svg", "")
    assert "https://" not in html


def test_r39_language_and_title(game):
    g = game()
    assert g.page.evaluate("document.documentElement.lang") == "pt-BR"
    assert g.page.title() == "Pentalfa"
    assert g.page.evaluate("document.documentElement.getAttribute('translate')") == "no"
    assert g.page.evaluate("document.querySelector('meta[name=google]').content") == "notranslate"


TEXT_PROBE = """(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.parentNode.tagName === 'SCRIPT') continue;
    if (n.nodeValue.trim()) found.push(n.nodeValue.trim());
  }
  return { text: found, textElements: document.querySelectorAll('text, tspan, foreignObject, title, desc').length - (document.head.querySelector('title') ? 1 : 0) };
})()"""


def every_state(g):
    yield "choice"
    for lv in range(1, 9):
        g.tap(f'[data-card="{lv}"]')
        yield f"level {lv}"
        g.tap('[data-control="back"]')


@pytest.mark.parametrize("viewport", VIEWPORTS, ids=lambda v: f"{v[0]}x{v[1]}")
def test_r25_no_text_on_any_screen(game, viewport):
    g = game(viewport)
    for state in every_state(g):
        got = g.page.evaluate(TEXT_PROBE)
        assert got == {"text": [], "textElements": 0}, state


RENDERED = """(() => {
  const svg = document.getElementById('game');
  const rect = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  return {
    controls: Array.prototype.map.call(svg.querySelectorAll('[data-control] [data-target]'), rect),
    cards: Array.prototype.map.call(svg.querySelectorAll('[data-card] [data-target]'), rect),
    reset: Array.prototype.map.call(svg.querySelectorAll('[data-reset] [data-target]'), rect),
    points: Array.prototype.map.call(svg.querySelectorAll('[data-board="full"] [data-point] > circle'), (c) => {
      const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];
    }),
    everything: rect(svg.querySelector('[data-board]') ? svg : svg),
  };
})()"""


def overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def rect_dist(p, r):
    dx = max(r[0] - p[0], 0, p[0] - (r[0] + r[2]))
    dy = max(r[1] - p[1], 0, p[1] - (r[1] + r[3]))
    return math.hypot(dx, dy)


def inside(r, w, h, slack=0.5):
    return r[0] >= -slack and r[1] >= -slack and r[0] + r[2] <= w + slack and r[1] + r[3] <= h + slack


@pytest.mark.parametrize("viewport", VIEWPORTS, ids=lambda v: f"{v[0]}x{v[1]}")
def test_r33_r06_targets_read_from_the_rendered_svg(game, viewport):
    w, h = viewport
    g = game(viewport)
    geo = g.page.evaluate(RENDERED)
    targets = geo["cards"] + geo["reset"]
    assert len(geo["cards"]) == 8 and len(geo["reset"]) == 1
    for i, r in enumerate(targets):
        assert r[2] >= 80 and r[3] >= 80
        assert inside(r, w, h)
        for s in targets[i + 1:]:
            assert not overlap(r, s)
    for lv in range(1, 9):
        g.tap(f'[data-card="{lv}"]')
        geo = g.page.evaluate(RENDERED)
        controls, pts = geo["controls"], geo["points"]
        assert len(controls) == 2  # back, hint: undo and start over are not drawn on an empty board
        for i, r in enumerate(controls):
            assert r[2] >= 80 and r[3] >= 80 and inside(r, w, h)
            for s in controls[i + 1:]:
                assert not overlap(r, s)
        closest = min(math.dist(a, b) for i, a in enumerate(pts) for b in pts[i + 1:])
        assert closest >= 80, (lv, closest)
        for p in pts:
            assert 40 <= p[0] <= w - 40 and 40 <= p[1] <= h - 40, (lv, p)
            for r in controls:
                assert rect_dist(p, r) > 56, (lv, p, r)
        g.tap('[data-control="back"]')


@pytest.mark.parametrize("viewport", VIEWPORTS, ids=lambda v: f"{v[0]}x{v[1]}")
def test_r19_r32_the_controls_of_each_screen_and_no_other(game, viewport):
    g = game(viewport)
    p = g.probe()
    assert p["reset"] == 1 and p["controls"] == [] and p["cards"] == 8
    for lv in range(1, 9):
        g.tap(f'[data-card="{lv}"]')
        p = g.probe()
        assert p["reset"] == 0, "R-19: no reset in a level"
        assert p["controls"] == ["back", "hint"]
        assert len(p["buttons"]) == 2
        g.tap('[data-control="back"]')


def test_r06_the_svg_fills_the_viewport_exactly(game):
    for vp in VIEWPORTS:
        g = game(vp)
        p = g.probe()
        assert (p["width"], p["height"]) == vp
        assert g.page.evaluate("[document.documentElement.scrollWidth, document.documentElement.scrollHeight]") == list(vp)


def test_reduced_motion_is_read(game):
    assert game().page.evaluate("document.getElementById('game').dataset.reducedMotion") == "no-preference"
    assert game(reduced_motion="reduce").page.evaluate("document.getElementById('game').dataset.reducedMotion") == "reduce"


def test_no_storage_written(game):
    g = game()
    g.tap('[data-card="3"]')
    g.tap('[data-control="back"]')
    assert g.page.evaluate("[localStorage.length, sessionStorage.length, document.cookie]") == [0, 0, ""]


SAME_DRAWING = """(() => {
  const svg = document.getElementById('game');
  const strip = (e) => e.outerHTML.replace(/ transform="[^"]*"/g, '').replace(/ data-point="\\d+"/g, '');
  return {
    bed: strip(svg.querySelector('[data-board="full"] [data-point]')),
    ladybug: strip(svg.querySelector('[data-ladybug="waiting"]')),
    controls: Array.prototype.map.call(svg.querySelectorAll('[data-control]'),
      (c) => c.outerHTML.replace(/ (x|y|transform)="[^"]*"/g, '')),
  };
})()"""


def test_r32_the_same_component_drawings_on_every_level(game):
    g = game()
    seen = []
    for lv in range(1, 9):
        g.tap(f'[data-card="{lv}"]')
        seen.append(g.page.evaluate(SAME_DRAWING))
        g.tap('[data-control="back"]')
    assert all(s == seen[0] for s in seen[1:])
