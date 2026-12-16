# Increment 6, final verification: manual scripts E1 to E5

- Build: copy of `game/dist/pentalfa.html`, SHA-256 `94f23f9c24bde8af4f0eb7116c5a1c86d44ab4fe873603b4f1052d426e575164` (as expected; same hash on both devices).
- Device: AVD `pentalfa-probe` (Pixel Tablet, Android 16, Play Store image), headless, Chrome 133.0.6943.137 (`navigator.userAgent` reports Chrome/133.0.0.0). E2 on a new AVD `pentalfa-e2` of the same image (deleted at the end; "oner" and "oner-test" untouched).
- Method: `adb push` to `/sdcard/Download/`; Files app, "Open with Chrome", "Just once"; real `adb shell input tap/swipe/keyevent`, `input motionevent` for the reset hold; DevTools (`localhost:9222`) read only, with a logger polling `data-screen`, `data-error`, `data-busy` and an svg hash every 200 ms for the repeats. Tap positions are read from the page (`getBoundingClientRect`, plus a 240 px toolbar offset out of full screen).
- Settings found on `pentalfa-probe` and restored: airplane mode 1, accelerometer_rotation 1, user_rotation 0, lock_to_app_enabled 1, media volume 5, window_animation_scale 0, transition_animation_scale 0, animator_duration_scale not set. Changed during the run and put back: accelerometer_rotation 0 and user_rotation 1/0 (E3), media volume 0 (E4, `VOLUME_DOWN` keys, restored with `VOLUME_UP`), animator_duration_scale 0 (E4, deleted afterwards), task pin (unpinned). Pushed file removed. Emulators stopped.
- Screenshots are in this folder; names below omit `.png`.

## E1 (R-01, R-02, R-05): the file, offline

Airplane mode on (found on). Address bar: `content://com.android.providers.downloads.documents/document/raw%3A%2Fstorage%2Femulated%2F0%2FDownload%2Fpentalfa.html`. Chrome 133.0.6943.137.

| Step | Verdict | Evidence |
|---|---|---|
| Open from Files, "Open with Chrome", "Just once"; address is `content://` | pass | `e1-open` |
| Level 1 played to a win (taps 1>0, 2>1, 3>2, 3>4), choice with a mark | pass | `e1-win-L1` |
| Level 2 (0>1, 0>2) | pass | `e1-win-L2` |
| Level 3 (0>1, 3>0, 2>3) | pass | `e1-win-L3` |
| Level 4 (0>1, 3>2, 4>0, 3>4) | pass | `e1-win-L4` |
| Level 5 (0>2, 1>4, 3>0, 1>3) | pass | `e1-win-L5` |
| Level 6 (7 moves) | pass | `e1-win-L6` |
| Level 7 (7 moves) | pass | `e1-win-L7` |
| Level 8 (9 moves) | pass: after all eight, 8 marks on the choice | `e1-win-L8` |
| One level to stuck (level 1: points 1, 2, 1, 0, 4, 3): undo and start over called to; start over empties the level | pass | `e1-stuck-L1`, `e1-startover` |

## E2 (R-03): nothing to install

New AVD `pentalfa-e2` from `system-images;android-36;google_apis_playstore;arm64-v8a`, device pixel_tablet; booted headless with a clean userdata; Chrome 133.0.6943.137.

| Step | Verdict | Evidence |
|---|---|---|
| Chrome first run skipped without an account ("Use without an account"; the notification prompt "No thanks") | pass | `e2-first-run-done` |
| File opened from Files ("Open with Chrome", "Just once"), level 1 played to a win | pass: all four moves acted, choice with one mark | `e2-level1-won` |
| AVD deleted with `avdmanager delete avd -n pentalfa-e2` (only that one) | done | |

Not as written: the first tap on "Use without an account" did not register (second tap did), and after the first-run flow Chrome went back to Files, so the file had to be opened a second time. Chrome also showed a "Translate page? Portuguese to English" bar over the game for a moment (this AVD was online); it went away by itself after the notification prompt. See finding 3.

## E3 (R-07, R-41, R-42): gestures, full screen, rotation

Pinch not run (the user pinched by hand on this build on 2026-12-09, passed).

