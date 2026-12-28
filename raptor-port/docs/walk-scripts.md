# Walk scripts, walkers' briefs and break tests — how they are written, and what each trap has cost

**Tier 2: read before writing a walk script, a walker's brief or a break-test list; every walker's brief names this file.**
**A walker reads §3 to §7; §1, §2, §8, §9 and §10 are the host's.**
The method is `docs/bug-check-order.md` (§4 the fan-out, §5 the re-walk, §7 the walk, §8 the break test) and a walk's
size is `docs/walk-ledger.md`. This file is the HOW. Every line is here because a walk, a re-walk or a break test once
reported something untrue — a fault that was the script's own, or a pass that proved nothing. The drivers are in
`raptor-port/scripts/handpass/` (`lib.mjs`, `trk-lib.mjs`; the break runners `breaks.mjs` and `breaks-browser.mjs`); the
traps of their own selectors are in `docs/handpass/README.md`. Written 13 Oct 26 from the skill notes of 24 Sep – 13 Oct 26; extended 27 Oct 26 from those of 13–26 Oct 26, 10 Nov 26 from those of 27 Oct – 9 Nov 26, and 20 Nov 26 from those of 10–19 Nov 26.

## 1. Before the walkers start

- **The host runs its own short walk on the shared helpers first.** Every trap it meets — a selector whose class has
  since gained a second use, a helper borrowed from an older walk that names a field by its old id — goes into the
  walkers' brief by name ("Known traps in the drivers"). A walk's private helper file is evidence of that day's screen,
  not a library: prove a borrowed helper's first step against the present screen before building a fixture on it.
- For the browser checks open the Finish row of `.claude/skills/SUPERPOWERS-VENDORED.md` change 10.
  Verify a reused build against its source revision and local changes. If uncertain, rebuild under shipping rules.
  Read quoted labels from that build.
- Check readiness and that the assigned port belongs to the process and folder started. Give blind judges neutral
  addresses. Log and stop only your own servers after trials and runs, checking leftovers before starting again.
- Run a frozen copy when editing the next script. Bound each run and browser shutdown. Print counts and exit
  status, treating hangs and zero completed samples as failures.
- For date-sensitive work specify today relative to the fixture at sizing, how to advance a day in the brief,
  and log the app's own date before starting.
