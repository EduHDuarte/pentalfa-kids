"""Increment 5, the tablet (verification.md, B): the reset hold (R-18), one finger (R-40), browser
gestures off (R-41), full screen and the history entry at the lift (R-42, R-48), the system back
(R-48), the page out of sight (F-11), rotation mid-animation (R-07)."""

from conftest import SHOTS
from test_end import _solution, play, run, win

P = '[data-board="full"] [data-point="{}"]'

# Records, in order, every history entry made and every full-screen request (R-42, R-48).
SPY = """
window.__log = [];
const push = history.pushState.bind(history);
history.pushState = function (...a) { window.__log.push('pushState'); return push(...a); };
const rfs = Element.prototype.requestFullscreen;
Element.prototype.requestFullscreen = function () { window.__log.push('requestFullscreen'); return rfs.call(this); };
"""
LOG = "window.__log.slice()"
RESET = "document.querySelector('[data-reset]').getAttribute('data-reset')"
FILL = "(document.querySelector('[data-reset-fill]') || {getAttribute: () => '0'}).getAttribute('data-reset-fill')"


def centre(g, sel):
    from conftest import target_centre
    return g.page.evaluate(target_centre(sel))


def down(g, *points):
    g.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(points)]})


def up(g, *remaining):
    """Lift fingers: with `remaining` (each as (x, y, id)), only the others lift; with none, all lift.
    CDP's touchEnd takes no points, so lifting one of two is a touchMove listing those that stay."""
    if remaining:
        pts = [{"x": x, "y": y, "id": i} for x, y, i in remaining]
        g.cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pts})
    else:
        g.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})


# R-18 ---------------------------------------------------------------------------------------

def test_r18_hold_2s_nothing_hold_3s_clears_a_tap_nothing(game):
    g = game((960, 600), clock=True)
    win(g, 2)
    run(g, 1200)
    assert g.probe()["marks"] == [2]
    r = centre(g, "[data-reset]")
    g.tap("[data-reset]")
    run(g, 50)
    assert g.probe()["marks"] == [2], "a tap does nothing"
    down(g, r)
    run(g, 1500)
    assert g.page.evaluate(RESET) == "holding" and abs(float(g.page.evaluate(FILL)) - 0.5) < 0.02
    g.shot("reset-holding")
    run(g, 500)
    up(g)
    run(g, 80)
    assert g.page.evaluate(RESET) == "emptying"
    run(g, 300)
    assert g.page.evaluate(RESET) == "idle" and g.probe()["marks"] == [2], "2 s and lift: unchanged"
    down(g, r)
    run(g, 3000)
    g.shot("reset-completing")
    run(g, 100)
    assert g.probe()["marks"] == [], "3 s: every mark gone"
    assert g.probe()["buttons"][1] == "Nível 2, triângulo"
    up(g)
    run(g, 300)
    assert g.page.evaluate(RESET) == "idle"
    assert g.probe()["screen"] == "choice"


def test_r18_r40_while_the_reset_is_held_a_card_cannot_open(game):
    g = game((960, 600), clock=True)
    r = centre(g, "[data-reset]")
    card = centre(g, '[data-card="3"]')
    down(g, r)
    run(g, 500)
    down(g, r, card)  # a second finger on a card
    run(g, 100)
    assert g.probe()["screen"] == "choice"
    up(g, (*r, 0))
    run(g, 100)
    assert g.page.evaluate(RESET) == "holding"
    up(g)


# R-40 ---------------------------------------------------------------------------------------

def test_r40_with_one_finger_down_another_tap_does_nothing(game):
    g = game((960, 600), clock=True)
    g.tap('[data-card="1"]')
    run(g, 100)
    a, b = centre(g, P.format(1)), centre(g, P.format(3))
    down(g, (5, 300))  # a palm resting on the edge
    down(g, (5, 300), a)
    run(g, 400)
    assert g.probe()["points"] == ["bud"] * 5, "the second finger's tap is ignored"
    up(g, (*a, 1))  # the palm lifts first
    up(g)
    run(g, 100)
    g.tap(P.format(3))
    run(g, 500)
    assert g.probe()["points"][3] == "origin", "once it lifts, taps land again"


