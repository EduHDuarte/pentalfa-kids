"""The demo for the README: a video of both themes played at a child's pace, and screenshots.

    python3 game/test/record/demo.py

Plays, at 960x600: the level choice; level 5 in the garden, with a hint, an undo and the win;
the theme picker; level 8 in the river, with its jumps, to the win. A soft white dot shows each
touch (drawn by this script over the page, for the viewer; the game draws nothing of it).
Writes docs/media/demo.mp4, docs/media/demo.gif and docs/media/*.png.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(GAME / "test" / "browser"))
from conftest import CHROME, URL  # noqa: E402

OUT = GAME.parent / "docs" / "media"
P = '[data-board="full"] [data-point="{}"]'
W, H = 960, 600

FINGER = """(([x, y]) => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:${x - 22}px;top:${y - 22}px;width:44px;height:44px;border-radius:50%;`
    + 'background:rgba(255,255,255,.55);border:3px solid rgba(40,40,40,.45);pointer-events:none;z-index:9;'
    + 'transition:transform .35s ease-out, opacity .35s ease-out;';
  document.body.appendChild(d);
  requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = 'scale(1.5)'; d.style.opacity = '0'; }));
  setTimeout(() => d.remove(), 500);
})"""

CENTRE = """((s) => { const e = document.querySelector(s); const t = e.querySelector('[data-target]') || e;
  const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })"""


def solution(level: int):
    code = f"import('./test/scenarios.mjs').then((m) => process.stdout.write(JSON.stringify(m.solution({level}).moves)))"
    out = subprocess.run(["node", "--input-type=module", "-e", code], cwd=GAME, check=True, capture_output=True, text=True)
    return json.loads(out.stdout)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    video_dir = Path(tempfile.mkdtemp())
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        ctx = b.new_context(viewport={"width": W, "height": H}, has_touch=True,
                            record_video_dir=str(video_dir), record_video_size={"width": W, "height": H})
        pg = ctx.new_page()
        cdp = ctx.new_cdp_session(pg)
        pg.goto(URL)

        def tap(sel: str, wait: int = 900):
            x, y = pg.evaluate(CENTRE, sel)
            pg.evaluate(FINGER, [x, y])
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            pg.wait_for_timeout(wait)

        def shot(name: str):
            pg.screenshot(path=str(OUT / f"{name}.png"))

        pg.wait_for_timeout(1500)
        shot("garden-choice")
        # level 5 in the garden: a hint, the first move, a wrong move undone, then the win
        tap('[data-card="5"]', 1200)
        tap('[data-control="hint"]', 2200)
        shot("garden-hint")
        moves = solution(5)
        o, d = moves[0]
        tap(P.format(o), 1000)
        shot("garden-chosen")
        tap(P.format(d), 1600)
        tap('[data-control="undo"]', 1400)
        for o, d in moves:
            tap(P.format(o), 900)
            tap(P.format(d), 1500)
        pg.wait_for_timeout(900)
        shot("garden-celebration")
        pg.wait_for_function("document.getElementById('game').getAttribute('data-screen') === 'choice'", timeout=15000)
        pg.wait_for_timeout(2200)
        # the theme picker, then level 8 in the river
        tap('[data-theme-button="river"]', 1800)
        shot("river-choice")
        tap('[data-card="8"]', 1200)
        moves = solution(8)
        for i, (o, d) in enumerate(moves):
            tap(P.format(o), 900)
            if i == 1:
                shot("river-chosen")
            tap(P.format(d), 1500)
            if i == 4:
                shot("river-under-way")
        pg.wait_for_timeout(900)
        shot("river-celebration")
        pg.wait_for_function("document.getElementById('game').getAttribute('data-screen') === 'choice'", timeout=15000)
        pg.wait_for_timeout(2500)
        video = pg.video.path()
        ctx.close()
        b.close()
    webm = OUT / "demo.webm"
    shutil.move(video, webm)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(webm), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                    "-crf", "26", "-movflags", "+faststart", str(OUT / "demo.mp4")], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(webm), "-vf",
                    "fps=10,scale=560:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
                    str(OUT / "demo.gif")], check=True)
    webm.unlink()
    shutil.rmtree(video_dir, ignore_errors=True)
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size)


if __name__ == "__main__":
    main()
