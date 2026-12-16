# Verification

How we know the game matches the specs: for every requirement of
`specs/1-product/requirements.md`, the method that verifies it, the seam it runs at, and the
increment of `plan.md` from which it must pass. Each requirement's own *Check* stays the
definition of done; the methods below are how that check is run, automated wherever it can be.
Where the checks run — desktop Chrome, Chromium 74, the Android 16 emulator — is
`requirements.md`, *Where checks run*.

## Methods and seams

| Code | Method | Seam | Runs |
|---|---|---|---|
| **U** | unit test, `node --test` | the pure modules: `rules`, `levels`, `game`, `hint`, `layout`, `motion`, `timing`, `theme`, `pointer-filter` (`architecture.md`) | every build |
| **F** | fixture comparison: `rules.js` against `tools/boards.py`, through `game/test/fixtures/rules.json` | `rules.js` ↔ the Python reference | every build |
| **B** | browser test: pytest + Playwright, desktop Chrome, on `dist/pentalfa.html`, Playwright's fake clock and CDP touch input | the shell: real touches → events → SVG | every build |
| **P** | performance trace: the same harness with CDP CPU throttling at 6×, viewport 960×600 | the whole file | from increment 1; recorded at each increment |
| **S** | build check: `esbuild` target `chrome74`; the API deny-list (`architecture.md`, *Stack*); file size | the build | every build |
| **V** | `visual-critic` on screenshots — or on frames extracted from a recording, for motion — taken by the browser harness, told nothing about the design | the rendered screens | at each increment that changes what is seen |
| **E** | script in the Android 16 emulator, below, run by the builder over `adb` (S5-Q9) | the file as a teacher opens it | at the increments named |
| **C** | script in Chromium 74 on the desktop, below, run by the builder over the DevTools protocol (S5-Q9) | the Chrome 74 engine | at the increments named |
| **H** | a person: the user, or for R-15 an adult the user finds (S5-Q7) | what only people can judge | at the increments named |

Unit tests are written first (`tdd`); browser tests cover what the pure core cannot see — that a
real touch reaches `game.step`, that the SVG shows the model, that the browser behaves. They are
written so their scenarios can also be replayed over plain DevTools protocol in Chromium 74
(script C1). Results of **P**, **V**, **E**, **C** and **H** are logged in `game/verification/increment-N.md` with
screenshots and a verdict (S5-Q9).

## Every requirement

