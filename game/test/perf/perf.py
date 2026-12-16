"""Performance harness (verification.md, P): desktop Chrome, CDP CPU throttling, 960×600.

R-47 (increment 1): a cold load — a fresh browser context, the file opened from disk — until the
level choice accepts its first touch, at 6×. A touch on card 1 is sent every 20 ms from the start
of navigation; the time is the page's own clock (ms since navigation start) when the level opened.
Also reported: first paint and first contentful paint.

R-44 (increment 2): at 6×, 20 touches on each of the 8 levels (the level's winning moves, padded
with cancel touches: touching the chosen origin again cancels, once more chooses it again), each
awaited until the animations settle. Latency per touch is read from the Event Timing API
(pointerdown, durationThreshold 16, the spec's minimum: a touch with no entry took under 16 ms);
the fallback, always recorded too, is page-side: pointerdown timeStamp to a message posted from
the first requestAnimationFrame after it, which runs after that frame was painted.

R-45 (increment 2): at 6×, every level's winning moves played with a page-side requestAnimationFrame
recorder. A window is the time the svg carries data-busy; the minimum fps is taken over windows
of at least 250 ms, the worst frame over every window. Also at 20×: level 8's winning moves
tapped back-to-back, no waiting, then settle and check that all points but one hold a ladybug.

R-45 (increment 3, celebration): at 6×, level 8's winning moves; the frames are recorded from the
winning landing (the svg's data-sounds gains "win") until data-screen becomes "choice"; the minimum
fps over 250 ms windows and the worst frame are reported. rAF in headless Chrome may be capped at 60 Hz.

Writes game/verification/increment-N/perf.json (N from scenarios.mjs).

    python3 game/test/perf/perf.py [cold-load runs]
"""

from __future__ import annotations

import json
import statistics
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[2]
URL = (GAME / "dist" / "pentalfa.html").as_uri()
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
THROTTLE = 6
SC = json.loads(subprocess.run(
    ["node", "--input-type=module", "-e",
     "import('./test/scenarios.mjs').then((m) => process.stdout.write(JSON.stringify({ increment: m.INCREMENT,"
     " solutions: [1,2,3,4,5,6,7,8].map((l) => m.solution(l).moves) })))"],
    cwd=GAME, check=True, capture_output=True, text=True).stdout)
OUT = GAME / "verification" / f"increment-{SC['increment']}" / "perf.json"
CARD_1 = (16 + 98, 16 + 138)  # centre of card 1 at 960×600 (S-01: 196×276 from 16, 16)


def cold_load(browser) -> dict:
    ctx = browser.new_context(viewport={"width": 960, "height": 600}, has_touch=True)
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": THROTTLE})
    page.goto(URL, wait_until="commit")
    accepted = None
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline:
        try:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": CARD_1[0], "y": CARD_1[1]}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            opened = page.evaluate(
                "(() => { const s = document.getElementById('game');"
                " return s && s.getAttribute('data-screen') === 'level' ? performance.now() : null; })()"
            )
        except Exception:  # the document is still being replaced
            opened = None
        if opened is not None:
            accepted = opened
            break
        time.sleep(0.02)
    paints = page.evaluate(
        "Object.fromEntries(performance.getEntriesByType('paint').map((e) => [e.name, e.startTime]))"
    )
    ctx.close()
    return {"firstTouchAcceptedMs": accepted, **paints}


# Page side: Event Timing, the fallback latency, and the frame recorder (windows = data-busy).
INSTRUMENT = """(() => {
  window.__ev = []; window.__lat = []; window.__frames = []; window.__windows = [];
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries())
      if (e.name === 'pointerdown') window.__ev.push([e.startTime, e.duration]); })
      .observe({ type: 'event', durationThreshold: 16, buffered: true });
  } catch (e) {}
  const ch = new MessageChannel();
  const pending = [];
  ch.port1.onmessage = () => { const r = pending.shift(); if (r) r[1] = performance.now() - r[0]; };
  addEventListener('pointerdown', (e) => {
    const r = [e.timeStamp, null]; window.__lat.push(r);
    requestAnimationFrame(() => { pending.push(r); ch.port2.postMessage(0); });
  }, true);
  if (window.__RECORD) {
    const tick = (t) => { window.__frames.push(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  new MutationObserver((ms) => { for (const m of ms) {
    if (m.target.id !== 'game') continue;
    const now = performance.now(), busy = m.target.hasAttribute('data-busy');
    if (busy) window.__windows.push([now, null]);
    else if (window.__windows.length) window.__windows[window.__windows.length - 1][1] = now;
  } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-busy'] });
})()"""

