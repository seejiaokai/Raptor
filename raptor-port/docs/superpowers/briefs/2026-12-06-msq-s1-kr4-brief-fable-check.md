# KR-4 brief — fresh Fable check (6 Dec 26)

Read: the brief whole; the plan §0–§5, §7, §8, §11, §13, §14, §16 head, §16.2; KR-3's brief, its Fable check and its
report (the host's close as final); KR-3's commit `99a9606a2`; `state/belltap.ts`, `ui/topstate.ts`, `state/store.ts`
(the page door, the landing, `stepPage`, `enterSquadron`, `maybeReenter`, `realNotify`), `state/undo-wire.ts`
(`snapView`, `squadronRefusal`), `undo/timeline.ts` (`globalUndo`, `globalRedo` — read only), `ui/OilDayList.tsx`,
`ui/guard.ts`, `state/guard.ts`, `state/doorwait.ts`, `state/pick.ts`, `tracker/role.js`, `testing/entry-checker.ts`,
the three kits, `ui/msq-guard-drops.test.tsx` whole, `ui/adminopen.ts`, `ui/topbits.tsx`, `ui/textedit.ts`,
`leavewar/sync.ts openWarAt / openNewPeriod`; the full rows of D2825, D2594, D2821, D2827, D2835–D2838, D3349, D3350.
**Nothing was run and no file but this one was changed.** Every finding is from reading; where reading could not settle
it, it says "a run would settle it".

**Verdict: the brief is right on the red list, the door names and the off-limits files, but it describes KR-4 as "the
same shape as KR-3" and three of its doors are not that shape. Nine things are missing; F1–F4 can each put typed work
into the wrong squadron, show a page under a squadron that does not offer it, or leave a wrong test green.**

## The seven questions, shortly

1. **Door list — not complete.** The functions are all named; the presses are not (F7), and the landing's callers that
   set things before the page are not (F2).
2. **Door names, exactly:** `'line'` (`topstate.ts openNotice` → `enterForLine`, `ownPageRefused`, `ownSquadronRefused`,
   `ownSquadronFirst`, `setPage`, `openInputOnPage`), `'bell'` (`belltap.ts openBellRequest` → `enterForLine` and
   `ownPageRefused('admin','bell')`; `topstate.ts bellTap`'s OIL tap → `enterForLine` and `openInputOnPage`), `'card'`
   (`OilDayList.tsx openInput`, both calls), `'page'` (the default of `store.ts pressDoor` — every `setPage`,
   `ownPageRefused`, `stepPage` that names no door: `adminopen.ts`, `leavewar/sync.ts` l.1802 and l.5065, the bar's
   tabs, the ☰ menu's pages), `'undo'` and `'redo'` (`undo-wire.ts squadronRefusal`, with `{ from: 'bar' }`). Plus the
   checker's own stand-in `'entry'` (`entry-checker.ts`, an entry with no leave). **None is shared with anything that
   should still refuse more** — every `refuse(` / `refusalAt(` in `src` outside tests was read; the only other callers
   are the pick and the switch (converted) and `pickRefused` / `pickWillAsk`.
3. **`NO_BLOCK_DOORS`' readers — two are not named** (F5).
4. **Row 21 — the brief's test cannot fail first, and it does not test what is new** (F4).
5. **The red list: 17 exactly** (counted in the file): D1 ×8 (a bell line, the lit bell, the OIL tap, the SANS
   reminder, a holiday's line, the page door, the Undo of "+ New squadron", row 13), D2 ×7 (the same less the OIL tap,
   whose ending is null), D7 (the card), D8 (row 13 and its Redo). **Every one is a KR-4 door.** Nothing wrong there.
6. **The grep is not complete — 18 files missed** (F7); and yes, the removed-against-added count belongs in the brief
   (F8).
7. **The bell chat's files and `undo/timeline.ts`: no line of them needs to change** — but two faults would tempt the
   builder into them (F2: `ui/AdminPage.tsx` spends an intent the door may now leave behind — fix it at the caller,
   `ui/adminopen.ts`; F4: a refusal after the closing can only be moved by `undo/timeline.ts` — file it, do not touch
   it). `ui/topbits.tsx` was read for KR-3's F2 trap: `BellLine`, `BellButton` and `UndoPair` call the door directly and
   move no focus first — nothing to reorder there. Four of the bell chat's TEST files press these doors (F7).

---

## Findings, in order of harm

### F1 — the landing is not the pick's shape: its page is already set, it runs inside a notify, and the closing calls notify
- **(a) Missing.** The brief gives the landing one clause: "`landOwn`, `landAfterAsk`, `ownFirst` (their `closeShown()`
  → 6–7 inside the landing)". Read in `state/store.ts`:
  - `ownFirst` does `view.setPage(p); notify()` FIRST; the landing (`landOnOfferedPage` → `landOnOwnPage` → `landOwn`)
    runs inside that `realNotify`. So when the closing runs, his own page is already the page set, under a squadron that
    does not offer it.
  - `ui/guard.ts closeOpen` commits every close with `flushSync`, and the closers call `notify()` themselves (`shut`,
    `setInpEdit(null); notify()`, …); a box left at step 6a that saves calls it too. Each such `notify` runs
    `landOnOfferedPage` again while `LANDED` is still the old page — so **the landing re-enters itself in the middle of
    its own closing.** On `setPage`'s road `KEPT` is still set, so the inner landing closes and enters (the outer loop
    then finishes on the new squadron). On `stepPage`'s road (row 13) `STEP` was spent by the first pass, so the inner
    landing has `kept` null: **it enters his own squadron at once, with no closing, while the outer closing is part way
    down `GUARD_ORDER`.** Today this nesting already happens with `closeShown()` and is harmless (it closes only windows
    that show things); with `closeOpen` it is not.
  - Step 7 (a save the closing started) has nowhere to wait: the landing's only waiting branch is the Tracker's
    question, which first puts the page back (`view.setPage(pageOffered(LANDED.page) ? LANDED.page : 'viewsched')`) and
    registers itself as `LANDASK` so the press's `then` waits. A wait added without those two leaves the page he asked
    for drawn under the squadron he only views, and `ownFirst` reads `LANDASK` unchanged and returns `'refused'` or runs
    `then` at once.
  - `closeOpen`'s `false` (the Leave War's sheets could not all close) is not mentioned for the landing at all.
