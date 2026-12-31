# TRACKER — known gaps

> **No standalone export any more (owner, D1538, 31 Oct 26 — "The tracker will not be exported anymore. It will live in
> this app.").** Every passage below that speaks of the standalone Tracker going back out to `seejiaokai/Tracker` — "the
> standalone rule" (9 Sep 26), and the notes that "a standalone export of the Tracker must carry" Raptor's date box,
> `ui/kbscroll.ts` or `ui/edgescroll.ts` — no longer binds a change: they are kept as the history of why the code is
> shaped as it is. **[TRK-STANDALONE-LEFTOVERS] (5 Nov 26) took out the code kept only for a standalone Tracker:** the
> storage doorway's bare `ocu:` path (with nothing plugged in — only a unit test that never runs the boot — it keeps its
> records in memory; a browser's old `ocu:` keys are still brought in once by the browser backend) and the bar's own
> ↶ ↷ with the `hosted` flag that hid them inside Raptor. **Kept, each for a reason that is not the export:** + Add's
> `Student callsign:` prompt with nobody to offer (Raptor's roster offers aircrew only, so a store whose one person is
> ground crew hands over nobody); `role.js`'s and `people.js`'s no-import shape (Raptor's logout must not pull in the
> chart engine, and the Tracker reads nothing of Raptor's store — the three seams); the answers each bridge gives with
> nothing wired (only a unit test reaches them). **Taken back to Raptor's own ([TRK-KEPT-COPIES], 8 Nov 26):** the
> Tracker's pencil, Reorder, gear, Reset and list are the app's own icons, and its page colours link to Raptor's tokens
> (`trk-palette.test.ts`); the magnifier too since 8 Nov 26 (D1900 — the
> app's `SrchIcon`, the Tracker's shorter `SrchGlyph.jsx` deleted); still its own: the chart's SVG colours in `core.js` (an SVG attribute cannot read a variable everywhere; pinned). The notes below that "a standalone export must carry" a file are history only.

> **The route to the database (owner, 23 Sep 26 — D120).** Before the database step he EXPORTS
> his hand-drawn charts (the balls, their positions and lines, and every event detail), WIPES the
> app, then IMPORTS that file into the Tracker. So a Tracker bug that route already removes is not
> a finding and is never chased: anything living only in data stored today (every student, mark,
> date and course now here is demo data), the start-up converters that upgrade OLDER stored data
> (`migrateCourseIds`, `migrateSylIds`, `migrateIds`, the legacy `ocu:` import), and reading OLDER
> file formats (he imports the file he has just exported). **The other half:** that round trip is
> the ONE path his charts survive by, so a CURRENT-format export or import that loses or changes a
> ball, a line, a position, a font, a chart name or order, a hidden chart or any event detail is a
> real finding, the highest one — and everything the Tracker does to NEW data after the wipe
> (marking, students, dates, pace, chart edits) still has to work.
> **And (owner, 23 Sep 26 — D122):** an import may reset student marks (grades, failures), but it
> must NEVER wipe an event's typed details — hours, prerequisites, crew pairing, name, format. It
> brings in the file's own detail edits and never puts shipped wording back over one made here
> (walker finding W1-9: a one-chart import did exactly that to other charts — BUILT 23 Sep 26 with D126).
> **Last Flown (D123, 23 Sep 26):** the latest day actually flown — worked out from the flights
> marked done, so a flight corrected to an earlier day, or un-marked, pulls it back (it used to only
> ever move forward); a briefly empty date box is not a day flown. **Deleting a ball (D124):** wipes
> its marks, so a new ball with the same code starts ungraded. Both BUILT 23 Sep 26 (walker W2-F2/F3/F7);
> a day typed by hand into Last Flown stands until a later flight (the `handSyll`/`handCurr` marks) — **any day up to
> today: a future day is refused there, in Done on and in Failed on (D374, 28 Sep 26)**.
> **Four more (owner, 23 Sep 26 — D126–D129, BUILT the same day):** event details belong to the chart they
> were typed on, never every chart with that code (D126 — so an export carries each chart's own details
> and an import writes only the imported charts'); the export file remembers a deleted built-in chart,
> which stays deleted after the import (D127); a deleted course is listed in the course ⇅ Reorder
> window with Restore (its drawn Reset arrow since D1792), students and marks intact (D128); logging out with unsaved chart edits asks
> Save / Discard / Stay first (D129).
> **Three more (owner, 23 Sep 26, BUILT):** deleting a ball also deletes the details typed on it (D130);
> a backup does not carry a deleted course — restore it before exporting; the delete question says "in this
> browser" (D131); an import never deletes anyone's marks — a ball the imported chart no longer has keeps
> its marks out of sight, and importing the old chart back brings them back (D132).
>
> **Vendored into RAPTOR 7 Sep 26** (`src/tracker/`, the Tracker tab) from
> `github.com/seejiaokai/Tracker` at `bf9a47a`. This file carries over what
> that app knew about itself and did not fix, plus the three things the merge
> changed. Read it with the merge in mind:
>
> - **No role rule — admin and member have the same access (owner, 23 Sep 26 —
>   D121).** The standalone app had no roles, and since D121 neither has the
>   Tracker inside Raptor: marking, charts, students, courses, syllabi AND the
>   File menu (⇪ Import, ⤓ Export) are every login's. This supersedes the
>   7 Sep 26 second word, "everyone edits; only the file portion is the
>   admin's", whose lock (`core.js fileLocked`, written from Raptor's login
>   and the view-as flip — itself retired by `[ACCOUNTS]`, 26 Sep 26 — through `tracker/role.js`) is gone. `role.js` now
>   carries only the login-session end (`resetSession`), which clears the
>   Tracker's undo, windows and modes ([HUMAN-RETEST] F10).
>   `src/tracker/tracker.test.tsx` pins the member shape.
> - **The cloud-sync layers are GONE.** `sync/cloud.js` (Dataverse/Firebase)
>   and `sync/local.js` (a SharePoint file, falling back to localStorage) were
>   replaced by `src/tracker/storage.js`: the same async get/set/delete/list
>   doorway over localStorage (`ocu:` keys kept), no network. That doorway is
>   where the shared database plugs in (owner, 7 Sep 26: "I'll add the
>   database eventually") — the same role `leavewar/state/storage.ts` and
>   `HOOKS.storeBackend` play. The Cloud button and the `_api/…` 404s are gone
>   with it.
> - **The STORE is the record; the file is a format (9 Sep 26, superseding
>   "the user's FILE stays the authoritative copy").** Once the storage seam
>   made the store durable, the file-as-master model read as duplication to
>   the owner (every mark lit ✓ Save changes, and pressing it raised a
>   save-file dialog). Now marks, dates, students, event details and a moved
>   ball save themselves; ✓ Save changes writes STRUCTURE edits (events,
>   prerequisites, lines, fonts) to the store and nothing else; and the File
>   menu is ⇪ Import (ONE button for both jobs: charts in, chart by chart,
>   marks untouched — and if the file also holds students & marks it asks once
>   before merging them, which is the export → wipe → import move) and
>   ⤓ Export (a copy out — the backup before the database move, or a
>   handover; students unticked by default). No bound file, no file name on the toolbar, no
>   Charts/Students boxes on the menu. `app/fileStore.js` reads on any browser
>   (a plain file input where the native picker is missing) and writes in
>   place only on Chrome/Edge (download elsewhere). The owner's chart loop
>   still holds: he Exports charts only, sends the file, a session bakes it
>   with `scripts/tracker/bake-user-charts.mjs` (reads only the `charts`
>   half), and he Imports the charts-only file he gets back (no students
>   question — a charts-only file never asks).
> - **Students are LINKED to Raptor's people, and keyed by an enrolment id
>   since 10 Sep 26** (superseding the 7 Sep 26 "standalone first" — owner,
>   9 Sep 26: "a person is also linked to the tracker and can be selected to
>   be placed in a course"). `+ Add` in the Students card lists the squadron
>   roster (via the no-import bridge `people.js`, fed by `TrackerPage.tsx`);
>   picking one adds an entry `{ id, name, pid }` under their callsign (the
>   9 Sep 26 `v3:links` record is folded into `pid` by the once-per-course
>   migration and gone). A typed name still adds an unlinked student *[31 Dec 26, D4900: no student can be
>   added by a typed name nor renamed here; he is known by his fixed id in the app — filed as [TRK-NO-TYPED-STUDENT], to build]* — and with NO
>   roster handed over the dialog IS the old `Student callsign:` prompt, byte
>   for byte (kept since D1538 because Raptor can hand over nobody — aircrew only).
>   **That was the standalone rule** (owner, 9 Sep 26 — retired by D1538): the Tracker
>   goes back out to `seejiaokai/Tracker` one day, where a student is created
>   by typing a name and nothing feeds `people.js`; the picker, the link and
>   the `by` stamp exist only where Raptor hands people over, and everything
>   Raptor-specific about `+ Add` is the one `people.length` branch in
>   `core.js addStudent` (pinned in `tracker.test.tsx`). The roster,
>   marks, dates, pace, lulls and undo are all keyed by the entry's id; the
>   name is a label (renamed by the pencil on each chip, `renameStudent`, id
>   and records untouched — 10 Sep 26) and may contain a colon. Nothing
>   flows back to Raptor yet (no pucks, no quals) — `pid` is the hook for
>   that. Deleting a course leaves its records in storage **and lists the course
>   in ⇅ Reorder courses under "Deleted courses", whose Restore (its drawn Reset arrow since D1792) brings it back
>   under its own id, students and marks intact** (owner, 23 Sep 26 — D128;
>   [HUMAN-RETEST] F12 found the old "(marks remain in storage)" with no door
>   since course ids, 13 Sep 26). A course re-created under the same name is a
>   NEW, empty course; restoring the old one beside it names it "(restored)". A
>   deleted course does NOT ride an Export (the students block carries the live
>   courses) — restore it first to back it up. Export carries the entries (no `links` block); Import
>   reads both the entry shape and a legacy string roster with its `links`.
>   **Import matches the file's students to the enrolments the course already
>   has (bug-check, 10 Sep 26 — `ids.js reconcileIds`):** by the enrolment's
>   own id first, then by person id, then by name (31 Dec 26) — the store's id wins, the file's label rides onto every
>   chart, a link the store knows is kept — and it ADDS to a chart rather than
>   writing it over, so a student added since the export stays. Before this a
>   laptop's export brought into the phone (the two browsers minted different
>   ids for the same names) put the same student on the course twice, under
>   two ids. Two different people under one callsign (both linked, to
>   different people) are still not merged.
>   **A course whose id conversion cannot finish is HELD (10 Sep 26):** after
>   one retry on the same load, `core.js` keeps `rosterHeld` and refuses
>   `+ Add`, remove, reorder and duplicate-syllabus with a notice, so the old
>   name-keyed roster is never overwritten. The gap: no component reads the
>   flag — the Students card shows an EMPTY list and a `+ Add` that looks
>   live until pressed. (A one-line notice in the card was the follow-up; it is
>   moot under D120 — only OLDER stored data can end up held, and that is wiped
>   before the database.) The
>   way out is a reload that converts (or an Import, which converts the
>   course through the same migration). Narrow edge of that Import route: if
>   the interrupted run had already moved a mark under its parked `idmap` id
>   and the file carries the same student under a DIFFERENT id, the
>   already-moved record is left as a dead key under the old id (nothing is
>   overwritten; the file's id wins the roster). Only after an interrupted
>   conversion followed by a restore.
> - **Loads and roster writes share ONE queue (9 Sep 26).** `loadCourse`
>   reads a dozen records with an await between each and then replaces the
>   roster with what it fetched; a `+ Add` or a removal finishing inside that
>   window used to be applied over by the load's stale copy (CI showed it: two
>   adds, one student), and — the review's finding — a switch STARTING inside a
>   write's tail flipped the syllabus name under the write's later saves. So
>   `onChain(fn)` in `core.js` queues every load AND every roster-write body
>   (`addStudent`, `removeStudent`, `saveCrewOrder`) and every syllabus-name
>   flip (`switchSyllabus`, `switchSylNow` for duplicate/add/rename/delete) on
>   one promise chain. A NEW writer that touches the roster or `plan.sylName`
>   goes through `onChain` too, AFTER its dialog (a queued load must never wait
>   on a human), and must not call `loadCourse`/`onChain` from inside (it would
>   wait on itself). The mark writers read `active`, which the load sets, and
>   are not gated. `whenLoaded()` drains the queue (the smoke suite uses it).
> - **Its layout is a viewport-tall column, not a scrolling page.** The chart
>   and the side panel scroll inside their own boxes. While the tab is up the
>   document is locked and Raptor's 120px body pad is dropped (`body.tr-on`,
>   `tracker.css`); the column's height is the viewport minus whatever Raptor
>   draws above the section, measured on show and resize (`TrackerPage.tsx`).
>   The section stays mounted once visited: the flow board is drawn once,
>   imperatively, and a remount would come back empty.
> - **Five class names collide with Raptor's stylesheet** (`.day`, `.day.today`,
>   `.legend`, `.modal`, `.sub`) and are reset at the top of the `#page-tracker`
>   wrapper in `tracker.css`. A sixth collision lands there, never in
>   `scheduler.css`.

## Still open (carried from the standalone repo, 2 Sep 26)

**Plan 9 is still blocked.** The standalone plan to empty the three data files
(`data/syllabi.js`, `data/layouts.js`, `data/eventInfo.js`) once the user's
file holds everything. **An unedited syllabus exists only in that code.** Nothing
may be deleted until the owner has saved a file, reopened it, and said in his own
words that his syllabi are inside. No check stands in for that. Stop and ask.

**The unreproduced save bug.** A second save once appeared to do nothing; never
reproduced. Since 9 Sep 26 there is no bound file to save to — ⤓ Export writes a
whole copy, `writeTo` verifies it by reading back, and a failure says `copy NOT
saved`; the toolbar's old `saved N KB at HH:MM` line went with the bound file. If
he reports it again, ask which button he pressed and what the status line said.

**Worth raising when he next looks:**
- **The toolbar hides on demand** (owner, 9 Sep 26 — phone ask, "have the
  option to hide this bar so that the space can be maximised"). The ⌃ at the
  end of the bar (left of the Save corner — everything you do stays left of it)
  collapses the whole controls bar to a slim strip that names the crew you are
  on and is itself the button back (`.barpeek`, `#barShowBtn`); the chart grows
  into the freed height on its own because `.layout` is `flex:1`. The choice is
  a per-BROWSER view preference, so it rides `ocuLocal:barHidden` and NOT a
  shared `ocu:` key (one saved into the shared file/database would decide the
  bar for everyone), defaulting to SHOWN. Works on a desktop too, where the
  Flow/Info tabs aren't drawn and the strip is the only handle. `core.barHidden`
  / `core.toggleBar`; pinned in `smoke.mjs` (hide removes the bar, the strip
  names the crew, the chart grows, the choice persists under ocuLocal).
- Everything fits one phone screen at two students; a fifth may start it
  scrolling.
- Switching student LANDS ON THAT STUDENT'S LATEST WORK (owner, 9 Sep 26:
  "when u pick a crew it will land on their latest work without having to
  scroll" — the rule the app always had, briefly replaced by "keep the view"
  the same day when a snap-to-the-top from the ring redraw was read as the
  landing itself). `setActive` captures the board's scroll across the redraw,
  puts it back, then scrolls to the last mark after the frame; a student with
  no mark on this chart lands on the chart's FIRST event (owner: "if nothing
  is clocked … the first item"), never a bare top-left reset. A landing is
  CENTRED (owner: "centralise the view if its possible"): the chart wrapper
  carries half a view of slack above and below (`padBoard`, screen-constant
  across zooms; sideways only once the chart is wider than the board), so
  even the first and last events can sit in the middle — **narrowed 17 Oct 26 by D984** ("As recommended B"):
  never with that empty slack above (or, on a chart wider than its box, left of) the chart's start in view, so an
  event near the top sits as high as the chart goes instead of in the middle; `renderBoard` parks
  a fresh draw at the chart's own corner so a chart switch looks unchanged,
  and `setFlowZoom`'s anchor maths subtracts the slack. Switching student
  still does not switch syllabus. **Placing a mark leaves the view exactly
  where it is** (owner, 9 Sep 26: skip ahead and "put DCO a pokeball down the
  flow chart. The view jumps back up to the above last empty pokeball") — the
  grade rebuilds the SVG the same way a crew pick does, so `popGrade`/`popFail`
  go through `redrawKeepView`, which captures the board scroll across the
  redraw and puts it straight back; you are looking at the ball you marked, so
  the chart must not move under you. **A tap on another student's wedge
  on any ball also picks them** (same day) — that route deliberately does NOT
  land: the user is looking at the ball they tapped. With five or six
  students the wedges get thin on a phone; the centre stays the easy target
  for the details — raise it if he reports mis-taps.
- **Every failure has a day, every mark has a day (owner, 9 Sep 26: "Failures
  will also track the date in which the student fails … the details portion
  will reflect the date accomplished automatically as the date updated. But
  the user can also manually change the date after").** The record is still
  `marks[s][id]`: `f` the count (what the ball's red ticks and the file check
  read, unchanged), `fd` one ISO day per failure oldest first, `d` the day the
  event was done. The pop-up has a *Done on* box (today; a DCO/DPCO/Marginal
  lands dated that day, changing it after re-dates the mark; Not done and
  N.A. clear it; a flight's day is still its Last Flown) and a *Failed on*
  box that the next + records on, with this student's failures listed under
  the counter. The Failures card shows EACH failure as its own chip — ST-01,
  ST-01X, ST-01XX (owner: "when someone fails twice, it should show ST-01,
  ST01X") — hover or tap for its day; the card's title opens the full list
  with a date box per failure (`#failLog`, a `.lullcal`; Escape closes it).
  The Details-mode bubble ends with the selected student's own record. A
  count from before this (or from an older file) reads as that many UNDATED
  failures — `failDates` pads with nulls, never invents a day; the file
  format needed no change (marks are opaque objects to `checkStudents`).
  Undo: a re-date is one step per box (`doneDate:` / `failDate:` fields
  coalesce keystrokes), a failure is its own step as before.
- `SA(S)-3` on Tx: the source document contradicts itself. **User chose keep,
  twice, 8 Aug.**
- The edit-mode hint no longer covers the colour legend at rest (fixed 2 Sep 26,
  pinned in the smoke suite); only a tool hint long enough to wrap — the Line
  tool's — spills over it while that tool is picked. Since 23 Sep 26 a 1.8 s
  FLASH message also shows outside edit mode, floating over the legend without
  taking a tap ([HUMAN-RETEST]: those messages had been written to a hidden line).

## Things that will bite you (carried, still true)

- **User edits supersede map pins.** `USER_EDITS_2026` / `USER_EDITS_AGAA` in
  the smoke suite are consulted before every map comparison. Add to them;
  never "correct" the syllabus back to the map. The two course maps are
  transcribed and pinned in `scripts/tracker/course-map-*.json`; the map is
  authoritative over the tables that accompany it — the owner confirmed.
- **`gen-agaa-layout.mjs` is history, not the source of truth.** The owner has
  moved 132 boxes and drawn 68 lines on top of what it generated; re-running
  it would throw his work away. Kept for the record only.
- **`EPE → AAS-04` is not a missing link and never was** — read the
  `app_keeps_links_this_map_does_not_draw` note in the map before "restoring"
  it.
- **`src/tracker/data/*.js` blobs are one line each.** Edit them by replacing
  that LINE; a regex spanning `export` to `export` once deleted
  `EVENT_INFO_BY_SYL`.
- **Browser file pickers need a live click.** No `await` before
  `showSaveFilePicker` / `showOpenFilePicker` / `requestPermission`.
- **Only `applyCharts` may touch charts and only `applyStudents` may touch
  people.** `applyBundle` no longer deletes stored syllabi — restoring that
  would wipe his charts.
- **A students import adds a course the app does not have at the BOTTOM of the
  course list; the courses already here keep their places** (`applyStudents`,
  "Merge, never replace") — ruled keep, **D375** (28 Sep 26): not the course-order
  twin of F6 to fix; students do not travel his database route (D120).
- **Anything remembered per browser goes under `ocuLocal:`, never through
  `sSet`** (every `ocu:` key is what the shared file/database will carry, so a
  view preference stored there would decide what opens for everyone).
  `kLastStudent`/`kLast` stay shared on purpose. **The course and student a
  person reopens on are remembered per PERSON on the browser** (D376, 28 Sep 26 —
  "own place"): someone signing in after someone else never lands on the other
  person's pick; with nobody signed in as a person the browser keeps
  one place as before. **The CHART he has open on a course is part of that place and
  NOTHING ELSE** (30 Sep 26, `[DB-READINESS]` group A phase 5b): it used to be written
  into the course's shared plan too (`v3:<course>:plan` `sylId`), so on a shared store
  whoever opened a course last moved everyone's chart; now every load reads his own pick
  (`mySylOn`) and the course's plan names only the course's own chart — set when the
  course is made, repaired when its chart is deleted, brought by an Import (and the
  person importing then sees the file's chart), or by a load with nobody signed in as a person.
- **Several people's lists are stored one row per thing** (30 Sep 26, phase 5b —
  D462): a course's student list per chart, the course list, the charts and the
  details on each ball. A save writes only what it changed against what that copy
  last read (`app/rows.js`), so it never undoes another person's work saved
  meanwhile — but two people changing the SAME student's name, or the same chart's
  events, at the same moment is still last-save-wins (one row; the database's row
  versions are group B's).
- **`styles.css`'s two `@media(max-width:1050px)` blocks — top and END — are
  load-bearing** (now inside the `#page-tracker` wrapper in `tracker.css`):
  same specificity, later wins, and the general rules sit between them. Phone
  overrides belong in the LAST one.
- **Grid columns are always `minmax(0,1fr)`, never `1fr`** — a bare `1fr` takes
  its minimum from content and a `dd/mm/yyyy` box then pushes the panel wider
  than the screen. This bit three layouts.
- **`scrollHeight` never reports less than `clientHeight`**, so "fits exactly"
  and "fits with room" look identical — measure the content.
- **z-index ladder inside the tab:** `.modal` 60 · `.lullcal` 70 ·
  `#ordModal` 71 · `#showAllPanel` 81 · `#infoModal` / `#copyModal` 91 ·
  **`#dlgModal` 101 — the question box is the TOP, always** (it was 71, under
  the Export window, so Export's own refusals were drawn behind it —
  [HUMAN-RETEST] 23 Sep 26). Header menus 50, the phone search strip 52.
  Anything new that opens over Show All must clear 81, and stay under 100.
  (All of these sit inside `#page-tracker`; Raptor's own overlays — the
  drawer at 440, the board at 400 — are above the lot.)
- **The desktop bar has no spare width at 1440** — one added control wraps it
  onto two rows and costs 44px of chart; the heading hides below 1600px to pay
  for the search box. The phone bar is two rows, bought by trimming captions
  and selects, not by hiding controls.
- **`#ordModal` serves syllabi, courses AND crew** — one `core.ordMode`, one set
  of ids, `data-ord` says which. Only one can ever be open.
- **Target elements by ID in tests** (`#showAllBtn`, `#detailsBtn`,
  `#saveChanges`, `#dupSyl`, `#addStu`, `#trUndoBtn`,
  `#importFileBtn`, `#exportBtn`). Most sit inside a menu
  (`#courseMenuBtn`, `#sylMenuBtn`, `#fileMenuBtn`) — open it first.
  `#saveChanges` exists only while a flow edit is unsaved. The app uses its
  own confirm (`#dlgModal`), not native `prompt()`. `#trUndoBtn` /
  `#trRedoBtn` are on the BAR (9 Sep 26) and `disabled` while their stack is
  empty — a Playwright `click()` on one then waits 30s for it to enable, so
  press an expectedly-greyed one the DOM way (`el.click()` in `evaluate`).
- **Reading the course map:** do not trust chart images exported from its
  source file — overlays (red X strikes, the IEPE ellipse) are separate layers
  and go missing, which produced five confidently wrong readings once. Ask the
  owner for pictures of the rendered pages. Page-join letters are wires, not
  events.
- **Course-id migration durability + two tabs (inherited, `[TRK-DISK]`/`[DB-STEP]`).**
  `migrateCourseIds` (course ids, 1B-i) re-bases every per-course key onto a
  minted course id, resumably and read-back-verified — but the read-back reads
  the in-memory whiteboard, not the backend (`adapters.ts` → whiteboard → async
  Postman), exactly as the enrolment `migrateIds` already does, and the two are
  equally un-serialised across concurrent tabs. So a backend write that fails
  after the source is deleted, or two tabs converting at once, are the same
  narrow gaps the shipped enrolment migration has (`[TRK-DISK]`). Not patched
  here on purpose — the record-oriented storage door with acknowledged durable
  writes and revision checks is the `[DB-STEP]` (RC5) that closes it for every
  migration at once; a bespoke journal/lock now would be thrown away by it.
- **No student name, mark or date may enter the repository.** (The reason given
  here was "the repository is public"; it was PRIVATE from 23 Sep 26 — D59 — and
  is public again since 25 Sep 26, until the handover to his IT side — D106, D1530, D3904; the rule
  stands either way: collaborators will read it.) The smoke suite checks the
  seed and the sample file for placeholder names only; `bake-user-charts.mjs`
  re-checks after every bake.
- **A record deleted seconds after migration, on an already-full store, can be
  re-copied.** Inherent to resuming a legacy import without a durable ledger:
  resume cannot tell "never copied" from "copied, then deleted". The
  `__legacy__/started` marker written before the first copy closes every other
  case (a persisted record always has its marker), and this one corner is
  accepted, not open work. **Moved here 22 Sep 26 (D29)** from
  `[TRK-LEDGER]` in `OUTSTANDING.md`, which was archived: the fact had no other
  home, and an archived file is searched, never read. Full story: PR #387.

## The Tracker's date boxes are the app's own (`[TRK-DATE-BOXES]`; D801, 13 Oct 26)

A date on a course, "Done on" and "Failed on" open the app's one date calendar (`src/ui/DateBox.tsx`) — a tap picks, no tick (his ruling D801; D798 before it). Built the night of 13 Oct 26 on `claude/tracker-date-boxes`, cut from `[ONE-DATE-CALENDAR]` step one's branch; the design: `docs/superpowers/specs/2026-10-13-one-date-calendar.md`; the contract: `docs/ui-contracts.md` §The Tracker tab → Marking; its check: `docs/handpass/2026-10-13-tracker-date-boxes.md`.

What to know before touching one:
- **Eight boxes, two shapes.** Last Flown ×2, Upchit, End date A / B and each failures-list row go through the Tracker's own `components/DateBox.jsx` (its contract kept: `onCommit` may answer with the words of a refusal, shown on one line under the box); Done on and Failed on in `Pop.jsx` use the app's box bare, and a pick calls the store's "changed" then "commit" in that order.
- **The wrapper's class is `trdatebox`, never `datebox`.** `datebox` is the app's own box's name on the ONE global stylesheet, and the two looks met once (found starting this job — the app's rules are now written `button.datebox`). A new class name on that stylesheet is searched in all three apps first.
- **"Take this date off" (✕) sits INSIDE the box's right end**, laid over where the arrow was — a sibling, not a button in a button. Beside the box it cut the date short in the narrow boxes (End date A / B are 108px wide on a phone; a failures row's box 144px). The app's calendar has no Clear (D796), and an emptied Tracker box means something (no upchit, no end date, a failure with no day).
- **End date A and B leave the weekday out** (`narrow` → the app box's `noWeekday`): three across in their card there is no room for "Wed 28 Oct 2026". The screen reader still hears the whole of it.
- **The marking pop-up and the failures list stay open under the calendar** because the calendar's layer keeps every press to itself (`ui/DateBox.tsx`'s `mine`); the Tracker's own "a click outside the pop-up closes it" listens on the document and so never hears one. Nothing in the Tracker names the calendar. Proved in a browser only — the smoke suite's named check and the look (`scripts/handpass/trk-datebox-look.mjs`); a unit test cannot see it (no page listener is mounted there).
- **A refused day in Done on / Failed on of an event NOT yet done stays in the box with its line** (the store's rule of 28 Sep 26 — never turned into today); the calendar then opens on that day's month.
- **What the read of the finished code added (a fresh, blind Opus reader, 13 Oct 26 — `docs/handpass/parts/trk-datebox/read-opus.md`; all fixed, tests first):** in the Tracker a pick is a SAVE, so the app box's guards matter more here than anywhere — the tap that opens the calendar leaves a patch (a double tap picked a day nobody chose); "take this date off" settles for 400ms (a double press took the day off the next failure, which had slid up under the finger); the two Last Flown boxes offer it only for a day put in by hand, and it shows the latest flight done (D123); the date setters no longer fold two changes inside two seconds into one undo step (that was for typing — `setEpw` and `setDownDays` still fold; `setDownDays` and the Upchit box went on 18 Oct 26 — D1002, the down days worked out from the Inputs); the calendar is handed the squadron's today and a first day of 1900; `handleDeleteKey` spares a date box (it knew the old box as a typing field); each box is given its name (`title`).
- **(History — D1538: no standalone export any more.) A standalone export of the Tracker must carry the app's date box:** `ui/DateBox.tsx`, `ui/DateCal.tsx`, what they import (`ui/daysfmt.ts`, `ui/sideswipe.ts`) and `ui/scheduler/26-date-calendar.css` — two Tracker components draw it now. (The architecture note in `.claude/rules/decisions/tracker.md` lists the Raptor-only code as the people bridge and the page; this is one more seam of the same kind.)
- **(History — D1538.) A standalone export of the Tracker must carry `ui/kbscroll.ts` and what it imports (`ui/pinchzoom.ts`)** (29 Oct 26, his keyboard readout): the Flex settings window, the Legend and the bar's menus take their place from its `fixedOrigin`, so the keys sliding his iPhone's page never lift them.
- **Not changed, and the app's "small calendars" step (step two) does not name it:** the lull periods' own calendar (`.lullcal`) — a range picked on a calendar the Tracker draws itself.

## A test of the question box waits for the box's own focus (`[TRK-DLG-FOCUS-UNSTEADY]`, steadied 13 Oct 26)

The Tracker's question box (`components/Modals.jsx`) puts the keyboard in its text box by a 30ms timer after it opens — and puts it BACK there if, when the timer fires, the keyboard is on anything that is not a text box. A test that presses Tab or moves focus straight after opening one races that timer: on a loaded machine it fired between two key presses and undid the second (`leftovers.test.tsx`, "Tab / Shift+Tab stay inside the box" — one full run in three, 7–13 Oct 26). The test now waits until the text box HAS the keyboard before pressing anything (D87's rule, applied to a unit test); 15 loaded runs of 15 passed, and a break of the Shift+Tab rule still fails it. Any new test of a Tracker question box does the same.

## The chart editor pans at its edge (D899, the night of 15 Oct 26)

`app/core.js` now imports Raptor's `ui/edgescroll.ts` (`edgePan`): a ball, a group, an arrow's end or bend square, a drawn
line's end or corner square carried to Edit chart layout's edge pans the canvas (`followEdge`) — *(history, D1538: a
standalone export of the Tracker would have carried `ui/edgescroll.ts` with it.)* Not given the pan: the ▣ Select box, a pan of empty space (named to him).
**Older, met by the night's reads, filed:** every ball move ends in `wireBoard()` (more listeners each time — a wheel step
zooms n+1 times; `[TRK-WIREBOARD-REPEAT]`); a ball or handle dropped left of or above the chart's start (no pan needed,
right after ⤢ Fit) lands at a negative place and is cut off the chart outside the editor (`[TRK-BALL-OFF-CHART-LEFT]`).

## The ⇅ Reorder windows on a phone — a finger drag, BUILT (D922, D924, 15 Oct 26)

A phone moves a row of the ⇅ Reorder windows (courses, syllabi, crew) only by its ▲ ▼; the window's line "Drag a row, or use ▲/▼" is true only for a mouse. His D922: a finger drags a row too, with the app's own drag look (one landing line a gap, the list following at its edge — the design guide §5a); the ▲ ▼ stay. A picture first; `OUTSTANDING.md` [TRK-REORDER-FINGER-DRAG]. **Drawn and answered (D924, "All as recommended"):** the grip becomes ⠿; a mouse drag wears the same look (the ring and one landing line, no box); "Drag a row, or use ▲/▼." goes from all three windows. Built on `claude/trk-reorder-finger-drag` (`components/Modals.jsx`, `tracker.css`; the behaviour: `docs/ui-contracts.md`, the paragraph before D900's "Four more drags"). Only his iPhone proves the finger's feel (Safari).