POINT_CENTRES = """(() => [...document.querySelectorAll('[data-board="full"] [data-point]')].map((g) => {
  const r = g.querySelector('circle').getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2]; }))()"""
CARD_CENTRE = """((n) => { const r = document.querySelector('[data-card="' + n + '"] [data-target]')
  .getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })"""
SETTLED = "!document.getElementById('game').hasAttribute('data-busy')"


class Session:
    def __init__(self, browser, throttle, record=False):
        self.ctx = browser.new_context(viewport={"width": 960, "height": 600}, has_touch=True)
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        if record:
            self.page.add_init_script("window.__RECORD = true")
        self.page.add_init_script(INSTRUMENT)
        self.cdp = self.ctx.new_cdp_session(self.page)
        self.page.goto(URL)
        self.cdp.send("Emulation.setCPUThrottlingRate", {"rate": throttle})

    def tap(self, x, y):
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    def settle(self):
        self.page.wait_for_function(SETTLED, polling=20, timeout=30000)

    def open_level(self, level):
        self.tap(*self.page.evaluate(f"({CARD_CENTRE})({level})"))
        self.page.wait_for_function(
            "document.getElementById('game').getAttribute('data-screen') === 'level'", polling=20)
        self.settle()
        return self.page.evaluate(POINT_CENTRES)

    def close(self):
        self.ctx.close()


def plan_touches(moves, count=20):
    """The touches of a level: its moves (origin, destination), padded to `count` with cancel pairs."""
    pairs = [0] * len(moves)
    total = 2 * len(moves)
    i = 0
    while total < count:
        pairs[i % len(moves)] += 1
        total += 2
        i += 1
    touches = []
    for (o, d), k in zip(moves, pairs):
        touches += [o] + [o, o] * k + [d]
    return touches[:count]


def touch_latency(browser, level, moves):
    s = Session(browser, THROTTLE)
    centres = s.open_level(level)
    s.page.evaluate("window.__ev.length = 0; window.__lat.length = 0")
    touches = plan_touches(moves)
    for p in touches:
        s.tap(*centres[p])
        s.settle()
    time.sleep(0.6)
    ev = s.page.evaluate("window.__ev")
    lat = s.page.evaluate("window.__lat")
    errors = s.errors
    s.close()
    n_ok = [l for t, l in lat if l is not None]
    event_ms = [d for _, d in ev]
    return {
        "level": level, "touches": len(touches), "pointerdowns": len(lat),
        "eventTimingEntries": len(ev), "eventTimingMs": event_ms,
        "eventTimingWorstMs": max(event_ms) if event_ms else None,
        "fallbackWorstMs": max(n_ok) if n_ok else None,
        "fallbackMedianMs": statistics.median(n_ok) if n_ok else None,
        "errors": errors,
    }


def frame_rates(browser, level, moves):
    s = Session(browser, THROTTLE, record=True)
    centres = s.open_level(level)
    s.page.evaluate("window.__windows.length = 0")
    for o, d in moves:
        for p in (o, d):
            s.tap(*centres[p])
            s.settle()
    time.sleep(0.3)
    frames = s.page.evaluate("window.__frames")
    windows = s.page.evaluate("window.__windows")
    errors = s.errors
    s.close()
    rows = []
    for a, b in windows:
        if b is None:
            continue
        idx = [i for i, t in enumerate(frames) if a < t <= b + 17 and i > 0]
        if len(idx) < 1:
            rows.append({"ms": b - a, "frames": 0, "fps": None, "worstFrameMs": None})
            continue
        prev = frames[idx[0] - 1]
        span = frames[idx[-1]] - prev
        gaps = [frames[i] - frames[i - 1] for i in idx]
        rows.append({"startMs": a, "ms": b - a, "frames": len(idx), "fps": len(idx) / span * 1000 if span else None,
                     "worstFrameMs": max(gaps)})
    long_rows = [r for r in rows if r["ms"] >= 250 and r["fps"] is not None]
    return {
        "level": level, "windows": len(rows), "windowsOver250ms": len(long_rows),
        "minFps": min((r["fps"] for r in long_rows), default=None),
        "worstFrameMs": max((r["worstFrameMs"] for r in rows if r["worstFrameMs"] is not None), default=None),
        "windowsDetail": rows, "errors": errors,
    }


