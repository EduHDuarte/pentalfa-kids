# Increment 5 emulator checks (E3, E5, R-18)

- AVD `pentalfa-probe`, Android 16, Chrome **133.0.6943.137**, `-no-window -no-audio -no-snapshot`. Airplane mode was already on (left as found).
- Tested file: `game/dist/pentalfa.html`, SHA-256 `cfbbc5f32ee3ff50c087878ac5135c78c3c0f6232a6c234de25d9847ff0a2deb` (a copy in the scratchpad was pushed; same hash).
- Opened as in the probe: `adb push` to `/sdcard/Download/pentalfa.html`; `am start -a android.intent.action.VIEW_DOWNLOADS`; tap the file; "Open with Chrome" > "Just once". Address bar: `content://com.android.providers.downloads.documents/...`.
- State read through `adb forward tcp:9222 localabstract:chrome_devtools_remote` and `Runtime.evaluate` (read-only: data-screen, data-level, data-state, data-reset, data-mark count, document.fullscreenElement, innerWidth/Height, scrollY, visualViewport.scale, navigation type and timeOrigin, history.length). No input was injected through DevTools.
- All input is real: `adb shell input tap/swipe/keyevent`, and `input motionevent DOWN/UP` for precisely timed holds. Coordinates are physical pixels (2560x1600 = 2 x CSS).
- Pin: `settings put secure lock_to_app_enabled 1` (already 1 when found, left so), `am task lock 17` (Chrome's task, from `am stack list`); `dumpsys` shows `mLockTaskModeState=PINNED`. Unpinned afterwards (`am task lock stop`, state NONE); `accelerometer_rotation 1`, `user_rotation 0`; pushed file removed; emulator stopped (`adb emu kill`). AVDs "oner"/"oner-test" never touched.
- Correct level-1 winning sequence (from `scenarios.mjs`): origin>destination `1>0, 2>1, 3>2, 3>4`. The sequence in the brief (1>2, 3>4, 1>0, 3>1) puts the board in a stuck position (wilted buds, `data-state=wilted`; see `e3-stuck-state.png`); it is not a winning sequence. Start over cleared it.
- First tap on a card in full-screen layout: the level opens and full screen is entered.

## Results

| Item | Verdict | Evidence |
|---|---|---|
| E3 R-41 swipe down from top, level choice (full screen and not) | pass: no reload (`timeOrigin` unchanged), `scrollY` 0, scale 1, no selection | `e3-choice-swipe-down`, `e3-choice-nonfs-swipe-down`, `e3-choice-swipe-page` |
| E3 R-41 double tap, level choice | pass | `e3-choice-double-tap` |
| E3 R-41 long press 1 s, level choice | pass, no menu, no selection | `e3-choice-long-press` |
| E3 R-41 swipe down / double tap / long press in a level | pass | `e3-level-swipe-down-b`, `e3-level-double-tap`, `e3-level-long-press`, `e3-level-long-press-b` |
| E3 R-41 pinch | **not run**: adb gives one finger only; no real two-finger input found | n/a |
| E3 R-42 tap a card: full screen, level opens | pass (`fs=true`, 1280x800) | `e3-fs-tap-card` |
| E3 R-42 back: full screen ends, level stays | pass (h 800 > 648, level and moves unchanged) | `e3-fs-after-back` |
| E3 R-42 tap a point: full screen again, tap acts | pass (flower tapped, ladybug moved, `fs=true`) | `e3-fs-tap-again` |
| E3 R-07 rotation, origin chosen | pass: points `fofbb` before, in portrait and after | `e3-rot-origin-before/-portrait/-after` |
| E3 R-07 rotation, mid-move (0.15 s after the destination tap) | pass: move completes (`bbhbb`) in portrait and after landscape | `e3-rot-midmove-portrait/-after` |
| E3 R-07 rotation, during celebration | pass: celebration continues in portrait, ends on the choice with one mark; no state lost | `e3-rot-celeb-portrait`, `e3-rot-celeb-after-3` |
| E3 R-07 rotation, sunflower appearing (rotated about 0.3-0.5 s after the choice appeared) | pass: 2 marks before, in portrait and after | `e3-rot-mark-portrait`, `e3-rot-mark-after` |
| R-18 plain tap on reset | pass: marks unchanged | `r18-after-tap` |
| R-18 hold 1.5 s (`motionevent`, ring `holding` about 1.7 s then idle) | pass: mark stays | `r18-after-1500` |
| R-18 hold 3.5 s | pass: marks gone at about 3 s into the hold (ring completes), choice as on first open | `r18-ring-mid`, `r18-after-3500` |
| E5 pin Chrome; home key | pass: `PINNED`; `input keyevent 3` leaves Chrome as top activity, page unchanged | `e5-pinned`, `e5-home-while-pinned` |
| E5 level, after taps/moves: back, level choice; reopen empty | pass (see note 2) | `e5-s1-fs-left`, `e5-s1-after-back`, `e5-s1-reopened`, `e5-s1fs-back1/2` |
| E5 celebration: one back, no effect | pass: celebration stays, ends normally on the choice with the mark; Chrome's forward arrow became active (entry popped, not re-pushed) | `e5-s2-celebration-right-after-back`, `e5-s2-choice-with-mark` |
| E5 celebration: second back closes the page; reopen | pass: tab closed, Chrome stayed pinned on another tab; file reopened after unpin/open/re-pin, fresh choice with marks 0 | `e5-s2-second-back-closed`, `e5-reopened-after-close` |
| E5 level choice: tap empty spot, first back leaves full screen, next back nothing, next back closes page | pass: `fs` true, then false/choice, then false/choice, then tab closed | `e5-s3-after-tap-fs`, `e5-s3-back1-leaves-fs`, `e5-s3-back2-nothing`, `e5-s3-back3-closed` |

## Notes and things that did not go as written

1. **Swipe from (640,150) acts as a touch.** On the level choice that point is on card 1; on level 3 it is within the hit area of the top-left bud. The touch acts where it lands (R-42), so the swipe opened level 3 (first try) and chose a bud (second try, `e3-choice-swipe-page`, `e3-level-swipe-down`). Not a defect. The gestures were repeated from empty spots (x=2500 right strip on the choice; (1280,150) in a level).
2. **"Out of full screen" is not reachable by touch.** Every touch on the game that lands while out of full screen asks for it again, so an armed, out-of-full-screen state exists only after leaving it by back. I could not leave it any other way: the drag from the top edge (`input swipe 1280 1 1280 400`) did not exit full screen (`e5-s1-after-topdrag`). So the "out of full screen" and "in full screen" variants are the same sequence here: tap, back (leaves full screen only), back (acts). The celebration case was also done truly out of full screen: back pressed before the winning tap, which asked for no full screen (as R-42 says), then back during the celebration (`e5-s2-before-win-nonfs`).
3. **Stale frames after rotating back.** After `user_rotation 0` the emulator's screenshot twice showed a stale composite (portrait choice cards with leftover level 1 controls, `e3-rot-celeb-after.png` and `-after-2.png`) while the page state read 1280x800/choice; a third screenshot a few seconds later was correct (`-after-3`). Not seen after the other rotations (waited 3-6 s). Most likely an emulator compositor lag (headless); not reproduced as a game state fault, but noted.
4. Timing of a celebration: the winning piece's travel takes about 1.5 s, the celebration about 2.5 s more (choice at about 3.5 s after the tap). `adb shell input` startup adds about 0.3 s per call.
5. An early R-18 reading (marks 0 at 1.8 s into a 3.5 s hold) came from my own command: `adb shell "input swipe ... 3500 &"` blocks for the full duration. Redone with `motionevent` and with a host-side sampler: marks clear at about 3 s, not before.
6. Stray touch: one tap in the test hit Chrome's "+" (new tab) toolbar button because the layout had shrunk when full screen ended; closed it. Not a game issue.
7. First-run Chrome dialogs: the notification prompt was dismissed with "No thanks".

## Run 2 (fixed build)

- Tested file: copy of `game/dist/pentalfa.html` in the scratchpad, SHA-256 `92fcb45ce8497cbb3f8b13e45465282d3da86d4bd7c7b59cdda4fb9f9051f969` (verified on the device too). Same AVD, Chrome 133, same methods (real `adb shell input`, `motionevent` for holds, DevTools read-only, opened from Files with "Open with Chrome" > "Just once"). Pinned with `am task lock 22`. Screenshots are `r2-*.png`.
- Found: airplane mode 1, accelerometer_rotation 1, user_rotation 0, lock_to_app_enabled 1. Rotation was done with accelerometer_rotation 0 and user_rotation 1/0. Left at the found values, unpinned, pushed file removed, emulator stopped.
- Coordinates: out of full screen the page sits below a toolbar of about 240 px, so a point shows at screen y = page y + 240 (px). My first two "tap a point" attempts at y 648 missed the point for that reason (they only requested full screen); retried at y 888 and the tap acted. Not a game defect.

| Item | Verdict | Evidence |
|---|---|---|
| R-42 tap card: full screen, level opens | pass (`fs` true, level 1) | `r2-r42-card-fs` |
| R-42 back: full screen ends, level stays | pass (h 648, level 1) | `r2-r42-back`, `r2-r42-back2` |
| R-42 tap a point out of full screen: full screen again and tap acts | pass (0 to bud 'h' moved, fs true) | `r2-r42-tap-point-nonfs-acts` |
| R-42 win level 1, every tap acts | pass: taps 1, 0, 2, 1, 3, 2, 3, 4 in a row in full screen, plus the tap that re-entered it: state changed after each (`hfofb`, `hhbbb`, `hhfof`, `hhhbb`, `hhhof`, `hhhbh`), then the choice with one mark. Repeated four more times with the same result | `r2-r42-after-win-taps`, `r2-r42-celebration` |
| R-18 plain tap | pass: mark stays | `r2-r18-after-tap` |
| R-18 hold 1.5 s | pass: mark stays | `r2-r18-after-1500` |
| R-18 hold 3.5 s | pass: marks 1 to 0 | `r2-r18-after-3500` |
| E5 level after taps: back leaves full screen, next back goes to the choice, level reopens empty | pass | `r2-e5-s1-after-taps`, `r2-e5-s1-back1`, `r2-e5-s1-back2`, `r2-e5-s1-reopened` |
| E5 celebration: one back no effect, next back closes the page, reopen | pass in 3 of 5 tries (see finding 1); the next back closed the tab, Chrome stayed pinned; file reopened with marks 0 | `r2-e5-s2-celeb-after-back2`, `r2-e5-s2-choice-final`, `r2-e5-s2-second-back-closed`, `r2-e5-reopened` |
| E5 choice: tap empty spot (fs), back leaves full screen, back nothing, back closes | pass; the forward arrow became active after the 2nd back | `r2-e5-s3-after-tap-fs`, `r2-e5-s3-back1`, `r2-e5-s3-back2-nothing`, `r2-e5-s3-back3-closed` |
| E5 home while pinned | pass: Chrome stays the top activity, page unchanged | `r2-e5-home-while-pinned` |
| Rotation mid-move | pass: same points `bhbhb` in portrait (800x1280) and after landscape | `r2-rot-origin-before`, `r2-rot-midmove-portrait`, `r2-rot-midmove-after` |
| Rotation during celebration | pass: level state at rotation (`hhhbh`), the celebration ran on and ended on the choice with one mark in portrait; same after back to landscape. A first try rotated after the celebration had ended (not counted) | `r2-rot-celeb2-portrait-a/-b`, `r2-rot-celeb2-after` |

### Findings

1. **Intermittent stall after back during the celebration (2 of 5 tries).** Steps: open level 1; taps on points 1, 0, 2, 1, 3, 2, 3 (x = 320 + 480 i, y = 800, in full screen); `keyevent 4` (leaves full screen); tap point 4 at (2240, 888); about 2 s later `keyevent 4`. In 3 tries the celebration finished normally into the choice. In 2 tries the page froze: DevTools showed `data-screen=level`, `data-busy` absent (first) or present (second), points `hhhbh`, ladybug drawn half-way between points 3 and 4, controls dimmed (`r2-e5-s2-stuck`, `r2-e5-s2-stuck2`, `r2-e5-s2-later`). rAF still ran at about 60 fps. First stall: still frozen after more than 15 s; a touch at (1280, 1300) then opened level 7, which is a choice-screen card, so the model was already on the choice while the DOM was stale. Second stall: it moved on to the choice only about 7 s later, after my empty tap at (2545, 1500). Without the back during the celebration, five clean runs did not stall. Not seen in run 1. Suspect: the back (popstate) during the celebration, perhaps with the loop stopping while an animation is unfinished. Worth a look in `main.js` `loop` and `wake`.
2. Not run: pinch (no two-finger adb input), as before.

## Run 3 (rebuilt: loop always reschedules, watchdog, redraw on return, `data-error`)

- File: SHA-256 `87f68126d9f0b91cf2f92e0b2493297d8f8b3bc8534dcf2aef031b15ef8733b8` (same on the device). `pentalfa-probe`, Chrome 133, headless, pinned (`am task lock 27`). A background DevTools logger (`Runtime.enable`, so `consoleAPICalled` and `exceptionThrown`, plus a poll every 200 ms of `data-screen`, `data-error`, `data-busy`, `fullscreenElement`, `visibilityState` and a hash of the svg) ran for the tries. Input is real adb input; settings were not changed (no rotation this run).
- Steps are those of finding 1 (level 1; points 1, 0, 2, 1, 3, 2, 3 in full screen; back; tap point 4 at (2240, 888); wait D; second back). Eight tries each in two series.
- Series A (D about 2.0 s plus a screenshot, about 2.6 s from the tap to the second back): in all 8 tries the choice was already showing when the second back arrived (the celebration had ended), so they did not exercise the case. Not counted. Logs: 1 s, 3 s, 6 s all `choice`, `data-error` null.
- Series B (no screenshot before the back; D from 1.2 to 2.0 s; screenshots `r3-b-try<n>-after9s`): the log says what the page showed at the second back.

| Try | D (s) | Screen at second back | 1 s | 3 s | 6 s | Froze |
|---|---|---|---|---|---|---|
| 1 | 1.2 | level | level | choice | choice | no, choice 1.4 s after the back |
| 2 | 1.6 | level | choice | choice | choice | no |
| 3 | 2.0 | level | level | level | level | **yes: picture frozen from 0.2 s before the back until the next touch about 16 s later** (`r3-b-try3-after9s`, mid-celebration, petals and the ladybug half-way) |
| 4 | 1.2 | choice (try 3 was still stuck; the card tap of try 4 woke it, so this try is void) | choice | choice | choice | n/a |
| 5 | 1.6 | level | choice | choice | choice | no |
| 6 | 2.0 | level | choice | choice | choice | no |
| 7 | 1.4 | level | level | choice | choice | no |
| 8 | 1.8 | level | choice | choice | choice | no |

- `data-error` was null at every sample in all tries. No console messages and no exceptions were logged.
- Try 3 detail: `data-screen=level`, `data-busy` present, svg hash constant for about 16 s, `visibilityState` visible, DevTools answered every 200 ms (main thread alive). The 1 s watchdog did not restart the picture, and neither did anything else, until my next card tap (the tap of try 4) took the page to the choice at +15.9 s.
- Series C: 10 more tries, D 2.0 s, no logger; checked 4.5 s after the back: no stall in any (`level` never seen).
- Overall on the new build: 1 stall in 16 tries that reached the case (about 1 in 8 of series B), the same as before (2 in 5).

## Run 4 (timer fallback for frame callbacks)

- File: SHA-256 `94f23f9c24bde8af4f0eb7116c5a1c86d44ab4fe873603b4f1052d426e575164`, same on the device. `pentalfa-probe` headless, Chrome 133, pinned (`am task lock 32`); one Pentalfa tab only (a stale one from the restored profile was closed first). Settings found: accelerometer_rotation 1, user_rotation 0, lock_to_app_enabled 1, airplane 1; none changed (no rotation).
- Same steps and logger as series B of Run 3 (`data-screen`, `data-error`, `data-busy`, svg hash every 200 ms, console and exceptions). 12 tries, D (tap to second back) 1.2, 1.4, 1.6, 1.8, 2.0, 1.2, 1.4, 1.6, 1.8, 2.0, 1.5, 1.7 s. No input between the second back and the 6 s sample; screenshots (`adb screencap`, no touch) at 3 s and 6 s: `r4-try<n>-3s`, `r4-try<n>-6s`.

| Try | D (s) | Screen at second back | 1 s | 3 s | 6 s | Choice shown after the back (ms) | Froze |
|---|---|---|---|---|---|---|---|
| 1 | 1.2 | level | level | choice | choice | 1335 | no |
| 2 | 1.4 | level | level | choice | choice | 1227 | no |
| 3 | 1.6 | level | choice | choice | choice | 896 | no |
| 4 | 1.8 | level | choice | choice | choice | 659 | no |
| 5 | 2.0 | level | choice | choice | choice | 862 | no (one 206 ms stretch with an unchanged hash) |
| 6 | 1.2 | level | level | choice | choice | 1362 | no |
| 7 | 1.4 | level | level | choice | choice | 1071 | no |
| 8 | 1.6 | level | choice | choice | choice | 796 | no |
| 9 | 1.8 | level | choice | choice | choice | 848 | no |
| 10 | 2.0 | level | choice | choice | choice | 492 | no |
| 11 | 1.5 | level | choice | choice | choice | 891 | no |
| 12 | 1.7 | level | choice | choice | choice | 680 | no |

- `data-error` null at every sample, `data-busy` absent at 6 s in every try, no console messages, no exceptions. The svg hash never stayed unchanged for more than 206 ms while on the level screen.
- DOM against picture: the 3 s screenshot of try 7 (a try with the level still showing at 1 s) shows the choice with the sunflower, matching the DOM; the other screenshots were not all opened one by one. No try showed the DOM moving on while the picture stayed old.
- Result: 0 stalls in 12 tries (Run 3 series B: 1 in 8; earlier build: 2 in 5). Twelve clean tries do not prove the fix: at the earlier rate of 1 in 8 the chance of 12 clean ones is about 20 percent.

## Pinch (R-41), by the user, 2026-12-09

Windowed `pentalfa-probe`, Chrome 133, build SHA-256 `94f23f9c…` (checked on the device), opened
from Downloads. The user pinched with ⌘-drag on the level choice and in a level: **pass**, no
zoom and the game unchanged.