| ID | Requirement | Method | How | From |
|---|---|---|---|---|
| R-01 | One file | S · B · E | the build emits one file; **B** fails on any request other than the file itself; **E** script 1 | 1 |
| R-02 | Offline | B · E | **B** records every network request across a full play of each level: none; **E** script 1 in airplane mode | 1 |
| R-03 | Nothing to install | E | **E** script 2 (new AVD, no account) | 6 |
| R-04 | JavaScript only | S · B | the page has one inline script and no external `src`/`href`/`url()` (in-page `#…` references allowed; B parses the file) | 1 |
| R-05 | Chrome 74+ | S · C · E | check (1): **C1**, every level played in Chromium 74 at the R-06 viewports; check (2): **S** — `esbuild` refuses syntax above `chrome74` and the build's deny-list refuses APIs newer than 74 — and **C1** replays every browser scenario in Chromium 74, so each path the tests reach runs on the real engine; check (3): **E1** | 1 (S, C1), 6 (all) |
| R-06 | Screen size | U · B · V | **U** `layout` at 960×600, 600×960, 960×470, 600×830: everything inside the viewport; **B** screenshots of every screen state at the four; **V** on them | 1 |
| R-07 | Both orientations | U · B · E | **U** `game` model untouched by a viewport event; `motion` keeps a travel's fraction; **B** resizes mid-level, mid-travel, mid-celebration, mid-hint, mid-mark: model identical, poses continuous; **E** script 3 | 1, 5 (mid-animation) |
| R-09 | Two-step move | U · B | **U** first touch changes no point's state; second occupies exactly the destination; **B** the same by taps | 2 |
| R-10 | First touch: a free point | U · B | **U** origin chosen, reserve −1, reachable set; **B** taps on every level | 2 |
| R-11 | Cancel | U · B | **U** touching the chosen origin restores model and reserve | 2 |
| R-12 | Change | U · B | **U** non-reachable free point with an exit becomes the origin | 2 |
| R-13 | No-exit origin | U · B | **U** on states with a no-exit free point: nothing chosen, "not here" effect, previous origin kept | 2 |
| R-43 | "Not here" | U · B | **U** occupied point, no-exit point, at either step → `not-here` + `sound: notHere`, model unchanged; background → no effect; **B** shake pose and sound call observed | 2 (sound: 3) |
| R-14 | Free choice | U · B | **U** all eight cards open their level from a fresh start; **B** tap each card | 1 |
| R-15 | Recognisable without reading | H | an adult who has not seen the game (not the user, who has seen the cards), found by the user, matches the eight boards, shuffled, to the eight cards | 1 |
| R-16 | Win marks, this session only | U · B | **U** win → mark; reset and reload → none; **B** win, back on the choice: marked; reload: none | 3 |
| R-17 | Nothing is stored | B | after winning several levels: `localStorage`, `sessionStorage`, IndexedDB and cookies empty; reload, including with a `history.state` left behind: first-open start | 3 |
| R-18 | Hold to reset | U · B | **U** hold 2 s and lift → nothing; 3 s → marks cleared; a tap → nothing; **B** the same with a held pointer and the fake clock | 5 |
| R-19 | Reset only from the level choice | U · B | **U** no in-level model exposes the reset; **B** no reset node in the page in any `play-*` state | 1 |
| R-20 | Undo, unlimited | U · B | **U** three moves, three undos → empty board, full reserve, undo hidden; undo when stuck; undo with an origin chosen cancels it | 3 |
| R-21 | Start over | U · B | **U** empties board, clears origin, fills reserve; hidden before the first move | 3 |
| R-22 | Undo and start over told apart | V | **V** on `play-under-way`, told nothing: says which takes back one move and which empties the board; judges the shapes distinct | 3 |
| R-23 | Sound effects | U · B · H | **U** each event yields its own `sound` effect, one per landing (stuck and win replace move); **B** `audio.js` called with the right sound at the right time; **B** the `AudioContext` is `running` after the first lift; **H** the user hears the four in random order and names each | 3 |
| R-24 | No speech, no mute | B · E | **B** no speech API used (`speechSynthesis` untouched), no sound control node; **E** script 4 (media volume at zero) | 3 (B), 6 (E) |
| R-25 | No words to read | B · V · H | **B** no text node and no `<text>` element on any screen (accessible names are attributes, not drawn); **V** on every state: no letter or digit; **V** on frames extracted from a recording of the first level and the move, and **H** on the recording itself — can describe how to make a move | 2 (the move), every increment (no text) |
| R-26 | Stuck stays on the board | U · B · V | **U** stuck reached on level 1 by the check's moves → stuck sound at landing, wilt, swing until undo/start over/back; **B** no overlay node; **V** on `play-stuck` | 3 |
| R-27 | Win: celebrate, then back | U · B | **U** celebration ≤ 3 s from landing (2.5 s), then choice with the mark animating, also when already marked; touches and back do nothing during it; **B** the same with the fake clock, controls absent | 3 |
| R-28 | Back to the level choice | U · B | **U** back discards moves; reopening is empty | 1 (control), 3 (with moves) |
| R-29 | Reachable destinations light up | U · F · B | **F** reachable sets equal the Python reference on every state; **U** the check's level 8 and level 1 cases; **B** open flowers exactly on those points | 2 |
| R-30 | Hint on request | U · F · B · V | **U** on every level, from the empty board and from every reachable winnable state, the hinted move keeps `canWin` (exhaustive — at most 1024 states a level); following hints alone wins every level; hinted origin keeps the destination pulsing; any other touch ends the hint and acts as it normally would; with an origin chosen: a good destination, or the origin pulses; **V** on `hint-move`: says which point is touched first (also R-35) | 4 |
| R-31 | Hint when the mistake is behind | U | **U** on every doomed and stuck state: undo pulses; after undos, a good move once winnable | 4 |
| R-44 | Touch response ≤ 100 ms | P | **P** 20 touches on each level, input to next paint ≤ 100 ms each (Event Timing in the trace) | 2 |
| R-45 | ≥ 30 fps, never in the way | U · P | **U** state changes at the touch, never at a frame; a travel's end does not depend on frames; **P** frame rate of move, hint and celebration ≥ 30 fps; a full level won at 20× throttling, every move applied | 2 (moves), 3 (celebration), 4 (hint) |
| R-46 | File ≤ 1 MB | S | the build fails above 1 MB; size logged at every increment | 1 |
| R-47 | Ready in ≤ 3 s | P | **P** cold load at 6×: the choice accepts its first touch by 3 s | 1 |
| R-32 | Two themes, picked by picture | B · V | **B** `test_theme.py`: the two picker buttons on S-01 only; a touch redraws every screen in that theme; the same game drawn in both | 1 |
| R-40 | One finger counts | U · B | **U** `pointer-filter.js`: second pointer ignored while one is down; **B** two CDP touch points: only the first acts; a resting second finger does not block taps once it lifts | 5 |
| R-41 | No browser gestures | B · E | **B** the page's computed `touch-action`, `user-select`, `overscroll-behavior`, the viewport meta, `contextmenu` prevented; **E** script 3 | 5 |
| R-42 | Full screen on touch | U · B · C · E | **U** `lift` returns `requestFullscreen` except while loading, from the winning touch to the end of the celebration, and for ignored or cancelled touches; **B** `requestFullscreen` called once per lift (with `pointerup` and `touchend` both fired), never on the landing, after the history entry; the touch also acts; **C** the same in Chromium 74; **E** script 3 | 5 |
| R-48 | Staying in the game / system back | U · B · E | **U** `systemBack` in a level → choice, moves discarded; in the celebration and on the choice → nothing; `lift` returns `arm` when unarmed and sets `armed`, a press clears it, an ignored or cancelled lift does not arm; **B** `history.back()` after a tap: same, and a second `history.back()` without a tap leaves the page; **E** script 5 (pinned) | 5 |
| R-33 | Touch targets ≥ 80 px | U · B | **U** `layout` + `hitTest` on every level at the four viewports: controls ≥ 80×80, each point's region contains its 80 px circle, nothing overlaps (as `docs/research/screens-measurements/measure.py` did on the mockups); **B** the same read from the rendered SVG | 1 |
| R-34 | Contrast ≥ 3:1 | U | **U** the ratios of `specs/3-screens/index.md`, *Contrast*, recomputed from `theme.js` (the formula of `contrast.py`) | 1 |
| R-35 | Never colour alone | B · V | **B** screenshots of every state, in greyscale and with a deuteranopia filter (CSS filter on the page); **V** on them: each state distinct, the chosen origin from every occupied point; `hint-move`: which point first | 2 (move states), 4 (hints) |
| R-36 | No time pressure | U · B | **U** no event other than the celebration's end and the timed effects of S-02 changes the screen; 5 minutes of ticks in each state → model unchanged; **B** fake clock advanced 5 min in each state: screenshot identical apart from the attention loops | 3 |
| R-37 | No flashing | B | **B** frames captured at 60 Hz under the fake clock over every animation, the celebration included; the relative luminance of the board area computed per frame; flashes counted as pairs of opposing changes per WCAG 2.2's general-flash definition (SC 2.3.1, *general flash and red flash thresholds*): at most 3 per second | 3 (and 4 for the hint's pulse) |
| R-38 | Reduced motion | U · B · E | **U** every reduced variant of `timing`/`motion`; a move still shows origin and destination (trace stays 0.5 s); **B** with `prefers-reduced-motion: reduce` emulated; **E** script 4 ("remove animations") | U and B: 2–5, each with its animations; E: 6 |
| R-39 | Language and title | B | `<html lang="pt-BR">`, `<title>Pentalfa</title>` | 1 |
| R-08 | retired | — | — | — |

