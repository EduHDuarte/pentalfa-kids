# Requirements

Every requirement has a stable ID. IDs are never reused; a dropped requirement stays here,
marked retired. Each one says how someone who did not write it can check it.

**Where checks run.** *(Decided by the user, 2026-12-01: there will be no test on a school
tablet.)* Every check runs on this side, in three places:

- **desktop Chrome** (current), with DevTools device emulation, CPU throttling and the Rendering
  panel;
- **Chromium 74 on the desktop** — an official old build from the Chromium snapshot archive, the
  engine of the R-05 floor;
- **the Android emulator** — Android 16 (API 36, Play Store image, its stock Chrome), with the
  file copied to the device and opened from the Files app, as a teacher would (F-01, F-02).

Android 4.4 cannot be emulated on the machine that runs the checks (only Android 5.0 and later
run there — `docs/research/emulator-verification.md`, §1); it stays in the floor unverified
(R-05). Where a check below says "the emulator", it means the Android 16 one.

## Constraints

### Technology and distribution

*Decided by the user, 2026-11-30; confirmed after the research in
`docs/research/offline-single-html-on-tablets.md`, at the cost of dropping iPad (R-05).
Rejected: hosted PWA (`index.html` + `sw.js` on https, added to the Home Screen — the only
offline path that also works on iPad, but it needs hosting and a one-time online install per
tablet); native app (store accounts and per-device installs are out of proportion); HTML without
JavaScript (cannot validate moves or detect win and stuck).*

- **R-01 — One file.** The whole game is a single self-contained `.html` file. Scripts, styles,
  images, fonts and sounds are embedded in it.
  *Check:* copy only that file to the emulator's storage (`Download`), open it from the Files
  app in Chrome, and play every level; everything in this spec works. On the desktop, the
  DevTools network log shows no resource loaded but the file itself.
- **R-02 — Offline.** The game makes no network request, ever.
  *Check:* open it with the emulator in airplane mode and play every level; the browser's network
  log on the desktop shows no request other than loading the file itself.
- **R-03 — Nothing to install.** Playing needs only the tablet's stock browser. No app store,
  plugin, account or extension.
  *Check:* on a newly created emulator device (the equivalent of a factory reset), with no Google
  account and nothing installed, open the file in the stock Chrome and play.
- **R-04 — JavaScript is allowed** and required; no other runtime is.
  *Check:* code review — the file contains no reference to any external runtime or library
  fetched at load time (covered by R-02).

### Devices and orientation

*Decided by the user, 2026-11-30. Platforms first chosen as Android and iPad, then narrowed to
Android only once research showed a local `.html` file cannot run JavaScript on iPad (R-01).
The version floor was set after the user said the school's tablets are very old and low-end, from
`docs/research/old-android-chrome-baseline.md`. Rejected: iPad (see `scope.md`); a single
orientation (children rotate tablets); "the two most recent Chrome versions" (old tablets do not
get them); a Chrome 49 floor for never-updated tablets (fallbacks in many places for a case not
yet known to exist).*