- **One served folder a round** (the order's §4). A server found already running is used only once it is proved to
  serve this build: the hashed bundle name in the index page it serves equals the local build's. Check a port is free
  before pointing a run at it (`docs/gates-and-deploy.md`). Better still, serve the frozen folder from inside the test
  browser, as §8 does — no port and no server to start, and several walkers share one build. **Every new walk library
  takes its build folder, expected bundle name and picture folder from the round's settings.** Never hard-code
  a bundle name. On mismatch print both names and stop. Re-run unchanged into a fresh picture folder (3 Nov 26).
- **Book each local browser** ([PC-PLACES] D3994, D4000). From `raptor-port`, build, set `HP_SHOTS`, clear
  `HP_URL`, set `WALK_PORT=auto` and use `node --import ./scripts/pc-browser.mjs scripts/handpass/<script>.mjs`.
  The shared drivers (`lib.mjs`, `trk-lib.mjs`, `tf-walk-c-lib.mjs`) use `launchWalk`. Each open books one place.
  Overlapping opens in one script share the preview until the last closes. In auto mode read `BASE` after opening.
  A direct Playwright launch needs that same preload to book each browser or an exclusive run. It still needs
  its own build address (or §8's in-browser serving). Close every browser. Never choose a fixed port.
- **End every walk script with `await finishWalk(code)`.** Exiting with a browser still open keeps the places booked for about a minute, or up to 15 if the walk started helper programs. A walk still holding its places after 45 minutes is ended as failed: split it (D4030, D4430). Any uncaught error up to the exit fails the walk, including one from a step still waiting when the browsers close — await or catch every step (or `await page.unrouteAll({ behavior: 'ignoreErrors' })`) before `finishWalk`.
- **Saved world or address needed before opening** — reserve with `node scripts/gatelock.mjs port --who "<branch> — <walk>"`,
  serve with `npx vite preview --port <p> --strictPort` and set `WALK_PORT=<p>`. Keep the same port for saving and
  loading. An explicit `HP_URL` must agree. Afterwards stop the server and run `node scripts/gatelock.mjs port --release <p>`.
  A reservation expires 12 hours after it was made, but a booked walk using it (a booking renewed in the last 15
  minutes) keeps it until the walk ends. While that walk runs the port cannot be released, and a script whose
  `WALK_PORT` (4600–4649) this chat did not reserve is refused. A walk inside a heavy check or running uncounted gets
  neither. There is no default port.
- **Multiple browsers and live walks** (D4020) — set `WALK_BROWSERS` to the peak simultaneous count before
  the first open, even if the second opens later. One script takes the whole group together. Live walks refresh
  like scripted ones. A stopped driver's places come back after about a minute, or 15 if the walk started helper programs (D4430). For a finished desktop walk use the
  send command first (shipping steps, §The checks). Exit 5 means launch locally, with the same import as above.
- **A picture taken while the PC ran late is re-taken** ([PC-PLACES] step 2): a picture saved through a shared driver's
  own page — its `shot()`, a page screenshot or a locator's — gets one line in `walk-lateness.jsonl` in its folder,
  saying how late the walk's own clock ran just before it; a picture on a page a script opened itself gets none. At its
  end the walk prints a `walk lateness:` line on the error output, never in its log, for each folder with a picture past
  the limit (`WALK_LATE_MS`, 250 ms on the driver's clock); its exit code does not change, so look for the line —
  after a send, the send command prints it. The scripts wait fixed times, so a late PC takes pictures too early:
  re-run that group before trusting its pictures; a group late again on a quiet PC is reported with its lines, not
  re-run a third time.
- **A new script's name carries its job's word and is proved free** — list the folder and search `docs/file-map.md`
  first. A write tool that answers "updated" to what was meant as a create is a stop (14 Oct 26: a new walk script went
  over the previous day's script of the same name, and was run and cited under it).
- **The clock is set to a start time and left RUNNING.** A frozen clock gives two records filed minutes apart the same
  moment, and a rule that tells them apart by time then matches them — a FAIL of the walk's own making. Hold it still
  only for a recording that must repeat byte for byte (§8), or for a scenario about one instant.

## 2. The walker's brief

- **It is one file, cleared before its walker starts** (D4643): `node raptor-port/scripts/plan-gate.mjs check <file>`, a fresh helper started
  with the words that prints, then `state <file>` prints the walker's whole start. A walk by Astra the same: nothing stops one that skips it.
- Supply roll-call ids. Return each id with what showed, worked and was painted, the scenario and picture.
  After restart verify ownership and resume required refreshes or reacquire before resuming work.
- **It names this file, and carries the machine's traps itself** — a helper loads none of the host's memory. A script
  is written to a file with the file tool and run from there, never passed inline to the shell: backslashes are lost
  and an apostrophe fails to parse, often with no error. The file is saved as UTF-8 — never through a tool that writes
  the console's code page: one dash in another coding made the code check give up on the whole change (3 and 6 Nov 26).
  A script kept outside the project (the scratchpad) finds no package, since a module looks for its imports from its own
  folder: load the browser library with `createRequire(process.cwd() + '/package.json')('playwright')`, run from
  `raptor-port/` (8 Nov 26). A script's rewrite and its run are never sent in one step —
  the run may use the old file — and a script prints a version line at the top of every run.
- **The route every scenario starts from is driven by the host first** — a browser test or a look script that passes —
  and the brief names that file as its recipe. A control named in a brief comes from that passing run, never from
  reading the source: the source says what exists, not what is on screen, in which panel, folded or open (13 Oct 26:
  the brief's take-off button was not on the board, and the card with "Accept" sat in a folded panel; the host's own
  browser test of the route failed three times on exactly those steps before anything of the app was wrong).
- **It names the area's part of `docs/find-your-way.md`** — where to click for the common tasks, each route pressed on
  GitHub's run — and every route new since `main` (the agent's reading), so the walker does not hunt for controls (D4634). **Never for the plain-user round:** that round finds
  its own way, and says what was hard to find. A walker doing both does that round first and opens the guide only after. The report also names any other place the walker got stuck, for the guide.
- **Scope and stopping:** the number of scenarios; one picture per assertion that matters; "stop and report after N
  failed attempts at one gesture"; "send your report ONCE, after stopping every script and browser you started".
  Return the whole report in the final reply. Also write it to the named file where permitted. The host saves
  the reply if necessary and verifies the saved report before counting it. A walker's cost is its own token count
  (the harness's figure): a reading of his allowance needs the host silent for the whole window, so promise one only
  when it can be.
- **A window that opens on a filtered view** names, in the brief, the view it opens on and the one to press to see
  the walk's own changes (from Edit Schedule the changes window opens on "Affects schedule", which leaves out a leave
  balance or a grade the walk changed: "Everything" shows them).
- **A scenario with an EXPECTED line is PASS or FAIL** (the order's §4), and its EXPECTED line was checked against the
  rulings before the brief left (the order's §4, "Before a brief leaves").
- **A helper's own copy holds no old walk pictures** (his D2290, D2292, 22 Nov 26 — `scripts/lean-copy.mjs`, which
  hands the helper the same note when it starts); every other file there stays, the drawing check's records whole. A
  brief that needs an old walk's pictures (a "before" picture, a re-walk or a re-drawn picture written into an old
  walk's folder) names that folder and tells the helper to run `node raptor-port/scripts/lean-copy.mjs get <folder>`
  first — seconds, no download: git skips a picture re-written there without a word, and the commit guard then stops
  the commit. To only look at one, the main folder holds its own version — for this branch's own walks, fetch. A new
  walk's pictures are never saved into the project (his D3374): the brief names the walk's picture folder on D (§5).
- **Each helper gets its own scratch sub-folder, its own output folder and a file prefix of its own** (`<job>-a-*`) for
  every file it writes — scripts, helpers, scratch output — and writes nothing outside them (8 Nov 26: two walkers named
  a helper file alike, and one overwrote the other's mid-run).

## 3. Fixtures

- Set the form date when the real clock could land outside the intended period. Verify the actual destination.
  Record all settings, including the selected mode, before a change. Restore the opening state exactly.
  Frame a disappearing mark by row text that will remain.
- **A fixture that will be SAVED and reopened** — at another size, as another role, by another walker — and any script
  that reloads, checks that something is kept, or uses a test switch that works on the browser's store (`?savefail`,
  D1666), is built on real storage in a fresh browser context, never on the app's "start fresh" address (`?fresh=1`),
  which keeps nothing (29 Oct and 8 Nov 26: six "not kept after a reload" FAILs, and a failed-save band that never
  showed; a guard is filed, `[CHECK-TOOLS-HARDEN]`). Built there,
  the saved file is empty, the reopened world is a perfectly valid demo week, and every later step fails "no such
  line", which reads like a defect in the app. A new browser context is already clean. Straight after reopening a
  saved world, assert one fact the fixture made — a man on a row — before any step runs. (A saved world is also tied
  to its port: `docs/handpass/README.md`.)
- **A saved world is laid into a WebKit context by an init script, never by Playwright's `storageState`:** in the first
  context of a freshly started WebKit the stored records arrive cut short (5 Dec 26, D3315's walk: 240 of 384 — the
  accounts among those lost), so the sign-in lands on "Your access is suspended" about one opening in three and every
  later press times out, which reads like a race in the app's sign-in. Lay the records with `addInitScript` (as
  `scripts/drawcheck/lib.mjs` `layWorld` and `scripts/handpass/n278/sc-lib.mjs` `mk` do) and assert the count landed
  before the first step (`sc-susp.mjs` counts the records at each opening; it found the trap on the old `mk`).
- **A fixture step asserts that it landed** before the step that relies on it, and a helper answers every confirmation
  the real control can raise (the Leave War's "below zero — tap the same leave again") — or the fixture silently lacks
  its record and the failure is blamed on the app.
- **What an action created is named by the difference** between the ids before and after it, never by position: one
  door puts a new record at the top of a list, another at the bottom.
- **Two people acting in turn share one tab** — sign out and in between them — or the acting tab is reloaded after the
  other's step. Each tab reads the stored records only when it opens, so two live tabs are two devices that never
  sync: a two-tab step tests just that (the order's §6, a storage writer), never two people on one store. A FAIL from
  two live tabs is reproduced in one tab before it is filed (19 Nov 26: B's "read" mark, saved in tab 2, was unknown
  to A's Undo in tab 1; an hour went on proving the FAIL the walk's own).
- **A fault seen only with a fixture planted straight into the data is checked through the real door before it is
  filed.** A planted record can have a shape no door writes (17 Oct 26: an end date without its year; a backlog item,
  its place and an engine change were built on it, and every real door writes the year). If the real door cannot
  reproduce it, the item says it was seen only in planted data.
- **A stand-in keyboard is set at the page's own height first, and plays his iPhone's measure as well as Chromium's.**
  The stand-in visible screen starts at the size the page had before its width was set (1668 on a 684 screen) — give it
  the real screen before the tap, or the app never learns the full height. And once the keys are up and the screen has
  panned, his iPhone gives every box from the top of the VISIBLE screen and the layout's height as what is left below
  it: a stand-in that only moves `offsetTop` tests a phone he does not have (four rounds of the keyboard fix passed
  every check on Chromium's measure — his `?kbdebug` recordings of 25 Oct 26 showed the other; the way to play his is
  `scripts/handpass/kbs-his-measure.mjs` and `e2e/kbscroll.spec.ts` KS3g). **Its motion is his phone's, measured off his
  screen — never the app's own numbers:** round 5's test played the keys' slide on the very curve the app glided on, so
  it could only pass, and the window dipped 90–145 points on his phone (his recordings of 11:49 and 11:54 — the slide read
  at sixty frames a second off the `?kbdebug` readout, which stands at the pan: `kbs-slide-walk.mjs`, KS3j).

## 4. Steps, and what they assert

- Use a unique control or exact label. Log the actual name and verify the outcome. Walker and host check the
  name and replay any mismatch before calling a control inert. For week comparisons start each independent
  case fresh, use real navigation after arrow presses and verify both dates.
- Compare screen coordinates before and after: neighbours above and below, window, content and foot controls.
  Record heights and row counts at each affected width, including the owner's. Explain regressions against
  the ruling. Assert required alignment and fit, never incidental wrapping.
- **The words a person SEES are the parts with a width, never `innerText`** (met 16 Oct 26, Quals' one row, D935). A label
  that keeps its full words for a screen reader (clipped to 1px) beside a short form still counts both in `innerText`
  and `textContent`: read the children whose box is wider than 1px. The walk and the browser test both tripped on it;
  the pictures showed the right word.
- **An event a script makes for a listener on the whole page is made to bubble** (`new Event(type, { bubbles: true, cancelable: true })`) — the browser's own gesture and touch events bubble; one made without it never reaches a listener on `document`, and its "not cancelled" reads as the app's fault (2 Nov 26, [NO-PAGE-ZOOM]). **Touches made inside the page in WebKit drive no browser scroll and no pointer events:** a scroll, a swipe the browser makes, or a pinch read by pointer events (the Tracker's chart) cannot be walked that way — walk it in Chromium by real fingers over CDP and say so in the sheet. **And a CDP finger in a HEADLESS Chromium never ends the browser's own scroll:** the strip follows each move and stops where the finger lifts — no fling, no snap, no `scrollend` (3 Nov 26, the [WEEK-CROSS-END-CARDS] mock-up; a bare snapping strip did the same). Where the app's own script settles the week (the phone's snap-hold) it hides this; where the browser must settle it, launch Chromium `headless: false`, and say so in the sheet.
- **A word is found by the element that draws it.** To assert a word is shown, find a drawn element — a box wider than
  zero, inside the surface being checked: the app keeps hidden copies (the week behind the board, a phone's frozen
  band) — whose OWN trimmed
  text equals the word — never a word-boundary pattern over a container's text, which runs words together ("DrifterOD",
  "…ODLATE…"; 24 Oct 26, four tries). Words a person typed stand in a box's `value`, never in `innerText`: read the
  `input` and `textarea` values too, and check that a row is there by an element keyed to it (its id-carrying button),
  not by a panel's text (25 and 26 Oct 26). Read a grid cell's text once on screen before writing what it should say
  (the Leave War's "FO*").
- **Press the control the app routes.** Choose it by its action attribute, and use text only to choose AMONG those — a
  label is echoed in a neighbour's caption. Aim at the control's own box (the "+ add", the button), never at a
  container's centre: once a row holds people, its centre is a man's puck.
- **A control reported MISSING has had every door tried.** First read whether the state draws it at all (the app's
  drawing rule — with "+ SANS" on, a ran SANS posting has no posting day, D283); then try every route a person has to it
  — the day itself, a day inside the state, a menu — logging which worked and picturing each failed try. One remembered
  route the state has changed is the script's FAIL, not the app's (5 Nov 26: three first-run FAILs of that shape).
- **A drag is aimed at the TARGET's measured box, never by a distance from the grip** (15 Oct 26: 1.6 rows below the
  grip landed in the next formation on a desktop and back in place on a phone). Record the order before and after, so
  a drop that landed in place is told from an app that failed; a mark painted after the redraw is waited for, never
  looked for once. **Every mouse move is written from a measured point** (the press point, a box's middle): the test's
  mouse stays where the last move left it, so a move written as "the list's middle minus 44" after a flick went down
  two rows, not up one (17 Nov 26). Before blaming the app for a wrong landing, log the page's own presses and scrolls.
- **Two taps at one point closer than about half a second are a double tap** in Chromium's touch emulation, which
  selects the word under the finger (19 Oct 26: the typed digit replaced only "00"). Wait about 600ms between taps on
  the same box unless the step is about a second tap, and print the box's selection when a typing step fails.
- **A box that saves when it is left is also tested with no blur before the next press.** On an iPhone a tapped button
  takes no focus, so the box never blurs and its words are lost; Chromium's walk passes the same order (24 Oct 26, the
  bid window's Remarks). Press with no blur in between — a unit test's events, or `element.click()` after focus.
- **A locator that READS a result is copied from the markup that draws it** (or from an existing test of that element),
  never composed from a neighbour's attribute. Where a new walk script and a new browser test share a read, run the
  walk first: it is the cheap place to find that the read is wrong.
- **A step whose right result is that NOTHING changes** — a refusal, a no-op — also asserts positive proof that the
  gesture happened: the drag's ghost, the caption under it, the refusal's own words. "Nothing written" cannot tell a
  correct refusal from a press that landed off the screen.
- **A clean-up step is a claim too.** A step that cancels a gesture asserts that nothing changed (the store, the changes
  count), or ends it by a move that cannot change anything (back onto the man's own seat) — never assumes a key cancels
  it (31 Oct 26: nothing listens for Escape during a drag, so each "cancel" dropped the man where the mouse was). A change
  is taken back by the app's own Undo button (`#undoBtn`; on the board `#sbUndo`, §7), never the keyboard's undo keys,
  which did nothing in the driven browser (13 Nov 26: the "put back" picture still showed the change).
- **A negative assertion first asserts that its subject exists:** "not greyed" passes on a row that was never drawn. So
  a check of a clip, a pin or a hide reads both sides — what must not show AND what must — and a pinch step asserts that
  its zoom changed (31 Oct 26: "names never drawn over the corner" passed a names column left blank mid-pinch, and "no
  frozen row off its columns" passed a frozen row that was missing). **And the read itself is calibrated:** every
  pass/fail line a script prints for the first time — a new script's, or a new line in an old one — is run once on a screen known to be clean and once on one known to be changed
  (tap an ordinary puck and see the same read report "picked"), and the step names that control; a read that gives the
  same value in both states fails the step — and it reads the one element that carries the answer, never the page's
  whole text (13 Nov 26: a search for the word that marks a waiting change matched the change history's count label, and failed a
  clean screen). A check that something appeared reads whether it is SHOWN (its size, the property that hides it), never whether
  it exists, and a press by screen position first brings its target into view (8 Nov 26, three times in one job: a
  global the built app never sets, a window frame always on the page but hidden, a press on a switch scrolled off).
- **An absence is judged after the slowest route to presence.** Name what would have moved and wait out the slowest way
  it could (14 Oct 26: End in a scrolling list settles after about 750ms; a check at 450ms passed), or read the cause
  directly (the scroll position over time). A judge for "X is absent" is written as absence, never through X's own
  fields (`!!b.show && b.show.visible === …` reports WRONG exactly when Show is rightly absent).
- **A place measured to press later is measured once what holds it has stopped moving** — the Inputs and SANS months
  slide in 28px over 240ms when turned, so a date measured straight after ‹ or › is read mid-slide and a press sent there
  later lands on the date beside it (2 Nov 26, [INPCAL-HOLD-FLAKE]: one test in five pressed the 19th for the 20th, once
  November made it turn back to October). Wait on the motion itself — `e2e/app.ts monthStill` for those two months — or
  measure again just before the press. **What moves by itself AT the press (a glide, a fling) is measured inside the
  page, never by two round trips from the test runner:** a capture listener on the window records the value before the
  event, and another capture listener schedules the "after" read two animation frames on — never a bubbling listener,
  which a page that stops the event never reaches (17 Nov 26: a glide read in one step and pressed in the next passed
  twice on the PC and failed on GitHub's slower machine; the bubbling "after" then read nothing on correct code).
- **A check over a list asserts the list's size first, and the premise that fills it** — `every(…)` over an empty list
  passes (21 Oct 26: a fault dropped the picked seat, the list emptied, and "0 of 0" passed).
- **Every scroll step asserts that the scroll position moved** — of the scroller the step means to move, not the window
  — and "in view" is read with `elementFromPoint` at the
  visible part's middle, never from the box alone: a scripted touch scroll (`Input.synthesizeScrollGesture`) left the
  Leave War grid where it was, and the app bar or a frozen heading can stand over a box that is "in view" (25 Oct 26).
- **`elementFromPoint` proves a surface that takes presses** (a window, a calendar, a button). It skips one that takes
  none (`pointer-events: none` — a passing note, a mark) and returns what lies beneath: prove that one by its box inside
  the screen and its computed visibility and opacity, and open the picture (20 Oct 26: eleven false FAILs on the note).
  So "nothing stands over it" passes under such a cover: also compare the box with the box of every note, banner or
  overlay showing at that moment, and take the settled picture while it still shows (11 Nov 26: 95 scenarios passed a
  box the note hid; the host saw it in the pictures).
- **A gesture meant only to LOOK** — a tap or a hover that reads — on a surface that can also be edited counts the
  writes before and after (history lines, the stored record) and requires none: the tap that reads can be the tap
  that saves.
- **A single-slot surface** (a toast, a banner) is read for what it is LEFT showing after the whole action.
- **A new card, form or panel has its geometry measured**, not only its content: the main controls' left and right
  edges against the fields above, and inside their container. Looking normalises ten pixels.
- **A fit check is run with the LONGEST content the control can hold, in every instance.** Fill each box (the widest
  weekday and month: a Wednesday in a long month) before measuring: four empty boxes of five passed, and two of them cut
  "Wed 28 Oct 20…" once filled (13 Oct 26).
- **When a typed mark becomes a drawn icon, assert its PLACE as well as its presence** — the icon's box beside the words
  (its right edge at or before the words' left, their middles within a few pixels) and the control's height unchanged
  (21 Oct 26: "wears the icon" passed 71 of 71 with one icon drawn above its words). A new button's computed background
  and border equal those of a button of the same kind beside it (22 Oct 26: two new buttons drawn in the browser's grey).
- **A step that reads a SAVED record takes its key from the built app's storage** — on a built site the Leave War's
  records are `raptor:leavewar/rec:…`, not the `leavewar:rec:` its unit tests see — and the script proves the read once,
  on a write it has just made, before any step relies on it (24 Oct 26: seven checks read nothing).
- **Leaving a control.** A Tab inside a date box steps to its next part: leave it with Enter (where the app commits on
  Enter) or a press elsewhere. End and Home stop at the end of the wrapped LINE on a phone: use the document-level key
  (Control+End). When a "left the box" step fails, record `document.activeElement` before blaming the app.
- **A scripted finger RESTS before it lifts** (about 90ms after its last move, as a finger does). A swipe sent as a
  touch-start, a burst of moves and a touch-end with no pause lifts at full speed; the test browser then believes a
  fling is under way and SWALLOWS THE NEXT TAP — seconds later, on another page — which reads exactly like a dead
  button (13 Oct 26: a tap on a date box "opened nothing"; the Inputs calendar built before that job did the same
  under the same script). And a swipe that must BEGIN on a control starts at that control's centre, not half the
  swipe's length to one side of it. Worked example: `swipe()` in `scripts/handpass/odc-look.mjs`.
- **One finger of several is lifted by a touch-end that NAMES it** (met 21 Oct 26, `[TRK-PINCH-OLD-EDGES]`). Over
  Chromium's touch input (`Input.dispatchTouchEvent`) a move that leaves a finger out of its list does NOT lift it; a
  `touchEnd` listing a point lifts that finger only, and an empty list lifts them all. The 18 Oct 26 walk's "the finger
  left down after a pinch" step lifted its second finger by leaving it out of a move, so it never lifted it. And a third
  finger's tap presses nothing while two others are down (no click is made): press a control under a held pinch with a
  mouse click. Worked example: `scripts/handpass/trk-small-walk.mjs` (P4, P7).
- **Navigate by reading the screen's own heading** until it says the wanted month, day or tab — never by a fixed
  number of steps — and write what was reached into the run's log ("calendar on: July 2026").
- **Every sentence a script prints is built from what it just read**, or is a plain description of the action. A typed
  conclusion outlives the fact it described: on the re-walk it prints the old story beside the new reading.
  Conclusions are the walker's, in the report. And every assertion's note prints the observed value it judged, so a
  FAIL can be read without a re-run.
- **A check whose own set-up step could not act reports NOT WALKED, never FAIL**; a helper that fails says why ("not
  armed", "nobody offered").

## 5. Pictures

- A native hover title may be absent from the picture. Read it and label a separate caption as the walker's.
  Clean up only named disposable outputs this run created. Check tracked paths from the root before touching
  a folder and preserve every tracked file and required picture.
- **Where a walk's pictures go (his D3391, 7 Dec 26, restating D3374; [WALK-PICS-TO-D]).** A walk still takes every picture it needs —
  a walk with no picture did not happen, and a phone tap still gets its own — but none is saved into the project. They
  are written to the chat's folder on D, `D:/raptor-work/<chat>/walks/<date>-<job>/` (a helper's under it, by its
  prefix), handed to the script as its picture-folder setting (§1); the shared drivers `lib.mjs` and `trk-lib.mjs`
  have no default folder and stop when `HP_SHOTS` is not set. They stay there until two weeks after the job is
  merged live, then go with the weekly sweep; a chat deleting its copies never deletes them (D3373). The project keeps
  for good only the few that decided something — a fault, a fix's proof, what his look at the built app approved — and
  one picture of the everything-day per walk (his one-minute check's item 2 opens it from the sheet on his phone): the
  host copies each into
  `raptor-port/docs/handpass/kept/<date>-<job>/` and the evidence sheet links that copy. `.gitignore` leaves any
  picture written under `docs/img/handpass/` out, and the document check fails one forced in (`git add -f`): take it
  out before it is pushed — the check's own message says how (a picture committed and taken out again still carries its
  bytes in the history). The drawing check's own folders (`drawcheck`, `drawcheck-records`)
  are saved as before. A mock-up or drawing made for his look before a build goes under `docs/mock/<date>-<name>/`,
  never a walk folder — a drawing script that defaults into one is pointed there.
  A picture re-drawn in an OLD walk's folder (a test or old script that writes there) is not saved either: copy the new
  picture to the walk's folder on D first, then put the old one back with
  `git restore --source=HEAD --staged --worktree -- <file>` (staged or not) before committing; the document check fails
  changed content there too, but not an old picture moved or put back unchanged. Pushed already: start a new branch
  from `main`, bring the work across without the commits that carried the picture, and open a new pull request — the
  old one's copy stays on GitHub until the talon switch. Every open branch brings `main` in by a merge (a multi-squadron
  section chat brings the batch in once the batch has, never `main` directly — D3003) — never a rebase, and no amend of
  a commit carrying walk pictures: either re-makes it under the rule — before its next walk once this is live: a commit made after the rule
  reached `main` is under it on any branch; the chat that merges this tells the open chats.
- **A step leaves on screen what it asserted.** Its picture is taken after the step's function returns: close a dialog
  at the START of the next step, not inside this one, or the picture shows the plain page. Whoever cites a picture
  opens it.
- **A fixed-coordinate picture ("the top of the page") scrolls to the top first**, and any helper that scrolls runs
  after it: a row that slid under the sticky bar reads as a new defect. Measure the claim, then picture it.
- **A framed picture brings its subject into view first.** The shared `pic(…, { around })` clamps a box that is off the
  screen to the screen's edge and pictures the top bar, while the step's measure, read from the element, passes
  (15 Oct 26). Until the helper refuses it, scroll the subject into view before framing it.
- **A script writes only under its own checkout, or its pictures to the walk's folder on D** (the first bullet), every
  other path resolved from the script itself (`import.meta.url`) — never an absolute path into a worktree: worktree
  folders are reused by other chats. Its logs and scratch files go to
  the session's scratchpad or a folder under the checkout, never a fixed name in the shell's `$TEMP`, which is one
  folder for every chat on the PC (16 Oct 26: a run's `$TEMP/after.txt` held another chat's list).
- **Nothing a walk keeps goes under `raptor-port/test-results/`** — not a script, a picture or a record: every Playwright
  run empties that folder before it starts. On 8 Nov 26 a browser-test run deleted a reviewer's whole evidence folder
  (its pixel records and side-by-side pictures) and the host's two re-walk scripts, written there an hour before. A
  script goes in `scripts/handpass/`, its pictures in the walk's folder on D (the first bullet), its other records in the job's `docs/img/handpass/`
  folder or the scratchpad.
- **On a phone, a tap gets a picture right after it (owner D1281):** within about 100 ms of the lift, the pointer left
  where it pressed, besides the settled picture — an iPhone keeps the tapped thing "hovered", the test browser does
  not, and a fault that lives in that state is otherwise never pictured (the bug-check order §7.10).
- **One run, one folder.** A script that numbers its pictures empties its folder first, or writes a folder per run:
  two runs' pictures under interleaved numbers are no evidence. It empties it only on an unfiltered run: a run with a
  step filter (§6) writes to its own sub-folder (`<folder>/only-<filter>`) or refuses to clear (2 Nov 26: a one-step
  re-run wiped the full run's pictures). Each attempt writes to a fresh sub-folder and never reuses a picture number
  within that attempt. Before hand-back, identify the final run and its picture count; label earlier attempts
  separately. Keep every picture that supports a finding or a before-and-after comparison. Failed attempts must never
  be mixed into the cited run (8 Nov 26: about sixty stale pictures sat among the cited ones, some sharing a number).
- **A picture of something moving carries its own moment, on the clock its motion is drawn on** (25 Oct 26, the keyboard
  slide walk). Chromium's screencast stamps a frame later than what it shows, and its compositor draws a moving window
  between the page's own frames — a frame ahead of anything the page itself paints: pictures timed by either showed the
  fixed window 15–18 points low and the page behind it, the numbers saying it held still. Stamp each frame with a mark
  the compositor moves (`kbs-slide-walk.mjs`: a 4px mark sweeping the foot of the screen, 400ms a sweep, its sweep told
  by a colour the page paints) and time the picture by it.
- **What is on screen is counted on PAINTED frames** — a screencast or a recording — never only on a log the page's own
  code keeps: the browser moves and paints a scroll before the page hears of it, so that log cannot see that frame
  (8 Nov 26: the page's log said the blink was gone, the painted frames still showed one). The page's log may stand
  beside it for timing. Name the frame the decision rests on in the sheet; the host opens it.
- **His phone recordings are read frame by frame.** Read his phone recordings in Edge (`channel: 'msedge'`): open a
  local video page, seek with `currentTime`, wait for `seeked`, and capture the video element. Save sheets of eight
  frames sampled every 0.25 s with the evidence.
- **An animation is checked frame by frame** first, in WebKit (the iPhone's engine) as well as Chromium: every
  animation paused at fixed moments (`document.getAnimations()`, `currentTime`), one strip per engine and option, read
  for order and direction (`raptor-port/scripts/handpass/talon-claw-frames.mjs`).
- **A response is timed from the press**: a capture-phase `pointerdown` read with `performance.now()`, and each frame
  stamped with `performance.now()` inside its own callback — the click's time stamp and a frame's start time both fall
  after a freeze that begins at the press. Cross-check an "it was instant" once against the browser's long-task record.
  A check that something animates samples a whole cycle, never two looks that may both fall in a hold (3 Nov 26).
- **A frame measure keeps every raw interval.** Establish the display's refresh interval and report buckets around
  its multiples, stating the boundaries used. The 20 / 34.5 / 50 ms boundaries are the recorded 60 Hz case, not
  defaults for every display. Repeat the run before trusting a total, and switch the suspected style off for one
  comparison before choosing a fix.
- **A close-up is made by its browser context:** set the pixel density when the context is created — an override sent
  later, on a second debugging session, was ignored (6 Nov 26). A developer-protocol screenshot's clip is in PAGE
  coordinates: on a scrolled page, add the scroll offset (8 Nov 26).
- **Whether letters fit is measured on their ink, at the size the browser drew them** (6 Nov 26, [LW-CELL-COMBOS]). A
  text's box runs a few px past its capitals, and counted corner tags clear of the letters as covering them: draw the
  same letters on a canvas in the same font, size and spacing, and test those pixels (`lw-cell-combos-measure.mjs`).
  Before missing letters are called a fault, ask whether the design hides them (a joined bar's later days carry their
  code in see-through text), and check one box's ink against another box as well as against the corner tags.
  And WebKit — the phone tests' browser, as on an iPhone — never shrinks under a zoom a letter set at 9px or more below
  9px: the grid's 10px boxes are drawn at 9px at the phone's opening zoom and spill past their boxes zoomed right out.
  Read the drawn size; never the stylesheet's size times the zoom.

## 6. The re-walk

- Find scripts by old wording and route. Brief the changes since their revision. Check every stored key and
  expected outcome against current rulings before rerunning.
- **The first walk's pictures are the defect's evidence: keep that run's folder on D as it is, copy those that show
  the fault to `docs/handpass/kept/<date>-<job>/` (§5) before the re-walk, and give the re-walk its own folder on D.** A re-walk is nearly always launched by reusing the first walk's command line, so a script takes its folder
  from the environment only when none is already set (`process.env.HP_SHOTS ||= '<folder>'`, on a line that runs BEFORE
  the shared driver loads — the driver reads it once, at import, and a static `import` is hoisted above the line: load
  it with `await import('./lib.mjs')` afterwards, or set it in a small module imported first, as
  `scripts/handpass/ab/ab-env.mjs` does — or the shared driver stops at import: it has no default folder since his D3374, §5), and
  the evidence sheet writes the re-walk's command out in full, with its `rewalk/` folders, beside the first walk's.
  **Before a re-walk, check the folder line of every helper file it loads:** `grep -n "LW_OUT =\|HP_SHOTS =" <its
  files>` must print nothing but the re-walk's own setter file (its one line naming the `rewalk/` folder) — every other
  helper must read `||=` — a helper that sets its folder with a plain `=` writes the re-walk
  over the first walk's pictures (25 Oct 26, twice). Run a re-walk from a small script FILE that sets the folder
  first, never with the variable typed into each command.
- **A re-walk runs only the steps of the places the change touched.** Give the script a step filter (`ONLY=w2`) and use
  it: a script being cheap is no reason to run all of it, and its unrelated steps bring failures of their own (15 Oct
  26: a one-line change re-walked whole, stopped by an unrelated page change before the one step that mattered).
- **Once a finding is fixed, the note that observed it becomes a CHECK** asserting the fixed behaviour, before the
  re-walk runs.
- **A case the red-first test never turned red is proved by the walker's own steps.** Keep them as a small script —
  the same browser settings (a phone's scale, touch, size), the same order, measured at the same places — and run it on
  the walked build (it must show the fault) and on the fixed one (it must not) before that case is called fixed; the
  sheet says which case a test proves and which the script (8 Nov 26: the red-first test failed for the desktop case
  but passed on the suite's own phone, so a green suite said nothing of the walker's phone, turned sideways and back).

## 7. Reading a FAIL — the script's world first

Open the Diagnose row of `.claude/skills/SUPERPOWERS-VENDORED.md` change 10 for the failing case.

Before a FAIL is a finding, ask: what does the world really hold (the seed, the page — is the "bid and award" day
really both)? What is the phone's own route to that surface (a menu, a folded panel — take one picture at the failing
step)? What did the script actually press, and what did the box actually read? Was the role signed in on a fresh
world? Then the order's rule: the host reproduces it. A script's mistake is written on the sheet as one. A fault that
depends on zoom or display scaling is reproduced in a browser STARTED at that scaling (`--force-device-scale-factor`),
never with an emulated picture scale, which leaves the page's own arithmetic at 1.
**A small mark said to be missing** — an edge, a dot, a chip under about 6px — is looked at on a cropped, enlarged
picture, or measured, before it is a finding and before any code is traced (27 Oct 26: a 4px edge "missing" from a
badge was in the walker's own picture all along).
**A walk that pins one clock and not another** — the Leave War's own "today" set to January while notices, postings and
stamps run on the real date — makes faults that are not there: a scenario that crosses the two is reproduced in a unit
test with both pinned before it is called a fault (27 Oct 26: two such findings, one hiding a real fault in the same
code).
**A note without a picture, and a fault seen in passing, are leads, not findings.** Before one enters the sheet, a
handoff or the backlog as a fault, it is read against the area's rulings on that subject and reproduced on the same
build, with the precondition that would make it right where the rulings allow; until then it is written "to check",
never "to file" (29 Oct 26: a note typed into a script, its picture never taken, did not reproduce; 8 Nov 26: a bell
"not lit" was exactly as ruled — the walker's admin had already seen the list).
**A before / after comparison reads the same place on both sides** — the same month, the same day, the same scroll: the
Leave War opens on its bidding window, not on today, so a "same session" read taken as the page opened and an "after
reload" read taken after a month button compare January with December, and an archived man rightly counts in one and
not the other ([LW-GROUPS-STALE-AFTER-ARCHIVE], 21 Oct 26 — filed as a fault, found on 27 Oct 26 to be this;
`docs/handpass/parts/lw-small-1027/groups-diagnosis.md`).
**Three of a walk's own making (the Leave War fixes' re-walk, 31 Oct 26 — `docs/handpass/2026-10-31-lw-fixes.md`):** (a) the test browser's WebKit on Windows keeps no file in the browser's own database (IndexedDB refuses a stored Blob — Chromium keeps it), so every phone walk there shows "Couldn't save that document — your browser storage may be full…" once the demo world writes its documents: a fact about the test browser, not the app — his iPhone's Safari keeps them (he checked on the live app, signed in as the member, 7 Nov 26: no note — [WEBKIT-DOCNOTE-SIGNIN] closed), so a phone walk there ignores that note at a member's sign-in; (b) the app writes a no-break space before a link's "›" (`'\u00a0›'`), so a check that compares the words with an ordinary space fails on right words — normalise it first; (c) a member's own day is a bid window only while his dates are open (D1177): closed, it opens his leave's Remarks window (D1354), so a check of the Duration row must know which window it is reading — and a step that needs his bid window first opens
his month through the admin's own "Open for bidding" window, then switches to the member's view by the name badge
(D292; the recipe is `walkM` in `scripts/handpass/lw-input-range-walk.mjs`).
**A covered button pressed (16 Nov 26 — `docs/handpass/2026-11-16-warn-words-followups.md`):** with the Scheduler
Board open, the page's own Undo (`#undoBtn`) still counts as visible though the board's bar covers it; a script that
presses it lands its click on whatever lies on top, so desktop and phone "differed" where the app did not. On the board
press its own pair, `#sbUndo` / `#sbRedo`, and any control under `#schedBoard`.
**A tap the test browser makes no click of (4 Dec 26, chat 272 — `docs/handpass/2026-12-05-msq-s2-u6d.md` §9):** on a
busy PC (another chat's full check running, or several walks at once) Chromium's phone emulation sometimes sends a
tap's down and up to the button and no click after them. A walk that ran green five rounds then failed two checks
right after a fix, and the fix was not the cause: the build before it failed the same way, 4 runs in 6, with six
copies of the case running at once. Before such a FAIL is a finding, hear the tap on the window (capture, added after
the app's own listeners there; and once more as the event leaves the page) and read three things — did a `click`
come, was anything stopped (`cancelBubble`), was any default refused: a tap with no click, nothing stopped and
nothing refused is the test browser's, written NOT WALKED with what was sent and run again on a quiet PC
(`scripts/handpass/n256/must-walk.mjs`, M5s (b')). And reproduce it on the build BEFORE the change, under the same
load, before the change is blamed. A fixed wait is not the cure — the case failed with 900 ms, with a wait for
every scroller to rest, and passed with no wait at all on a quiet PC. (Met again 4 Dec 26, chat 276, `must-r8`: the
same case, in the whole run, with the checks lock held and no other check running; run alone it passed, 9 of 9 — so
"a quiet PC" is not the whole of it: the whole run's own load may be enough. Run the case alone before blaming a change.)
**The note recorder skips a sentence said twice (4 Dec 26, chat 276 — the same sheet's §9):** the walk library's
recorder of passing notes (`window.__notes`, `scripts/handpass/isr-A-lib.mjs session`) adds a note only when it differs
from the last one it holds. A step that makes the app say the SAME sentence again — a second refusal with the same
words — reads as "nothing said", and a check on it fails though the app spoke. Before such a step, push a marker into
`window.__notes` and read what came after it (`scripts/handpass/n260/gaps-cards.mjs`, F37r2).
**A note watcher polls the note box by its id (1 Dec 26, chat 232 — `[MSQ-S2-U5-LEADS]` point 14):** the app makes the
passing note's box, `#toastEl`, only at its first note (`src/ui/toast.ts`), so a watcher attached only to a box already
there attached to nothing and saw no note (U5's fault 2, a false positive). Look the box up by id at every read, as
the library's recorder does.
**An Escape the library presses on the way (11 Dec 26, chat 358 — `docs/handpass/2026-12-11-lw-return-keeps-search.md`,
chat 358):** on a phone the c299 library's `go()` (and so `adminCat()`, `users()`) presses Escape before opening the ☰
menu when the menu is not on top. With the cursor still in a text box, that Escape goes to the box: Balances' phone search
empties and folds on Escape by design, so walker D's "the search words gone after an archive" (three runs, phone only)
was the script's own key — the desktop took the top bar's link and pressed none. Before a page change, take the cursor
out of the box (`blur()`) or go by the menu without Escape (`rc-lib.mjs goTo`); a state lost only on one device's route
is checked for a key the script itself sent (`scripts/handpass/r358/r358-archive-probe.mjs --noesc`).

## 8. When nothing on screen should change

For load comparisons, repeat the unloaded baseline minutes apart. Flag natural variation for human judgment,
never silently discard it. Repeat a changed group unloaded before attributing it to load.

A refactor, a storage-only change, "leave the other sizes exactly as they are":

- **Record the running app twice and compare the records as text.** Hold the clock still and seed the random numbers,
  so every minted id and time stamp repeats; save each screen's markup and each rule's output as text, on the worst
  realistic world (plain, published, the next week, a phone, another role); compare the build before with the build
  after, byte for byte. First compare two runs of the SAME build — that is what proves the comparison sees only the
  code. An intended difference is saved apart and shown, so that "identical but for X" is literal.
- **Two equal records prove sameness, not coverage.** A recorder that landed on an empty month recorded it equally in
  both builds, and the comparison passed. Assert where each step landed, and open the pictures even when the
  comparison is green.
- **For one size, role or mode that must not move:** dump everything of the out-of-scope cases (words, boxes, type,
  colours) from the build BEFORE the first edit, and compare after it. Write the out-of-scope test first and see it
  pass on the OLD build — that is what makes it a description of "as it was", not of "as I built it".
- **The build before the change** (or `main` beside a branch): `git archive <commit> -- raptor-port
  ':(exclude)raptor-port/docs'` into `D:/raptor-work/<chat>/<short name>` (deleted once the job is live, by step 6 of
  `docs/codex-guide.md` §Reading a commit that is not the branch head, D3373) — the whole app folder but its documents, since the type check also
  compiles the tests, which import `scripts/`, `e2e/` and `probes/` (31 Oct 26: an archive of the source and configs
  alone did not build) — its own whole copy of `node_modules`, never a link (D4333; the command: `docs/gates-and-deploy.md`,
  the four traps met running the checks by hand), built with `vite build --outDir <scratch>` and served on
  another port (a `git worktree` of an old commit fails on this repo's long picture names — `docs/gates-and-deploy.md`).
  Leaving `docs/` out is what keeps it fast — the copy, install and build then take under a minute (6 Nov 26: with
  the pictures, minutes of copying) — and serve the built folder
  from inside the test browser, routing every request to it (`index.html` as the fallback) at `http://localhost:<a
  free port>`: the app's test hooks answer only on localhost, and no second server holds a port (15 Oct 26). For one
  measured number, swap the touched files from
  `origin/main`, rebuild, run the SAME script into a scratch folder, put the files back and prove it with
  `git diff --stat` — never while walkers are served that build. **Prove which build supplies the "before".** Build
  from the named base commit and verify the served bundle belongs to it. Where a check distinguishes the intended
  change from the old behaviour, run it on the base and confirm it fails for that difference. Checks of behaviour that
  must stay unchanged should pass on both builds; their passing does not identify the build (30 Oct 26: the
  checkout's built bundle had been built on the change's branch, and the before walk passed every new word).
- **A storage conversion is walked on data the OLD build really wrote.** Serve the old build, make the owner's kind
  of work through its own controls, and save the browser's storage; serve the new build on the SAME address (storage
  belongs to an address) and assert that it reads — and exports — exactly what the old one did. Hand-made "old"
  records prove the converter only against the builder's picture of the old shape.
- **A storage-shape change is walked with a mechanical check on every step**, through one shared driver: every row the
  gesture changed is named by that gesture's own change record; the state before a reload equals the state after it;
  the reload itself writes nothing. The reload is a step, not only the thing between steps.

## 9. Break tests

The rule is the order's §8, item 4. The runners are `scripts/handpass/breaks.mjs` and `breaks-browser.mjs`, each fed a
list.

- Use the project's actual runner and options. Give a hidden backstop a direct test. Restore in a finally
  step and verify the original bytes.
- Isolate timed-out files under the same break. Inspect individual timings and leftovers before blaming speed.
  For repeat claims compare matched assertions. A break caught only by the candidate disproves removal.
  A stronger survivor alone does not prove a repeat. Keep all of D3950's checks and show him the list first.
- **`breaks.mjs` first runs the chosen breaks' guard tests unbroken, and counts a break CAUGHT only from vitest's own
  report:** a test that failed, other than by timing out, and had passed unbroken — check it failed at the assertion
  that matters (the order's §8 item 4). A run cut by its time limit, tests that failed only by timing out, a file that
  did not load or ran no test, or guards already failing unbroken is ERROR; a break whose `find` is not in its file
  exactly once, or whose file is gone, is SKIPPED. ERROR and SKIPPED prove nothing either way: fix the cause (or
  re-target the `find`) and run that break again; only NOT CAUGHT — its tests stayed green — is a rule with no test,
  read by the four readings below. Any break not CAUGHT ends the run red (exit 1), on his PC as on GitHub
  ([CHECKS-ON-GITHUB], D3500).
- **A unit list whose chosen breaks name more than one test file runs on GitHub's machines, split across up to eight:** his PC
  refuses it and prints this line (D4430). One whose breaks all name the same file may run on either — the branch pushed with the list and
  the code it breaks: `gh workflow run breaks.yml --ref <branch> -f list=scripts/handpass/breaks/<list>.json
  [-f only=1,4,7] [-f machines=4]`. Read the run's summary — on the run's page, or printed in its `report` job's log
  (`gh run view <id> --log`): one table of the results that came back, by break and machine, red unless every break is
  CAUGHT and every machine reported — a machine that sent nothing has no rows, so read "What is wrong" under the
  table; each machine's results: `gh run download <id>`. Nothing broken leaves a machine. Browser and walk
  lists stay on his PC for now ([BREAKS-BROWSER-ON-GITHUB]).

- **A run that did not happen is not a break caught (D4430):** a script that judges a break by vitest's exit code puts the
  file back, then calls `stopIfNotRun(result)` (`scripts/pc-door.mjs`): on a refusal (2) or a busy PC (75) it says so and stops.
- **Commit first, and break where nobody is reading.** The runner restores the exact bytes it changed. By hand,
  restore from a copy taken just before the break — never `git checkout` / `git restore` on a file with uncommitted
  work, which returns it to the last commit and throws the fix away — and read `git diff --stat` afterwards. While a
  reader or a walker is using the checkout, break in a separate worktree at a SHORT path with its own whole copy of
  `node_modules` (D4333). A runner that edits source holds the tree until it prints DONE: no edit, build, browser test
  or commit meanwhile.
- **Re-run the WHOLE list after the last code change**, not only the breaks for the lines that changed: a later fix
  that covers the same case makes an earlier guard's break silently green (17 Oct 26: 34 of 36 caught after the read's
  fixes). Read each one that stays green by the four readings below.
- **A walk or look script used as a break test's detector is pointed at a scratch folder.** It empties and rewrites
  its evidence folder on every run, so six broken builds replaced the committed pictures with pictures of broken
  screens (13 Oct 26). Run the look again on the true build afterwards.
- **Prove the list runs before trusting its reds.** Run the guard suite once unbroken and compare its file count with
  the list — a mistyped file name "guards" nothing. A `find` that does not match exactly once is re-targeted, never
  counted. A test selected by name is confirmed to have RUN.
- **A break that stays green has four readings — say which.** (1) No test: write one, for the BEHAVIOUR, and run the
  break again. (2) The break never met a test able to see it: search the whole suite for an assertion on that
  surface — especially tests that boot the real storage — and run the break against it. (3) The wire is invisible to
  that test world (layout, a scroll window, real events): write the watcher in the real browser, and prove it against
  the broken BUILD. (4) The line decides nothing: would anyone see a difference? If not, delete it and run again — or
  it is a second guard whose behaviour another wire's break already pins: record which, and why the cut one cannot be
  reached by new data (D56).
- **A rule held in two layers** — a door's own refusal, and the save boundary behind it — is broken one layer at a
  time, and each layer's test asserts something only THAT layer does: the exact wording with no rollback tail, one
  message and not two, no command attempted. An outcome-only test cannot see that the outer layer is missing.
- **A mapping** (a palette, a lookup, a label wired to a token): at least one break per wired place swaps in ANOTHER
  CURRENT value, not only the retired one. A break caught only by "the old value must not come back" proves that
  guard, not the wiring.
- **Each new test is proved red in the medium it runs in.** A list that runs unit tests says nothing about a browser
  test. And a browser test of an act that shares a code path with its own set-up takes its "before" from a value read
  BEFORE the set-up.

## 10. The drawing check (his D1494, 29 Oct 26; a standing step of every build with a drawing, D1495)

The script is `scripts/drawcheck/` — `record.mjs`, `check.mjs`, `compare.mjs`, a part list per screen under `specs/`,
and `selftest.mjs`. The worked example is M5a's (`specs/lw-m5a.mjs`). When it is run, and what a difference leads to:
`docs/bug-check-order.md` §7.0 and §7.10.

- **Record the drawing when it is drawn**, from `raptor-port/`: `DRAWCHECK_SPEC=scripts/drawcheck/specs/<screen>.mjs
  DRAWCHECK_APPROVED=<the approved pictures' folder> DRAWCHECK_DIST=<the drawing's build> DRAWCHECK_DRAWN_ON='<branch>
  at <commit>' [DRAWCHECK_ORIGIN=<the address the drawing script opens; default http://localhost:4197>] node --import
  ./scripts/drawcheck/record.mjs <drawing script>`, the drawing script's own pictures sent to a scratch folder, never the
  approved one. At each picture the part list names, it saves every part's measure and a whole-screen picture beside
  the drawing (`docs/mock/<area>/drawcheck/`). Each record says whether its replay drew the approved picture (no pixel
  more than 24 colour levels off); a record that differs, or that was never compared, is not a record of the approved
  drawing — find why, or record it again, before trusting it. The drawing's build is the commit it was drawn on, built
  as §8 says.
- **Name the parts a person would point at** — the window, a row, a switch and its lit half, a column of figures, a
  name — each with its drawing selector, its build selector and what is compared. A part inside another is measured
  from it (`rel`), so a row that moved down the page does not make every figure in it "move". A figure with no box of
  its own is judged by where its words are drawn (`words-place`), never by an invisible box's width. Where the drawing
  colours words through a child (a bold span) and the build colours the column, the part names the child for the
  colour and the column for the place (29 Oct 26). A part the drawing script marks for him with an inline ring (a
  box-shadow or border in the marker colour, `#ff2d95`) leaves that look out of its checks, a comment naming the
  marker — or the run reports his marker as a missing design (29 Oct 26, M5b's Quals heading).
- **Reuse a drawing script's own measuring function, copied whole, for the measures it already covers.** Keep the
  part list and every safeguard above and below: the approved-picture comparison, the states and properties measured,
  the refusal of missing records or unreachable states, the marked comparisons and the precise record of each
  difference he keeps (D1494, D1495). Add any missing measures before calling the drawing check complete.
- **Bring the build to the drawing's own world** — the same people, leave and clock, the same lock and switches: each
  state's `reach` in the part list brings the build there through the same doors the drawing's stage script used
  (M5a's: the bids by the localhost bridge, approve and refuse pressed in the real window), and returns a sentence when
  it cannot — the state is then NOT CHECKED. A drawing taken with the page scrolled says nothing about a window docked
  by the page's position: give every docked or floating part a second state measured against the same record
  (`drawing.record: '<state>'`) with the page at its top (M5a's window stood 136px lower there, and matched in the
  drawing's own scroll).
- **Run it after every change**, from `raptor-port/`: `npm run build`, then `node scripts/drawcheck/check.mjs
  scripts/drawcheck/specs/<screen>.mjs --dist dist --out <folder>` — the run whose report goes to him into
  `docs/img/handpass/<date>-<screen>/drawcheck/<run>` (a folder named `drawcheck`, which `.gitignore` saves and the talon
  switch keeps), every in-between run into the walk's folder on D (his D3374: only what decides something is saved; a
  `<date>-drawcheck-<screen>` folder, as before 7 Dec 26, has its pictures left out) (each run empties
  its `--out` folder: give the run whose pictures go to him a folder of its own, §6). Red while any difference is
  unexplained, any state has no drawing record, or any state could not be reached (its `reach` returned why); page
  errors are listed but do not turn it red. Open the pictures before reporting a difference: a part off the screen is
  listed, not pictured.
- **A difference in a rule with no visible effect** (an edge of no width, a see-through fill) is the comparing's
  fault: fix it in `compare.mjs`, add that look to `selftest.mjs` as one that must not count, and name it in the
  closing report — never drop the part or its check to turn the run green.
- **Each difference goes to him side by side (D1426)** — the report's pictures are that page's pictures. One he keeps
  goes into the part list's `accepted` list — `{ state, part, check, why }`, `why` naming his ruling — with `check` set
  to the one kind of difference he kept (place, width, fill…), so a new difference in the same part still turns the
  check red (the script refuses an entry without it); the report still shows the kept one, marked. A kept place or
  size also carries the value the build had (`build`), so a further move of that part is a new difference (added with D1497, 29 Oct 26 — the agent's own way of keeping what he kept).
- **After any change to the comparing**, run `node scripts/drawcheck/selftest.mjs` (it feeds the comparing each kind
  of difference M5a showed, and each look that must not count, and fails on a miss); after a change to the measure,
  the recorder or the runner, re-run the check on M5a's build at 794346689 and compare its report with the committed
  one.
