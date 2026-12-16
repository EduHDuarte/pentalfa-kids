# Verifying the game without a tablet: Android emulator and old Chrome on Apple Silicon

Date: 2026-12-01. Nothing was downloaded or installed. Repository metadata (SDK repository XML,
Chromium snapshot bucket listing) was read over HTTP and not saved.

Confidence labels: HIGH = read directly in a primary source or a primary metadata feed;
MEDIUM = primary source plus my inference; LOW = secondary or no source found.

## 1. Which system images run on an Apple Silicon Mac

- **Only arm64-v8a images get VM acceleration on Apple Silicon.** Google's table: ARM64 hosts need
  "arm64-v8a system images for Android 5.0 (API level 21) and higher". Apple silicon is a listed
  supported processor (macOS uses Hypervisor.Framework). Confidence: HIGH.
  https://developer.android.com/studio/run/emulator-acceleration
- `-accel`: "Accelerated emulation requires a system image that matches the host CPU architecture."
  Software mode (`-accel off`) is "not supported and is very slow" and needs the env var
  `ANDROID_I_WANT_MY_TCG=yes`. Confidence: HIGH.
  https://developer.android.com/studio/run/emulator-commandline
- **Lowest arm64-v8a image in the SDK repository feed** (read from
  `https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml`, 2026-12-01):
  - `google_apis` arm64-v8a: **API 21**, 22, 23, 24, 25, 26, 27, 28, ... up to 37.x.
  - `google_apis_playstore` arm64-v8a: **API 28** and up only (no arm64 Play Store image for 21-27).
  - There is no API 19 arm64-v8a image. API 19 exists only as `armeabi-v7a` and `x86` (google_apis).
  - Confidence: HIGH (primary feed). Whether each image boots cleanly on M-series is not documented.
- **API 19 (4.4): not runnable accelerated on Apple Silicon.** Its images are 32-bit ARM v7 or x86,
  neither matches the host. Only unsupported, very slow software emulation remains (and I found no
  source saying armeabi-v7a boots on the current emulator). Confidence: MEDIUM.
- **API 21 (5.0): yes**, `system-images;android-21;google_apis;arm64-v8a`. A community report says an
  API 23 image booted on an M1 (LOW; secondary):
  https://issuetracker.google.com/issues/243456582
- **x86 / x86_64 on Apple Silicon:** no hardware acceleration; the docs only offer the unsupported
  TCG path above. armeabi-v7a: same, and 32-bit-only images are not in the accelerated table.
  Confidence: MEDIUM.
- Side note: `-sdcard` "will not work on Mac with Apple Silicon" (same commandline page). Use
  `adb push` to `/sdcard/Download` instead.

## 2. Chrome inside emulator images

- Emulator images ship with an older, preinstalled Chrome, and the officially described way to update
  it is Google Play (a `google_apis_playstore` image, which only exists for arm64 from API 28).
  https://nightwatchjs.org/guide/mobile-web-testing/upgrade-chrome-on-emulator.html (secondary;
  tooling vendor). Confidence: MEDIUM.
- **I found no primary source stating the exact Chrome version on API 24/26/28 images.** Read it on
  the device: `adb shell dumpsys package com.android.chrome | grep versionName`. Confidence: none
  (unanswered from sources).