def celebration(browser, level=8, moves=None):
    s = Session(browser, THROTTLE, record=True)
    centres = s.open_level(level)
    s.page.evaluate("""(() => {
      window.__cel = { start: null, end: null };
      new MutationObserver(() => {
        const g = document.getElementById('game'), now = performance.now();
        if (window.__cel.start === null && (g.getAttribute('data-sounds') || '').split(' ').includes('win')) window.__cel.start = now;
        if (window.__cel.start !== null && window.__cel.end === null && g.getAttribute('data-screen') === 'choice') window.__cel.end = now;
      }).observe(document.getElementById('game'), { attributes: true, attributeFilter: ['data-sounds', 'data-screen'] });
    })()""")
    for o, d in moves:
        for p in (o, d):
            s.tap(*centres[p])
            if (o, d) != moves[-1] or p != d:
                s.settle()
    s.page.wait_for_function("window.__cel.end !== null", polling=50, timeout=30000)
    cel = s.page.evaluate("window.__cel")
    frames = s.page.evaluate("window.__frames")
    errors = s.errors
    s.close()
    a, b = cel["start"], cel["end"]
    ts = [t for t in frames if a <= t <= b]
    prev = [t for t in frames if t < a]
    if prev:
        ts = [prev[-1]] + ts
    gaps = [ts[i] - ts[i - 1] for i in range(1, len(ts))]
    wins = []
    t = a
    while t + 250 <= b:
        n = len([x for x in ts if t < x <= t + 250])
        wins.append(n / 0.25)
        t += 250
    return {"level": level, "throttle": THROTTLE, "celebrationMs": b - a, "frames": len(ts) - 1,
            "meanFps": (len(ts) - 1) / ((ts[-1] - ts[0]) / 1000) if len(ts) > 1 else None,
            "minFps250ms": min(wins) if wins else None, "windows250": len(wins),
            "worstFrameMs": max(gaps) if gaps else None, "errors": errors,
            "pass": bool(wins) and min(wins) >= 30 and not errors}


def rapid_win(browser, throttle=20, level=8, moves=None):
    s = Session(browser, throttle)
    centres = s.open_level(level)
    t0 = time.monotonic()
    for o, d in moves:
        s.tap(*centres[o])
        s.tap(*centres[d])
    sent = time.monotonic() - t0
    # from increment 3 the win ends in the level choice: read the board at the winning landing
    s.page.wait_for_function(
        "(document.getElementById('game').getAttribute('data-sounds') || '').split(' ').includes('win')",
        polling=20, timeout=60000)
    states = s.page.evaluate(
        "[...document.querySelectorAll('[data-board=\"full\"] [data-point]')].map((p) => p.getAttribute('data-state'))")
    s.page.wait_for_function(
        "document.getElementById('game').getAttribute('data-screen') === 'choice'", polling=50, timeout=60000)
    marks = s.page.evaluate("document.querySelectorAll('[data-mark]').length")
    errors = s.errors
    s.close()
    held = states.count("holding")
    return {"throttle": throttle, "level": level, "moves": len(moves), "tapsSentSeconds": sent,
            "states": states, "holding": held, "marks": marks, "pass": held == len(states) - 1 and marks == 1 and not errors, "errors": errors}


def _windows(ts, a, b):
    """Frames per second in each 250 ms window of [a, b], and the worst gap between frames."""
    ts = [t for t in ts if a <= t <= b]
    gaps = [ts[i] - ts[i - 1] for i in range(1, len(ts))]
    wins, t = [], a
    while t + 250 <= b:
        wins.append(len([x for x in ts if t < x <= t + 250]) / 0.25)
        t += 250
    return wins, (max(gaps) if gaps else None), len(ts)


def hint(browser, level=8):
    """R-45, increment 4: the hint's pulse (3 s) and, after the hinted origin is touched, the glide
    and the destination's pulse (1 s), at 6x."""
    s = Session(browser, THROTTLE, record=True)
    centres = s.open_level(level)
    box = s.page.evaluate("(() => { const r = document.querySelector('[data-control=\"hint\"]').getBoundingClientRect();"
                          " return [r.x + r.width / 2, r.y + r.height / 2]; })()")
    a = s.page.evaluate("performance.now()")
    s.tap(*box)
    s.page.wait_for_timeout(3000)
    origin = int(s.page.evaluate("document.querySelector('[data-hint]').getAttribute('data-hint-origin')"))
    mid = s.page.evaluate("performance.now()")
    s.tap(*centres[origin])
    kind = s.page.evaluate("document.querySelector('[data-hint]').getAttribute('data-hint')")
    s.page.wait_for_timeout(1000)
    b = s.page.evaluate("performance.now()")
    frames = s.page.evaluate("window.__frames")
    errors = s.errors
    s.close()
    pulse, pulse_gap, n1 = _windows(frames, a + 100, mid)
    glide, glide_gap, n2 = _windows(frames, mid, b)
    wins = pulse + glide
    return {"level": level, "throttle": THROTTLE, "pulseFrames": n1, "pulseMinFps250ms": min(pulse) if pulse else None,
            "pulseWorstFrameMs": pulse_gap, "afterOrigin": kind, "glideFrames": n2,
            "glideMinFps250ms": min(glide) if glide else None, "glideWorstFrameMs": glide_gap, "errors": errors,
            "pass": bool(pulse) and bool(glide) and min(wins) >= 30 and kind == "destination" and not errors}


