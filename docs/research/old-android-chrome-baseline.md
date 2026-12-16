# Minimum Chrome / Android baseline for old school tablets

Researched 2026-11-30 for the stage-1 product spec. The question: the game ships as **one
self-contained `.html` file**, opened offline from the Android Files app in Chrome, on old,
low-end school tablets in Brazil whose models are unknown. Which Android / Chrome baseline
should the spec name, and which features need a fallback below it?

Companion to [`offline-single-html-on-tablets.md`](offline-single-html-on-tablets.md), which
covers how the local file opens and whether `localStorage` survives; this file does not repeat
that, except where old Android differs.

Confidence scale: **High** = vendor announcement, spec, MDN browser-compat-data (BCD) or
source code. **Medium** = consistent secondary reports, or inferred from source. **Low** =
single report or not found; needs a device test.

Nothing here was tested on a real device.

---

## 1. Last Chrome version per Android version

| Android | API | Last Chrome | When it stopped | Source | Confidence |
|---|---|---|---|---|---|
| 4.0 Ice Cream Sandwich | 14–15 | 42 | 2015 | [Chromium blog, "Freezing Chrome for Ice Cream Sandwich" (Mar 2015)](https://blog.chromium.org/2015/03/freezing-chrome-for-ice-cream-sandwich_3.html); [Wikipedia compatibility table](https://en.wikipedia.org/wiki/Template:Google_Chrome_release_compatibility) | High |
| 4.1–4.3 Jelly Bean | 16–18 | 71 | early 2019 | [Wikipedia compatibility table](https://en.wikipedia.org/wiki/Template:Google_Chrome_release_compatibility) | Medium–High |
| 4.4 KitKat | 19–20 | **81** | 2020 (M82 never shipped; M83 first without KitKat; new minimum Lollipop) | [chromium-dev PSA: "Android KitKat Support is now deprecated" (Jan/Apr 2020)](https://groups.google.com/a/chromium.org/g/chromium-dev/c/p1nOzmB2zig/m/aMb8SaRbAwAJ) — "Chrome M81 is the last release that will support Android KitKat" | High |
| 5.0/5.1 Lollipop | 21–22 | **95** | late 2021 | [chromium-dev PSA: Lollipop deprecated](https://groups.google.com/a/chromium.org/g/chromium-dev/c/2MwR9KqwY9I) — "Chrome M95 is the last release that will support Android Lollipop" | High |
| 6.0 Marshmallow | 23 | **106** | late 2022 (M107 not shipped to M) | [chromium-dev PSA: Marshmallow deprecated](https://groups.google.com/a/chromium.org/g/chromium-dev/c/z_RvoPoIeoM) | High |
| 7.0/7.1 Nougat | 24–25 | **119** | Dec 2023 (M120 requires Oreo) | [chromium-dev PSA: Nougat deprecated](https://groups.google.com/a/chromium.org/g/chromium-dev/c/B9AYI3WAvRo) | High |
| 8.0/8.1 Oreo, 9 Pie | 26–28 | **138** | Aug 2025 (M139 sets minimum SDK to Android 10 / API 29) | [chromium-dev PSA: Android 8 Oreo and 9 Pie deprecated (18 Jun 2025)](https://groups.google.com/a/chromium.org/g/chromium-dev/c/vEZz0721rUY) | High |
| 10+ | 29+ | current (the Wikipedia table lists 158 as the latest in Nov 2026) | no drop announced | [Wikipedia compatibility table](https://en.wikipedia.org/wiki/Template:Google_Chrome_release_compatibility); no chromium-dev PSA for Android 10 was found | Medium (absence of evidence) |

Pattern: Chrome drops an Android version roughly 6–7 years after its release, with a
chromium-dev PSA a few months ahead. Android 10 (2019) is the obvious next candidate, but no
announcement was found as of Nov 2026.

### Updates on those devices

| Claim | Source | Confidence |
|---|---|---|
| After a drop, the installed Chrome **keeps working**; it just receives no new versions or security fixes. | chromium-dev PSAs above ("Older versions of Chrome will continue to work") | High |
| Chrome for Android is updated through the **Google Play Store**. Play only offers an app version whose `minSdkVersion` the device meets, so an old tablet can at best reach the last Chrome for its Android version (table above). Auto-update requires Play Store auto-update to be on and, in practice, a Google account signed in on the tablet. | [Google Play: filters on Google Play](https://developer.android.com/google/play/filters) (minSdkVersion filtering); general Play behaviour | Medium. Whether school tablets have a Google account and auto-update on is unknown and is the single biggest risk: **a tablet that never updated still runs the Chrome it shipped with** (could be Chrome 30s–70s on a 2014–2018 device). |
| Since Android 5 Lollipop, **WebView is an updatable component** (not frozen in the system image). On Android 7–9 the WebView is provided by Chrome itself; on 10+ by the standalone "Android System WebView" app. | [Chromium docs: WebView providers](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/webview-providers.md) ("Since Android Lollipop, WebView has been an updatable system component") | High (updatable); Medium (provider per version, from memory of the same doc's history). Relevant only if the file opens in a WebView-based viewer rather than Chrome — see section 3. |

## 2. First Chrome for Android version per feature

All versions from **MDN browser-compat-data v8.1.11 (2026-11-26)**, `chrome_android` key,
read directly from the published data bundle ([@mdn/browser-compat-data](https://github.com/mdn/browser-compat-data)); the
equivalent MDN pages show the same tables. Confidence **High** unless noted.

| Feature | First Chrome Android | Prefixed / partial earlier | BCD key | Notes |
|---|---|---|---|---|
| Pointer Events (`PointerEvent`, `pointerdown`, `setPointerCapture`) | **55** | — | `api.PointerEvent` | Below 55: Touch Events (`touchstart` etc., available since Chrome Android 18). |
| CSS `touch-action` (`none`, `manipulation`) | **36** | — | `css.properties.touch-action` | `pinch-zoom` value: 56. |
| CSS `overscroll-behavior` (stop pull-to-refresh) | **63** (partial) | full support only **144** | `css.properties.overscroll-behavior` | BCD note for 63–143: "The property has no effect on scroll containers that have no scrollable overflow." Chrome's own article: put `overscroll-behavior-y: contain` on `<html>`/`<body>`; "requires Chrome 63+" ([developer.chrome.com: Take control of your scroll](https://developer.chrome.com/blog/overscroll-behavior)). Whether a non-scrolling, full-viewport game page still triggers pull-to-refresh on 63–143 is **Medium/Low** — test on device. |
| Fullscreen API, unprefixed `requestFullscreen` / `exitFullscreen` / `fullscreenElement` | **71** | `webkitRequestFullscreen` from 18 (element), `webkitFullscreenElement` from 25 | `api.Element.requestFullscreen` | Must be called from a user gesture. |
| Web Audio: unprefixed `AudioContext` | **35** | `webkitAudioContext` 18–56 | `api.AudioContext` | |
| `decodeAudioData` (callback form) | **18** | — | `api.BaseAudioContext.decodeAudioData` | |
| `decodeAudioData` **returning a Promise** | **49** | — | `…decodeAudioData.returns_promise` | Below 49 use the callback form (works everywhere). |
| `prefers-reduced-motion` media query | **74** | — | `css.at-rules.media.prefers-reduced-motion` | Below 74 the query simply never matches. |
| CSS custom properties (`--x`, `var()`) | **49** | — | `css.properties.custom-property` | |
| ES2015 classes | **49** | 42–48 in strict mode only | `javascript.classes` | |
| Arrow functions | **45** | — | `javascript.functions.arrow_functions` | |
| `let` | **49** | 41–48 partial | `javascript.statements.let` | `const`: 25 (old semantics), full with `let` in 49. |
| Promise | 32 | — | `javascript.builtins.Promise` | |
| `async`/`await` | 55 | — | `javascript.operators.async_function` | |
| Optional chaining `?.` | 80 | — | `javascript.operators.optional_chaining` | A syntax error below 80 kills the whole script. |
| ES modules, `<script type="module">` (inline too) | **61** | — | `html.elements.script.type.module` | Below 61 a module script is **silently ignored** — nothing runs. |
| CSS Grid (`display: grid`) | **57** | — | `css.properties.display.grid` | `gap` in grid: 66 (`grid-gap` from 57). Flexbox `gap`: 84. |
| SVG (inline) | 18 | — | `svg.elements.svg` | |
| CSS `transform` | 36 | `-webkit-` from 18 | `css.properties.transform` | |
| CSS `@keyframes` / `animation` | 43 | `-webkit-` from 18 | `css.at-rules.keyframes` | |
| `matchMedia` and `(orientation: …)` | 18 | — | `api.Window.matchMedia`, `css.at-rules.media.orientation` | `MediaQueryList.addListener` 18; use it rather than `addEventListener('change')` for old Chrome. |
| Web Animations: `Element.animate()` | **36** | — | `api.Element.animate` | Returned `Animation` object as a full interface: 75; `Animation.finished` promise: 84. |
| `localStorage` | 18 | — | `api.Window.localStorage` | Availability on a `content://` page: see companion doc (likely throws). |
| `ScreenOrientation.lock()` | 38 | — | `api.ScreenOrientation.lock` | Works only in fullscreen. |
| `user-select: none` | 54 | `-webkit-` from 18 | `css.properties.user-select` | |
| `clamp()` 79, `aspect-ratio` 88, `inset` 87 | — | — | `css.types.clamp` etc. | Modern layout conveniences that fail on Chrome ≤ 81 (KitKat ceiling). |

### Audio codecs for embedded (base64) sound effects

| Claim | Source | Confidence |
|---|---|---|
| Chromium's supported audio codecs: FLAC, MP3, Opus, Vorbis, PCM (WAV: 8-bit unsigned, 16-bit signed LE, 32-bit float LE, μ-law); containers MP4, Ogg, WebM, WAV. AAC is supported in Google Chrome (proprietary codec); xHE-AAC needs Android 9+. | [chromium.org: Audio/Video](https://www.chromium.org/audio-video/) | High (current Chrome) |
| Since Jan 2016 (commit position ~#367881, i.e. Chrome ~49), **Chrome on Android decodes Web Audio (`decodeAudioData`) with its bundled FFmpeg in the renderer**, replacing Android's MediaCodec. The removed test expectations covered AAC, MP3, Vorbis and WAV. So from ~49 on, codec support for Web Audio does not depend on the tablet's OS codecs. | [Chromium code review 1565623002 (6 Jan 2016)](https://codereview.chromium.org/1565623002) | Medium–High (milestone inferred from commit position) |
| Before that, Web Audio on Android used the platform MediaCodec, whose codecs vary by device. | same | Medium |
| caniuse's MP3/Opus tables show only the current Chrome for Android, so they do not settle history. | [caniuse: mp3](https://caniuse.com/mp3); [caniuse: opus](https://caniuse.com/opus) | High (that they are silent) |
| **Safest choice:** **WAV (16-bit PCM)** decodes everywhere but is ~10× larger; **MP3** is the most broadly decodable compressed format on every Chrome version that matters here. Ogg Opus is smallest but least certain on old builds. | inference from the rows above | Medium |
| Web Audio contexts start "suspended" on Android until a user gesture; call `resume()` from the first tap. | [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay) | High |

## 3. Opening a local .html from the Files app on Android 5–9

| Claim | Source | Confidence |
|---|---|---|
| On **Android 7+**, apps targeting API 24+ may not hand another app a `file://` URI (`FileUriExposedException`); file managers therefore open the file in Chrome as **`content://`**. JavaScript runs; the page gets an opaque origin, so `localStorage` very likely throws (details in companion doc). | [Android: FileUriExposedException (API 24)](https://developer.android.com/reference/android/os/FileUriExposedException); companion doc section 4 | High (mechanism); Medium (storage) |
| On **Android 5–6**, older file managers (and apps targeting < API 24) may still pass a **`file://`** URI. Chrome then needs storage permission to read it (a runtime prompt on Android 6, granted at install on 5). If permission is denied the page fails to load. A `file://` page *does* get working `localStorage`. | [FileUriExposedException docs](https://developer.android.com/reference/android/os/FileUriExposedException) ("Applications targeting earlier SDK versions are allowed to share file:// Uris"; receiving app "may not have requested the READ_EXTERNAL_STORAGE runtime permission") | Medium. Which URI a given OEM file manager sends is device-specific — test. |
| **Trap:** many Android images include AOSP **"HTML Viewer"** (`com.android.htmlviewer`) as a handler for `.html`. It is a WebView with **JavaScript deliberately disabled** ("Javascript is purposely disabled, so that nothing can be automatically run") and network blocked. If a teacher picks it (or it is the default), the game shows as a static, dead page. Chrome must be chosen in the "Open with" dialog (ideally "Always"). | [AOSP HTMLViewerActivity.java](https://android.googlesource.com/platform/packages/apps/HTMLViewer/+/refs/heads/main/src/com/android/htmlviewer/HTMLViewerActivity.java) (`s.setJavaScriptEnabled(false)`) | High (source); Medium (how often OEM file managers default to it) |
| After Chrome is killed, a restored `content://` tab may fail (`ERR_FILE_NOT_FOUND`): reopen from Files. | companion doc section 4 | Low–Medium |
| No Chrome release note restricting local HTML on old Android versions was found. | searches | Low (absence of evidence) |

## 4. Typical Brazilian school tablets

Public data on *which* models schools have is thin; purchases are spread across federal (MEC/FNDE),
state and municipal tenders, and the tender texts found did not name OS versions. Treat this
section as a sketch of the range, not an inventory.

| Device / programme | Android | Screen | RAM / CPU | Source | Confidence |
|---|---|---|---|---|---|
| MEC/ProInfo teacher tablets (2012; Positivo, Digibras): 7" (~R$280) and 10" (~R$460) | ~4.0 (era) | 7" / 10" | not stated | [TI Inside, Nov 2012](https://tiinside.com.br/en/21/11/2012/MEC-begins-delivering-tablets-to-high-school-teachers/); [Mobile Time, Feb 2012](https://www.mobiletime.com.br/noticias/03/02/2012/professores-do-ensino-medio-serao-os-primeiros-a-usar-tablet-na-rede-publica/) | Medium. Android 4.0 cannot run any Chrome newer than 42 → **out of reach** for a modern web game. |
| Positivo Ypy 7" (2nd gen, 2012; Paraná bought 32,000 for teachers) | 4.0 | 1024×600 | ~1 GHz Cortex-A9 class; RAM not published | [TecMundo](https://www.tecmundo.com.br/produto/31189-positivo-informatica-apresenta-nova-geracao-dos-tablets-positivo-ypy.htm); [Baguete](https://www.baguete.com.br/noticias/positivo-32-mil-tablets-para-governo-do-pr) | Medium |
| São Paulo city: 465,500 Multilaser tablets bought Nov 2020 for students (model cited in a USP report as "M10-PRÓ") | not published; a 2020 Multilaser model would ship Android 9–10 (Go) | 10" (if M10) | not published | [Mobile Time, Apr 2021](https://www.mobiletime.com.br/noticias/30/04/2021/prefeitura-de-sao-paulo-distribui-tablets-e-simcards-para-alunos-apos-decisao-da-justica/); [NAIFE/USP report (2022)](https://sites.usp.br/naifeusp/wp-content/uploads/sites/945/2022/07/Relatorio-de-Analise-dos-Tablets.pdf) | Low for specs |
| Multilaser M7 family (7", entry-level, widely sold) | older units 4.x; recent "M7" (NB360) Android 11 Go | 1024×600 typical | quad-core, 1–2 GB typical | [mobilespecs.net Multilaser list](https://mobilespecs.net/tablet/Multilaser/); [Magazine Luiza listing](https://www.magazineluiza.com.br/busca/tablet+multilaser+m7+7) | Low (retail listings) |
| Multilaser M10 / M10A (10.1") | M10A Lite: Android 10; newer M10: 13 | 1280×800 | 2 GB (NB366) to 4 GB | [KaBuM M10A Lite listing](https://www.kabum.com.br/produto/129249/tablet-multilaser-m10a-lite-3g-wi-fi-bluetooth-gps-android-10-32gb-5mp-tela-de-10-nb318); [UL benchmarks M10](https://benchmarks.ul.com/hardware/tablet/Multilaser+M10+Wi-Fi+review) | Low–Medium |
| Samsung Galaxy Tab E 9.6 (SM-T560, 2015) | launched 4.4 (EU) / 5.1 (US) | 1280×800, ~157 ppi (mdpi → DPR ~1) | 1.5 GB; Spreadtrum SC7730SE or Snapdragon 410 by region | [GSMArena](https://www.gsmarena.com/samsung_galaxy_tab_e_9_6-7295.php); [Samsung US](https://www.samsung.com/us/business/products/mobile/tablets/galaxy-tab-e/galaxy-tab-e-9-6-16gb-wi-fi-sm-t560nzkuxar) | Medium |
| Samsung Galaxy Tab A 7.0 (SM-T280, 2016) | 5.1 | 1280×800, ~216 ppi | 1.5 GB, quad-core 1.3 GHz | [GSMArena](https://www.gsmarena.com/samsung_galaxy_tab_a_7_0_(2016)-7880.php); [Notebookcheck](https://www.notebookcheck.net/Samsung-Galaxy-Tab-A-7-0-inch-T280N.164619.0.html) | Medium |
| Samsung Galaxy Tab A 8.0 (SM-T290, 2019) | 9 (upgradable to 11) | 1280×800; a user measured **962×601 dp** (DPR ≈ 1.33, tvdpi) | 2 GB, Snapdragon 429 | [Samsung Community thread](https://r1.community.samsung.com/t5/tablets/device-resolution-lower-than-advertised/td-p/4844941) (search snippet; page not fetched) | Low–Medium |
| Android tablet web traffic in Brazil, Oct 2026: Android 11+ ≈ 94%; Android ≤ 10 not broken out (~6% "other") | — | — | — | [StatCounter: Android version share, tablet, Brazil](https://gs.statcounter.com/android-version-market-share/tablet/brazil) | Medium. Biased to tablets that browse the web; idle school tablets are under-counted. |

### CSS viewport sizes (what the game layout actually sees)

CSS px = physical px ÷ device pixel ratio; Android's density buckets give the DPR: ldpi 0.75,
mdpi 1.0, tvdpi ~1.33, hdpi 1.5, xhdpi 2.0 ([Android: support different pixel densities](https://developer.android.com/training/multiscreen/screendensities)).
For the panels above, landscape, before browser chrome:

| Panel | Typical bucket | CSS viewport (landscape) |
|---|---|---|
| 7" 1024×600 | mdpi | **1024×600** |
| 7"/8" 1280×800 | tvdpi (1.33) | **~960×600** |
| 10" 1280×800 | mdpi | **1280×800** |
| 10" 1920×1200 (newer) | hdpi/xhdpi | 1280×800 or 960×600 |

Chrome's address bar and Android's status/nav bars take roughly 80–130 px of height out of
that unless the game goes fullscreen, so the **smallest realistic play area is about
960×470 CSS px landscape** (600×830 portrait). Medium confidence (arithmetic from bucket
values; bar heights vary by OEM).

---

## Implications

**1. The OS ceiling matters less than whether Chrome was ever updated.** Every Android 4.4+
tablet can run a Chrome of at least **81** if Play Store updated it (4.4 → 81, 5.x → 95,
6 → 106, 7 → 119, 8/9 → 138). Every feature in section 2 except full `overscroll-behavior`
(144) and `Animation.finished` (84) is in Chrome ≤ 81. So targeting the **Chrome 81 feature
set** costs nothing for any updated tablet from Android 4.4 up. The real exposure is tablets
whose Chrome is still the factory version — that cannot be researched; it needs one look at
`chrome://version` (or Settings › Apps › Chrome) on a real school tablet.

**2. Recommended baseline to put in the spec (open question for the user):**
**Android 5.0+ with Chrome 74 or newer** ("the tablet's Chrome has been updated at least once
since 2019"). It covers every tablet from about 2014 on whose Chrome updates, and includes,
without fallbacks: Pointer Events (55), `touch-action` (36), CSS Grid (57), custom properties
(49), ES2017 syntax (≤ 61), unprefixed Fullscreen (71), `prefers-reduced-motion` (74),
`overscroll-behavior` (63, partial), promise `decodeAudioData` (49), `Element.animate` (36).
Android 4.4 can be included at no extra cost (its ceiling, 81, is above 74); Android 4.0–4.3
cannot (Chrome 42/71).

**3. Cheap rules that widen reach below the baseline** (worth writing into stage 5):

- Ship a **classic `<script>`, not `type="module"`** — below 61 a module is silently skipped
  and the child sees a dead screen. One self-contained file gains nothing from modules.
- Avoid syntax newer than the floor (no `?.`, `??`, class fields): a single syntax error kills
  the whole game. Pin the build/lint target to the chosen Chrome version.
- Input: **Pointer Events with a Touch Events fallback** if going below 55.
- Pull-to-refresh: `overscroll-behavior: none` on `html, body` **plus** `touch-action: none`
  on the board and a non-passive `touchmove` `preventDefault` — because 63–143 is partial and
  < 63 has nothing. Verify on device.
- Fullscreen: try `requestFullscreen`, fall back to `webkitRequestFullscreen` (< 71); the game
  must be fully playable without fullscreen.
- Motion: design calm by default; treat `prefers-reduced-motion` as a bonus (< 74 never
  matches).
- Animation: CSS transitions/keyframes (unprefixed from 43) or `Element.animate()` without
  relying on `.finished` (84); use `onfinish` or timers.
- Audio: `AudioContext` with `webkitAudioContext` fallback (< 35), **callback** form of
  `decodeAudioData`, `resume()` on first tap; embed **MP3** (or WAV for the shortest blips).
  Do not use Opus as the only format. Audio must be optional — the game must work silent.
- Layout: design for a **~960×470 CSS px landscape** play area minimum; avoid `clamp()` (79),
  `aspect-ratio` (88), flex `gap` (84) if the floor is below those.
- Storage: wrap every `localStorage` access in try/catch (`content://` likely throws).

**4. Opening the file is a teacher step, not a browser feature.** The AOSP "HTML Viewer" runs
no JavaScript; the teacher must choose **Chrome** in "Open with". On Android 5–6 Chrome may
also ask for storage permission. A `<noscript>` message (pt-BR, picture-led) is the only way to
tell an adult they opened it in the wrong app.

**5. Performance.** Expect 1–2 GB RAM and quad-core Cortex-A7/A53-class CPUs at 1.2–1.3 GHz
(Tab E, Tab A 7.0, Multilaser M7). Keep the file small (few hundred KB), favour CSS
transforms/opacity for animation, and avoid large base64 audio.

**Device checks to request from the user (5 minutes on one school tablet):** Android version
(Settings › About), Chrome version (`chrome://version`), whether Play Store auto-update and a
Google account are present, what the Files app offers under "Open with" for an `.html`, and
`innerWidth`×`innerHeight` / `devicePixelRatio` from a tiny test page.
