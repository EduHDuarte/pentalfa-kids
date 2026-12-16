# Increment 1 — Still boards: verification log

Date: 2026-12-01. Build: `game/dist/pentalfa.html`, 13,043 bytes, SHA-256
`d4f7426cc1795bd0fe60ff85173c8af4a3a34c338040a6a0c34917da57713ed1`. Every check below ran on
this build, except the emulator run and `visual-critic`. Those ran on the build before the
spec-review fixes (13,050 bytes). The only change to the drawing since then is that the full
bed's radius is read from the layout rather than a duplicate constant: same value, and the
same pixels, as the C1 comparison against fresh desktop screenshots shows. Plan: `specs/5-architecture/plan.md`, § 1. Methods:
`specs/5-architecture/verification.md`.

What the user sees: the file opens on the level choice, with eight cards in the 4×2 grid
(landscape) or 2×4 grid (portrait). Each card shows its board in miniature, and the reset ⟳ is
drawn but does nothing yet. Touching a card opens that level's board, still: trails, beds with
buds, the branch with its N−1 ladybugs, and back and hint drawn. Back returns to the choice. In
this increment, touching hint, a point, the reset or the grass does nothing.

## Summary

| Check | Requirement | Result |
|---|---|---|
| Unit tests (`npm test`, `node --test`) | U: R-06, R-07, R-14, R-19, R-28, R-33, R-34; F: rules | **pass**, 52/52 |
| Tool tests (`python3 -m pytest tests/`) | the fixture exporter and `boards.py` | **pass**, 65/65 |
| Fixture vs `tools/boards.py` | F (R-29 groundwork) | **pass**: every reachable state of the 8 levels |
| Browser tests (`python3 -m pytest game/test/browser`) | B: R-01, R-02, R-04, R-06, R-07, R-14, R-19, R-25, R-28, R-32, R-33, R-39 | **pass**, 31/31, Google Chrome 158.0.8127.89 |
| R-33 on the built game | U + B | **pass** (figures below) |
| Build (`npm run build`) | S: R-05 (2), R-46 | **pass**: target `chrome74`, deny-list clean, 13,043 bytes ≤ 1,000,000 |
| Performance, cold load at 6× | P: R-47 | **pass**: worst 79.1 ms of 5 to the first accepted touch (≤ 3,000 ms) |
| Script C1 in Chromium 74 | C: R-05 (1)/(2) on what exists | **pass**: 13/13 scenarios, no exception, no console error; screenshots match |
| Emulator, partial E1/E3 (decision 4 before the build) | R-01, R-02, R-05 (3), R-07 | **pass** on what exists |
| `visual-critic` on the 36 screenshots | V, incl. the ninth ladybug (C-04) | **pass**: no text; boards match cards; ninth ladybug "looks fine, not a defect" |
| `spec-reviewer` on the code | | **pass** after fixes: no deviation, nothing of increment 2 (see *Spec review*) |
| R-15: an adult who has not seen the game | H | **pending**: the user is finding the person |

## Unit tests and the fixture (U, F)

- `game/test/unit/rules.test.js`: `rules.js` against `game/test/fixtures/rules.json`. It checks
  every state reachable from the empty board, on every level: playable, win, stuck, `canWin`,
  doomed, the reachable set from every free origin, and the points with an exit. The fixture is
  written by `tools/export_rules_fixture.py` from `tools/boards.py`.
  `tests/test_export_rules_fixture.py` checks it against `boards.py` and checks that the
  committed copy is up to date.
- `levels.test.js`: the lines equal `boards.py`'s `CATALOGUE`, the geometry follows the
  construction of architecture.md (`ring`, the pentalfa's intersections lying on their two
  lines), and the pt-BR card names are verbatim from S-01.
- `theme.test.js`: every token, plus R-34. The 22 ratios of `specs/3-screens/index.md`,
  *Contrast*, are recomputed from `theme.js`, all equal to the table and all ≥ 3:1.
- `layout.test.js`: the S-01 card sizes; the S-02 board area with the 48 px padding, scaled as
  large as fits and centred; the controls; the nine slots of C-04; R-33 at the four viewports;
  `hitTest`.
- `game.test.js`: R-14 (every card opens its level, empty), R-28 (back discards the level), R-19,
  R-07 (the model holds no viewport), and a check that every other touch is inert in this
  increment.
- `rules.test.js` also checks `canWin`'s table on all 2^N states of each board against a plain
  recursive search.
- `pointer-filter.test.js`: the first finger lands; while it is down, other fingers do not.
- `build.test.js`: the deny-list (each entry names its Chrome version and MDN source), inlining,
  and the 1 MB limit.

