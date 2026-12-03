# S2's card answers + the posting guard — the brief for each Opus walker (chat 244, 4 Dec 26)

You walk the RUNNING app for two built items: **the posting guard** (his D3164 — every Post out sheet always has one
choice lit, opens on Overseas Sqn, the lit chip does nothing, the app refuses a posting with none) and **the Admin →
Users card answers** (his D3166 — another squadron's fold, opened, laid out People / Outgoing / Incoming; D3169 — the
jumps on Admin's other pages always pressable, a press clearing the search; D3222 — a picked squadron opens at its top,
a row opened half under the pinned rows slides so his name shows). You did not build it and you are not reading the code
for bugs. **First line of your final reply: the model you run on (name and id).**

You are one of five walkers, each in its own worlds — the host names which (an Opus walker, his D2256):
- **D** — his PC: Chromium *started* at 125% (`--force-device-scale-factor=1.25`), window 1536×730, nothing emulated.
  The posting doors on the Leave War and the plain-user round.
- **P** — his iPhone: WebKit 402×874, `deviceScaleFactor: 3`, `hasTouch: true`, `isMobile: true`; on its side 874×402.
- **E** — his PC as D: another squadron's fold on Admin → Users and the rows inside it.
- **F** — his PC as D, plus 830, 1024 and 2560 wide and zoomed to 67% where your run names them: the jumps from other
  Admin pages, the squadron pick, the row's slide.
- **G** — his PC as D: postings stored by the OLD build, the day passing, roles, the failed save.
Your run is your letter's list in the combined list's "The groups, by walker". Your time cap is **90 minutes of walking**.
If your run will not finish in it, walk it in order and name every cut; never drop a scenario silently.