| Step | Verdict | Evidence |
|---|---|---|
| Level choice, full screen: swipe down (from a right-strip spot and from the top edge), double tap, long press 1 s: no reload (`timeOrigin` unchanged), `scrollY` 0, scale 1, no selection | pass | `e3-choice-swipe`, `e3-choice-topdrag`, `e3-choice-dbltap`, `e3-choice-longpress` |
| Level choice, not in full screen: the same (the first touch asks for full screen again, as R-42 says) | pass | `e3-choice-nonfs-swipe`, `e3-choice-nonfs-long` |
| Level: swipe down, top-edge drag, double tap, long press | pass | `e3-level-swipe`, `e3-level-dbl`, `e3-level-long` |
| Tap a card: full screen and the level opens | pass | `e3-choice-fs-now`, `e3-r42-back` (opened level) |
| Back key: full screen ends, the level stays | pass | `e3-r42-back` |
| Tap a point: full screen again and the tap acts (origin chosen: points `fofbb`) | pass | `e3-r42-tap-acts` |
| Rotate mid-level (origin chosen): state identical in portrait and after returning | pass: `fofbb` in both | `e3-rot-midlevel-portrait`, `e3-rot-midlevel-after` |
| Rotate mid-move (0.15 s after the destination tap) | pass: `hbbbb` in portrait and after | `e3-rot-midmove-portrait`, `e3-rot-midmove-after` |
| Rotate during the celebration | pass: level `hhhbh` at the rotation, ran on and ended on the choice, marks unchanged | `e3-rot-celeb-portrait`, `e3-rot-celeb-portrait-end`, `e3-rot-celeb-after` |
| Rotate during a mark animation (marks cleared first by a 3.6 s reset hold; level 2 won; rotated 0.3 s after the choice appeared) | pass: 1 mark in portrait and after | `e3-rot-mark-portrait`, `e3-rot-mark-after` |

## E4 (R-24, R-38): sound off, reduced motion

| Step | Verdict | Evidence |
|---|---|---|
| Media volume 0 (`cmd media_session volume` reads 0 of 15); level 3 played to a win; audio state `running`, every move and win logged | pass for behaviour. Silence could not be heard (emulator started with `-no-audio`) | `e4-vol0-choice` |
| "Remove animations" on: `animator_duration_scale` 0 (window and transition scales were already 0). `matchMedia('(prefers-reduced-motion: reduce)').matches` read true (false again after restoring) | pass | `e4-accessibility-settings` (Accessibility screen; the toggle sits under "Color and motion"; I set the setting it writes instead of tapping it) |
| Level 4 with reduced motion: a move shows origin (ladybug) and destination (dotted arc), no flight | pass | `e4-rm-origin`, `e4-rm-midmove` |
| Celebration with reduced motion: petals fall, ladybugs open their wings in place, no hop | pass by reading the frames | `e4-rm-celeb-1`, `-2`, `-3`, `e4-rm-choice` |
| Volume and animation settings restored | done (volume 5, animator scale unset, reduced motion false) | |

## E5 (R-48): system back, pinned

Chrome pinned with `am task lock` (state PINNED, `e5-pinned`).

| Step | Verdict | Evidence |
|---|---|---|
| Level, after a tap (the tap that arms also enters full screen): first back leaves full screen only | pass | `e5-1-after-taps`, `e5-1-back1` |
| Second back: the level choice; the level reopens empty | pass | `e5-1-back2`, `e5-1-reopened` |
| Celebration, out of full screen (back pressed before the winning tap): one back during the celebration: no effect, ends normally on the choice with the mark | pass | `e5-2b-start`, `e5-2b-after` |
| Second back closes the page (accepted); the file is reopened afterwards | pass | `e5-2b-second-back-closed` |
| First attempt of the same step: the back came after the celebration had ended (the choice was already showing), so not counted | void | `e5-2-celeb-before-back`, `e5-2-choice-with-mark` |
| Level choice: tap an empty spot (full screen), first back leaves full screen only | pass | `e5-3-after-tap`, `e5-3-back1` |
| Second back: nothing | pass | `e5-3-back2-nothing` |
| Third back closes the page (accepted) | pass | `e5-3-back3-closed` |
| Home never leaves Chrome while pinned | pass | `e5-home-while-pinned` |
| Celebration in full screen (the winning tap in full screen): back 1 leaves full screen only, back 2 during the celebration has no effect (level stays), back 3 (on the choice) closes the page | pass | `e5-4b-celeb-after-back1`, `e5-4b-celeb-after-back2`, `e5-4b-choice-after`, `e5-4b-back3-closed` |
| First attempt of the same step: the second back came after the celebration ended, so not counted | void | `e5-4-celeb-after-back1`, `e5-4-choice-after` |

### Back during the celebration, 12 repeats

Level 1, three moves in full screen, back (leaves full screen), the winning tap, wait D, back; no touch afterwards; screens read from the logger at 1, 3 and 6 s after the back. Screenshots at 3 s and 6 s (`e5-rep-try<n>-3s`, `-6s`).