- **(b) The failure.** Row 13 or a bell line from a squadron he only views, two things open, the later one a close that
  keeps words (a Leave War sheet, the Inputs day's note): the first closer's `notify` enters 142, the second closes
  after the entry — its words written under 142 (§14 risk 2). Or: the closing starts a save, and for as long as it is
  going his Inputs or Admin page is drawn over 149, whose rows he may not see. The entry checker catches the first only
  if a test opens two rows at a landing; none does (D1 at every KR-4 door opens one Input window).
  A run would settle how much of this the tests in hand already show.
- **(c) Add to the brief, under "the page door":**
  > **The landing is not the pick's shape — read `ownFirst`, `landOnOfferedPage`, `landOwn` and `landAfterAsk` whole
  > before you write.** Three things differ. (1) The page is already set when the landing runs, and the landing runs
  > inside a `notify`; `closeOpen`'s closers and a box that saves as it is left call `notify` too, so the landing can
  > start again inside its own closing — on `stepPage`'s road with `kept` null, which enters with no closing. While a
  > landing's closing runs, no second landing and no entry may start: make it so (the means yours) and pin it — a
  > landing by a bell line AND by row 13's Undo with two rows open, the second a close that keeps words: at the entry
  > nothing is open, and the words are on the squadron they were typed for. (2) A wait at step 7 puts the page back
  > first, exactly as the Tracker's question branch does, and is the landing's answer still to come (`LANDASK`), so the
  > press's `then` runs only once his own squadron and the page are in view — never after "Not saved", a dropped wait
  > or `closeOpen`'s `false`. Pin: during that wait the page drawn is the one he was on, never the page asked for.
  > (3) `closeOpen(kept.opts.skip)` — the card's `skip` travels to the landing's closing (D7 holds it). If any of the
  > three cannot be built without changing what `setPage`'s callers see, STOP and report.

### F2 — "ask first, then set, then the page" no longer holds: the door can now stop AFTER the ask
- **(a) Missing.** K6's rule for a caller (`store.ts`, the page door's comment): what it sets before the page it asks
  about first (`ownPageRefused` / `ownSquadronRefused`), because once the ask passed nothing could stop the page. After
  KR-4 the landing can stop later — a save the closing started fails or is dropped (step 7), or `closeOpen` answers
  `false`. The callers that have by then already changed something:
  - `ui/topstate.ts openNotice` — every branch runs `markNoticeRead(n.id)` and `setBellList(false)` before its page;
    the SANS reminder also `setInpMode('sans')`, `setCalMonth(…)`, `askSansDay(due)`; the holiday's line marks read and
    closes the list before `ownSquadronFirst`.
  - `state/belltap.ts openBellRequest` — `open()` then `toast("1 waiting for access to 142")` straight after, whatever
    the page door answered.
  - `ui/adminopen.ts openAdminUsers` — `requestAdminUsers(…)` / `requestAdminRowOpen()` before `setPage('admin')` (the
    intent is spent later by `ui/AdminPage.tsx`, the bell chat's file).
  - `leavewar/sync.ts openWarAt` (l.1802: `selectWar`, `setApprMode('off')`, `setBalancesUp(false)`, `askLw`) and
    `openNewPeriod` (l.5065: `askNewWar`).
  - `ui/WelcomeBack.tsx` "Check my quals" (`focusQualsRow(id)` then `setPage('quals')`, no ask at all — as built).
- **(b) The failure.** Ranger on 149, a line of his own squadron pressed, the closing's save fails: the line is marked
  read, the bell's list closed, nothing entered — where his D2627 A11 has "refused: the line stays unread, the list
  open". The lit bell says "1 waiting for access to 142" with 149 still in view. The SANS reminder leaves the SANS tab,
  the month and a day asked for, spent the next time he opens his Inputs; `openAdminUsers` leaves a ring asked for on a
  man, spent on his next visit to Admin.
- **(c) Add to the brief:**
  > **The page door can now stop after its ask passed** (step 7 at the landing; `closeOpen`'s `false`). List every
  > caller that sets something between `ownPageRefused` / `ownSquadronRefused` and its page — `topstate.ts openNotice`
  > (each branch: the line marked read, the list closed; the SANS reminder's tab, month and day), `belltap.ts
  > openBellRequest` (its toast), `ui/adminopen.ts openAdminUsers` (its intent), `leavewar/sync.ts openWarAt` and
  > `openNewPeriod` — and for each either hand what it sets to the door as `then`, or pin by a test that a landing
  > stopped at step 7 leaves the line unread, the list open, no toast said and no tab, month or intent set. The fix is
  > at the caller, never in `ui/AdminPage.tsx` (the bell chat's). Name each caller in the report as moved / pinned.

### F3 — the Tracker's step at the bell's door and at the landing: the brief keeps the old ask, the code says KR-4 changes it
- **(a) Missing.** The brief: "`askBeforeEntering` is now this door's alone". But `state/pick.ts`'s own comment calls
  `askBeforeEntering` "the way a door that still refuses asks it (the bell's door … until step KR-4)", and
  `tracker/role.js` says of `trackerSwitchAskAtDoor` "the bell's door joins at KR-4". `store.ts landOwn` (l.131) asks
  with the plain `trackerSwitchAsk` too, and the brief does not name it. The plain ask has neither step 3b (a box
  another Tracker job asked is ended first — today `core.js`'s ask answers a silent `false` while one is up) nor step
  4's standing question; and a press that asks nothing of its own (`askBeforeEntering` → null) goes to the closing with
  a question another press left standing still up — `trkask` has no closer, so the entry is made under it. KR-3 met
  exactly this at the pick and added `trackerStayStanding` and `trackerAtDoor` in `pick.ts`.
- **(b) The failure.** "Save them before switching to 149?" standing (raised by a pick), then the bell or a line reached
  by the keys that does not move the Tracker: 142 is entered with the question still up; he answers Discard and the
  earlier pick of 149 goes on after the later press — the order KR-3 pinned against. With an import's box up and the
  bell reached by the keys, the tap silently does nothing. And KR-2's reading 3 is unpinned at these doors: a Tracker
  window under the member view's cover (the `trk` row reads closed under `trackerCover()`), a bell line, Discard — is
  the window closed before the entry, or carried onto the next squadron's chart? A run would settle it.
- **(c) Add to the brief, replacing the `askBeforeEntering` clause:**
  > The bell's door and the landing ask the Tracker as a door that goes through asks it (§5 steps 3b and 4), each behind
  > the gate it has today: `enterForLine` through `pick.ts`'s `trackerAtDoor` (export it — never a second copy), so a
  > press that asks nothing of its own still answers a standing question Stay and waits for it; `landOwn` through
  > `trackerSwitchAskAtDoor` behind its own `storageHeld() && trk !== home` gate. `askBeforeEntering` then has no
  > caller: leave it for KR-5 and say so. Pin, each seen failing first, by a bell line reached by the keys: an
  > "Add event" box up with chart edits unsaved → the box gone, the question drawn, Stay keeps 149; a question standing
  > and a line that does not move the Tracker → the old one answered Stay, nothing entered under it. And KR-2's reading
  > 3 at a bell line from the member view: a Tracker window under the cover, Discard → entered with that window closed.

### F4 — row 21: the brief's test is K8c's, already green; what `closeOpen` adds there is untested, and it can close and then be refused
- **(a) Missing.** "Row 21: Logic's value typed → written to 151, never 142" is `msq-guard-doors-undo`'s K8c hard case
  (l.329), which passes today — Logic's end is already in `closeShown()`. It cannot be seen failing and proves nothing
  about the change. What the one line `closeShown()` → `closeOpen()` adds at row 21: a box that saves as it is left
  (6a), every close that keeps words (a Leave War sheet's held bid, the Inputs day's note) and every form dropped — each
  a write or a drop made BEFORE `globalUndo` has finished deciding. Read in `undo/timeline.ts globalUndo`: after the
  hook come `snap`, a second conflict check (`postConflict`) and `applyRestore`, each of which can still refuse.
  `closeOpen`'s `false` is thrown away by the one line. And the hook asks nothing of the Tracker, so a question left
  standing stays up across the squadron change.
- **(b) The failure.** By reading, the closing's own writes are made under 151 in the same run (`flushSync`), and the
  squadron changes only on the step's later notify (`maybeReenter`), so a box's save does not land on 142 — **the
  answer to the question asked is "no, by reading"; a run would settle it, and no test in the brief does.** What can
  happen: the closing drops his typing and writes its kept words as a new step, and then the Undo is refused (the
  closing's own write is a newer change on something "+ New squadron" made — a 151 template, say — or `applyRestore`
  refuses): his form is gone, nothing is undone, 151 still in view — D2825's "closes only where the press goes through"
  broken, by the Undo alone. Whether a press reaches that: a run would settle it.
- **(c) Add to the brief, in place of the row-21 test line:**
  > **Row 21, new, each seen failing first** (the press must leave the box focused, as Safari's does): (i) on 151, Duty
  > templates' Start box "0730" still focused, Undo → 151 gone, 142 in view, 142's template untouched, "0730" stored
  > nowhere under 142; (ii) a Leave War sheet whose close keeps words open on 151's war, Undo → no sheet mounted,
  > `holdNow()` `'none'`, 142's war untouched; (iii) the same Undo when the step is then refused after the hook (find a
  > press that reaches it; if none does, say so and write it as a belt, named a belt): report what he is left with.
  > K8c's Logic case stays as it is — it is a pin, not a red test. `closeOpen()`'s `false` at the hook: the Undo is
  > refused, `UNSAID` — pin it. **You may not move the closing after the step's own refusals: that is
  > `undo/timeline.ts`. Whatever (iii) shows is reported for §14 risk 7's list (group B's Undo, D2636) and for the
  > walk's designers — not fixed here.**

### F5 — removing `NO_BLOCK_DOORS`: two readers are not named, and one would stay green on a branch nothing uses
- **(a) Missing.** The readers, all of them: `ui/guard.ts` (the set, `guardAsk`, the comment); `testing/entry-checker.ts`
  (`CheckerDeps.noBlock`, the `INSTALLED` deps, the old `deps.ask` branch, the header); `state/guard.ts` (the
  `EntryChecker` comment: "asks the guard again … throws where that refuses"); `test-support/msq-guard-closeopen-kit.ts`
  (`SHIPPED`, `noBlock`, `noBlockClear`, the import); `ui/msq-guard-closeopen.test.tsx` (`afterEach`'s `noBlockClear`;
  eleven `noBlock('pick')`; l.410 "ships with…", l.413 "the line not refused, the lit bell still is", l.429 the control
  "refused for the Input window, as before", l.440 "another door keeps the old check"); comments in `state/pick.ts`
  l.78, `state/store.ts` l.809, `tracker/role.js`; `docs/file-map.md` (KR-8's). **Not named by the brief:**
  `ui/msq-guard-rollcall.test.ts` R6 (l.940–1010) — seven tests built on `makeEntryChecker({ ask, openRows })`, the old
  branch, with made-up rows; and the checker's entry made with NO leave, which today asks `deps.ask('entry', …)`.
- **(b) The failure.** Once `guardAsk` refuses only "Not saved", an entry with no leave and a window open passes the
  old branch silently — "a raw entry with anything open fails" is lost, the very catch §14 risk 5 leans on. And if the
  builder keeps `deps.ask` as a fallback so R6 stays green, R6 goes on proving a branch the installed checker never
  takes (KR-3's F3 again: stale, not red).
- **(c) Add to the brief:**
  > The checker after the set is gone: every entry by his press asks `whatIsOpen(skip)` — with the leave's `skip`, and
  > with none where no door gave a leave, so a raw entry with anything open still fails by name. `CheckerDeps` loses
  > `noBlock` and the `ask` branch of the first check (the second check keeps reading the refusal). `msq-guard-rollcall`
  > R6 is re-pointed onto `open`, test by test, each still naming the row and the door — report each though it may not
  > turn red. `msq-guard-closeopen`: l.410 deleted with the set; l.413 and l.429 → "the line and the lit bell: neither
  > refused for the window; both refused for Not saved"; l.440's "another door keeps the old check" clause deleted;
  > the kit's `noBlock` / `noBlockClear` / `SHIPPED` removed and every call with them. Rewrite the comments in
  > `state/guard.ts`, `state/pick.ts` l.78, `state/store.ts` l.809 and `tracker/role.js` that name the set.

### F6 — the brief asks for a test the drops file itself says no press reaches, and a note its door cannot say
- **(a) Missing.** "At the landing (row 13) a save the closing started that fails → the Retry note, nothing entered,
  the window closed." `msq-guard-drops.test.tsx` (the comment above D8, and its `it.todo` at l.887) records that at row
  13 the man is a View holder on a View-only Sched, who can type in no box that saves as it is left. And the landing's
  refusal after its closing is asked with the kept door — `'page'` on `stepPage`'s road, `'card'` at the card — and
  `ui/guard.ts guardEnding` has no ending for either (nor for `'redo'`), so the seam says nothing.
- **(b) The failure.** The builder either forces a state no press makes and calls it a door test, or changes the kept
  door to `'undo'` to get words — inventing where a note is said. And a new outcome nobody is told about: his windows
  closed, nothing entered, nothing said.
- **(c) Add to the brief, in place of that clause:**
  > Step 7 at the landing: first find a press that reaches it (the member view over another squadron; a bell line from a
  > squadron he only views with a box that saves as it is left open over it). If one exists, that is the test, by that
  > press. If none exists, write it as a belt, named a belt in its title as D8 is, and say so in the report. At a door
  > with no ending of his yet (`'page'`, `'card'`, `'redo'`) a refusal after the closing says nothing, as built until
  > Q1: pin it silent, add no words, change no kept door, and name the outcome — what was open closed, nothing entered,
  > nothing said — for the host (Q1) and for the walk's designers.

### F7 — the presses not named, and 18 test files the grep misses
- **(a) Missing — presses that reach a KR-4 door** (read from the callers, not the brief): the board's own bell
  (`ui/SchedBoard.tsx`, `#sbBell`) and its own Undo pair (`#sbUndo`, `#sbRedo`); the Events list's "Undo" inside a
  Leave War sheet (`leavewar/ui/EventsSheet.tsx` l.203 — pressed from inside a sheet the closing would close); and the
  page door's plain presses, all door `'page'`: the bar's tabs (`ui/Shell.tsx nav`), the ☰ menu's pages (`ui/Drawer.tsx
  go`), "Check my quals" (`ui/WelcomeBack.tsx`), Quals' "+ Add person" (`ui/QualsPage.tsx`), the Calendar's "Add a
  leave period" (`ui/HolidaysPanel.tsx` → `openNewPeriod`), the week's chip to the Leave War (`ui/interactions.ts`
  l.1925), Users' `landed` (`ui/UsersPanel.tsx` l.989), the sign-in's return page (`ui/Login.tsx`). None needs a line
  changed; each is a press the walk's designers and the test map should know of.
- **The grep.** The brief's pattern plus its name filters finds 294 files. Searching the controls and functions it
  leaves out (`bell-line-`, `notifyBell`, `sbBell`, `undoBtn`, `redoBtn`, `sbUndo`, `sbRedo`, `openAdminUsers`,
  `openNewPeriod`) finds **18 more**: `ui/msq-s3-asis`, `ui/msq-s3-bell`, `ui/msq-s3-bell-othersqn`,
  `ui/msq-s3-colours`, `ui/accounts-newperson`, `ui/barfree`, `ui/boardnav`, `ui/editweek`, `ui/help`,
  `ui/mission-role-interim-fixes`, `ui/mission-role-offer`, `ui/postout-landing`, `ui/quals`, `ui/topbar-pair`,
  `ui/traffic-marks`, `ui/trafficwin`, `tracker/tracker`, `leavewar/ui/warask`. The full suite will run them, but not
  on the old code first, so a red there cannot be told from one already there.
- **(b) The failure.** A red in `msq-s3-bell*` found only in the full run, in a test file the bell chat (299) is
  editing on its own branch — re-pointed here, it clashes at the merge.
- **(c) Add to the brief:**
  > The grep, widened: `…|globalRedo|openAdminUsers|openWarAt|openNewPeriod|openInputOnPage|ownPageRefused|ownSquadronRefused|landingAsk|bell-line-|notifyBell|sbBell|undoBtn|redoBtn|sbUndo|sbRedo|odl-|welcomeCheck|closeShown|NO_BLOCK_DOORS|makeEntryChecker`,
  > and `msq-s3` added to the name filters. A line that turns red in a `msq-s3-*` file is the bell chat's test: name it
  > in the report and STOP for the host to settle it with chat 299 — do not re-point it yourself. Name in the report,
  > for the walk's designers, every press that reaches a KR-4 door: [the list above].

### F8 — the test churn: the count, and three files the map leaves out
- **(a) Missing.** KR-3's host found a re-point that had dropped its old check and added none (`msq-pick-windows`).
  The brief's "never weaken a test" does not make the builder look. And item 2's map omits `msq-guard-note` (the place
  tests whose door is a line, the bell or the Undo — KR-3's brief named its half), `msq-guard-g` and `msq-guard-asis`;
  B23 is listed under both `-doors-bell` and `-doors-undo` with no word on which lines are which.
- **(b) The failure.** A re-pointed bell test that no longer checks the line stayed unread or the request stayed
  unseen (B9), green.
- **(c) Add to the brief:**
  > For every test file you change, count the assertions removed against those added (`git diff --numstat` is not
  > enough — count `expect(` lines); in the report, list each file where removals win and, for each removed check, the
  > new check that replaces it or the reason none is needed. A re-pointed test must still check what the press leaves
  > behind — the line read or unread, the list open or closed, the request seen or unseen, the toast, `nothingSaved`.
  > `msq-guard-note`: only the place tests whose door you converted, re-pointed to the Retry note (the leads' words are
  > KR-5's). `msq-guard-g`, `msq-guard-asis`: only the lines your doors turn red. B23: say which file's lines are which.

### F9 — lower, for the report and the walk's designers
- **A schedule text box at a door** (`ui/textedit.ts txtCommit`): its write is made as the box is left, but the day's
  tidy-up runs on a timer of 0 — after a door that enters in the same run, so under the next squadron. The file's own
  comment calls that timer "the true no-op". Not KR-4's to change, and the pick has had it since KR-3; but no test at
  any door leaves such a box focused. **Add:** "one test at a bell line with an In-time line of the board still
  focused: its words on 142, 149's day untouched, no second change recorded after the entry — a run settles it; report,
  do not fix in `textedit.ts`."
- **`topstate.ts offCaret`** leaves a schedule text box before the Undo runs, outside the closing step — as built, and
  right (the box's save is then its own step). Say so in the Undo door's rewritten comment, so nobody "fixes" it.
- **`msq-guard-closeopen-kit.ts templateTypedAndWatched`** replaces the store's `setItem` and never puts it back — the
  twin of the leak KR-3's host fixed in the drops file. If a KR-4 test uses it, put it back after the test.

---

## Nothing wrong here
- The red list (17, each a KR-4 door); the labels in item 2 (every B-, F-, K- and A-label exists in the file named).
- The off-limits list: no KR-4 door needs a line of `state/perms.ts`, `ui/DisplayPanel.tsx`, `state/displaycolours.ts`,
  `state/sqncolour.ts`, `ui/topbits.tsx`, `ui/AdminPage.tsx`, `ui/icons.tsx`, `storage/keyowner.ts`,
  `storage/tables.ts`, the people-settings files, S2's files or `undo/timeline.ts`.
- `closeShown` has four callers in the app, all KR-4's (`belltap.ts`, `store.ts` ×2, `undo-wire.ts`); after KR-4 none —
  the brief's "KR-5 removes what is unused" stands; only the three imports go.
- The bell's `again` already re-runs the whole tap, so §5 step 5 holds there with no new code; `stillHis` is asked again.
- Row 21's Redo is a belt only (`msq-guard-doors-undo` l.166: no command's Redo takes the squadron in view away).
- G1: item 4 and the `GuardOpts` rule match §16.2.