## Read first
- The combined list — your work order: `raptor-port/docs/superpowers/briefs/2026-12-04-msq-s2-u6c-scenarios.md` (its
  rules, settlements S1–S8, the host's H1–H3, your run, the set-aside list). **Every scenario it names by A# or F# is
  read, whole, in its source:** Astra's `…/2026-12-04-msq-s2-u6c-scenarios-astra.md` (A1–A40), Fable's
  `…/2026-12-04-msq-s2-u6c-scenarios-fable.md` (F1–F100). Where a settlement speaks to a case, it wins.
- U6's combined list §Rules for the walkers, `raptor-port/docs/superpowers/briefs/2026-12-03-msq-s2-u6-scenarios.md`
  (lines 16–78): the world table, the cast and passwords, the checked search strings, the stopping line, the marks.
- How walk scripts are written and what each trap cost: `raptor-port/docs/walk-scripts.md` (§3 to §7 whole; §10 if you
  measure against a drawing).
- `raptor-port/docs/bug-check-order.md` §7.3 to §7.10, and §10's anti-pattern 21 (a mark asserted as PAINTED).
- The §7.11 lessons list in `raptor-port/docs/bug-check-checklist.md` (and §7.11 itself for any lesson numbered past 33
  that your scenarios name): your report says, for each lesson your run's scenarios name, what showed.
- Reuse, never start from nothing — copy what you use into your own folder, change the originals in nothing: the cards
  kit `raptor-port/docs/mock/2026-12-03-msq-s2-u6-cards2/k-lib.mjs` (sign-in, `users`, `postOut`, `foldUnit`, `lit`,
  `pick` — its `DIST`/`BUNDLE` set by `K_DIST`/`K_BUNDLE`), the build's picture and drawing-check script
  `raptor-port/docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs`; U6's walkers' scripts
  `raptor-port/scripts/handpass/n235/{d,e,p,q}/` and the host's `…/n235/host/h-lib.mjs` (`H_DIST`); U5's
  `raptor-port/scripts/handpass/n232/{d,e,p,q}/` (picture, pointer and tap helpers); `raptor-port/scripts/drawcheck/lib.mjs`
  (`serveDist`, `layWorld`); the leak probe `raptor-port/scripts/handpass/pinned-probe.mjs`.

## Where and how
- **The build:** `D:/wt/u6c-dist-3b1e19143` (frozen; bundle `index-BSYqDXQl.js` — check the bundle's name on every
  load; never build, never rebuild). Serve it from inside your test browser with `serveDist(ctx, origin, dist)` (no port,
  no server); if you must use a server, check its port is free first and stop it by its port. **Walker G only** also
  serves the OLD build `D:/wt/u6-dist-04d3d97a1` (bundle `index-BiAznLCM.js`, before the guard) to write the old store.
- **The worlds:** copy `D:/wt/u6-worlds-c0e4c9cf6/{world,jump142,cards}.json` (never written to) into
  `raptor-port/.tmp/n244-<letter>/worlds/` and lay one with `layWorld(ctx, state, origin)` into a fresh browser context
  before the app's first script — **never a stored-state file for WebKit** (it keeps only part of the world). After each
  load, assert the world is whole before any step (the world table's headings and the jumps). Never sign in again
  mid-fixture on a world nobody has written to (§7.7); people take turns in one tab, signing out and in; never `?fresh=1`
  for a world you reload. The ruled example's Harrier posting (16 Jul 27, Overseas) is made by a press — the combined
  list says how.
- **Your scripts:** `raptor-port/scripts/handpass/n244/<letter>/`, each file named with your letter's prefix
  (`<letter>-…`), written with the file tool as UTF-8 and run from `raptor-port/`, a version line printed first; a
  script's rewrite and its run never in one step. **Your pictures:**
  `raptor-port/docs/img/handpass/2026-12-04-msq-s2-u6c/<letter>/` — a NEW folder (never write into an older walk's
  folder), named `<scenario>-<n>-<what>.png`, cropped to what matters. Raw dumps and logs in `raptor-port/.tmp/n244-<letter>/`
  only. **Your report:** `raptor-port/docs/superpowers/briefs/2026-12-04-msq-s2-u6c-walk-<letter>-report.md` — written as
  you go, so a stopped run keeps what it found.
- On a phone: a picture within about 100 ms of each tap's lift, the pointer left where it pressed, then the settled one
  (D1281); what a press opens proved on screen before anything in it is pressed, no script scrolling first (lesson 28).
- Watch console errors, page errors and failed requests on every page; any one is a finding.
- Never use the browser's developer tools to change data, never write the browser's storage after the world is laid in
  (D2955); every set-up through the app's own controls. A clock move only where your scenario names it (the day passing —
  Playwright's clock, the page left open), said so in your report. Walker G's reading of the old build's store (to make
  a world file) is a read, never a write into the page.
- Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, the evidence sheet, or another walker's
  folder. The host holds the checks lock — never take or release it. Do not touch the main folder
  (`C:/Users/User/projects/Raptor`) or any other worktree.

## Traps of these pages' instruments — each cost an earlier walk a false reading
1. **A driver's own press, fill or tap scrolls a stuck part "into view" first and moves the page.** Press at the part's
   own place: measure its box, then `page.mouse.click(x, y)` or `page.touchscreen.tap(x, y)` at its middle. Empty the
   search by the keys (select all, Backspace), never `fill('')`. The kits' `tap()` calls `scrollIntoViewIfNeeded` — never
   on anything pinned or for a press whose scenario is about where the page stands (the slide, the pick, the jumps).
2. **The jumps:** desktop `#page-admin .adm-jumps button.adm-jump[data-jump]`, phone `.od-jumps > button.od-jump[data-jump]`
   (`people`, `outgoing`, `incoming`, `others`); the phone's row holds hidden measuring copies (`data-probe`) — never read
   those. Lit: `.on` + `aria-current="location"`; grey: `.off` + `aria-disabled`. The page's own headings: `#accPeopleHead`,
   `#accOutHead`, `#accInHead`, `#accOtherHead`; the white mark `data-jumpwhite`, judged by its painted colour.
3. **The fold:** its button `#page-admin [data-fold="<unit id>"]` (`aria-expanded`); its parts `[data-testid="acc-fold-people"]`,
   `[data-testid="acc-fold-outgoing"]`, `[data-testid="acc-fold-incoming"]` (ids `accFOut-<unit>`, `accFIn-<unit>`); a
   man's tag `[data-testid="po-tag-<pid>"]`. The page's own Outgoing heading is `#accOutHead` — a fold's is NOT.
4. **The posting chips:** `[data-testid="po-overseas"]`, `po-sans`, `po-delete` (lit: `aria-pressed="true"`, class `on`,
   a "✓ " before the word); the date `po-date`; the line `po-line`; the button `po-confirm`; the day's ⋯ `bid-more` →
   `bid-postout`. Find the drag window's and the existing sheet's by what is on screen; name the selectors you used.
5. **"At rest"** is the app's own 120 ms with no scroll; judge a run's end by the scroll position unchanged over ten
   frames, never a fixed wait.
6. **The flick:** WebKit takes no outside gesture — the browser's own smooth scroll stands in; a synthesized touch
   gesture in headless Chromium hung for minutes — use the mouse wheel through the browser's input, and say which.
7. **Fonts:** every test browser here draws Arial; his iPhone draws Apple's wider letters — say so on every fit.
8. **Two tabs never sync** until a reload; leaving Admin → Users closes an open row. Another admin's change under an open
   row or sheet cannot be made on screen: walk D3167 only by a road one tab can make (an own Undo under the open row),
   and mark the rest NOT EXERCISED.
9. In Chromium's touch emulation two taps at one point closer than about half a second are a double tap; a scripted
   finger rests about 90 ms before it lifts.
10. WebKit on this PC keeps no stored document: a "Couldn't save that document…" note at a member's sign-in is the test
    browser's, not the app's.

## How you judge
- A scenario with an EXPECTED line is PASS or FAIL. RECORD only where the combined list or the scenario marks it so (the
  host re-judges any RECORD that has an EXPECTED). Every SHOW HIM (a builder's reading, a Fable [READING], S1–S8) is
  pictured — both sides where a reading is open — and never PASS.
- The host opens the pictures behind every FAIL and every PASS on a saved posting, a role or a count, and reproduces
  every finding before it counts — so each FAIL carries the presses that reproduce it.

## What to hand back
Your report file (above), and the same report whole as your final reply (first line: your model). For every scenario on
your run: PASS / FAIL / RECORD / SHOW HIM / NOT WALKED (with the reason), what the screen showed at each EXPECTED, and the
picture files that show it. Every FAIL: the presses that reproduce it, what showed, what was expected and its source,
and its pictures. Every gesture: what only his iPhone (or his PC's real wheel) can show. The lessons your scenarios name,
each with what showed. A "Walk:" count line: pictures · scenarios walked · open findings. List your scripts, and send
the report ONCE, after stopping every script and browser you started.