| Try | D (s) | At back | 1 s | 3 s | 6 s | Result |
|---|---|---|---|---|---|---|
| 1 | 1.2 | level | level | choice | choice | ok |
| 2 | 1.4 | level | level | choice | choice | ok |
| 3 | 1.6 | level | choice | choice | choice | ok |
| 4 | 1.8 | level | choice | choice | choice | ok |
| 5 | 2.0 | level | choice | choice | choice | ok |
| 6 | 1.2 | level | level | choice | choice | ok |
| 7 | 1.4 | level | level | level | level | **freeze, see finding 1** |
| 8 | 1.6 | level | choice | choice | choice | ok (the card tap of this try found no card: try 7 had left the page on the level) |
| 9 | 1.8 | level | choice | choice | choice | ok |
| 10 | 2.0 | level | choice | choice | choice | ok |
| 11 | 1.5 | level | level | choice | choice | ok |
| 12 | 1.7 | level | choice | choice | choice | ok |

`data-error` was null at every sample, with no console messages and no exceptions.

## Findings

1. **One freeze in 12 (try 7), and it began before the back.** The svg hash stopped changing about 3.4 s before the second back, while a move animation was running: `data-screen` level, `data-busy` already absent, `visibilityState` visible, the picture frozen mid-move (`e5-rep-try7-6s`: a ladybug at the start of its dotted arc). The winning tap and the back had no visible effect (the taps of the try ended on an idle, unfinished game); the page stayed so for about 10 s, until the next touch of my script woke it (screen `choice` about 22 s after the back). No error, no console message. So the loop stopped with an animation unfinished, with the attribute cleared: that is the case the timer fallback of this build (it only runs while the loop is marked running) cannot see. Hypothesis, not confirmed: `frame(handle, t)` returned false (or `busy` came out false) while the move's animation was not over, so `looping` was reset and `data-busy` removed, and nothing woke it until a touch redrew. Rate in this run: 1 freeze in about 13 level plays, none after a back during a celebration.
2. **Reopening in the pinned state opens a card by accident.** `reopen` (Files, file, chooser, "Just once", re-pin) several times ended with the game on level 7: the last tap of my sequence landed on card 7 of the freshly opened game. Not a game defect (my script); noted because it happened repeatedly.
3. **Chrome's translate offer.** On the online AVD (E2), Chrome showed "Translate page? Portuguese to English" over the top of the level choice. A child could tap it. R-48-style settings do not cover it; the page `lang` is pt-BR, which is what triggers the offer when the browser's language is English. Offline (E1, E3 to E5) it never appeared.
4. Out of full screen the first touch always asks for full screen again, so "out of full screen, armed" states are reached only by the back key (as in increment 5).


## Run 2 (build bcd0eb1b)

Build SHA-256 `bcd0eb1b894566b32a71b97ba44cc7f975a9b239c31da8c858c6990b378c93b4` (the fix in `motion.js`: a flight whose start is still ahead counts as busy). The copy in the scratchpad and the file pushed to `/sdcard/Download/pentalfa.html` both hash to this value. Same device, Chrome 133 on Android 16, `pentalfa-probe`, airplane mode on (found on), headless, real `adb shell input` for every touch, DevTools read only. The page address is `content://com.android.providers.downloads.documents/document/raw%3A%2Fstorage%2Femulated%2F0%2FDownload%2Fpentalfa.html`. Screenshots are prefixed `r2-`.

### 1. E1 again, with undo twice and start over once in every level

Per level: two moves, undo, undo, replay move one, start over, then the full winning sequence. Level 2 has only two moves and wins on the second, so undo cannot be used twice there: one move, one undo, replay, start over, then the win. Level 1 to stuck follows. Every step was checked against `data-point` states read through DevTools.

| Level | after 2 moves | after undo 1 | after undo 2 | after start over | win | `data-error` |
|---|---|---|---|---|---|---|
| 1 | two points changed | one reverted | all buds | all buds | yes, back at the choice screen with a flower | none |
| 2 | (1 move) | all buds | n/a | all buds | yes | none |
| 3 | yes | yes | yes | all buds | yes | none |
| 4 | yes | yes | yes | all buds | yes | none |
| 5 | yes | yes | yes | all buds | yes | none |
| 6 | yes | yes | yes | all buds | yes | none |
| 7 | yes | yes | yes | all buds | yes | none |
| 8 | yes | yes | yes | all buds | yes | none |

