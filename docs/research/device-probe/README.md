# Device probe: full screen and back button in Chrome on Android 16

Date: 2026-12-01. Probe page: `probe.html` (self-contained, no network, no storage).

## Setup

- AVD `pentalfa-probe`, device profile `pixel_tablet` (2560x1600, 320 dpi, CSS viewport 1280x800), image `system-images;android-36;google_apis_playstore;arm64-v8a`. Booted headless (`-no-window`).
- Chrome version **133.0.6943.137**. This is the Chrome shipped in the image, not current Chrome. Nothing was downloaded or updated, so every result below is for Chrome 133 and must be treated as "likely, not confirmed" for newer versions.
- The file was pushed to `/sdcard/Download/probe.html` and opened by tapping it in the Files app (`com.google.android.documentsui`), choosing Chrome in "Open with", "Just once". The address bar showed a `content://com.android.providers.downloads.documents/...` URL and the page reported `location.protocol = content:`. So this is the real Files-app path. Screenshots: `03-picker.png`, `04-chrome-loaded.png`, `05-loaded.png`.
- Touches were injected with `adb shell input tap` (real touch events: both `pointerup(touch)` and `touchend` fired). Back: `adb shell input keyevent 4`. The back gesture was not exercised; keyevent 4 is the same KEYCODE_BACK a gesture or the button produces.
- Pinning: `settings put secure lock_to_app_enabled 1`, then `am task lock <Chrome taskId>`. `dumpsys` reported `mLockTaskModeState=PINNED` and the system toast "App pinned" appeared (`13-pinned.png`). This is the same screen-pinning mode a user gets from Overview, in the emulator's gesture-navigation configuration.
- The probe logs every `touchend`/`pointerup` that calls `requestFullscreen()`, promise result, `fullscreenchange`, `popstate`, `pageshow`, `visibilitychange`, `resize`, and the navigation type on load. Both listeners fire on one tap, so each tap produces two `requestFullscreen` calls.

## Q2: full screen from a `content://` page

| Step | Observed |
|---|---|
| First tap on the page (`06-q2-first-tap.png`, `09-q2-second-tap.png`) | Full screen entered. `fullscreenchange el=YES`. One of the two calls resolved; the other rejected with `TypeError: Permissions check failed` and fired `fullscreenerror` (it was a duplicate request while the first was pending). The net result is full screen. |
| Size | Out of full screen: **1280x648** (Chrome tab strip and address bar visible). In full screen: 1280x744 for an instant, then **1280x800** (the whole viewport, no system bars). |
| First entry only | Android shows a "Viewing full screen / Got it" system dialog once, then a hint "Drag from top and swipe from the left or right edge to exit full screen" (`07-q2-fullscreen.png`). The tap that dismissed the dialog did not reach the page. |
| Back key in full screen, no extra history entry (`08-q2-after-back.png`) | Exits full screen only: `fullscreenchange el=null`, size back to 1280x648. No `popstate`, page not reloaded, Files app not shown. |
| Next tap after leaving | Full screen again (`09-q2-second-tap.png`), same two calls (one resolved, one rejected), no dialog this time. |

Answer: yes, `touchend`/`pointerup` gets full screen from a Files-app `content://` page, and a later touch gets it again after the back key leaves full screen. Confidence: high for Chrome 133 on this emulator.

Caveat: a second call during a pending request rejects with "Permissions check failed". A game that requests on every touch must guard against a pending request (request once per gesture), or it will log a harmless error and a `fullscreenerror` event.

## Q3: back button

"Level choice" = page loaded, no pushState. "Level" = after "Abrir nível" (`pushState({level:1})`, history length 2). "Celebration" = level plus a `popstate` handler that re-pushes state.

| Case | Unpinned | Pinned |
|---|---|---|
| (a) Back on level choice (first and only entry, not full screen) | Chrome goes away: the Files app comes back to the front (`12-q3a-unpinned-back.png`). The page is gone. | Chrome stays on screen (cannot leave), but the game tab is **closed** (tab count 3 to 2) and what remains is another blank tab (`14-q3a-pinned-back.png`). The page is gone. The pinned toast "To unpin this app, swipe up & hold" appears. |
| (b) Back in level, in full screen, first press | Exits full screen only. No `popstate` (`10-q3b-unpinned-back1.png`). | Same: exits full screen only, no `popstate` (`17-q3b-pinned-back1.png`). |
| (b) Second press | `popstate state=null`, page shows level choice, no reload (`11-q3b-unpinned-back2.png`). | Same (`18-q3b-pinned-back2.png`). |
| (c) Celebration, in full screen, first press | Not tested. | Exits full screen only, no `popstate` (`20-q3c-pinned-back1.png`). |
| (c) Second press | Not tested. | `popstate` fired (`state=null`, `celeb=true`); the handler re-pushed and the page stayed in celebration (`21-q3c-pinned-back2.png`). |
| (c) Third press | Not tested. | **The tab closed** and the page was lost (`22-q3c-pinned-back3.png`). The page did not log anything before it vanished. |

Answers:
- Pinning does not change what the back button does to the page. Pinned and unpinned behave the same in (a) and (b), except that pinned Chrome cannot return to Files, so it stays showing a different tab.
- In full screen the first back press never reaches the page; it only leaves full screen. The next press fires `popstate`.
- Re-pushing state on `popstate` absorbed exactly one press in the celebration test. The next press closed the tab. Likely cause (not proven here): Chrome's history-manipulation intervention marks an entry that was pushed without a user gesture (here, inside `popstate`) as skippable, so back skips it and leaves the page. If that is right, "absorb back by re-pushing" cannot be relied on beyond one press; a user-gesture-bound push or another mechanism is needed. Confidence: observation high, explanation medium.
- A page that is the first entry in its tab (the game with no extra history entry) loses to any back press when no full screen is active. Pinned, that leaves the child on a blank/other Chrome tab with no way back to the game except the Chrome UI.

## What could not be tested or is uncertain

- Chrome 133 only; the task asked about current Chrome and no update was possible offline.
- Emulator only (Pixel Tablet profile, gesture navigation). A real tablet with 3-button navigation or a vendor skin may differ. The back gesture and the on-screen back button were not exercised, only the keyevent.
- Pinning started through `am task lock`, not through the Overview "Pin" button. It reaches the same `PINNED` state, but the confirmation dialog a user sees was not shown.
- Back press in (c) was only tested pinned; (c) unpinned was not run.
- Whether the third press in (c) fired `popstate` before the tab closed is unknown (the page was destroyed).
- Reload behaviour on back was observed through `LOAD` and `pageshow` counts only: no reload was seen in any case where the page survived.
- Each Chrome first-run screen (account, ad privacy, notifications) was dismissed without signing in.
