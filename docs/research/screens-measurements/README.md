# Stage-3 measurements

The scripts behind the figures in `specs/3-screens/` (2026-11-30). Not part of the game.

- `geo.py` — pentalfa geometry: why 80×80 squares do not fit at 960×470 and nearest-point targets
  do (R-33 as amended).
- `contrast.py` — WCAG 2.2 contrast ratios of the palette in `specs/3-screens/index.md` (R-34).
- `shoot.py <out-dir> [filter]` — screenshots every mockup state at 960×600, 600×960, 960×470 and
  600×830 with Playwright and the local Chrome, and saves each page's target geometry to
  `<out-dir>/geoms.json`. Run from the repository root.
- `measure.py <out-dir>/geoms.json` — checks every target: controls ≥ 80×80, points ≥ 80 px apart
  with their 80 px circle on screen, no point target (56 px cap) reaching a control, no overlap.

```bash
python3 docs/research/screens-measurements/shoot.py /tmp/shots && python3 docs/research/screens-measurements/measure.py /tmp/shots/geoms.json
```
