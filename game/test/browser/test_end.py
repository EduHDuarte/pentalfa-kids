"""The end of a level under Playwright's fake clock (verification.md, B): landing sounds (R-23),
nothing stored (R-17, R-16), the 2.5 s celebration that ignores touches (R-27), a still screen
(R-36), no flashing (R-37) and the reduced celebration (R-38). Increment 3."""

import io
import json
import subprocess

import pytest
from PIL import Image

from conftest import GAME, INCREMENT

P = '[data-board="full"] [data-point="{}"]'
STUCK_1 = [(1, 2), (1, 0), (4, 3)]


def _solution(level):
    code = ("import('./test/scenarios.mjs').then((m) => process.stdout.write("
            f"JSON.stringify(m.solution({level}).moves)))")
    out = subprocess.run(["node", "--input-type=module", "-e", code], cwd=GAME, check=True,
                         capture_output=True, text=True)
    return [tuple(m) for m in json.loads(out.stdout)]


def clocked(game, viewport=(960, 600), **kw):
    g = game(viewport, clock=True, **kw)
    return g


def run(g, ms):
    g.page.clock.run_for(int(ms))


def play(g, moves, land=True):
    """Play moves; the last one's destination tap is the last thing done unless land."""
    for i, (o, d) in enumerate(moves):
        g.tap(P.format(o))
        run(g, 700)
        g.tap(P.format(d))
        if i < len(moves) - 1:
            run(g, 1500)
    if land:
        run(g, 1500)


def step_to_landing(g, name, limit=2000):
    """Step the clock in 50 ms steps until `name` is the newest sound; returns the elapsed ms."""
    n = len(g.probe()["sounds"])
    t = 0
    while t < limit:
        run(g, 50)
        t += 50
        s = g.probe()["sounds"]
        if len(s) > n:
            assert s[-1] == name, s
            return t
    raise AssertionError(f"no {name} sound within {limit} ms")


def start(g, level, moves):
    g.tap(f'[data-card="{level}"]')
    run(g, 100)
    for o, d in moves[:-1]:
        play(g, [(o, d)])
    return moves[-1]


def win(g, level):
    """Win a level and let the celebration end; returns after the choice shows."""
    moves = _solution(level)
    g.tap(f'[data-card="{level}"]')
    run(g, 100)
    play(g, moves)
    run(g, 2600)
    assert g.probe()["screen"] == "choice"


def land_last(g, level_moves_prefix, last):
    play(g, level_moves_prefix) if level_moves_prefix else None
    g.tap(P.format(last[0]))
    run(g, 700)
    g.tap(P.format(last[1]))


# R-23 ---------------------------------------------------------------------------------------

