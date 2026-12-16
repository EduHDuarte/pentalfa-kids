# Running one self-contained .html file offline on school tablets

Researched 2026-11-30 for the stage-1 product spec. The question: can a game shipped as **one
self-contained `.html` file** (inline JS/CSS/assets) run with **no network** on an iPad or an
Android tablet that has **nothing installed beyond the stock browser**, and does `localStorage`
survive?

Confidence scale: **High** = stated by a spec, vendor docs or the browser's own source code.
**Medium** = consistent developer reports, or inferred from source code without a device test.
**Low** = single report, or not found anywhere; needs a device test.

Nothing here was tested on a real device. Every "Medium" or "Low" row is a candidate for a
5-minute check on the actual school tablet before the spec relies on it.

---

## 1. iPad: opening a local .html file (Files app, AirDrop, download)

| Claim | Source | Confidence |
|---|---|---|
| Safari on iOS/iPadOS does not open local HTML files. Users report that typing a `file:///` URL shows a "Safari can't open local files" message, and that there is no "Open in Safari" for an `.html` file in Files. Reported from iOS 15 (2022) through iOS 18.5 (2025). | [Apple Developer Forums #710001 (Jul 2022)](https://developer.apple.com/forums/thread/710001); [Apple Developer Forums #86485](https://developer.apple.com/forums/thread/86485); [MacPowerUsers thread](https://talk.macpowerusers.com/t/open-html-file-from-files-app-in-safari/7230); Apple Community thread 256102223 (iOS 18.5, 2025; now redirects) | **Medium–High.** Consistent user reports across many iOS versions; no Apple document states it either way. |
| Tapping an `.html` file in Files opens it in **Quick Look**, which renders the HTML and inline CSS but **does not run JavaScript**; relative sub-resources (images) also fail. | [Apple Developer Forums #710001](https://developer.apple.com/forums/thread/710001); [Apple Community #251419258 "Javascript not working when open HTML File"](https://discussions.apple.com/thread/251419258); [Apple Community #250693656](https://discussions.apple.com/thread/250693656) | **Medium–High.** Many independent reports, no contrary report found; no Apple doc. |
| Because JS does not run in Quick Look, `localStorage` is moot there. Whether Quick Look would even expose storage is undocumented. | inference from the row above | **High** (for "the game cannot run there"). |
| The 7-day ITP storage cap documentation says nothing about `file://` or Quick Look. | [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/) | **High** (that it is silent). |
| Workarounds people use are all **extra apps**: Microsoft Edge on iOS (reported to open local HTML), Iconfactory's *WorldWideWeb* app, or App Store "HTML viewer"/local-server apps. Other iOS browsers (Brave, Firefox) cannot. | [Apple Developer Forums #710001](https://developer.apple.com/forums/thread/710001); [Microsoft Q&A on Edge/iPad](https://learn.microsoft.com/en-us/answers/questions/2007275/how-can-i-make-edge-open-a-local-html-file-on-an-i); [brave-browser #43492](https://github.com/brave/brave-browser/issues/43492) | **Medium.** |
| No zero-install way into Safari from `file://` was found. Untested ideas: a `data:` URL pasted into Safari (size and whether Safari still allows top-level `data:` navigation are unknown; `localStorage` is forbidden on `data:` origins in browsers anyway), or a Shortcuts-app "Show Web Page" action (Shortcuts is preinstalled, but whether its web view runs JS for a local file is unknown). | not found in any source | **Low.** Treat as not available. |

**Conclusion for iPad:** a local `.html` file does **not** work as a game on a stock iPad. It
must be served over `https` (or http) and opened in Safari.

## 2. iPad: served once from https, then offline

| Claim | Source | Confidence |
|---|---|---|
| Without a service worker, the page is not available for offline navigation/reload: the browser makes a network request and shows its "not connected to the Internet" error. (An already-open tab keeps working as long as it is not reloaded and iOS does not evict it from memory.) | Mechanism: offline handling of navigations is exactly what the Service Worker fetch event exists for ([Service Workers spec, Handle Fetch](https://w3c.github.io/ServiceWorker/)); [web.dev, Learn PWA: Service workers](https://web.dev/learn/pwa/service-workers) | **Medium–High.** Not stated as a sentence by Apple; the HTTP cache is not a dependable offline store. Confirm on device. |
| "Add to Home Screen" **without** a service worker does **not** make the page work offline; the home-screen web app loads its start URL from the network like any page. | same mechanism as above | **Medium–High.** |
| Since **iOS/iPadOS 26 (Safari 26, Sept 2025)** every site added to the Home Screen opens **as a web app by default** (toggle "Open as Web App"), with or without a manifest. Before 26, it needed a manifest `display` value or the `apple-mobile-web-app-capable` meta tag; otherwise it opened as a Safari bookmark. | [WebKit: Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/) | **High.** |
| A service worker **cannot** be registered from a single file alone. `register(scriptURL)` rejects any script URL whose scheme is not `http`/`https` (so `blob:` and `data:` are rejected with `TypeError`), and the script must be **same-origin** with the page and on a potentially trustworthy (https/localhost) origin (`SecurityError` otherwise). So delivery needs **at least two files on the same https origin**: `index.html` + `sw.js` (a manifest JSON is optional but advisable). | [Service Workers spec, Start Register and Register](https://w3c.github.io/ServiceWorker/) — "If scriptURL's scheme is not one of "http" and "https", reject promise with a TypeError"; [MDN: ServiceWorkerContainer.register()](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register) | **High.** |
| `sw.js` can be tiny and can cache the HTML itself; all game assets can still be inlined in the HTML. The "one file" constraint becomes "one game file plus a ~20-line service worker". | inference | **High.** |

## 3. iPad: localStorage persistence (ITP 7-day cap)

| Claim | Source | Confidence |
|---|---|---|
| Since **iOS/iPadOS 13.4 / Safari 13.1 (24 Mar 2020)**, WebKit deletes **all script-writable storage** of a site — `localStorage`, `sessionStorage`, IndexedDB, script-set cookies, media keys, **service worker registrations and caches** — after **7 days of Safari use without user interaction** (tap, click, key; scrolling does not count) on that site. | [WebKit blog: Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/); [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/) | **High.** |
| It applies to a site opened in **Safari**. A class that plays at least once every 7 days of Safari use keeps its data; a long holiday may wipe progress **and** the offline cache. | same | **High** (rule); **Medium** (how "days of Safari use" counts on a shared school iPad). |
| **Home Screen web apps are exempt**: they have their own days-of-use counter, ITP explicitly skips the web app's first-party domain, and their storage is kept separate from Safari's. WebKit says deletion there would be a "serious bug". | [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/) ("exempt from ITP's 7-day cap on all script-writeable storage"); [WebKit blog 10218](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) | **High** (documented). Bug reports of home-screen data loss exist ([WebKit bug 237350, 2022](https://bugs.webkit.org/show_bug.cgi?id=237350)), status unknown. |
| Home-screen web app storage is **separate from Safari's**: progress saved while playing in a Safari tab does not appear in the Home Screen app, and vice versa. | [WebKit Tracking Prevention](https://webkit.org/tracking-prevention/) | **High.** |
| `file://` / Quick Look: not covered by the documentation; irrelevant in practice because JS does not run there (section 1). | — | n/a |

## 4. Android tablets: Chrome and a local .html file

| Claim | Source | Confidence |
|---|---|---|
| Tapping an `.html` file in a file manager / Files app and choosing Chrome opens it in Chrome under a **`content://`** URL (not `file://`); JavaScript in the file runs. Relative sub-resources (other files next to it) fail, because a `content://` grant covers only that one file — irrelevant for a fully self-contained file. | [mozilla-mobile/fenix #7546](https://github.com/mozilla-mobile/fenix/issues/7546); [Mozilla bug 1806171](https://bugzilla.mozilla.org/show_bug.cgi?id=1806171); [Tumult forum](https://forums.tumult.com/t/local-html-files-with-android/11516) | **Medium.** Consistent developer reports; behaviour of the file manager chooser varies by OEM. |
| **`localStorage` very likely throws `SecurityError` on a `content://` page.** In Chrome's source, `content` is registered on Android only as a *local* scheme, not as a *standard* scheme and not as a web-storage scheme (`file` is both), so a `content://` document gets an **opaque origin**; Blink's `localStorage` getter throws `SecurityError` when the origin cannot access local storage. The Android WebView docs likewise describe `content://` pages as opaque origins. | [chrome/common/chrome_content_client.cc](https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/common/chrome_content_client.cc) (`schemes->local_schemes.push_back(url::kContentScheme)` under `IS_ANDROID`); [url/url_util.cc](https://chromium.googlesource.com/chromium/src/+/HEAD/url/url_util.cc) (`web_storage_schemes`: https, http, file, ftp, wss, ws); [dom_window_storage.cc](https://chromium.googlesource.com/chromium/src/+/HEAD/third_party/blink/renderer/modules/storage/dom_window_storage.cc); [WebView CORS doc](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/cors-and-webview-api.md) | **Medium.** Read from source (HEAD, Nov 2026), not tested on a device. A game must wrap storage in try/catch regardless. |
| After Chrome is killed, restoring a tab opened from a `content://` URI can fail with `ERR_FILE_NOT_FOUND` (the URI grant is gone): the child cannot simply "come back to the tab". | [Mozilla bug 1406903 comment](https://bugzilla.mozilla.org/show_bug.cgi?id=1406903) | **Low–Medium.** |
| `file://` in Chrome Android: `file` *is* a standard + web-storage scheme, so `localStorage` would work there (origin shared by all `file://` pages). But getting there requires typing `file:///sdcard/Download/…` and Chrome holding storage permission; on Android 11+ scoped storage and Android 13+ granular media permissions make this unreliable. No current Google doc found. | [url/url_util.cc](https://chromium.googlesource.com/chromium/src/+/HEAD/url/url_util.cc); [fenix #7546](https://github.com/mozilla-mobile/fenix/issues/7546) | **Low.** Do not plan on it. |
| No 2024–2026 Chrome release note announcing a block on local HTML was found. | searches of Chromium blog / issue reports | **Low** (absence of evidence). |
| Served from https, Chrome Android supports service workers and "Install app"/"Add to Home screen"; with a service worker the page works offline. Same two-file requirement as iPad (spec rule, section 2). Chrome has no 7-day cap; storage is "best effort" and can be evicted under storage pressure unless `navigator.storage.persist()` is granted. | [Service Workers spec](https://w3c.github.io/ServiceWorker/); [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | **High** (SW); **Medium** (eviction in practice). |

## 5. Locking the tablet to the game, without installs

| Feature | What it does | Source | Confidence |
|---|---|---|---|
| **Guided Access** (iPhone/iPad, Settings > Accessibility > Guided Access) | Restricts the device to a single app; start with a triple-click of the top/Home button; ending needs a passcode (or Face/Touch ID). Can disable touch on circled screen areas, hardware/volume buttons, motion, keyboard, and set a time limit. Works on Safari or a Home Screen web app. | [Apple Support: Use Guided Access](https://support.apple.com/en-us/111795) | **High.** |
| **App pinning / screen pinning** (Android, Settings > Security > Advanced > App pinning; location varies by OEM) | Keeps one app's screen in view until unpinned; unpinning (swipe-up-and-hold, or Back+Overview) can require the device PIN/pattern/password. | [Android Help: Pin & unpin screens](https://support.google.com/android/answer/9455138) | **High.** |
| Fullscreen API | Chrome Android: supported. Safari iOS/iPadOS: "partial" per caniuse (historically element fullscreen on iPad, video-only on iPhone). A Home Screen web app already hides the browser UI. | [caniuse: Fullscreen API](https://caniuse.com/fullscreen) | **Medium.** |

---

## Implications

**iPad (stock, no installs)**

- Local file (Files / AirDrop / download → tap): **does not work.** Quick Look shows the page
  without running JS. No zero-install route into Safari was found.
- https, Safari tab, **no service worker**: works only while online (or while the tab stays
  open and unreloaded). **Not an offline delivery.**
- https + **service worker** (`index.html` + `sw.js` on the same origin), opened once online,
  then **Add to Home Screen**: **works offline**, and its storage is **exempt from the 7-day
  cap**. This is the only robust offline path on iPad. Requires giving up "exactly one file"
  for "one game file + one small service-worker file", and a one-time online visit per tablet.
- Same, but played in a Safari tab instead of from the Home Screen: works offline, but progress
  *and* the offline cache are wiped after 7 days of Safari use without visiting the site.
- Guided Access can lock the iPad to the game.

**Android (stock Chrome, no installs)**

- Local file from the Files app → Chrome (`content://`): **the game runs offline**, but
  `localStorage` very likely throws (opaque origin), and the tab may not survive a Chrome
  restart. Usable only if the game needs no saved progress and handles storage failure. Needs a
  device test.
- https + service worker, installed / added to Home screen: **works offline with persistent
  storage.** Same two-file requirement as iPad. This is the path that works on **both**
  platforms.
- App pinning can lock the tablet to Chrome / the installed web app.

**Open questions to put to the user:** whether "one self-contained `.html`" can become
"`index.html` + `sw.js` (+ manifest) hosted on https"; who does the one-time online visit and
Add to Home Screen per tablet; and whether saved progress is required at all (it decides
whether the Android local-file path is acceptable).