- **Chrome 74 for Android from an official Google source: not found.** Google Play only serves the
  current version (and Play Store images update it). Google's Chrome for Testing starts at
  113.0.5672.0 (checked in
  `https://googlechromelabs.github.io/chrome-for-testing/known-good-versions-with-downloads.json`),
  and is desktop only. Chromium's own page says Google "doesn't offer old Chrome versions"
  (https://www.chromium.org/getting-involved/download-chromium/). Old Android Chrome APKs exist only
  on third-party mirrors (APKMirror etc.). Confidence: HIGH for "not found officially", MEDIUM that
  none exists.
- Practical consequence: on an image without Play Store the preinstalled Chrome is whatever the image
  was built with; on API 28+ Play Store images Chrome updates to current, so it cannot reproduce a
  "Chrome 74" floor. An API 21-27 `google_apis` image is the closest way to get an old browser
  engine (also its WebView/Chrome version must be read, not assumed).

## 3. Old desktop Chromium builds

- Chromium's doc: old builds are found by version -> base position -> snapshot archive search;
  builds "reflect the branch point and lack beta-period commits".
  https://www.chromium.org/getting-involved/download-chromium/ Confidence: HIGH.
- Snapshot bucket listing (read 2026-12-01): `Mac/638880/chrome-mac.zip` exists (about 90 MB), and
  `Mac/638880/REVISIONS` reports revision 638880. Neighbouring Mac positions listed: 638817, 638852,
  638898. Mac_Arm snapshots start at position 1000000 (far newer; no arm64 build near M74).
  I recalled 638880 as the M74 branch point; I did **not** confirm it with the Position Lookup tool
  (the chromiumdash API returned null positions). Verify before relying on it.
  https://commondatastorage.googleapis.com/chromium-browser-snapshots/index.html?prefix=Mac/638880/
  Confidence: HIGH that a Mac x64 build near that position exists; MEDIUM that it is M74-equivalent.
- Under Rosetta 2: it is an x86_64 macOS app, which Rosetta translates; I expect it to run, but no
  primary source read. Gatekeeper quarantine (unsigned/unnotarized old build) typically needs
  `xattr -cr` or right-click Open. Confidence: LOW (general knowledge, not sourced here).
- Caveat: desktop Chromium 74 is not Android Chrome 74 (different UI, no touch/fullscreen/back
  behavior), though the Blink/V8 engine features match.

## 4. DevTools device mode, back key, screen pinning

- DevTools device mode emulates viewport, DPR, touch input, CPU/network throttling, geolocation,
  orientation. The docs call it a "first-order approximation". They **do not mention** fullscreen,
  pull-to-refresh or the back button, so I cannot confirm it emulates any of them.
  https://developer.chrome.com/docs/devtools/device-mode Confidence: HIGH for "not documented";
  treat all three as not emulated.
- `adb shell input keyevent KEYCODE_BACK` (value 4, constant exists since API 1):
  https://developer.android.com/reference/android/view/KeyEvent#KEYCODE_BACK . The adb docs page I
  fetched did not mention `input keyevent`; that it works in the emulator is standard behaviour but
  I found no primary statement. `adb shell input keyevent 4` is the numeric equivalent.
  Confidence: MEDIUM. (The emulator's on-screen/ toolbar Back button is the other route.)
- Screen pinning: Android docs confirm screen pinning exists and "the person using the device can
  exit the mode whenever they want" (unlike lock task mode); it is available Android 5.0+.
  https://developer.android.com/work/dpc/dedicated-devices/lock-task-mode . Nothing read says
  whether the emulator's Settings exposes it; on stock AOSP-based images the setting is
  Settings > Security (older) or Security & privacy > More security settings > App pinning (newer),
  and I expect it present on Google APIs images. Confidence: LOW; check on the image. Support page:
  https://support.google.com/android/answer/9455138 (not fetched).

## 5. Opening a local .html file from Files into Chrome

- I found **no official Chrome or Android doc** on this. Secondary sources (Mozilla/Fenix threads,
  Chromium discussion) say: Chrome still shows up as a viewer for local HTML on Android; files
  opened from a file manager arrive as a `content://` URL (or `file://`); a single self-contained
  HTML file loads fine, while relative sub-resources (CSS/JS/images) break under `content://`;
  restoring such a tab after Chrome restarts can fail with file-not-found.
  https://github.com/mozilla-mobile/fenix/issues/7546 ,
  https://bugzilla.mozilla.org/show_bug.cgi?id=1806171
  Confidence: LOW-MEDIUM. This supports the single-file design (inline everything) and suggests
  testing both tab restore and cold start. I found no evidence JavaScript is disabled for file URLs
  in Chrome.
- Chrome's file-URL restrictions are discussed at
  https://textslashplain.com/2019/10/09/navigating-to-file-urls/ (not fully read; LOW).
- Whether the emulator's Files app opens `.html` in Chrome: no source; must be tested. Files may be
  put in Downloads with `adb push game.html /sdcard/Download/`.

## Open items (need on-device check, no source found)

1. Exact Chrome version per image (`dumpsys package com.android.chrome`).
2. Whether API 21-27 `google_apis` arm64 images boot on the installed emulator and have a usable Chrome.
3. Whether `content://` opening, Back key, fullscreen and app pinning behave as on a tablet.
4. Position-lookup confirmation for Chromium M74 (638880).

## Sources (read 2026-12-01)

- https://developer.android.com/studio/run/emulator-acceleration
- https://developer.android.com/studio/run/emulator-commandline
- https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml (and `google_apis_playstore/sys-img2-3.xml`)
- https://developer.android.com/work/dpc/dedicated-devices/lock-task-mode
- https://developer.android.com/reference/android/view/KeyEvent
- https://developer.chrome.com/docs/devtools/device-mode
- https://www.chromium.org/getting-involved/download-chromium/
- https://commondatastorage.googleapis.com/chromium-browser-snapshots/ (bucket listing via storage API)
- https://googlechromelabs.github.io/chrome-for-testing/known-good-versions-with-downloads.json
- https://nightwatchjs.org/guide/mobile-web-testing/upgrade-chrome-on-emulator.html (secondary)
- https://issuetracker.google.com/issues/243456582 (secondary)
- https://github.com/mozilla-mobile/fenix/issues/7546 (secondary)
- https://bugzilla.mozilla.org/show_bug.cgi?id=1806171 (secondary)
- https://textslashplain.com/2019/10/09/navigating-to-file-urls/ (secondary)