## R-33 measured on the built game

Unit (`layout.js`), with all four controls on every level:

| Viewport | Closest two points | Closest point to a control, as the mockup measured | Closest point to a control, all four on every level |
|---|---|---|---|
| 960×600 | 125.1 px | 106.5 px | **89.0 px** (level 2) |
| 960×470 | 92.8 px | 64.3 px | 64.3 px |
| 600×960 | 119.0 px | 128.0 px | 128.0 px |
| 600×830 | 119.0 px | 63.0 px | 63.0 px |

Every figure in S-02's table is reproduced exactly. The 89.0 px at 960×600 comes from level 2
with undo and start over shown, a state the mockup did not draw. It is above the 56 px cap, so
R-33 holds, but S-02's sentence "over every state of every board" is not accurate. This is
raised with the user (rule 4).

Browser (`test_page.py::test_r33_r06_…`): the same checks, read from the rendered SVG (target
rectangles and bed centres) on every level at the four viewports. Controls and cards are
≥ 80×80 and do not overlap; points are ≥ 80 px apart, each 80 px circle is on screen, and no
point lies within 56 px of a drawn control.

## Build (S)

`npm run build`: esbuild 0.28.2 (pinned in `game/package-lock.json`), `target: chrome74`, IIFE,
minified. The deny-list in `game/build.mjs` has 20 JavaScript APIs and 8 CSS features, each
with the Chrome version that added it and its MDN page, and it found nothing. The page has one
inline `<script>`, one `<style>`, and no `src`, `href` or `url()`. Size: 13,043 bytes.

## Performance (P)

`python3 game/test/perf/perf.py 5`, desktop Chrome, CPU throttling 6×, 960×600. Each run uses a
fresh context and sends a touch on card 1 every 20 ms from navigation until the level opens.
First touch accepted by 79.1 ms at worst (page clock), median 77.5 ms. Raw numbers:
`increment-1/perf.json`.

## Script C1 — Chromium 74

`node game/test/c1/run-c1.mjs`, then `python3 game/test/c1/compare_shots.py`.

- Engine: `Browser.getVersion` reads **HeadlessChrome/74.0.3729.0** (protocol 1.3, revision
  `@d4a8972e…`); the page's user agent reads `HeadlessChrome/74.0.3729.0`. **Deviation:**
  `chrome://version` does not render in headless 74, and the windowed build crashes at start
  under Rosetta on this Mac (its crash reporter aborts: `exception_thread not found in task`).
  So C1 runs headless, and the version is read from the protocol. Same engine and revision.
- All 13 scenarios of `game/test/scenarios.mjs` pass at 960×600, 600×960, 960×470 and 600×830:
  every card opens its level, back, every inert touch, rotation in a level and on the choice,
  and the bars (960×600 ↔ 960×470). The same file drives the desktop browser tests. There were
  no exceptions, no console errors and no requests. Log: `increment-1/c1.json`.
- Screenshots (`increment-1/c1-shots/`) against desktop Chrome's (`increment-1/shots/`): 36 of
  36 match. Differences are anti-aliasing of edges, at most 1.1% of pixels and at most 90 of 255
  in grey. After a one-pixel erosion at most 3 pixels remain, inside the sepals of the
  miniature buds on the level-8 card at 960×470. Criterion and figures:
  `game/test/c1/compare_shots.py`, `increment-1/c1-compare.json`.
- Not yet covered, by plan: full screen at the lift and the `AudioContext` (increments 3 and
  5); moves, hint, undo, stuck, win and reset do not exist yet.

## Emulator — partial E1 and E3 (decision 4 before the build)

AVD `pentalfa-probe`, Android 16, Chrome **133.0.6943.137**, booted headless. Screenshots are in
`increment-1/emulator/`.

1. Airplane mode on (`airplane_mode_on = 1`). `adb push game/dist/pentalfa.html
   /sdcard/Download/`.
2. Files app › Downloads › `pentalfa.html` › "Open with Chrome" › "Just once" (`01`, `02`). The
   page opened from `content://com.android.providers.downloads.documents/…`, the tab is titled
   "Pentalfa", and the level choice was drawn offline (`03`). The viewport is 1280×648 with the
   bars, because full screen arrives in increment 5.
3. Each of the eight cards was tapped (`adb shell input tap`): each opened its board with N−1
   ladybugs on the branch, and back returned to the choice (`04-level-1` … `04-level-8`, `05`).
4. Rotation (`user_rotation` 1 and back): level 8 stayed open, re-laid out as portrait and back
   to landscape; the choice screen switched to the 2×4 grid (`06`, `07`, `08`).