def test_r23_stuck_sound_at_the_landing(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    run(g, 100)
    for i, (o, d) in enumerate(STUCK_1):
        g.tap(P.format(o))
        if i == 0:
            run(g, 20)
            assert g.probe()["audio"] == "running", "the first lift unlocks the audio"
        run(g, 700)
        before = g.probe()["sounds"]
        g.tap(P.format(d))
        assert g.probe()["sounds"] == before, "no sound at the touch"
        t = step_to_landing(g, "stuck" if i == 2 else "move")
        assert t > 50, "the sound waits for the landing"
        assert g.probe()["sounds"] == before + ["stuck" if i == 2 else "move"]
        run(g, 1500)
    s = g.probe()["sounds"]
    assert s.count("stuck") == 1 and "win" not in s


def test_r23_win_sound_at_the_landing_and_no_speech(game):
    g = clocked(game)
    g.page.add_init_script(
        "window.__speech = 0; if (window.speechSynthesis) {"
        " const s = window.speechSynthesis.speak.bind(window.speechSynthesis);"
        " window.speechSynthesis.speak = (u) => { window.__speech++; return s(u); }; }")
    g.page.reload()
    g.tap('[data-card="1"]')
    run(g, 100)
    moves = _solution(1)
    play(g, moves[:-1])
    o, d = moves[-1]
    g.tap(P.format(o))
    run(g, 700)
    before = g.probe()["sounds"]
    g.tap(P.format(d))
    assert g.probe()["sounds"] == before
    step_to_landing(g, "win")
    s = g.probe()["sounds"]
    assert s[len(before):] == ["win"], "the winning landing plays 'win' only, not 'move' as well"
    run(g, 3000)
    assert g.probe()["sounds"].count("win") == 1
    assert g.page.evaluate("window.__speech") == 0


# R-17, R-16 ---------------------------------------------------------------------------------

def test_r17_nothing_stored_and_a_reload_starts_clean(game):
    g = clocked(game)
    for lv in (1, 2, 3):
        win(g, lv)
    assert g.probe()["marks"] == [1, 2, 3]
    assert g.page.evaluate("localStorage.length") == 0
    assert g.page.evaluate("sessionStorage.length") == 0
    assert g.page.evaluate("document.cookie") == ""
    assert g.page.evaluate("indexedDB.databases()") == []
    g.page.evaluate("history.pushState({x: 1}, '')")
    g.page.reload()
    p = g.probe()
    assert p["screen"] == "choice" and p["marks"] == []
    g.page.reload()
    p = g.probe()
    assert p["screen"] == "choice" and p["marks"] == []


def test_r16_mark_and_concluded_name_until_reload(game):
    g = clocked(game)
    win(g, 2)
    run(g, 1500)
    p = g.probe()
    assert p["marks"] == [2]
    assert p["buttons"][1].endswith(", concluído")
    assert not p["buttons"][0].endswith(", concluído")
    g.page.reload()
    assert g.probe()["marks"] == []


# R-27 ---------------------------------------------------------------------------------------

def test_r27_celebration_ignores_touches_for_2500_ms(game):
    g = clocked(game)
    moves = _solution(1)
    g.tap('[data-card="1"]')
    run(g, 100)
    play(g, moves[:-1])
    o, d = moves[-1]
    g.tap(P.format(o))
    run(g, 700)
    back = g.page.evaluate(
        "(() => { const r = document.querySelector('[data-control=\"back\"] [data-target]')"
        ".getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
    g.tap(P.format(d))
    step_to_landing(g, "win")  # the landing is within the last 50 ms step
    elapsed_slack = 50
    before = g.probe()
    g.tap_at(*back)
    for i in range(5):
        g.tap(P.format(i))
    run(g, 100)
    mid = g.probe()
    assert mid["screen"] == "level" and mid["points"] == before["points"] and mid["sounds"] == before["sounds"]
    run(g, 2400 - 100 - elapsed_slack + 0)  # landing + 2.4 s at most
    assert g.probe()["screen"] == "level"
    run(g, 200 + elapsed_slack)  # landing + 2.6 s at least
    assert g.probe()["screen"] == "choice"


# R-36 ---------------------------------------------------------------------------------------

def _png(g, clip=None):
    kw = {"clip": clip} if clip else {}
    return g.page.screenshot(**kw)


def _five_minutes(g):
    for _ in range(60):
        run(g, 5000)


def _masked(png, rects):
    im = Image.open(io.BytesIO(png)).convert("RGB")
    for x0, y0, x1, y1 in rects:
        for x in range(max(int(x0), 0), min(int(x1), im.width)):
            for y in range(max(int(y0), 0), min(int(y1), im.height)):
                im.putpixel((x, y), (0, 0, 0))
    return im.tobytes()


def test_r36_still_screens_stay_still(game):
    # play-empty
    g = clocked(game)
    g.tap('[data-card="1"]')
    run(g, 500)
    a = _png(g)
    _five_minutes(g)
    assert _png(g) == a, "play-empty changed"
    # under way
    g.tap(P.format(1))
    run(g, 700)
    g.tap(P.format(2))
    run(g, 2000)
    a = _png(g)
    pa = g.probe()
    _five_minutes(g)
    assert _png(g) == a and g.probe() == pa, "an under-way level changed"
    # level choice
    g.tap('[data-control="back"]')
    run(g, 1000)
    a = _png(g)
    _five_minutes(g)
    assert _png(g) == a, "the level choice changed"


def test_r36_stuck_board_stays_still(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    run(g, 100)
    play(g, STUCK_1)
    run(g, 3000)  # the free buds have wilted
    rects = g.page.evaluate(
        "['undo', 'startOver'].map((n) => { const r = document.querySelector("
        "'[data-control=\"' + n + '\"] [data-target]').getBoundingClientRect();"
        " return [r.left - 40, r.top - 40, r.right + 40, r.bottom + 40]; })")
    a = _masked(_png(g), rects)
    pa = g.probe()
    _five_minutes(g)
    assert _masked(_png(g), rects) == a, "the stuck board changed"
    assert g.probe() == pa


# R-37 ---------------------------------------------------------------------------------------

def _lum_table():
    t = []
    for v in range(256):
        c = v / 255
        t.append(c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4)
    return t


LIN = _lum_table()


def luminance(png):
    im = Image.open(io.BytesIO(png)).convert("RGB")
    im = im.resize((48, max(1, round(48 * im.height / im.width))), Image.BOX)
    tot = 0.0
    px = list(im.getdata())
    for r, gr, b in px:
        tot += 0.2126 * LIN[r] + 0.7152 * LIN[gr] + 0.0722 * LIN[b]
    return tot / len(px)


def board_clip(g):
    r = g.page.evaluate(
        "(() => { const r = document.querySelector('[data-board=\"full\"]').getBoundingClientRect();"
        " return {x: r.left, y: r.top, width: r.width, height: r.height}; })()")
    return {k: max(v, 0) for k, v in r.items()}


FRAME_MS = (16, 17, 17)  # three frames per 50 ms: 60 Hz


def capture(g, ms, series, clip=None):
    for i in range(round(ms * 60 / 1000)):
        run(g, FRAME_MS[i % 3])
        series.append(luminance(_png(g, clip)))


def flashes_per_second(series):
    """WCAG 2.3.1 general flash: opposing changes of >= 10 % of the lighter value, darker < 0.80.
    Returns the largest number of flashes in any 1 s window (60 frames)."""
    # collapse into monotone runs, then take opposing pairs of qualifying changes
    changes = []  # (frame index of the end of the change, direction)
    i = 0
    n = len(series)
    while i < n - 1:
        d = series[i + 1] - series[i]
        if d == 0:
            i += 1
            continue
        sign = d > 0
        j = i + 1
        while j < n - 1 and (series[j + 1] - series[j] > 0) == sign and series[j + 1] != series[j]:
            j += 1
        lo, hi = sorted((series[i], series[j]))
        if hi > 0 and (hi - lo) >= 0.1 * hi and lo < 0.80:
            changes.append((j, sign))
        i = j
    events = [changes[k][0] for k in range(1, len(changes)) if changes[k][1] != changes[k - 1][1]]
    # each opposing pair is one flash: count pairs, non-overlapping
    flashes, k = [], 0
    while k < len(events):
        flashes.append(events[k])
        k += 2
    best = 0
    for f in flashes:
        best = max(best, sum(1 for h in flashes if f <= h < f + 60))
    return best, len(changes)


R37 = {}


def _record(name, series):
    worst, ch = flashes_per_second(series)
    R37[name] = {"frames": len(series), "luminance": [round(v, 5) for v in series],
                 "significantChanges": ch, "maxFlashesPerSecond": worst}
    out = GAME / "verification" / f"increment-{INCREMENT}" / "r37.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    kept = json.loads(out.read_text()) if out.exists() else {}  # other runs' entries stay
    kept.update(R37)
    out.write_text(json.dumps(kept, indent=1))
    assert worst <= 3, f"{name}: {worst} flashes in one second"


def test_r37_placing_and_move_level_8(game):
    g = clocked(game)
    g.tap('[data-card="8"]')
    run(g, 100)
    clip = board_clip(g)
    s = []
    g.tap(P.format(0))
    capture(g, 700, s, clip)
    g.tap(P.format(6))
    capture(g, 1200, s, clip)
    _record("placing-move-L8", s)


def test_r37_not_here(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    run(g, 100)
    clip = board_clip(g)
    play(g, [(1, 2)])
    s = []
    g.tap(P.format(4))
    capture(g, 800, s, clip)
    _record("not-here", s)


def test_r37_stuck_wilting_and_swing(game):
    g = clocked(game)
    g.tap('[data-card="1"]')
    run(g, 100)
    clip = board_clip(g)
    play(g, STUCK_1[:-1])
    o, d = STUCK_1[-1]
    g.tap(P.format(o))
    run(g, 700)
    g.tap(P.format(d))
    step_to_landing(g, "stuck")
    s = []
    capture(g, 2500, s, clip)
    _record("stuck", s)


def test_r37_celebration_and_mark(game):
    g = clocked(game)
    moves = _solution(4)
    g.tap('[data-card="4"]')
    run(g, 100)
    clip = board_clip(g)
    play(g, moves[:-1])
    o, d = moves[-1]
    g.tap(P.format(o))
    run(g, 700)
    g.tap(P.format(d))
    step_to_landing(g, "win")
    s = []
    capture(g, 2500, s, clip)
    _record("celebration-L4", s)
    m = []
    capture(g, 1300, m)  # the level choice with the sunflower mark, whole screen
    assert g.probe()["screen"] == "choice"
    _record("mark", m)


# R-38 ---------------------------------------------------------------------------------------

def test_r38_reduced_celebration_has_no_hop_and_petals_stay(game):
    g = clocked(game, reduced_motion="reduce")
    moves = _solution(4)
    g.tap('[data-card="4"]')
    run(g, 100)
    play(g, moves[:-1])
    o, d = moves[-1]
    g.tap(P.format(o))
    run(g, 700)
    g.tap(P.format(d))
    step_to_landing(g, "win", limit=1000)
    run(g, 400)
    probe = ("(() => Array.prototype.map.call(document.querySelectorAll('[data-ladybug=\"celebrating\"]'),"
             " (l) => { const b = l.getBoundingClientRect(); const bed = l.closest('[data-point]')"
             ".querySelector('circle').getBoundingClientRect();"
             " return [b.left + b.width / 2 - bed.left - bed.width / 2,"
             " b.top + b.height / 2 - bed.top - bed.height / 2]; }))()")
    petals = ("Array.prototype.map.call(document.querySelectorAll('[data-petals] ellipse'),"
              " (e) => e.getBoundingClientRect().left + ',' + e.getBoundingClientRect().top).join(';')")
    series = []
    for _ in range(4):
        offs = g.page.evaluate(probe)
        assert len(offs) == 4, offs
        series.append(offs)
        ty = g.page.evaluate(
            "Array.prototype.map.call(document.querySelectorAll('[data-ladybug=\"celebrating\"]'),"
            " (l) => l.getAttribute('transform') || '')")
        assert all(t == "" or "translate(0 0)" in t or "translate(0,0)" in t or t.split()[-1].strip(")") in ("0", "-0")
                   for t in ty), ty
        run(g, 150)
    # no hop: the ladybug stays where it was in the first frame, to within 1 px (R-38). Its
    # bounding-box centre sits a constant ~2.9 px above the bed centre: the wings-open drawing,
    # the same in every frame, not a hop (a hop is 16 px, C-03).
    for offs in series:
        for (dx, dy), (dx0, dy0) in zip(offs, series[0]):
            assert abs(dx - dx0) <= 1 and abs(dy - dy0) <= 1
        for dx, dy in offs:
            assert abs(dx) <= 1 and abs(dy) <= 4
    p1 = g.page.evaluate(petals)
    run(g, 200)
    p2 = g.page.evaluate(petals)
    assert g.probe()["screen"] == "level"
    assert p1 == p2, "petals do not move under reduced motion"


def test_r38_reduced_stuck_emphasises_without_swinging(game):
    g = clocked(game, reduced_motion="reduce")
    g.tap('[data-card="1"]')
    run(g, 100)
    play(g, STUCK_1)
    run(g, 3000)
    p = g.probe()
    assert p["attention"] == ["undo", "startOver"]
    for n in ("undo", "startOver"):
        c = g.page.query_selector(f'[data-control="{n}"]')
        assert c.get_attribute("data-emphasised") is not None
        assert c.get_attribute("data-swinging") is None
        assert "rotate" not in (c.get_attribute("transform") or "")
        assert c.evaluate("(e) => e.querySelectorAll('[transform*=\"rotate\"]').length") == 0


def test_r37_hint_pulse_and_glide_level_8(game):
    """R-37, increment 4: the hint's pulse (≈ 0.83 Hz) and the glide, whole screen."""
    g = clocked(game)
    g.tap('[data-card="8"]')
    run(g, 100)
    s = []
    g.tap('[data-control="hint"]')
    capture(g, 2500, s)
    origin = g.page.evaluate("document.querySelector('[data-hint]').getAttribute('data-hint-origin')")
    g.tap(P.format(origin))
    capture(g, 1000, s)
    _record("hint-pulse-glide-L8", s)


def test_r37_reset_hold_and_empty(game):
    """R-37, increment 5: the reset ring filling, emptying and completing (C-09), whole screen."""
    g = clocked(game)
    win(g, 1)
    run(g, 1200)
    c = g.page.evaluate("(() => { const r = document.querySelector('[data-reset] [data-target]').getBoundingClientRect();"
                        " return [r.x + r.width / 2, r.y + r.height / 2]; })()")
    s = []
    g.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": c[0], "y": c[1]}]})
    capture(g, 1500, s)
    g.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    capture(g, 400, s)
    g.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": c[0], "y": c[1]}]})
    capture(g, 3300, s)
    g.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    _record("reset", s)
