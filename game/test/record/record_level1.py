"""Increment 2 evidence for R-25: a video of level 1 played by touches at a child's pace.

    python3 test/record/record_level1.py

Writes verification/increment-{N}/recording/{level-1.webm,frames/,touches.json}. Nothing is drawn on
the page: the video shows the game as a viewer sees it.
"""

from __future__ import annotations

import re
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(GAME / "test" / "browser"))
from conftest import CHROME, URL, _node_eval  # noqa: E402

INCREMENT = re.search(r"INCREMENT = (\d+)", (GAME / "test" / "scenarios.mjs").read_text()).group(1)
OUT = GAME / "verification" / f"increment-{INCREMENT}" / "recording"
P = '[data-board="full"] [data-point="{}"]'
CENTRE = """(sel) => { const e = document.querySelector(sel); const t = e.querySelector('[data-target]') || e;
  const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }"""
PAUSE = 1.2


def main():
    moves = _node_eval("m.solution(1).moves")
    subprocess.run(["node", "build.mjs"], cwd=GAME, check=True, capture_output=True)
    shutil.rmtree(OUT, ignore_errors=True)
    (OUT / "frames").mkdir(parents=True)
    raw = OUT / "raw"
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        ctx = b.new_context(viewport={"width": 960, "height": 600}, has_touch=True,
                            record_video_dir=str(raw), record_video_size={"width": 960, "height": 600})
        t0 = time.monotonic()
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        page.goto(URL)
        touches = []

        def touch(sel, label, bed=None):
            x, y = page.evaluate(CENTRE, sel)
            touches.append({"t_ms": round((time.monotonic() - t0) * 1000), "bed": bed, "what": label})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            time.sleep(0.15)
            page.wait_for_function("!document.getElementById('game').hasAttribute('data-busy')")
            time.sleep(PAUSE)

        time.sleep(1.0)
        touch('[data-card="1"]', "card 1")
        for i, (o, d) in enumerate(moves):
            if i == 2:  # in the middle: choose, cancel, choose again, a bed with nothing possible
                touch(P.format(o), "choose (to be cancelled)", o)
                touch(P.format(o), "cancel: same ladybug touched again", o)
            touch(P.format(o), "choose origin", o)
            if i == 2:
                touch(P.format(0), "not here: no move possible on this bed", 0)
            touch(P.format(d), "move to", d)
        time.sleep(1.5)
        page.close()
        video = Path(page.video.path())
        ctx.close()
        b.close()
    (OUT / "level-1.webm").write_bytes(video.read_bytes())
    shutil.rmtree(raw)
    (OUT / "touches.json").write_text(json.dumps(touches, indent=2))
    if shutil.which("ffmpeg"):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "level-1.webm"), "-vf", "fps=5",
                        str(OUT / "frames" / "frame-%03d.png")], check=True)


if __name__ == "__main__":
    main()