Every requirement ID of `requirements.md`, R-01 to R-48, has a row.

## Manual scripts

Each run is logged in `game/verification/increment-N.md`: date, the file's build, Chrome version,
what was done, screenshots, pass or fail.

**Setup for E.** AVD `pentalfa-probe` (Pixel Tablet profile, Android 16, Play Store image; created
for the probe, `docs/research/device-probe/README.md`). `adb push game/dist/pentalfa.html
/sdcard/Download/`; open it from the Files app, "Open with Chrome", "Just once". Back:
`adb shell input keyevent 4`. Pinning: `adb shell settings put secure lock_to_app_enabled 1`,
then `adb shell am task lock <Chrome's task id>` (`adb shell am stack list` gives it), or the
Overview "Pin" menu.

- **E1 — The file, offline (R-01, R-02, R-05).** Airplane mode on. Open as above; play every level
  to a win and one to stuck. Everything works; the address shows `content://`.
- **E2 — Nothing to install (R-03).** Create a new AVD from the same image; skip every Chrome
  first-run screen without an account; open and play level 1.
- **E3 — Gestures, full screen, rotation (R-07, R-41, R-42).** On each screen: swipe down from
  the top (`adb shell input swipe 640 150 640 700`), double tap, long press
  (`adb shell input swipe x y x y 1000`), pinch (Ctrl/Cmd-drag in the emulator window): no reload,
  zoom, selection or menu. Tap a card: full screen and the level opens. Back key: full screen
  ends, the level stays; tap: full screen again and the tap acts. Rotate the emulator mid-level,
  mid-move, during the celebration and during a mark animation: state identical.