def main(runs: int = 5) -> int:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME)
        results = [cold_load(browser) for _ in range(runs)]
        touch = [touch_latency(browser, lv, SC["solutions"][lv - 1]) for lv in range(1, 9)]
        frames = [frame_rates(browser, lv, SC["solutions"][lv - 1]) for lv in range(1, 9)]
        rapid = rapid_win(browser, 20, 8, SC["solutions"][7])
        cel = celebration(browser, 8, SC["solutions"][7])
        hn = hint(browser, 8)
        version = browser.version
        browser.close()
    times = [r["firstTouchAcceptedMs"] for r in results if r["firstTouchAcceptedMs"] is not None]
    summary = {
        "chrome": version,
        "throttle": THROTTLE,
        "viewport": "960x600",
        "runs": results,
        "worstFirstTouchMs": max(times) if len(times) == runs else None,
        "medianFirstTouchMs": statistics.median(times) if times else None,
        "pass": len(times) == runs and max(times) <= 3000,
    }
    for t in touch:
        # entries missing = under the 16 ms threshold; the fallback must agree (≤ 100 ms)
        t["pass"] = (t["touches"] == 20 and t["pointerdowns"] == 20 and not t["errors"]
                     and (t["eventTimingWorstMs"] or 0) <= 100 and (t["fallbackWorstMs"] or 0) <= 100)
    for f in frames:
        f["pass"] = f["minFps"] is not None and f["minFps"] >= 30 and not f["errors"]
    report = {
        "chrome": version, "viewport": "960x600",
        "R-47": summary,
        "R-44": {"throttle": THROTTLE, "levels": touch, "pass": all(t["pass"] for t in touch)},
        "R-45-moves": {"throttle": THROTTLE, "levels": frames, "pass": all(f["pass"] for f in frames)},
        "R-45-rapid-win": rapid,
        "R-45-celebration": cel,
        "R-45-hint": hn,
    }
    report["pass"] = summary["pass"] and report["R-44"]["pass"] and report["R-45-moves"]["pass"] and rapid["pass"] and cel["pass"] and hn["pass"]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, indent=2))
    print(json.dumps(summary, indent=2))
    for t in touch:
        print("R-44 L%d: ET entries %d/%d worst ET %s ms, fallback worst %.1f median %.1f ms, pass %s" % (
            t["level"], t["eventTimingEntries"], t["pointerdowns"], t["eventTimingWorstMs"],
            t["fallbackWorstMs"] or -1, t["fallbackMedianMs"] or -1, t["pass"]))
    for f in frames:
        print("R-45 L%d: windows %d (>=250ms: %d) min fps %s worst frame %s ms pass %s" % (
            f["level"], f["windows"], f["windowsOver250ms"],
            None if f["minFps"] is None else round(f["minFps"], 1),
            None if f["worstFrameMs"] is None else round(f["worstFrameMs"], 1), f["pass"]))
    print("R-45 rapid win 20x: holding %d/%d pass %s" % (rapid["holding"], len(rapid["states"]), rapid["pass"]))
    print("R-45 celebration L8: %.0f ms, %d frames, mean %.1f fps, min fps (250 ms windows) %s, worst frame %s ms pass %s" % (
        cel["celebrationMs"], cel["frames"], cel["meanFps"] or -1, cel["minFps250ms"], cel["worstFrameMs"], cel["pass"]))
    print("R-45 hint L8: pulse min fps %s worst %s ms; glide min fps %s worst %s ms; pass %s" % (
        hn["pulseMinFps250ms"], hn["pulseWorstFrameMs"], hn["glideMinFps250ms"], hn["glideWorstFrameMs"], hn["pass"]))
    return 0 if report["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main(int(sys.argv[1]) if len(sys.argv) > 1 else 5))