5. Afterwards: airplane mode off, auto-rotation on, emulator stopped.

Pass on what exists. The full E1 (every level to a win and one to stuck) waits for increment 6;
E3's gestures and full screen wait for increment 5.

## Visual critique (V)

`visual-critic` on the 36 desktop screenshots, told only the audience and which state each file
shows. It opened 24 of them; the other 12 follow the same layouts.

- No letter, digit or word anywhere (R-25). Each board is recognisable as its card's drawing.
  Nothing overlaps or is cut off.
- **The ninth ladybug, portrait level 8 (C-04, *To check in the build*):** "looks fine, not a
  defect. The 9th ladybug is whole and sits on the branch… a child will not notice the 8 px
  difference." **C-04 stays as it is.**
- It raised these points, none of them a build defect. Each is a design decision in the approved
  specs, which the critic was not told about:
  - Portrait cards draw their board left of centre. This is the 56 px strip kept for the
    sunflower (C-01 `miniature`, C-07), and it will show once marks exist.
  - Card 1's beds are about 10 px from the card's edge: the 22 px margin of ADR 0001 minus the
    12 px bed.
  - The reset ⟳ has no plate and looks like decoration. It is sober by design (S-01, S3-Q14), with
    an 80×80 target.
  - The hint hand is white on the cream plate. Its outline is `hand ink`, and the colours are
    those of S-02 and S3-Q6.
  - The portrait branch is short and on the left, and the landscape branch is long with few
    ladybugs on the small boards (C-04).

  Nothing here is changed without the user deciding to.

## Spec review

`spec-reviewer` read all of `game/src`, the tests, `build.mjs`, the fixture tool and ADR 0001.

**Found to match:** the layout figures, the miniature rules, every pt-BR string (verbatim),
English identifiers and comments, and no hex value outside `theme.js`. Nothing of increment 2
is present: no move, animation, sound or audio, and no `hint`, `timing`, `motion` or
`win-mark`.

**Fixed after review:**
- The log was missing. It was being written at the time of the review; this is it.
- Four tests claimed more than they checked:
  - `rules.test.js`: the `canWin` test now checks every state against a search. The "step"
    claim was moved to the fixture comparison, which covers it.
  - `game.test.js`: the R-19 test was renamed. The cosmetic R-07 test was removed and replaced
    by a note pointing at the rotation scenarios.
  - `build.test.js`: the header was corrected.
- R-32's "the same component drawings on every level" was not tested. Added
  `test_r32_the_same_component_drawings_on_every_level`, which compares the bed, the waiting
  ladybug and the controls' markup across the eight levels.
- `view/point.js` had a duplicate full bed radius. It now uses the layout's.

**Left as they are (harmless, used later):**
- `shownControls` already shows undo and start over once a point is occupied, and
  `pointStates` knows `holding`. Neither can happen in increment 1.
- Marked cards' names end in ", concluído" in `screens.js`. This is tested when marks exist
  (increment 3).

**Raised with the user:**
- The ninth ladybug (C-04): see *Pending*.
- `levels.js` has `n` and `circle` fields that architecture.md's field table does not list.
  `n` is derived from `points`; `circle` is how level 6's closed line is drawn.

## Spec corrections after the increment was shown (rule 4)

On 2026-12-01 the user said to fix the spec text now ("Fix specs now"). Corrected:

- **S-02, *Touch targets*:** the table now gives 89.0 px (level 2, all four controls) as the
  closest point to a control at 960×600. Its text now says the mockup drew boards 2–7 empty, and
  that the figures for every level with all four controls come from the build's `layout.js`.
- **C-04's ninth ladybug** (`specs/4-components/index.md`, *To check in the build*;
  `specs/5-architecture/plan.md`, § 1; `verification.md`, *Carried into the build*): the ladybug
  sits whole at the branch's end, not past it. The item is marked checked in increment 1, by
  `visual-critic`.
- **architecture.md, *Levels as data*:** the field table now lists `n` and `circle`.

These edits un-approve S-02, `specs/4-components/index.md`, plan.md, verification.md and
architecture.md, and mark the documents downstream of them stale. Stages 3–6 stay locked until
the user re-approves them. No code changes with them: the build already matches the corrected
text.

## Pending

- ~~Re-approval of the corrected specs~~ — done 2026-12-01: the user re-approved stages 3, 4 and 5.

- **R-15 (H):** an adult who has not seen the game matches the eight boards, shuffled, to the
  eight cards. The user finds the person. Show them `game/dist/pentalfa.html` at 960×600: the
  choice screen, then each board from `increment-1/shots/play-empty-L*_960x600.png`, shuffled.
