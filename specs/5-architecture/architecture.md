# Architecture

How the game is built. The constraints come from `specs/1-product/requirements.md` (R-xx); the
behaviour from `specs/2-flows/` (F-xx), `specs/3-screens/` (S-xx) and `specs/4-components/`
(C-xx). Terms are those of `CONTEXT.md`. How each requirement is checked is `verification.md`;
the order of work is `plan.md`.

This stage decides how to build and verify; it reopens no decision of stages 1–4.

## Decisions taken in this stage

*Numbered S5-Q\*. Q1 was answered by the user on 2026-12-01; for Q2 onwards the user said, the
same day, to take the recommendation in each ("vá com as recomendações"). Each is listed so none
is a silent default; each is argued in the section named.*

| # | Decision | Rejected | Where |
|---|---|---|---|
| S5-Q1 | Draw with SVG built by script; the celebration's petals may move to one `<canvas>` layer if they break R-45. | Canvas 2D for everything. | *Rendering* |
| S5-Q2 | Source as ES modules; `esbuild` (one pinned dev dependency) bundles them into the single file and lowers syntax to `chrome74`; APIs are checked by a deny-list in the build and by replaying the browser scenarios in Chromium 74. | No dependency (hand-concatenated scripts, syntax kept at Chrome 74 by hand); `esbuild` plus `eslint-plugin-compat`. | *Stack*, *Build* |
| S5-Q3 | Unit tests with `node --test` (built in); browser tests with pytest and Python Playwright, driving the system Chrome. | Node Playwright (more npm dependencies); browser tests only by hand. | *Test seams* |
| S5-Q4 | One `requestAnimationFrame` loop draws poses computed by pure functions of the model, the layout and the clock; no CSS animation, no Web Animations. | CSS transitions and keyframes; the Web Animations API. | *Time and animation* |
| S5-Q5 | The four sounds are synthesised at run time with Web Audio; nothing is embedded. | Recorded or generated audio files embedded as base64. | *Sound* |
| S5-Q6 | The boards' geometry is level data in `game/src/levels.js`, built as the stage-3 mockup builds it (table below). | Changing stage 3 or 4 to hold the coordinates. | *Levels as data* |
| S5-Q7 | The human checks are run by the user (R-23, the R-25 reading of the move), except R-15, which needs an adult who has not seen the game: the user finds one. | `visual-critic` standing in for them; the user as R-15's subject, having seen the cards. | `verification.md` |
| S5-Q8 | The build in six increments, smallest first (`plan.md`). | One increment per component; a single delivery. | `plan.md` |
| S5-Q9 | The emulator and Chromium 74 checks follow written scripts in `verification.md`, run by the builder (the emulator over `adb`, Chromium 74 over its DevTools protocol) and logged in `game/verification/`, one file per increment; the user reads the logs and may repeat any step. | A test framework for the emulator; leaving those scripts to the user. | `verification.md` |
| S5-Q10 | The built file `game/dist/pentalfa.html` is committed at every increment, so each one can be opened as it was shown. | Building only on demand. | *Build* |
| S5-Q11 | Chromium 74 is fetched (with the user's permission) in increment 1, so an API it lacks is found early; if the Mac build does not run, the same revision's Linux build in a container; if neither, the user is asked before going on. | Fetching it only for the final verification. | `plan.md` |

## Stack

- **One HTML file** (R-01): markup, CSS and one inline `<script>`; no external reference of any
  kind (R-02, R-04).
- **JavaScript, no framework.** The screens are two, the components nine; a framework would cost
  file size (R-46) and start-up time (R-47) for nothing the specs need.
- **Platform APIs, all native in Chrome 74** (R-05; `docs/research/old-android-chrome-baseline.md`):
  inline SVG, Pointer Events, `requestAnimationFrame`, Web Audio (`AudioContext`), the Fullscreen
  API with promises (`Element.requestFullscreen`), the History API (`pushState`, `popstate`),
  `matchMedia('(prefers-reduced-motion: reduce)')`, the Page Visibility API. No polyfill.
- **Syntax:** modern JavaScript in the source; `esbuild` lowers what Chrome 74 lacks (`?.`, `??`)
  and refuses to build what it cannot lower (S5-Q2). APIs are not lowered. They are checked twice
  (`verification.md`, R-05): statically, by a deny-list in `build.mjs` of APIs that Chrome added
  after 74 and that modern code reaches for (`structuredClone`, `.at(`, `replaceAll`,
  `Object.hasOwn`, `Promise.allSettled`, `Promise.any`, `replaceChildren`, `WeakRef`, …, the list
  kept in the file with its source, MDN's compatibility tables), which fails the build; and by
  replaying every browser-test scenario in Chromium 74 (script C1), so every path the tests reach
  runs on the real engine. Neither alone is complete; together they are what R-05's check (2)
  means here.
- **Dev tools:** Node 22 (`node --test`, the build script), `esbuild` pinned in
  `game/package-lock.json`, Python 3 with pytest and Playwright (already used by
  `docs/research/screens-measurements/`), the system Google Chrome, an official Chromium 74
  build from the Chromium snapshot archive, and the Android emulator (AVD `pentalfa-probe`,
  Android 16). None of these reaches the game file.

*Rejected (S5-Q2):* no dependency at all — modules would have to share a global namespace without
`import`, and every line be written in Chrome 74 syntax by hand, with nothing catching a slip;
adding `eslint-plugin-compat` — its full compatibility database brings a large dependency tree,
for a game that uses a dozen platform APIs; the short deny-list plus the run in the real engine
cover the same ground.

## Structure of `game/`

```
game/
  package.json          scripts: build, test; devDependency: esbuild (pinned)
  package-lock.json
  build.mjs             bundles src/main.js with esbuild (target chrome74, IIFE) and inlines it
                        and src/page.css into src/page.html → dist/pentalfa.html
  src/
    page.html           the shell: <html lang="pt-BR">, <title>Pentalfa</title>, one <svg>
    page.css            page-level CSS: no margins, touch-action, user-select, overscroll
    main.js             boot and the animation loop
    rules.js            pure: the puzzle
    levels.js           data: the eight levels
    game.js             pure: the session model, step(model, event) → { model, effects }
    hint.js             pure: which hint to show
    timing.js           data: every duration of stages 3–4, normal and reduced
    layout.js           pure: viewport → positions and touch targets; hitTest
    motion.js           pure: the pose of every moving thing at time t
    theme.js            data: the colour tokens of specs/3-screens/index.md
    pointer-filter.js   pure: one finger (R-40), landing and lift, cancelled touches → events
    audio.js            DOM: the four sounds
    platform.js         DOM: listeners, full screen, history, viewport, reduced motion, visibility
    view/
      art.js            shared SVG drawing helpers (bud, flower, ladybug, icons, sunflower)
      board.js          C-01   point.js     C-02   ladybug.js   C-03
      reserve.js        C-04   control.js   C-05   hint-marker.js C-06
      level-card.js     C-07   win-mark.js  C-08   reset.js     C-09
      petals.js         one-off: the celebration's falling petals
      screens.js        S-01 and S-02: the grass, the layouts, which components show
  test/
    unit/               *.test.js — node --test, one file per pure module
    fixtures/rules.json generated by tools/export_rules_fixture.py from tools/boards.py
    browser/            test_*.py — pytest + Playwright on dist/pentalfa.html
  verification/         one Markdown log per increment: manual checks, screenshots, verdicts
  dist/pentalfa.html    the game: the one file the teacher copies
```

Everything that a player can see or hear in pt-BR lives in `levels.js` (the level cards'
accessible names, and the ", concluído" ending of a marked card) and `view/screens.js` (the
controls' and the reset control's accessible names, the title being in `page.html`); identifiers and comments are English (`CLAUDE.md`, *Language*).

## Pure core, thin shell

The game is split by one rule: **everything that decides is pure; everything that touches the
browser only translates.**

```mermaid
flowchart LR
    subgraph shell["DOM shell"]
      P["platform.js<br/>pointer, history, fullscreen,<br/>resize, reduced motion, visibility"]
      A["audio.js"]
      V["view/*<br/>SVG nodes"]
      M["main.js<br/>rAF loop"]
    end
    subgraph core["pure core"]
      G["game.js<br/>step(model, event)"]
      H["hint.js"]
      R["rules.js"]
      L["layout.js<br/>hitTest"]
      MO["motion.js<br/>pose at t"]
      D["levels.js · timing.js · theme.js"]
    end
    P -- "event + now" --> G
    G -- "effects: sound, fullscreen allowed, arm history" --> P
    G -- effects --> A
    G --> R
    G --> H --> R
    P -- "x, y" --> L -- "point / control / card" --> P
    M -- "model, layout, now" --> MO --> V
```

- **`game.step(model, event) → { model, effects }`** is the only place where state changes.
  Events carry the time they happened (`now`, in ms): `touchPoint(i)`, `touchControl(name)`,
  `touchCard(level)`, `touchNothing`, `holdStart`, `holdEnd`,
  `lift({ ignored, cancelled })` (the end of the touch that landed: its finger lifted, or the
  browser cancelled it), `systemBack`, `tick`, `hidden`, `shown`. Effects are data:
  `{ sound: 'move' }`, `{ arm: true }`, `{ requestFullscreen: true }`, `{ unlockAudio: true }`.
  The shell carries them out. `pointer-filter.js` (pure) turns raw pointer events into these
  touch events: it keeps the first finger, drops every other (R-40), and marks a lift ignored or
  cancelled.
- **The model** holds: the screen (`choice` or a level), the marks, the level's state, the move
  history, the chosen origin, the hint, the stuck and celebration timers, the "not here" touch,
  `armed` (R-48), and a log of *what started when* (each placing, travel, return, wilt, swing,
  celebration, mark animation) that `motion.js` reads. It never holds a pixel.
- **The state is a bitmask** of occupied points (N ≤ 10, so at most 1024 states per level);
  history is a list of destinations and origins, enough to undo and to animate the return.
- **What waits on time** — the landing that plays the move, stuck or win sound and starts the
  wilting or the celebration (S-02, *Combinations*; flows Q17), the end of the celebration, the
  end of the wilting, the reset completing at 3 s — is decided by `game.step` on a `tick` event
  from the timestamps in the model and the durations in `timing.js`. The state itself changes at
  the touch (R-45); a slow frame only delays a `tick`, never the outcome.
- **Randomness** (which good move a hint shows, R-30) comes from a generator held in the model,
  seeded at random at start-up and fixed in tests.

*Why:* every requirement about behaviour — the two-step move, cancel, change, "not here", undo,
start over, stuck, win, hints, marks, reset, the system back — becomes a sequence of events
whose outcome a unit test can assert without a browser, at any speed. The browser tests then
only need to prove that the shell wires real touches to those events.

## Rules

`rules.js` mirrors `tools/boards.py` function by function: `origins`, `playable`, `isWin`,
`isStuck`, `canWin`, `isDoomed`, and `reachable(level, state, origin)` (the free points the
chosen origin reaches — R-10, R-29). `canWin` is computed once per level at start-up into a
table of 2^N booleans (at most 1024), so a hint never searches during a touch (R-44).

`hint.js` picks, from the model, one of: a good move (origin, destination); a good destination
for the chosen origin; the chosen origin itself (touch it again); undo (R-30, R-31). It uses only
`rules.js`.

The two implementations are kept equal by a generated fixture: `tools/export_rules_fixture.py`
(a tool, beside `tools/boards.py`) writes, for every level and every reachable state, the
playable points, win, stuck and `can_win`, and the unit tests compare `rules.js` against it.

## Levels as data

`levels.js` holds the eight levels in the order of `specs/1-product/levels.md`. Each level is:

| Field | Content |
|---|---|
| `id` | 1–8 |
| `board` | the name used by `tools/boards.py` (`line5`, `triangle`, …, `pentalfa`) |
| `rule` | `slide` or `jump` |
| `lines` | point sequences, numbered as in `tools/boards.py`'s `CATALOGUE`; `closed: true` for the circle |
| `points` | unit coordinates of each point (below) |
| `n` | the number of points, derived from `points` |
| `circle` | level 6 only: the circle its closed line is drawn as, in unit coordinates (centre and radius) |
| `stroke` | the order the celebration wave walks the trails (C-01, C4-Q10): computed from `lines`, not written by hand — on levels 2–8 one closed walk over every trail (an Euler circuit; on level 8 each intersection is met twice), on level 1 the line itself; started at the winning point (level 1: from the end nearer it), in one direction per level fixed by the build and the same at every win (C-01) |
| `name` | the card's accessible name, pt-BR, verbatim from S-01 |

**Geometry (S5-Q6).** No stage-3 or stage-4 text gives coordinates: the shapes are named
(`rules.md`, *Boards*), drawn in `docs/Pentalfa.pdf`, and built in the S-02 mockup's script,
whose measurements are the ones R-33 and S-02 rely on. The build uses the same construction, so
the measured figures hold. `ring(n, start)` puts point k at angle `start + 360·k/n` degrees,
counter-clockwise, on the unit circle (y pointing up, flipped for the screen):

| Level | Board | Points | Lines |
|---|---|---|---|
| 1 | line5 | (0,0) … (4,0), left to right | one open line 0–1–2–3–4 |
| 2 | triangle | `ring(3, 90°)`: point 0 at the top | sides 0–1, 1–2, 2–0 |
| 3 | square | `ring(4, 45°)`: sides level with the screen | sides i–(i+1) |
| 4 | pentagon | `ring(5, 90°)` | sides i–(i+1) |
| 5 | star5 | `ring(5, 90°)` | segments i–(i+2) |
| 6 | circle8 | `ring(8, 90°)` | one closed line 0…7, drawn as a circle |
| 7 | star8 | `ring(8, 90°)` | segments i–(i+3) |
| 8 | pentalfa | tips 0–4 `ring(5, 90°)`; point 5+k where the segments T_k–T_{k+2} and T_{k+4}–T_{k+1} cross | line k = T_k, I_k, I_{k+1}, T_{k+2} |

`layout.js` scales each board into its area as S-02 and C-01 say (every point centre 48 px from
the area's edge, proportions kept, centred; `miniature` as C-01). The R-33 measurements are
repeated on the built game (`verification.md`).

*Rejected:* writing the coordinates into C-01 or S-02 — the stage-5 README asks for levels as
data here, and the construction above changes no decision upstream; it only writes down the one
the mockup already took.

## Layout and touch

`layout.js` is a pure function `layout(viewport, screen, level) → Layout` giving: orientation
(landscape when wider than tall — S-01, S-02), the board area, every point's centre and bed
radius, every control's 88×88 square, the card grid and each card's miniature, the reserve's
nine slots, the reset control's square, and the hint hand's anchor for undo. Every figure is
from S-01, S-02 and C-01–C-09.

`hitTest(layout, x, y)` returns what a touch lands on: a control, a card, the reset control, the
nearest point within 56 px (C-01; R-33), or nothing. Controls are tested first; no point target
reaches a control (S-02, *Touch targets*).

A viewport change (rotation, the bars coming or going) recomputes the layout at once; the model
is untouched (R-07, F-11). Travels in progress keep their *fraction* of the path (C-03), because
`motion.js` computes a pose from the fraction and the current layout.

## Time and animation

**One clock, one loop (S5-Q4).** `main.js` runs one `requestAnimationFrame` loop. Each frame it
sends `tick(now)` to `game.step`, then asks `motion.js` for every pose at `now` — positions,
angles, scales, opacities, the wilt bend, the pulse, the swing, the hold ring's arc, each petal —
and lets `view/*` write them to the SVG as attribute and `transform` changes on nodes created
once per screen. Only `transform` and `opacity` change per frame where possible (the heavy
paths are built once).

- **`timing.js`** lists every duration of S-01, S-02 and C-01–C-09 (≈ 0.3 s placing, 0.4 s walk,
  0.5 s hop, 2.5 s celebration, 0.2 s between hops, 1.2 s pulse, 2 s swing, 3 s hold, …), each
  with its reduced-motion value, citing where it was set.
- **Reduced motion** is read from `matchMedia('(prefers-reduced-motion: reduce)')`, at start and
  on change (R-38); `motion.js` takes it as an input and returns the reduced variants of C-02,
  C-03, C-05, C-06, C-08 and the petals.
- **The clock is injectable.** Unit tests pass times directly; browser tests install
  Playwright's fake clock, so an animation can be frozen at any frame for a screenshot.

*Rejected:* CSS animations and transitions, and the Web Animations API — a travel must turn back
from where it is (S-02, *Combinations*), keep its fraction across a rotation (C-03), and the
game must know when it lands; with the browser running the animation, each of those needs a read
back from the page, and tests could not freeze a frame without timing races.

## Rendering (S5-Q1)

One inline `<svg>` fills the viewport; its user units are CSS pixels, so the specs' pixel figures
are used as they are. `view/screens.js` builds S-01 or S-02 from the components and shows,
hides or moves them from the poses. Every drawing follows the shapes and tokens of
`specs/3-screens/index.md` and C-01–C-09; `theme.js` holds the tokens with their names; the
mockups are a reference for shapes, not code to copy (`specs/README.md`, *Mockups*).

**Accessible names** (S-01, S-02, C4-Q12): each control and level card is an SVG `<g>` with
`role="button"` and its pt-BR `aria-label`, verbatim: "Voltar aos níveis", "Dica", "Desfazer",
"Recomeçar", "Apagar os girassóis (segure 3 segundos)", and the cards "Nível 1, linha",
"Nível 2, triângulo", "Nível 3, quadrado", "Nível 4, pentágono", "Nível 5, estrela de cinco
pontas", "Nível 6, círculo", "Nível 7, estrela de oito pontas", "Nível 8, pentalfa", a marked
card ending in ", concluído" (S-01, C-07). No focus ring, no tap highlight.

**Fallback (S5-Q1):** if the celebration's ≈ 70 petals keep the frame rate under 30 fps at 6×
throttling (R-45), only the petals move to one `<canvas>` over the board area; nothing else
changes. Decided then, as an ADR in `docs/adr/`.

*Rejected:* Canvas 2D for everything — the browser tests would see pixels instead of elements,
the accessible names would need a parallel DOM layer, and every shape the mockups already
resolve in SVG would be redrawn by hand.

## Input and the browser (`platform.js`)

- **One finger** (R-40): the first pointer down is the touch; every other pointer is ignored
  until it lifts. The reset hold is the same pointer held (C-09).
- **A touch acts where it lands** (`CONTEXT.md`: *touch*): on `pointerdown`, `hitTest` and
  `game.step` run at once (R-44).
- **At the lift** of that pointer the shell sends `lift` to `game.step`, which decides, by the
  rules of R-42, R-48 and F-08 (not while loading, not from the winning touch to the end of the
  celebration, not for an ignored or cancelled touch — except `unlockAudio`, returned on every
  lift that is not ignored, so a first touch made while loading cannot leave the sound
  locked), which of three effects to return; the
  shell carries them out **in this order**, inside the same event handler, while the touch's
  user activation lasts:
  1. **arm** the system back (R-48): if the model was not armed, `history.pushState` one entry;
     the model sets `armed` itself, in `step`. First, because asking for full screen may use up
     the activation, and an entry pushed without it is skipped by Chrome (probe, case c);
  2. **unlock audio**: create or resume the `AudioContext` (the autoplay policy; below);
  3. **ask for full screen** if not in full screen and no request is pending.
  The lift is detected on `pointerup`, and also on `touchend` in case an older Chrome grants
  activation only there; the two are merged into one `lift` by the pending-request guard and the
  pointer id, so full screen is asked **once per lift** (the emulator probe saw a duplicate
  request rejected: `docs/research/device-probe/README.md`). Whether Chrome 74 grants activation
  at `pointerup` for touch is checked by script C1.
- **`popstate`** is the system back reaching the game: the entry is used up (`armed` false) and
  `systemBack` goes to `game.step`, which returns to the level choice from a level (R-28, R-48)
  and does nothing on the level choice or during the celebration (R-48).
- **At start-up** any `history.state` left by a reload is ignored: the game always starts on the
  level choice, unarmed (R-17).
- **Cancelled touches** (`pointercancel`, a rotation, the page hidden) end a reset hold as if the
  finger lifted (F-10, F-11) and never ask for full screen.
- **Browser gestures** (R-41): `touch-action: none`, `user-select: none`,
  `-webkit-touch-callout: none`, `overscroll-behavior: none` on the page, `contextmenu` default
  prevented, and the viewport meta `user-scalable=no`.
- **Visibility** (F-11): `hidden` ends a reset hold; `shown` after a celebration that ran out of
  sight shows the level choice with the mark animating (flows Q13).
- **Sound** starts only after a lift has given the page user activation (the autoplay policy):
  `audio.js` creates or resumes its `AudioContext` on the `unlockAudio` effect, returned by every
  lift that is not ignored (R-40), whatever the touch did. The first sound the specs ask for comes after a card was touched and lifted, so
  none is lost.

## Sound (S5-Q5)

`audio.js` synthesises the four sounds of `specs/3-screens/index.md`, *Sounds*, with oscillators
and gain envelopes: the move "plink" (≈ 0.2 s, high, short decay), the "not here" "dum-dum" (≈ 0.3
s, two low muffled pulses, never a buzzer), stuck (three falling notes, ≈ 0.8 s), win (a rising
arpeggio ending on a bell-like tone, ≈ 1.5 s). The parameters sit in one table so the user can
tune them after hearing them (R-23's check). They cost a few hundred bytes (R-46) and nothing
to load (R-47).

*Rejected:* embedded audio files — they need sources and licences, weigh tens of kilobytes each
as base64, and decoding them adds to the start-up.

## Theming

Two themes (R-32, since 2026-12-16): `theme.js` holds the tokens of both by name (the river's
under `river`). Components refer to tokens, never to hex values. Each theme is a module of
`view/` (`skin-garden.js`, `skin-river.js`) drawing the same parts by the same names;
`view/skin.js` picks one from `model.theme` at each render. The picker is on S-01 only.

## Where each component lives

| Component | File | Pure helpers it uses |
|---|---|---|
| C-01 Board | `view/board.js` | `layout.js` (fit, miniature, targets), `levels.js` (stroke order) |
| C-02 Point | `view/point.js` | `motion.js` (open, close, wilt, shake) |
| C-03 Ladybug | `view/ladybug.js` | `motion.js` (placing, returning, changing, walking, hopping, celebrating, trace) |
| C-04 Reserve | `view/reserve.js` | `layout.js` (slots) |
| C-05 Control button | `view/control.js` | `layout.js` (squares), `motion.js` (swing, fade) |
| C-06 Hint marker | `view/hint-marker.js` | `hint.js`, `motion.js` (pulse, glide) |
| C-07 Level card | `view/level-card.js` | `layout.js` (grid), `levels.js` (name) |
| C-08 Win mark | `view/win-mark.js` | `motion.js` (appearing, replaying) |
| C-09 Reset control | `view/reset.js` | `motion.js` (hold ring) |
| one-offs: grass, layouts, page title | `view/screens.js`, `page.html` | `layout.js` |
| one-off: falling petals | `view/petals.js` | `motion.js` (seeded petal paths) |

## Build, run and distribute

- `cd game && npm ci` once (fetches the pinned `esbuild`; needs the network, once per machine).
- `npm run build` → `game/dist/pentalfa.html`. The build fails if `esbuild` cannot lower the
  syntax to `chrome74`, if the bundle uses an API of the deny-list, or if the file is over 1 MB
  (R-46).
- `npm test` → the unit tests (`node --test test/unit`).
- `python3 -m pytest game/test/browser -q` → the browser tests on the built file.
- `python3 tools/export_rules_fixture.py` → regenerates `game/test/fixtures/rules.json`.
- **Run:** open `game/dist/pentalfa.html` in Chrome (desktop), or push it to the emulator
  (`adb push game/dist/pentalfa.html /sdcard/Download/`) and open it from the Files app.
- **Distribute:** the teacher copies `pentalfa.html` to each tablet (`product.md`, *Preparing the
  tablets*). The file is committed at every increment (S5-Q10).

## Open questions

*(none)*
