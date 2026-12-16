# Product

Pentalfa Kids is the Pentalfa puzzle (`docs/Pentalfa.pdf`) as a tablet game for Brazilian
children aged 4–6 who cannot read yet. Rules are in `rules.md`, boards in `levels.md`,
requirements in `requirements.md`, exclusions in `scope.md`.

## Who plays, who sets it up, where

*Decided by the user, 2026-11-30.*

- **Setting: school.** The game is used at a school, most likely on **shared tablets**: one
  child plays, then hands the tablet to a classmate.
- **Who sets it up:** a teacher (an adult who can read) opens the game. From then on the child
  plays without needing to read anything.
- **No accounts, no profiles.** Nobody signs in and nobody picks who is playing.
- **Reset for the next child.** Because the tablet passes between children, the game offers a
  way to start over from scratch, so the next classmate begins fresh. How it is triggered, and
  by whom, is in `requirements.md`.

*Rejected:* home use on the family's own tablet (the user's setting is school); per-child
profiles (a 4–6 year old cannot choose a profile by name, and profiles were not wanted).

## Preparing the tablets

What the teacher does outside of play — steps 1–2 once per tablet, step 3 between children:

1. Copy the game file to the tablet and open it from the Files app **in Chrome** (R-01). If
   Android asks which app to use, choose Chrome: the built-in "HTML Viewer" app has JavaScript
   turned off and shows the game as a dead page
   (`docs/research/old-android-chrome-baseline.md`, §3). On Android 4.4, which has no Files app
   of its own, open it with the tablet's file manager, or type its address in Chrome
   (`file:///sdcard/Download/` followed by the file's name) — untested, since Android 4.4 cannot
   be checked here (`requirements.md`, *Where checks run*). If the game does not run, the
   tablet's Chrome is below 74 and the tablet is outside the target (R-05). Then touch an empty
   spot of the level choice once; if Android shows a notice about full screen (it does the first
   time on the emulated Android 16; other versions may differ), dismiss it (R-42;
   `docs/research/device-probe/README.md`).
2. Turn on **app pinning** (Android: *Settings › Security › App pinning*, wording varies by
   brand) and pin Chrome with the game open, so the child cannot leave Chrome with the system back or
   home buttons. A back press can still end the game's page (R-48: only one press per touch is
   absorbed); Chrome stays pinned, and the teacher unpins it and reopens the file (F-11). App
   pinning exists from Android 5.0; on Android 4.4 tablets this step is not
   possible and the child can leave the game. The game cannot do this itself (R-48; Android app pinning,
   `docs/research/offline-single-html-on-tablets.md`, §5).
3. Between children, hold the reset control on the level choice for 3 seconds (R-18).

## How we will know it works

*Decided by the user, 2026-11-30: there will be no test with real children and no acceptance
criteria based on one. Rejected: an observation test with fixed criteria (5 children, 4 of 5
meeting each criterion); an informal test by the teacher.*

The game is judged only by:

- every requirement's own *Check* in `requirements.md`, run by someone who did not build it;
- `spec-reviewer` on each stage and on the build, against these specs;
- `visual-critic` on the stage-3 mockups and on the built game, standing in for a first-time
  viewer who cannot read.

Known consequence, accepted: nothing in the specs verifies that 4–6 year olds actually
understand the game; requirements that depend on that (R-22, R-25, R-29) are checked by proxy.
See `scope.md`.

## How long a session lasts

*Decided by the user on the reviewer's question, 2026-11-30.* No limit and no session timer
(R-36): the teacher decides when the tablet passes to the next child.

## Open questions

*(none)*