- **E4 — Sound off, reduced motion (R-24, R-38).** Media volume to zero: play a level, all works,
  silent. Accessibility › Remove animations on: moves show origin and destination; the
  celebration has no large movement.
- **E5 — System back, pinned (R-48).** Pin Chrome. In a level, out of full screen, after a tap:
  one back → the level choice, the level empty when reopened. During a celebration: one back → no
  effect; a second → the page closes (accepted); reopen. On the level choice, tap an empty spot,
  one back → nothing; a second → the page closes (accepted). Then the same three in full screen,
  where the tap that armed also entered full screen: the first back only leaves full screen, the
  second behaves as above (this also shows that arming before asking for full screen keeps the
  entry). The home button never leaves Chrome.

**Setup for C.** Chromium 74 from the official snapshot archive (Mac x64, run under Rosetta;
`docs/research/emulator-verification.md`, §3), fetched with the user's permission (S5-Q11). If it
does not start, the Linux x64 build of the same revision in a container; if neither runs, the
user is asked before going on (R-05's check (1) could not be met). Open
`game/dist/pentalfa.html` from disk.

- **C1 — Chrome 74 engine (R-05, R-42, R-23).** `chrome://version` must read 74.x, recorded in
  the log. Launched with `--remote-debugging-port`; the builder replays every browser-test
  scenario over the DevTools protocol (`Runtime.evaluate`, `Input.dispatchTouchEvent`, both in
  Chrome 74's protocol) at 960×600, 600×960, 960×470 and 600×830: every level to a win, one to
  stuck, every control, hint, undo, start over, reset. No exception and no console error; the
  screenshots match desktop Chrome's; a tap's lift asks for full screen after the history entry,
  with the touch's user activation still live (`navigator.userActivation.isActive`), while the
  same request made once that activation has lapsed is refused — headless Chromium 74 has no
  screen to go full on and refuses every request in the end, so the request granted is shown by
  **E3**; the `AudioContext` is `running` after the first lift.

## The human checks (S5-Q7)

- **R-15:** an adult who has not seen the game — not the user, who has seen the cards — matches
  shuffled boards to the cards; the user finds this person and records the result — increment 1.
- **R-23:** the user hears the four sounds in random order and names each; the sound table of
  `audio.js` is tuned until they can — increment 3.
- **R-25, the move:** the user watches the first level played (screen recording) with
  `visual-critic`'s verdict beside it, and says whether a child can see "touch a bud, then touch a
  flower" — increment 2. If not, S-02 is reopened (rule 4; S-02, *Open questions*).

## Carried into the build

The items stages 3 and 4 left to the build, and where each is settled:

- **The two-touch move's readability (R-25; S-02, *Open questions*, deferred by the user to the
  first animated increment)** and **the `placing-1` frame without the dotted arc**
  (`specs/4-components/index.md`, *To check in the build*): increment 2, by **V** on the moving
  game and **H** above, before increment 3 is shown.
- **The ninth ladybug of the branch in portrait**, whole at the branch's end (C-04): increment 1,
  by **V** on the 600×960 and 600×830 screenshots of `play-empty` on level 8; if it reads as a
  defect, C-04 is reopened (rule 4). *Checked in increment 1 (2026-12-01): not a defect
  (`game/verification/increment-1.md`).*
- **The armed back press on the level choice**, inferred from the probe's level case (R-48):
  increment 5, script E5.

## Open questions

*(none)*
