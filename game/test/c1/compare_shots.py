"""C1: Chromium 74's screenshots against desktop Chrome's, pixel by pixel.

    python3 game/test/c1/compare_shots.py [increment]

A pixel differs when any channel differs by more than 16. Two engines anti-alias edges
differently, so a screenshot matches when no difference is more than one pixel thick: the mask
of differing pixels, eroded by one pixel (a 3×3 minimum filter), keeps at most 16 pixels. The
smallest shape on screen, a miniature bud, would leave hundreds, so a missing, moved or
recoloured shape fails; what survives is sub-pixel rendering inside shapes a few pixels across.
Writes c1-compare.json.
"""

import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageCms, ImageFilter

ERODED_MAX = 16
# Screenshots taken after a { wait: ms } step land mid-animation (the celebration's petals and sparkles,
# the stuck swing), so their pixels depend on the exact frame two different browsers happen to capture.
# They are recorded as skipped, not compared; the threshold is unchanged for everything else.
SKIP_PREFIXES = ("celebration-", "play-stuck-", "hint-")
SKIP_REASON = ("timing dependent: captured mid-animation after a wait step, or during a hint's pulse,"
               " which never rests (hint-move is also random); the C1 scenario checks each hint's kind and rings")
GAME = Path(__file__).resolve().parents[2]


def increment() -> int:
    if len(sys.argv) > 1:
        return int(sys.argv[1])
    out = subprocess.run(
        ["node", "--input-type=module", "-e", "import('./test/scenarios.mjs').then((m) => console.log(m.INCREMENT))"],
        cwd=GAME, capture_output=True, text=True, check=True,
    )
    return int(out.stdout.strip())


OUT = GAME / "verification" / f"increment-{increment()}"


def srgb(img):
    """Headless Chromium 74 tags its screenshots with the Mac's display profile, which changes with
    the displays attached; convert through it to sRGB, as the desktop shots are, before comparing."""
    icc = img.info.get("icc_profile")
    if icc:
        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        img = ImageCms.profileToProfile(img.convert("RGB"), src, ImageCms.createProfile("sRGB"), outputMode="RGB")
    return img.convert("RGB")


def main() -> int:
    rows = {}
    for c1 in sorted((OUT / "c1-shots").glob("*.png")):
        if c1.name.startswith(SKIP_PREFIXES):
            rows[c1.name] = {"skipped": SKIP_REASON}
            continue
        desk = OUT / "shots" / c1.name
        a = srgb(Image.open(c1))
        b = srgb(Image.open(desk))
        if a.size != b.size:
            rows[c1.name] = {"error": f"size {a.size} vs {b.size}"}
            continue
        diff = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > 16 else 0)
        count = lambda img: sum(1 for v in img.get_flattened_data() if v)  # noqa: E731
        edges = count(diff)
        beyond = count(diff.filter(ImageFilter.MinFilter(3)))
        rows[c1.name] = {"differing": round(edges / (a.size[0] * a.size[1]), 5), "afterErosion": beyond}
    compared = {k: v for k, v in rows.items() if "skipped" not in v}
    worst = max(compared.items(), key=lambda kv: kv[1].get("differing", 1))
    ok = all(r.get("afterErosion", 1e9) <= ERODED_MAX for r in compared.values())
    (OUT / "c1-compare.json").write_text(json.dumps({"erodedMax": ERODED_MAX, "ok": ok, "skipPrefixes": list(SKIP_PREFIXES), "skipReason": SKIP_REASON, "shots": rows}, indent=2) + "\n")
    print(f"{len(compared)} screenshots compared, {len(rows) - len(compared)} skipped ({SKIP_REASON}); worst {worst[0]} {worst[1]}; {'ok' if ok else 'FAIL'}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