# R-41 ---------------------------------------------------------------------------------------

def test_r41_gestures_off(game):
    g = game((960, 600))
    css = g.page.evaluate("""(() => { const s = getComputedStyle(document.body);
      return [s.touchAction, s.userSelect || s.webkitUserSelect, s.overscrollBehaviorY || s.overscrollBehavior,
              s.webkitTouchCallout]; })()""")
    assert css[0] == "none" and css[1] == "none" and css[2] == "none"
    assert "user-scalable=no" in g.page.evaluate("document.querySelector('meta[name=viewport]').content")
    prevented = g.page.evaluate("""(() => { const e = new MouseEvent('contextmenu', {bubbles: true, cancelable: true});
      document.getElementById('game').dispatchEvent(e); return e.defaultPrevented; })()""")
    assert prevented, "no long-press menu"


# R-42, R-48 ---------------------------------------------------------------------------------

def test_r42_r48_the_lift_makes_the_entry_then_asks_for_full_screen_once(game):
    g = game((960, 600), init_script=SPY)
    c = centre(g, '[data-card="1"]')
    down(g, c)
    assert g.probe()["screen"] == "level", "the touch acts where it lands"
    assert g.page.evaluate(LOG) == [], "nothing is asked at the landing"
    up(g)
    g.page.wait_for_timeout(100)
    log = g.page.evaluate(LOG)
    assert log == ["pushState", "requestFullscreen"], log
    full = g.page.evaluate("!!document.fullscreenElement")
    g.tap(P.format(2))
    g.page.wait_for_timeout(100)
    later = g.page.evaluate(LOG)[2:]
    assert "pushState" not in later, "armed: no second entry"
    assert later == ([] if full else ["requestFullscreen"])


def test_r48_system_back_in_a_level_on_the_choice_and_unarmed(game):
    g = game((960, 600))
    start = g.page.url
    g.tap('[data-card="4"]')
    g.page.wait_for_timeout(100)
    g.tap(P.format(0))
    g.page.wait_for_timeout(500)
    g.tap(P.format(1))
    g.page.wait_for_timeout(900)
    g.page.evaluate("history.back()")
    g.page.wait_for_function("document.getElementById('game').getAttribute('data-screen') === 'choice'")
    g.tap('[data-card="4"]')
    g.page.wait_for_timeout(100)
    assert g.probe()["points"] == ["bud"] * 5, "the level reopens empty"
    g.tap('[data-control="back"]')
    g.page.wait_for_timeout(100)
    g.tap_at(480, 590)  # an empty spot on the choice
    g.page.wait_for_timeout(100)
    g.page.evaluate("history.back()")
    g.page.wait_for_timeout(300)
    assert g.page.url == start and g.probe()["screen"] == "choice", "absorbed on the choice"
    g.page.evaluate("setTimeout(() => history.back(), 0)")  # a second press, no touch: the page goes (accepted)
    g.page.wait_for_url(lambda u: u != start, timeout=5000)


def test_r48_system_back_during_the_celebration_is_absorbed(game):
    g = game((960, 600), clock=True)
    moves = _solution(2)
    g.tap('[data-card="2"]')
    run(g, 100)
    play(g, moves)
    assert g.probe()["petals"] > 0, "celebrating"
    g.page.evaluate("history.back()")
    run(g, 50)
    assert g.probe()["screen"] == "level", "no effect during the celebration"
    run(g, 2600)
    assert g.probe()["screen"] == "choice" and g.probe()["marks"] == [2], "it ends normally"


