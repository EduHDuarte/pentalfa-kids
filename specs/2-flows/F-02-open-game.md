# F-02 — Open the game

**Satisfies:** R-17, R-42, R-47
**Actor:** the teacher (usually) or a child. **Trigger:** the game file is opened or reloaded in
Chrome — on a prepared tablet (F-01), at the start of a day, or after F-11 brought it back.

## Flowchart

```mermaid
flowchart TD
    a["1 the file is opened or reloaded in Chrome"] --> load(["loading"])
    load --> b{"2 does the game run?"}
    b -->|"no"| dead(["dead-page"])
    b -->|"yes, within 3 s"| choice(["choice: no marks, no level in progress"])
    choice --> c["3 first touch: finger lands"]
    c --> g{"5 the touch acts where it landed"}
    g -->|"on a level picture"| f03(["F-03: play-empty"])
    g -->|"on the reset control"| f10(["F-10: resetting"])
    g -->|"elsewhere"| choice2(["choice"])
    c -->|"finger lifts"| d["asks for full screen"]
    d --> e{"4 granted?"}
    e -->|"yes"| f(["bars go away; the state the touch led to"])
    e -->|"no"| f2(["bars stay; the state the touch led to"])
```

## Steps

1. The file is opened from the Files app in Chrome, or the page is reloaded. The person sees the
   browser load the page (`loading`). Touches before the level choice appears do nothing, and
   do not ask for full screen (R-42 as amended — Q11).
2. Does the game run?
   - **No** → `dead-page`, nothing specific shown (Q8). Causes and what the teacher does: F-01,
     steps 3–4.
   - **Yes** → within 3 s (R-47) the level choice appears (`choice`) and accepts touches. It is
     always the same start (R-17): the eight level pictures, **no mark on any**, no level in
     progress — whatever happened before the file was opened or reloaded.
3. The first touch on the game asks the browser for full screen (R-42). It acts at once where it
   lands (step 5); the request itself goes out when that finger lifts, the only moment browsers
   grant it (R-42).
4. Granted or not:
   - **Granted** → the browser's bars go away and the game takes the whole screen (about
     960×600 or larger, R-06).
   - **Refused** → the bars stay (about 960×470, R-06). Nothing else differs. (Chrome does grant
     it to a page opened from the Files app — emulator probe, `requirements.md`, Open questions,
     item 2 — so granted is the common case; refused stays possible on other tablets.)
5. The same touch acts as it normally would (Q3): on a level picture the level opens (F-03, step
   2); on the reset control a hold starts (F-10); anywhere else, nothing more happens and the
   level choice stays (`choice`).

## Screen states

`loading`, `dead-page`, `choice`, `play-empty` (via F-03), `resetting` (via F-10).

## Open questions

*(none)*