- **R-05 — Platform floor: Android 4.4+ with Chrome 74+.** The game works on
  Android tablets from Android 4.4, in Chrome 74 or later. *(Decided by the user on the reviewer's question, 2026-11-30.)* Chrome 74 is the first Chrome for
  Android with every feature these requirements lean on natively, `prefers-reduced-motion`
  (R-38) being the newest. Android 4.4 can run up to Chrome 81 and Android 5.0 up to Chrome 95
  (research doc, §1), so including 4.4 costs nothing.
  *Final, not provisional (decided by the user, 2026-12-01):* nobody will read a school tablet's
  Chrome version; a tablet below Chrome 74 is outside the target, and the game makes no fallback
  for it. Android 4.4 stays in the floor although it cannot be verified here (see *Where checks
  run*): what the game depends on is Chrome's engine, which Chromium 74 covers. On Android 4.4,
  which has no Files app of its own, the way to open the file is in F-01 and is untested.
  *Check:* (1) play every level end to end in Chromium 74 on the desktop, at the R-06 viewports;
  (2) a static check of the built file — a syntax and API compatibility check targeting Chrome 74,
  whose tool is chosen in stage 5 — finds nothing newer than Chrome 74; (3) play every level in the emulator's stock Chrome, opened from the Files
  app.
- **R-06 — Screen size.** Every requirement holds on any tablet whose viewport is at least
  **960×600 CSS px** in landscape (600×960 in portrait), whatever its physical size — 7″ tablets
  included. *(Decided by the user on the reviewer's question, 2026-11-30.)* The floor sits at or below the smaller reference devices: an 8″ Android tablet at 1280×800 device
  px and a device pixel ratio of about 1.33 gives about 960×600 CSS px; 7″ 1024×600 tablets at
  a ratio of 1 give 1024×600 (`docs/research/old-android-chrome-baseline.md`, §4). When full
  screen is not granted (R-42), the browser and system bars leave about **960×470** in landscape;
  every requirement must still hold there.
  *Check:* run the game in a browser at exactly 960×600, 600×960 and 960×470 and verify every
  screen.
- **R-07 — Both orientations.** The game is fully playable in portrait and in landscape. Rotating
  the tablet at any moment changes the layout only: no move, level, mark or other state is lost
  or altered.
  *Check:* rotate the emulator in the middle of a level, during the win celebration and on every
  other screen; the state before and after is identical.
- **R-08 — retired.** (Briefly drafted as "phones are not a target" before the user had decided
  it. The user has since decided phones are out: `scope.md`.)

## Play

### The move gesture

*Decided by the user, 2026-11-30. Rejected: one tap on the destination with the origin chosen by
the game (simplest, but hides the "place, then move" of the challenge); dragging along the line
(fine-motor demands too high at 4); accepting both tap and drag.*

- **R-09 — Two-step move.** The child performs a move in two steps, as in the challenge
  (`rules.md`): first chooses the piece's starting point, then moves it to the destination. A
  move is complete only when the second step is done; only then does the state change.
  *Check:* on any level, perform the first step alone and verify no point became occupied;
  perform the second step and verify exactly the destination became occupied.

*Decided by the user, 2026-11-30 (option "free point first", with the cancel, change and
no-exit rules as recommended). Rejected: touching a piece in the reserve first (a third target
that changes nothing — all pieces are equal); dragging from the reserve.*

- **R-10 — First touch: a free point.** The first step is touching a free point; the piece is
  placed there (the *chosen origin*). The second step is touching a free point that the chosen
  origin can reach under the level's rule (`rules.md`); the piece travels along the line to it.
  The reserve (`CONTEXT.md`) is never touched to play. The piece visibly leaves the reserve at
  the first step and sits on the chosen origin; the second step only moves it. *(Decided by the user on the reviewer's question, 2026-11-30.)*
  *Check:* touch a free point with a free reachable point: a piece appears on it and the reserve
  shows one piece fewer; touch a reachable free point: the piece travels there along the line
  and the reserve does not change again.
- **R-11 — Cancel.** Touching the chosen origin again returns the piece to the reserve; the
  state is unchanged.
  *Check:* choose an origin, touch it again; the board and the reserve are as before the first
  touch.
- **R-12 — Change.** With an origin chosen, touching another free point that is not reachable
  from it makes that point the chosen origin instead (subject to R-13).
  *Check:* choose an origin, touch a non-reachable free point that has a free reachable point;
  the piece is now on the new point, and the first point is free.
- **R-13 — No-exit origin.** Touching a free point that reaches no free point selects nothing;
  the game gives the "not here" response (R-43) and keeps any previous choice as it was.
  *Check:* on a state where some free point has no free reachable point, touch it; nothing is
  placed and the "not here" response plays.
- **R-43 — "Not here".** Every touch on the board that changes nothing — a free point that
  reaches no free point (R-13) or an occupied point, at either step — makes the touched point
  shake gently and plays the "not here" sound (R-23). The
  state and any chosen origin are unchanged. Touching another free point with an origin chosen
  is a change (R-12), not a "not here".
  Touches away from any point and any control are ignored, with no response *(confirmed by the
  user, 2026-11-30)*.
  *Check:* touch an occupied point: it shakes, the sound plays, nothing else changes. Choose an
  origin and touch an occupied point: same, and the origin stays chosen. Touch the background:
  nothing happens.
  *(Decided by the user, 2026-11-30. Rejected: shake without sound — a quick toucher may not see
  it; no response — children then press harder.)*

### Choosing a level

*Decided by the user, 2026-11-30. Rejected: unlock in sequence (with the line as level 1, the
hardest small board would wall off the easiest one, the triangle); a sequence that moves on
without a win (one more choice to make, wordlessly, at the moment of losing).*

- **R-14 — Free choice.** All eight levels of `levels.md` are offered at all times, in the order
  of `levels.md`, each shown as a picture of its board, and any of them can be started with one
  touch. No level is locked.
  *Check:* on a fresh start, touch each of the eight level pictures in turn; each opens its board.
- **R-15 — Recognisable without reading.** Each level is identified by the drawing of its board,
  not by a number or a word.
  *Check:* an adult who has not seen the game, shown the eight pictures in the level choice and
  then the eight boards in random order, matches each board to its picture.

### Progress

*Decided by the user, 2026-11-30. Rejected: marks persisted when the browser allows it (would
behave differently from tablet to tablet; research found, with medium confidence and untested on
a device, that a local file opened from the Files app in Chrome has no web storage —
`docs/research/offline-single-html-on-tablets.md`, §4); no marks at all (loses the "I did this one" that motivates at this age).*

- **R-16 — Win marks, this session only.** A level that has been won during the current session
  shows a mark on its picture in the level choice. Marks are cleared by the reset (R-18) and by reloading or reopening the file.
  *Check:* win a level, return to the level choice: its picture is marked and the others are
  not. Reload the page: no picture is marked.
- **R-17 — Nothing is stored.** The game writes nothing to any browser storage (`localStorage`,
  `sessionStorage`, IndexedDB, cookies). Reloading or reopening the file always starts the
  same way: level choice, no marks, no level in progress.
  *Check:* play and win several levels, then inspect the browser's storage for the page (desktop
  Chrome DevTools, Application tab): it is empty. Reload: the start is identical to the first
  open.

### Reset for the next child

*Decided by the user, 2026-11-30. Rejected: a one-touch button (children press it to see what
happens, wiping marks mid-session); touching two opposite corners at once (hard to discover and
to remember); no button, reload as reset (needs browser know-how, and the user asked for a
button).*

- **R-18 — Hold to reset.** The level choice has a discreet reset control, away from the level
  pictures. Holding a finger on it for **3 seconds** fills a circular progress indicator; when it
  completes, every win mark (R-16) is cleared and the game is as on first open (R-17). Lifting
  the finger earlier cancels: nothing changes and the indicator empties.
  *Check:* hold for 2 s and lift — the marks are unchanged. Hold for 3 s — the indicator completes and
  all marks are gone. A single tap does nothing.
- **R-19 — Reset only from the level choice.** No reset control appears while a level is being
  played.
  *Check:* inspect every in-level state; none shows the reset control.

### Losing, undo and restart

*Decided by the user, 2026-11-30. The child can lose. Rejected: restart only (simpler, one
arrow instead of two, and on the big boards undo is used almost like restart — `levels.md`,
*How deep a loss goes*); preventing losses (removes the puzzle); restarting automatically when
stuck (the child could not start over on noticing a mistake).*

- **R-20 — Undo, unlimited.** During a level, outside the celebration (R-27), an undo control is
  available while at least one move has been made, including when stuck. Each use takes back the last move: its
  destination becomes free and the reserve gains one piece. It can be used repeatedly back to
  the empty board. If an origin is chosen (R-10) when undo is used, undo only cancels that choice
  (as R-11). *(Confirmed by the user, 2026-11-30.)*
  *Check:* make three moves, undo three times: the board is empty and the reserve full; the
  undo control is then unavailable. Get stuck, undo once: the last destination is free again.
  (Before the first move only the chosen origin can be undone, by touching it again — R-11.)
- **R-21 — Start over.** During a level, outside the celebration (R-27), a start-over control is
  available while at least one move has been made. One touch empties the board, clears any
  chosen origin and fills the reserve.
  *Check:* make some moves, touch start over: board empty, reserve full.
- **R-22 — Undo and start over are told apart without words.** *(Inferred, confirmed by the
  user, 2026-11-30.)* The two controls differ in shape,
  not only in colour or the direction of an arrow, so that a child who cannot read can tell them
  apart. *(How is decided in stage 3; this requirement is what stage 3 must meet.)*
  *Check:* `visual-critic`, shown screenshots of a level with both controls and told nothing
  about them, tells which one takes back one move and which empties the board, and judges the
  two distinct in shape.

### Sound and words

*Decided by the user, 2026-11-30. Rejected: no sound (loses the strongest channel at this age);
recorded pt-BR narration (needs a voice recording, and 20 tablets speaking in one classroom
become noise); the browser's synthesized voice (pt-BR offline voice not guaranteed on Android).*

- **R-23 — Sound effects for events.** Short, mutually distinct sound effects mark at least:
  a completed move, a "not here" touch (R-43), getting stuck, and a win. They are embedded in
  the file (R-01).
  *Check:* trigger each event; each plays its own sound, and a listener who hears them in
  random order can tell which event each is.
- **R-24 — No speech, no in-game mute.** The game never speaks. It has no sound or mute control;
  loudness is the tablet's volume.
  *Check:* play every level with sound on: no spoken word is heard; no screen has a sound
  control. With the emulator's media volume at zero, the game is silent and fully playable.
- **R-25 — No words to read.** *(Inferred, confirmed by the user, 2026-11-30.)* No word, letter or digit appears anywhere the child plays or
  chooses. Everything the child must understand — including how to make a move (R-09, R-10) —
  is shown by pictures and animation: the move animation (R-10), the lit destinations (R-29) and
  the hint (R-30). There is no automatic demonstration of a move. *(Decided by the user on the reviewer's question, 2026-11-30.)* *(The page `<title>`, which children do not see in play,
  is pt-BR — R-39.)*
  *Check:* screenshot every screen and state: none contains a letter or digit. `visual-critic`,
  shown the first level and the move animation with no explanation, can describe how to make a
  move.

### Stuck, win and leaving a level

*Decided by the user, 2026-11-30. Rejected for stuck: an overlay over the board (hides where
the child got stuck, and a new screen after a mistake reads as "I lost"). Rejected for win: a
choice between "next" and "back" (two wordless choices at the moment of excitement; with free
choice "next" is only a shortcut); starting the next level automatically (the child never sees
the mark and does not choose).*

- **R-26 — Stuck stays on the board.** When the state becomes stuck (`rules.md`), the stuck sound
  plays (R-23), the free points left are briefly highlighted as unreachable, and the undo and
  start-over controls (R-20, R-21) draw attention until one of them, or the back control, is
  used. No overlay covers the board. How long the highlight lasts and how attention is drawn
  are set in stage 3.
  *Check:* reach a stuck state on level 1, the line (occupy the middle point, then the end point on one side, then the point next to the middle on the other side): the
  board stays fully visible, the free points are highlighted, undo and start over draw
  attention, and both work.
- **R-27 — Win: celebrate, then back to the choice.** When the state becomes a win, a
  celebration plays on the board itself with the win sound (R-23) for at most 3 seconds; then
  the game returns by itself to the level choice, where the new mark (R-16) appears with an
  animation on that level's picture; if the level was already marked, its mark plays the same
  animation again *(decided by the user in stage 2, 2026-11-30)*. No input is needed or offered during the celebration: no
  in-level control (R-20, R-21, R-28, R-30) is shown and touches have no effect — back included. *(Decided by the user on the reviewer's question, 2026-11-30.)*
  *Check:* win any level: the celebration plays on the board and lasts no more than 3 s (timed
  on a screen recording), then the level choice appears with that level's mark appearing;
  touches during the celebration have no effect.
- **R-28 — Back to the level choice.** During a level, outside the celebration (R-27), a back
  control is always available; one touch returns to the level choice. The level's moves are discarded. *(Confirmed by the user, 2026-11-30.)*
  *Check:* make some moves, touch back: the level choice appears; reopen the same level: it is
  empty.

### Showing where a piece can go

*Decided by the user, 2026-11-30. Rejected: no highlight (the jump rule, new at level 8, is
nearly undiscoverable by trial at 5 years old, and would mean repeated "not here"); highlight
only on early levels or early moves (one more rule, and it would leave the jump board without
it).*

- **R-29 — Reachable destinations light up.** While an origin is chosen (R-10), every free point
  reachable from it under the level's rule is highlighted, and no other point is. The highlight
  ends when the move is made, cancelled (R-11) or changed (R-12, then the new origin's
  destinations light up). It shows only which moves are *allowed*, never which are good.
  *Check:* on level 8 choose an origin: exactly the free points two steps away along a line —
  over one point — light up (`rules.md`, jump rule). On level 1 choose the second point of the line with both
  neighbours free: exactly those two light up.

### Hint

*Decided by the user, 2026-11-30. Rejected: no hint (on the 8- and 10-point boards a random
player wins 1.3% and 0.1% of games, and a loss is 4–6 moves deep — `levels.md`); an automatic
hint after inactivity (interrupts a child who is thinking); warning as soon as a move dooms the
board (removes the discovery of one's own mistake).*

- **R-30 — Hint on request.** During a level, a hint control is available whenever the state is
  not a win. When the state can still be won, one touch shows, by making them pulse,
  one origin and one destination such that the move keeps a win reachable. (Doomed and stuck
  states: R-31.) When several moves would do, any of them may be shown, and asking again in the
  same state may show a different one. The hint ends at the child's next touch anywhere, and
  that touch then acts as it normally would (e.g. choosing a point). *(Decided by the user on the reviewer's question, 2026-11-30.)*
  One exception: touching the hinted origin chooses it (R-10) and the hinted destination keeps
  pulsing, told apart from the other lit destinations (R-29), until the move is made; any other
  touch ends it and acts as it normally would. *(Decided by the user in stage 2, 2026-11-30:
  without it, the good destination is lost among the lit ones — on level 8, for 120 of the 450
  (winnable state, origin) pairs some lit destinations are good and some are not.)*
  With an origin already chosen, the hint shows a good destination for that origin; if that
  origin has none, it makes the chosen origin pulse, as a sign to touch it again and cancel
  (R-11). *(Decided by the user on the reviewer's question, 2026-11-30.)*
  *Check:* on every level, from the empty board and from several states reached by play, ask for
  a hint and make exactly that move; the resulting state can still be won (verify with
  `tools/boards.py`'s `can_win`). Following hints alone, from the empty board, wins every level.
  After touching the hinted origin, the hinted destination is still pulsing and is told apart
  from the other lit destinations; touching any other point instead ends the hint.
- **R-31 — Hint when the mistake is behind.** When the state is doomed or stuck, the hint makes
  the undo control (R-20) pulse instead. Asked again after an undo, it points at undo again
  for as long as the state cannot be won, and at a good move once it can.
  *Check:* reach a doomed state (e.g. level 1, the line: occupy the middle point first) and ask
  for a hint: undo pulses. Undo, ask again: a good move pulses.

## Performance on weak hardware

*Decided by the user, 2026-11-30. Rejected: "keep it light" without numbers (not checkable); a
tighter budget such as 60 fps and 300 KB (could cost the animations that teach the rule, R-25,
without knowing the device).*

Every check below runs in desktop Chrome with DevTools CPU throttling at **6×** ("low-end
mobile"), at 960×600. That throttled desktop is the stand-in for a weak tablet, and the final
measure: there is no school tablet to repeat it on *(decided by the user, 2026-12-01)*. The
emulator is not used for timing (its speed says nothing about a real tablet's).

- **R-44 — Touch response ≤ 100 ms.** The visible reaction to any touch on a point or control
  (piece placed, shake, destinations lit, control pressed) starts within 100 ms of the touch.
  *Check:* a DevTools Performance recording of 20 touches on each level: input-to-next-paint is
  ≤ 100 ms for each.
- **R-45 — Animations ≥ 30 fps, never in the way.** Animations run at 30 frames per second or
  more. The game state never waits on an animation: a dropped or skipped frame changes how a
  move looks, never what it does.
  *Check:* record the move, hint and celebration animations; frame rate ≥ 30 fps. With
  animations made to stutter (heavier throttling), play a level to a win: every move is applied
  correctly.
- **R-46 — File ≤ 1 MB.** The single file (R-01), sounds included, is at most 1 MB.
  *Check:* the file's size on disk.
- **R-47 — Ready in ≤ 3 s.** The level choice is shown and accepts touches within 3 s of
  opening the file.
  *Check:* a DevTools Performance recording of a cold load: first touch accepted by 3 s.

## Look

### Themes

*Decided by the user, 2026-11-30: one theme (rejected then: 2–3 themes the child switches —
multiplied art, one more control, and a choice that passes to the next child; one fixed theme per
level). Changed by the user on 2026-12-16: two themes, picked by picture on the level choice. The
pick is not stored: like the marks it lasts the session, and a reload starts in the garden.*

- **R-32 — Two themes, picked by picture.** *(Changed by the user, 2026-12-16; it was "One
  theme", with no control to change the look.)* The game has two visual themes — ladybugs in a
  garden, and frogs on the giant water lilies of a river — each with its own pieces, points,
  lines, reserve and background; the rules, controls, sounds and celebration are the same. The
  level choice has two picture buttons, one per theme, the chosen one ringed; the choice holds
  for the session and opens nothing. Inside a level there is no control to change the look.
  *Check:* the level choice offers exactly the two theme buttons; touching one redraws every
  screen in that theme (touching the one already chosen does nothing); every level of a theme uses the same pieces and points.

## Robustness to small hands

*Decided by the user, 2026-11-30 (all four items as proposed).*

- **R-40 — One finger counts.** While one finger is on the screen, any other touch is ignored
  (resting palms, second fingers).
  *Check:* rest a palm on the screen edge and play with the other hand; with one finger down,
  tap a point with another: only the first finger's action happens.
- **R-41 — Browser gestures are disabled over the game.** Pull-to-refresh, pinch and double-tap
  zoom, the long-press menu and text selection do not happen anywhere in the game. Holding the
  reset control (R-18) still works.
  *Check:* in the emulator, opened from the Files app, try each gesture on every screen
  (pull-to-refresh by a downward swipe from the top of the page, `adb shell input swipe`; pinch
  with the emulator window's two-finger input, Ctrl/Cmd held while dragging; double tap, two
  `adb shell input tap` in quick succession; long press, `adb shell input swipe x y x y 1000`): the page neither reloads, zooms, selects nor shows a
  menu.
- **R-42 — Full screen on touch.** Every touch on the game while it is not in full screen —
  the first one after opening, and any after the child has left full screen — asks the browser
  for full screen (Fullscreen API), and also acts as it normally would (a touch on a level
  picture opens the level). The touch acts when the finger lands; the request is made when that
  finger lifts, because browsers grant full screen only from a lift: `touchend`, or `pointerup`
  for a non-mouse pointer, is an *activation triggering input event* and `touchstart` is not
  (HTML Standard, §6.4.2; MDN, *User activation*; read 2026-11-30). Whether to ask is judged at
  the lift: a finger that lifts while the game is loading, or at any time from the winning move
  to the end of the celebration (R-27) — the winning piece's travel included — does not ask,
  wherever it landed; nor does a touch that is ignored (R-40) or that the browser
  cancels *(decided by the user in stage 2, 2026-11-30)*. If the browser refuses, or
  the child leaves full screen, the game works exactly the same. *(Re-asking and acting on the same touch decided by the user in
  stage 2, 2026-11-30. Rejected: only the first touch after opening asks — once left, full
  screen would not come back until the file is reopened; a first touch that only asks — a touch
  with no visible effect reads as broken.)*
  *Check:* in the emulator, open the file from the Files app and touch a level picture once: the
  address bar disappears and the level opens. Leave full screen with a system gesture: play
  continues unchanged; touch again: full screen returns and the touch acts. In Chromium 74 on the
  desktop, the same touches (DevTools touch emulation) ask for full screen at the lift. *(Chrome
  grants full screen to a page opened from the Files app: emulator probe, 2026-12-01 — Open
  questions, item 2.)*
- **R-48 — Staying in the game is the teacher's setup.** The game does not try to keep the child
  from leaving with the system home button, and absorbs the back button only as far as the
  browser lets it (one press per touch, below); keeping the child inside is left to
  Android's app pinning, set up by the teacher as described in `product.md`, *Preparing the
  tablets*. App pinning exists from Android 5.0
  ([Android 5.0 API overview](https://developer.android.com/about/versions/android-5.0)); on
  Android 4.4 tablets (allowed by R-05) the child cannot be kept inside the game, and that is
  accepted. *(Decided by the user on the reviewer's question, 2026-11-30.)*
  Inside a level, outside the celebration (R-27), the system back button does what the back
  control does (R-28): it returns to the level choice and discards the level's moves. During the
  celebration (R-27) the game absorbs it: the press has no effect, like any touch then
  *(decided by the user in stage 2, 2026-11-30: a stray press at the moment of the win should
  not throw the child out)*. On the level choice the game also absorbs it: the press has no
  effect. *(Decided by the user, 2026-12-01, reversing stage 2's "on the level choice the game
  does not handle it": the emulator probe showed that a back press on the level choice closes the
  game's page even with Chrome pinned, leaving the child on a blank Chrome page that only an adult
  can recover — `docs/research/device-probe/README.md`. Rejected: keeping stage 2's rule; absorbing
  only inside a level.)*
  The browser lets a page absorb a back press only with a history entry made while handling a
  touch: one made otherwise is skipped, and the press leaves the page (probe, case c). The game
  makes that entry at the **lift** of a touch, the same moment R-42 asks for full screen, because
  that is when the browser counts the touch as the user's (R-42's sources); the touch itself still
  acts where it lands. The game is then *armed* (`CONTEXT.md`). So the game absorbs **one press
  per touch**: every touch that is not ignored (R-40) re-arms it, and a press that finds it unarmed —
  before the first touch after the file is opened, a second press with no touch in between, or a
  second press during the celebration, when touches do nothing — goes to the browser, which closes
  the page; this is accepted. The one exception is a history entry left behind by a reload, which
  is not one the game made: the game starts on the level choice, unarmed, and ignores that entry,
  and a press that reaches it does nothing — the screen stays as it is, and the page does not close.
  In full screen the first press only leaves full screen and never
  reaches the game (probe, case b); the next press is handled as above. The home button and
  Android's unpinning are untouched: the game blocks nothing the teacher uses. *(Rejected in stage
  2, still: leaving the system back to the browser everywhere — a stray press mid-level would
  leave the game and need an adult to reopen it.)*
  *Check:* in the emulator, pin Chrome with the game open (`product.md`, step 2; or
  `adb shell settings put secure lock_to_app_enabled 1`, then `adb shell am task lock <Chrome's
  task id>`): the home button does not leave Chrome, and no back press below leaves Chrome either
  (only the game's page may close, in the unarmed case). Out of full screen, press the system back
  button (the emulator's, or `adb shell input keyevent 4`) after full taps (finger down and up):
  make some moves on a level and press it once: the level choice appears; reopen the level: it is
  empty. Win a level and press it once during the celebration: no effect, the celebration ends
  normally; a second press then closes the page (accepted). On the level choice, tap an empty spot
  and press it once: nothing changes; press again without tapping: the page closes (accepted). In
  full screen, the first press in each case only leaves full screen. *(The armed press on the level
  choice is inferred from the probe's level case, not probed itself; this check is where it is
  first seen.)* Reload the page and press the system back button without tapping: nothing changes
  and the page stays open.

## Accessibility floor

*Decided by the user, 2026-11-30 (all seven items as proposed). Keyboard and screen-reader play
are out — `scope.md`.*

- **R-33 — Touch targets ≥ 80 CSS px.** Every control has a touch target of at least 80×80 CSS px
  (about 12.7 mm on an Android tablet, where 1 CSS px ≈ 1 dp). Every point's touch target is the
  part of the board closer to that point than to any other point, within a maximum radius set in
  stage 3; it always contains a circle of at least 80 CSS px diameter centred on the point, so a
  finger landing between two points counts for the nearer one. No two targets overlap.
  *(Point targets as nearest-point regions decided by the user in stage 3, 2026-11-30: 80×80
  squares aligned to the screen overlap on the classic pentalfa at 960×470 — two neighbouring
  points 92.8 px apart are only 75 px apart horizontally and 54 px vertically, and keeping such
  squares apart needs a board 478 px tall with no margin. Rejected: circles of 80 px with dead
  space between them — less forgiving of a small hand; keeping squares — level 8 would not fit
  without full screen.)*
  Feasibility: on the tightest board, the classic pentalfa, the two closest points are 0.449 ×
  the star's circumradius apart, and the star's points span 1.809 × that radius in height
  (computed from the pentagram's geometry, 2026-11-30). In the 470 px viewport without full
  screen (R-06), keeping half a target (40 px) and an 8 px margin above and below, the points can
  span 374 px: radius 206.7 px, closest points 92.8 px apart, above 80. Stage 3 confirms it with
  the real layout.
  *Check:* at 960×600, 600×960 and 960×470, measure in the browser every control's hit area
  (≥ 80×80 CSS px) and every point's (contains an 80 px circle centred on the point); no hit area
  overlaps another.
- **R-34 — Non-text contrast ≥ 3:1.** Free point, piece, line and background are each at least
  3:1 against what they sit on, and so are controls (WCAG 2.2, SC 1.4.11).
  *Check:* measure the colours with a contrast checker.
- **R-35 — Never colour alone.** Free, occupied, chosen origin (R-10), reachable destination
  (R-29), hint (R-30, R-31), "not here" (R-43) and stuck (R-26) are told apart by shape or motion
  as well as colour. The chosen origin must read differently from an occupied point, since
  touching it again is the only way back before the first move (R-11); a hint that shows a move
  must make clear which of its two points is touched first. *(Chosen origin and hint order added
  by the user in stage 3, 2026-11-30.)*
  *Check:* view every state in greyscale (and with a deuteranopia simulation): each is still
  distinguishable, the chosen origin from every occupied point included. `visual-critic`, shown a
  `hint-move` screenshot and told nothing, says which point is touched first.
- **R-36 — No time pressure.** No timer, time limit, timeout or automatic advance. The only wait
  is the win celebration (R-27). Animations that draw attention (R-26, R-30, R-31) may keep
  playing; nothing else happens on its own.
  *Check:* leave any state untouched for 5 minutes: the state, the screen shown and the chosen
  origin are unchanged.
- **R-37 — No flashing.** Nothing flashes more than 3 times per second (WCAG 2.2, SC 2.3.1),
  the celebration included.
  *Check:* record the screen during every animation and count luminance flashes per second.
- **R-38 — Reduced motion.** When the tablet asks for reduced motion (`prefers-reduced-motion:
  reduce`), animations are shortened and simplified, but a move still shows where the piece came
  from and where it went (it teaches the rule — R-25).
  *Check:* in desktop Chrome DevTools, emulate `prefers-reduced-motion: reduce` (Rendering
  panel); and in the emulator, enable "remove animations" in Android's accessibility settings.
  In both, moves still show origin and destination and the celebration
  has no large movement.
- **R-39 — Page language, title and no translation.** The page declares `lang="pt-BR"` and has a pt-BR
  `<title>` — the only visible text of the game, shown only in the browser's tab list:
  "Pentalfa". *(Decided by the user on the reviewer's question, 2026-11-30.)* The page also
  declares that it is not to be translated (`translate="no"` on the `<html>` element, and Chrome's
  `<meta name="google" content="notranslate">`), so a browser set to another language offers no
  translation bar over the game, which a child could touch. *(Decided by the user, 2026-12-09,
  after the emulator showed Chrome's "translate this page" bar over the level choice.)*
  *Check:* inspect the HTML; in the emulator, with Chrome's language set to English and online,
  open the file: no translation bar.

## Open questions

*(none)* — the three items deferred to a school-tablet test were closed by the user on
2026-12-01, when it was decided there would be no such test:

1. **Chrome version:** not read; R-05's floor is final (Chrome 74+), and a tablet below it is
   outside the target.
2. **Full screen from the Files app:** probed in the emulator (Android 16, Chrome 133,
   `docs/research/device-probe/README.md`): granted at the first touch's lift, left by the back
   button, granted again at the next touch. So full screen is the common case (R-06: 960×600 and
   larger). Android shows a one-time "full screen" notice on each device, dismissed by the teacher
   while preparing the tablet (`product.md`, step 1).
3. **System back button:** probed in the same emulator. Inside a level in full screen the first
   press only leaves full screen; on the level choice a press closes the page, pinned or not;
   absorbing a press with a history entry made outside a touch fails. R-48 was changed in
   consequence (above).