def test_r48_frames_dropped_after_the_back_the_game_still_ends_the_celebration(game):
    # seen on the emulator: after a system back during the celebration the browser delivered no
    # frame callback until the next touch; the loop's timer must carry the game on without one
    g = game((960, 600), clock=True)
    play_from = _solution(2)
    g.tap('[data-card="2"]')
    run(g, 100)
    play(g, play_from)
    g.page.evaluate("history.back(); window.requestAnimationFrame = () => 0")
    run(g, 3000)
    p = g.probe()
    assert p["screen"] == "choice" and p["marks"] == [2], p


# F-11 ---------------------------------------------------------------------------------------

HIDE = """((hidden) => { Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true });
  document.dispatchEvent(new Event('visibilitychange')); })"""


def test_f11_hidden_cancels_the_reset_hold_and_shown_ends_the_celebration(game):
    g = game((960, 600), clock=True)
    win(g, 1)
    run(g, 1200)
    down(g, centre(g, "[data-reset]"))
    run(g, 1000)
    g.page.evaluate(HIDE + "(true)")
    run(g, 2500)
    assert g.probe()["marks"] == [1], "nothing reset"
    g.page.evaluate(HIDE + "(false)")
    up(g)
    run(g, 100)
    moves = _solution(3)
    g.tap('[data-card="3"]')
    run(g, 100)
    play(g, moves)
    run(g, -0 or 1)
    g.page.evaluate(HIDE + "(true)")
    g.page.evaluate(HIDE + "(false)")
    run(g, 50)
    p = g.probe()
    assert p["screen"] == "choice" and p["marks"] == [1, 3], p


# R-07 ---------------------------------------------------------------------------------------

STABLE = ("screen", "level", "points", "reserve", "controls", "notHere", "air", "hint", "rings", "marks", "attention", "sounds")


def same_state(g, w, h):
    before = {k: v for k, v in g.probe().items() if k in STABLE}
    g.resize(w, h)
    after = {k: v for k, v in g.probe().items() if k in STABLE}
    assert after == before


def test_r07_rotation_mid_move_mid_hint_mid_celebration_mid_mark_mid_hold(game):
    g = game((960, 600), clock=True)
    g.tap('[data-card="8"]')
    run(g, 100)
    g.tap(P.format(0))
    run(g, 150)  # placing in the air
    same_state(g, 600, 960)
    run(g, 500)
    g.tap(P.format(6))
    run(g, 200)  # hopping
    same_state(g, 960, 600)
    run(g, 1000)
    g.tap('[data-control="hint"]')
    run(g, 300)
    same_state(g, 600, 960)
    g.tap('[data-control="back"]')
    run(g, 100)
    moves = _solution(5)
    g.tap('[data-card="5"]')
    run(g, 100)
    play(g, moves)
    same_state(g, 960, 600)  # mid-celebration
    g.shot("rotated-mid-celebration")
    for _ in range(40):
        if g.probe()["screen"] == "choice":
            break
        run(g, 100)
    run(g, 200)
    assert g.probe()["screen"] == "choice"
    assert g.page.evaluate("document.querySelectorAll('[data-mark]').length") == 1
    same_state(g, 600, 960)  # mid-mark animation
    run(g, 2000)
    down(g, centre(g, "[data-reset]"))
    run(g, 1000)
    state = g.page.evaluate(RESET)
    g.resize(960, 600)
    assert g.page.evaluate(RESET) == state == "holding", "desktop does not cancel the touch on resize"
    up(g)


def test_r38_reduced_motion_the_reset_ring_is_the_same(game):
    """C-09: under reduced motion the ring fills, empties and completes as it does otherwise."""
    fills = {}
    for rm in ("no-preference", "reduce"):
        g = game((960, 600), clock=True, reduced_motion=rm)
        r = centre(g, "[data-reset]")
        down(g, r)
        seen = []
        for _ in range(4):
            run(g, 500)
            seen.append(round(float(g.page.evaluate(FILL)), 2))
        up(g)
        run(g, 100)
        seen.append(g.page.evaluate(RESET))
        fills[rm] = seen
    assert fills["reduce"] == fills["no-preference"], fills