Eight flowers on the choice screen at the end (`r2-e1-win-L1.png` to `r2-e1-win-L8.png`, taken after the celebration, so they show the choice screen). Level 1 to stuck: points 1, 2, 1, 0, 4, 3 leave three ladybugs and two buds with no move (`r2-e1-stuck.png`); undo takes one back (`r2-e1-stuck-undo-attn.png`), start over empties the board (`r2-e1-startover.png`), and the home control returns to the choice screen. No error, no freeze.

Note on method: my first attempt ran under zsh, where arrays start at 1, so the undo steps were skipped for levels 1 to 3; that attempt (and a first pass through level 2 that won before undo was possible) is void and was redone under bash. The results above are from the redo.

### 2. E5, back during the celebration, 16 tries, pinned

Task pinned with `am task lock`, logger on `data-screen`, `data-error`, `data-busy`, full screen, visibility and a hash of the svg, every 200 ms. Each try: level 1 won with the last tap, back to leave full screen, tap, wait D, second back, then screenshots at +3 s and +6 s.

| Try | D (s) | screen at back | at +1 s | at +3 s | at +6 s | choice appears after the back (ms) | busy at 6 s | freeze |
|---|---|---|---|---|---|---|---|---|
| 1 | 1.2 | level | level | choice | choice | 1307 | absent | none |
| 2 | 1.4 | level | level | choice | choice | 1181 | absent | none |
| 3 | 1.6 | level | choice | choice | choice | 982 | absent | none |
| 4 | 1.8 | level | choice | choice | choice | 685 | absent | none |
| 5 | 2.0 | level | choice | choice | choice | 549 | absent | none |
| 6 | 1.2 | level | level | choice | choice | 1113 | absent | none |
| 7 | 1.4 | level | level | choice | choice | 1158 | absent | none |
| 8 | 1.6 | level | choice | choice | choice | 916 | absent | none |
| 9 | 1.8 | level | choice | choice | choice | 721 | absent | none |
| 10 | 2.0 | level | choice | choice | choice | 387 | absent | none |
| 11 | 1.5 | level | level | choice | choice | 1020 | absent | none |
| 12 | 1.7 | level | choice | choice | choice | 646 | absent | none |
| 13 | 1.3 | level | level | choice | choice | 1068 | absent | none |
| 14 | 1.9 | level | choice | choice | choice | 528 | absent | none |
| 15 | 1.4 | level | level | choice | choice | 1193 | absent | none |
| 16 | 1.6 | level | choice | choice | choice | 930 | absent | none |

Freezes: **none in 16**. The picture at +3 s and +6 s is the choice screen in every try (all 32 screenshots `r2-e5-try1-3s.png` to `r2-e5-try16-6s.png` are byte-identical, so nothing is half drawn). In the windows from 5 s before to 7 s after each back there was no period where the hash stayed unchanged on the level screen with `data-busy` absent. No console message, no exception, `data-error` stayed empty. The back had no effect on the page, as the spec says.

### 3. Freeze hunt, level 8, 40 actions

Logger on the svg hash. Each action was sent 0.15 to 0.4 s after the previous `adb` command returned (random), mixing moves with 6 undos and 3 start overs (the script avoided the winning move). Each `adb input tap` itself takes some tenths of a second, so the real gap between landings was at least the nominal one; the whole run of 40 actions took 26 s. Result in the window of the hunt (129 samples at 200 ms, `data-busy` present in 127):

- Longest period with an unchanged hash: 0 samples in a row (the picture changed in every sample while the loop ran).
- Periods over 1 s with `data-busy` absent and a changing picture: none.
- `data-busy` present with an unchanged picture for more than 1 s: none.
- After the last action the board came to rest (`data-busy` absent, picture still for 12 s) in a fully drawn state (`r2-hunt-end.png`: ladybugs on points, no piece in flight).
- No console message, no exception, `data-error` empty.

An earlier attempt at the hunt (where my script sent no undo or start over because their coordinates were not found before a first move) is void and was repeated.

### Findings

None. No freeze, no error, no stall in E1, in 16 of 16 back-during-celebration tries, or in the 40-action hunt on build bcd0eb1b. For comparison, the earlier build 94f23f9c froze once in 12 tries and the one before in 2 of 5.

Limit: the nominal 0.15 to 0.4 s gap is the delay after each `adb` call, which itself adds latency, so I cannot claim a gap shorter than that was ever tested.

Settings restored as found (airplane mode 1, accelerometer_rotation 1, user_rotation 0, lock_to_app_enabled 1, volume 5, animation scales 0 and unset), task unpinned, `/sdcard/Download/pentalfa.html` removed, emulator stopped.
