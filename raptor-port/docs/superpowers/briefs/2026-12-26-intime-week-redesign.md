# Words typed on one week still shown on another: the cause and the redesign

[INTIME-WEEK-STEP-CARET], chat 598, 26 Dec 26. By a fresh Fable 5.2 on high thinking, the designer; it wrote none of the
first fix. Folder `D:/raptor-work/598/intime`, branch `claude/intime-week-swipe-598` at `0f2cab9ce9`, left as found
(`git status` clean). The trial is in `D:/raptor-work/598/work/intime-redesign/`: `cure.diff` (the source alone),
`all.diff` (with the tests), and under `files/` the five changed source files, the browser test file and the two new unit
test files, whole, at the paths they go to. The logs, the pictures and the two builds pressed are beside them.

## 1. The cause, as measured

The host's guess is right in kind and wrong in grain: the day is not skipped, its block is.

- Edit Schedule writes a day by its blocks (`ui/dayswap.ts swapDay`). It keeps the markup it LAST WROTE for each block and
  writes a block again only when the new markup differs from that. It never looks at what stands on the page.
- Typing changes what stands in a box and writes nothing to that memory. The save on leaving then puts the saved time in
  the box in place (`textedit.ts heal`): the box reads 09:00, the memory still says 08:00.
- Ordinarily the drawing that follows a save finds the block changed (09:00 against the remembered 08:00) and writes it,
  and the memory catches up. But the first fix leaves the box and changes the week in ONE turn (`loadWeek` →
  `HOOKS.weekLeaving` → `leaveBox`), and so does a button pressed from a box (`textedit.ts`, the press rule: "nothing is
  redrawn between press and lift"). No drawing comes between. The one drawing after it compares next week's block with the
  memory, finds 08:00 against 08:00, and passes the block over with 09:00 standing in it.
- Measured (a throwaway unit test, `measure.txt`): between the demo weeks of 13 and 20 Jul, Sunday's day string differs
  (its heading only), and EVERY block of Sunday's body is word for word the same in both, the duty block with the SDO row
  among them. So are Tuesday's programme, Friday's programme, duties and ground block, and Saturday's duties, sims and
  ground block: with Sunday's four, eleven blocks that hold boxes. The Scheduler Board's whole panel for Sunday is the same string in both
  weeks, and the board writes its panel only when the string differs (`SchedBoard.tsx put`).
- In the running app, this PC, Chromium, the branch's own build: phone, Sun 19 Jul, 0900 over the SDO's start, swipe left,
  Sun 26 Jul reads 09:00 while View-only says 08:00 (`pics/phone-before/02-sun26.png`). The day's first note the same.
  Desktop, the week's button pressed from the box: the same. And one place the walk did not press: the Scheduler Board,
  Sunday, 0900 typed, the week's arrow (›) pressed: the board reads 09:00 on Sun 26 Jul, the week behind it and View-only
  08:00 (`logs/board-before.txt`).
- A failing unit test for it: `src/ui/weekredraw.test.tsx`, "THE CAUSE" (eight tests, six fail on the branch as it stands;
  the other two show that the two Sundays read the same, so the six prove something, and that a box only entered leaves
  nothing behind).

Why "by the pale next-week day it does not happen" and why the desktop arrows do not do it: a mouse's or a finger's press
on something that is no button takes the caret out at the press, the save's drawing runs, and only then does the click
change the week; the arrow steps days first, so the box was left and drawn long before the week changed. In jsdom a bare
click on the preview, with no press before it, does show the fault; no real press does.

## 2. How wide

Every place asked about, by test. "Happens" means a test or a press shows a box reading words that are not saved there.

| Place | Happens? | How it was asked |
|---|---|---|
| Week changed: a finger's swipe past Sunday | YES | unit; phone, running app |
| Week changed: Safari's pull past an end, no touch heard | YES | unit only (no Safari here) |
| Week changed: the week's button pressed from the box (desktop) | YES | unit; desktop, running app |
| Week changed: any other caller of `loadWeek` with the box held | YES | unit ("a plain load") |
| Week changed: next week's preview, the desktop arrows, the calendar | no | running app: the arrows and the preview by mouse read 08:00 on the branch (the walk's finger on the preview too). The calendar's button leaves the box and the save is drawn before a date can be picked: on the phone the same elements were written on both builds. The calendar's own keys were not pressed to the end (my script, like the walk's, lost its way) |
| Scheduler Board: the week's arrow pressed from a typed box, where that weekday's panel is the same in both weeks | YES | unit; desktop, running app. Older than this job, as the desktop week button is |
| Scheduler Board: the day changed and changed back | no | unit (saved time, refused time): another day's panel is never the same string |
| A plan switched (list opened from the typed box, the other plan tapped) | no | unit: two presses, a drawing between |
| Undo and Redo, by their buttons, also with the caret still in the typed box | no | unit; desktop, running app. The button leaves the box its own way and waits for the save's drawing (`topstate.ts offCaret`) |
| A save that is refused | no | unit (week and board): the box is put back to what is saved, which is what the page remembers |
| The squadron in view changed | no | unit: the week is written whole then (`EditWeek.tsx`, `moved`) |
| A published version looked at, and the live copy come back to | no | unit: the looked-at day has another shape and is written whole |

So today it is the change of week alone, on Edit Schedule and on the Scheduler Board, by every road that leaves the box
and changes the week in one turn. But the condition is general, and three more things the app does stand under it. They
have no road today only because nothing but a week change follows a save within one turn; the tests put the day back by
the app's own Undo in the same turn as the save, to ask the rule itself ("THE RULE", five tests, all fail on the branch):

- every kind of box (a wave's title, a mission, a take-off, a day note, a ground row, stores, area, area time, an In-time
  line; on the board a time, a remark, an In-time line);
- an In-time line cleared: the line is taken out of the page where it stood, and the same lines again are not drawn;
- two lines typed in one In-time box: a line is put in under it, and one line again is not drawn;
- a suggested time placed by a tap, no key pressed (D1030): the box keeps the placed time.

With a week change these three are reachable today wherever a wave's block reads the same in both weeks (the walk's
"In-time line that reads the same in both weeks").

## 3. The rule, in plain words

**A box that has been typed in is no longer what the page was given. The block it stands in is written again at the next
drawing that may write it, whatever its words. The box that holds the caret is never a reason to write its own block.**

One owner: `ui/dayswap.ts`, which already owns every "is it the same as last written?" comparison.

- `typedIn(el)` names a box (or a block) as no longer what was written. `asWritten(el, but?)` answers whether anything
  named stands under `el`; `but` is the caret's box. A name dies with its box: once the block is written again the old box
  is off the page and is forgotten at the next asking. Nothing is ever un-named by hand, so nothing can forget to.
- Who tells (three places, all of them where words get into a box or a line leaves the page without a drawing):
  1. the app's one `input` listener (`textedit.ts routeReportingInput`): every key, paste, cut, dictation or correction in
     a schedule box of `#eWeek` or `#schedBoard` (the boxes of `ARRIVALS`, whose words the schedule owns). A box of any
     other page is never named;
  2. `interactions.ts placeSuggestion`: a suggested time put in a box by a tap;
  3. `textedit.ts`, the In-time branch's `readdress`: a line taken away or put in where it stood. It names the lines'
     block, because the box itself may be gone.
- Who asks (eight comparisons): `swapDay` (two), `swapDayAround` (two), `swapKidsAround` (one), the day-level short cut
  in `EditWeek.tsx` (both drawings), and the panel-level short cut in `SchedBoard.tsx put`.

What it costs:

- Nothing where no box was typed in: the set is empty and every comparison is as before. A week change writes exactly the
  same elements before and after (measured: phone 3,241 and 4,374 by direction; desktop 3,291 and 5,574).
- Nothing in the ordinary typed case either: a box typed in and saved has its block written by the save's own drawing
  already, since the block differs.
- One block more in the faulty case: the typed block, with the words it had before (Sunday's duty block is 28 elements).
- One block more, once, when a box was typed in and nothing was saved (a refused time, Escape, typed and deleted back):
  that block is written again at the next drawing of anything after the caret has left. See "what could break".
- The scroll: a day sent to the swap only because of a typed box does not count as "the week was written" (`wrote` stays
  as it was), so the week's sideways place is never written back for it. This matters on an iPhone, where a scroll place
  written back while a swipe settles stops the day short of its rest (`EditWeek.tsx`, the comment of 5 Sep 26).

Considered and set aside:

- **Write the week whole on every change of week.** Covers only the week; writes every block at every change (in the demo
  weeks 1,403 of 4,880 elements read the same and are passed over today: about 40% more written at each change, typed or
  not); and a whole write replaces each day's own node, which the block swap keeps.
- **Draw between the save and the change of week.** The press rule forbids a drawing between press and lift, and a forced
  drawing inside `loadWeek` would run inside whatever called it.
- **Name the box when it takes the caret.** Simplest to tell, but every box merely tapped would have its block written
  again at the next drawing: many needless writes, some of them while a finger is still on that block.
- **Un-name the box when its leaving saved nothing.** No needless write at all, but then every way of saving must tell,
  and one that forgets brings this fault back unseen. The browser's own `input` event cannot forget.
- **Compare with what stands on the page.** The page is dressed after every drawing (highlights, rings, dots), so what
  stands there is no fair witness (`dayswap.ts`, its head comment).

## 4. The diff

`D:/raptor-work/598/work/intime-redesign/cure.diff` (199 lines; five source files, 50 lines in, 14 out). In short:

```
ui/dayswap.ts       + TYPED, typedIn(el), asWritten(el, but?)  with the rule's one comment
                    swapDay           k !== p            ->  k !== p || !asWritten(l)            (both grains)
                    swapDayAround     k === p            ->  k === p && asWritten(l, keep)       (both grains)
                    swapKidsAround    s === prev.html[i] ->  s === prev.html[i] && asWritten(l, keep)
ui/EditWeek.tsx     under the caret:  h === was.html[i]  ->  ... && asWritten(days[i], caret)
                    ordinary:         a day whose string is the same goes to swapDay when !asWritten(secs[i]);
                                      `wrote` is set only when the string differs, as before
ui/SchedBoard.tsx   put:              panelPrev[key] === html  ->  ... && asWritten(el, caret)
ui/textedit.ts      routeReportingInput: typedIn(the ARRIVALS box under #eWeek or #schedBoard)
                    the In-time branch's readdress: typedIn(the lines' block)
ui/interactions.ts  placeSuggestion: typedIn(el) before the time is put in (both kinds of box)
```

The first fix stays whole: `loadWeek`, `HOOKS.weekLeaving`, `leaveBox` are untouched. It is what saves the words in the
right week; this is what makes the page say so.

## 5. The tests to add

All are in `files/`. "Before" is the branch as it stands, the same test file.

1. `src/ui/weekredraw.test.tsx`, 24 tests. Before: 13 fail, 11 pass. With the cure: 24 pass.
   - THE CAUSE (8): the swipe, Safari's pull, the week's button pressed from the box, a plain load, the preview clicked
     (jsdom's bare click), the day note: fail before. The fitness test and "a box only entered" pass before, as they must.
   - THE RULE (5): every kind of box, a line cleared, a line cut in two, a suggested time placed, the board: all fail before.
   - HOW WIDE, the Scheduler Board (4): the week stepped, and its arrow pressed from the typed box: fail before. The day
     changed, and a refused time with the day changed: pass before (they do not happen; kept as guards).
   - HOW WIDE, the same week (6): a refused time, Undo and Redo, Undo with the caret in the box, a plan switched, a version
     looked at, the squadron changed: pass before (they do not happen; kept as guards).
   - WHAT MUST STAY (1): a drawing under the caret leaves the typed box, its words and the caret: passes before and after.
   - Every test begins on a week written whole (the file's own `beforeEach`). Without that, on the branch as it stands, a
     box left reading 09:00 by one test made later tests fail for no fault of their own: 18 failed, not 13.
2. `src/ui/dayswap-typed.test.ts`, 8 tests of the rule alone, no page: the same markup again writes the typed block and
   only it; the caret's own typed box does not have its block written; a typed box left in another block is written under
   the caret; one left in the caret's own block is owed; the board's section the same. Before: the file cannot run (it
   imports `typedIn`), so all 8 fail. With the cure: 8 pass.
3. `e2e/weekswipe.spec.ts`, one test added at the end: a phone, real keys, a real finger's swipe, next Sunday reads 08:00
   and this Sunday keeps 09:00. Run alone on this PC (`npm run test:e2e -- e2e/weekswipe.spec.ts -g "0900 typed"`). Before:
   fails at "and reads so", 09:00 where 08:00 is due. With the cure: passes, and so does the whole file (8 tests, the
   slide's frame-by-frame tests among them).

No built test has to expect the opposite of what it expected (D4503 does not arise).

## 6. What was proved

- Unit, one file at a time, with the cure: the two new files (24 and 8), and the branch's own: `weekleave` 21,
  `weekleave-reload` 1, `board-heldpanel` 11, `intimepress` 54, `swipeweeks` 41, `undo-caret` 3, and the held-box tests
  `goesheld` 25, `dayswap` 18, `editweek` 22, `textcaret` 3: all pass. Then every other test file that types in a schedule
  box: 27 more files. In all 38 files, 1,040 tests, every one passing (`existing.log`, each file's own log beside it).
- `npm run build` passes with the cure. `npm run lint:changed`: no new finding. `npm run rulecheck`: OK.
- The slide, the scroll and boxes of other pages: `e2e/weekswipe.spec.ts` whole (8, the slide's frames), `swipeweeks` (41)
  and the week's landing code are untouched and pass; `weekleave`'s "a box of another page keeps its caret" passes, and
  no box outside `#eWeek` and `#schedBoard` is ever named.
- Running app, this PC, Chromium, the branch's build beside the cure's build (`logs/`, `pics/`):

| Presses | Branch as it stands | With the cure |
|---|---|---|
| Phone: 0900 over Sun 19 Jul's SDO start, swipe left, Sun 26 Jul | reads 09:00 (saved 08:00) | reads 08:00 |
| Phone: the same with Sunday's first note | reads the typed note | reads its own note |
| Desktop: the same, the week's button pressed from the box | reads 09:00 | reads 08:00 |
| Desktop: the same by the arrows, and by the pale preview (mouse) | 08:00 | 08:00 |
| Desktop board: Sunday, 0900 typed, the week's arrow | board reads 09:00 | board, week and View-only read 08:00 |
| Desktop: Undo with the caret in the typed box, then Redo | right | right |
| Phone: one same wave made in two blank weeks (27 Jul, 3 Aug), its In-time line typed over on 3 Aug, a swipe back | 27 Jul reads the typed 07:00 (saved 09:00) | reads 09:00 |
| Desktop: 0915 typed, Tab, 1745 typed in the next box, the week's button, and back | right, the caret staying in the box being typed in | the same |
| Phone: a note typed in and deleted back, the box left, a day swiped, four times | one day each, one resting place | the same |

  In every case Sun 19 Jul kept 09:00 and coming back to 26 Jul by the calendar read 08:00.
- Speed of a week change, the processor slowed four times, from the press to the page's last write, 12 changes a run,
  runs turn about (this PC was busy with other chats' checks, so single figures swing by hundreds of ms):

| | Branch, medians of the runs | Cure, medians of the runs | Elements written, both |
|---|---|---|---|
| Desktop, no box typed in | 1068, 707, 815, 781 ms | 918, 856, 841, 915 ms | 3,291 and 5,574 |
| Phone, no box typed in | 456, 450 ms | 528, 474 ms | 3,241 and 4,374 |
| Desktop, a time typed, the week's button | 1120, 1111, 959 ms | 1016, 1170, 978 ms | branch 3,292 and 5,603; cure 3,320 and 5,603 |
| Phone, a time typed, the calendar | 468, 462 ms | 442, 487 ms | 3,270 and 4,375 |

  The times do not tell the two apart; the count of elements written is exact and is the same. Where the fault shows, the
  cure writes the one typed block more: the 28 elements between 3,292 and 3,320 are Sunday's duty block.

## 7. What could break

1. **A box typed in with nothing saved** (a refused time, Escape, typed and deleted back). Today its block is never
   written again for that; now it is, once, at the next drawing after the caret has left it. That drawing may come at a
   moment of its own: a press on a puck in that same block that starts a drag, with a drawing in the middle of the drag,
   would find the block replaced under it. The same happens today after any box that WAS saved, so it is no new kind of
   event, only a new case of it. Pressed on the phone: a note typed in and deleted back, the box left, a day swiped: one
   day each time and the same resting place on both builds. That is Chromium; an iPhone's own settling is not shown by it.
2. **Anything hung on a block by code other than the three that re-dress after every drawing** (`refreshHighlights`,
   `refreshHistDots`, `reconcileMissionRoleOffer`) goes with a block written again. True of any written block today.
3. **A test that types without telling.** jsdom fires no `input` by itself. A test must send it, as the kit's `fill` does,
   or the box is not named. All such tests on the branch already send it.
4. **A new way for words to get into a box without a key**, written later, must call `typedIn`. The comment in
   `dayswap.ts` says so; `docs/feature-impact.md` should too (below).
5. **A typed board box and the same panel string** now writes the whole panel, as any change to it does.
6. The memory of "owed" blocks (`OWED`, `HELD`) is now partly doubled by this rule. Left as it is, to keep the change small.

## 8. What stays unsolved, and what was not checked

- NOT on a real iPhone or in Safari: Safari's pull past an end is jsdom only; the phone presses are Chromium's touch.
- NOT the whole unit suite, and of the browser tests only `e2e/weekswipe.spec.ts`: GitHub runs the rest on the build's
  pull request.
- NOT pressed in the running app: a suggested time placed, and an In-time line cleared or cut in two, before a week whose
  wave reads the same (unit tests of the rule only). An In-time line typed OVER, the same wave in both weeks, was pressed
  (section 6).
- The walk's other two faults are other causes and are not touched: Wednesday's heading over Monday's page after a slide
  along the board's day chips (fault 2), and a list left open across a swipe that then writes on the other week (fault 3).
- Read, not measured: other code that writes into a block in place without the block being owed (the wave header's clock
  corrected in place, `refreshWaveReports`) could in principle leave words behind the same way. I found no case.

## 9. For the build, and records the host may want

- Opus builds from `files/` or `cure.diff`; the tests first, failing as listed.
- Documents to bring along in the same change: `docs/ui-contracts.md` (beside the paragraph of 26 Dec 26 on the week
  changed with the caret in a box: the rule of section 3, its owner, its three tellers); `docs/feature-impact.md` (anything
  that puts words in a schedule box, or takes a line off the page, without a drawing calls `dayswap.ts typedIn`);
  `docs/file-map.md` (the two new test files); the backlog item's text.
- Risk: the page's drawing only. Nothing saved, signed, published or permitted changes. The job stays high risk for its
  first half (saved data), so the code read is the high-risk one.
- D4340, D4551: this is the redesign after the first fix's leftover. If the same fault is still there after it is built,
  the next step is a fresh Opus on extra thinking, not another patch.
- Met on the way, not of this job: `npm run rulecheck` says "2 now covered, remove from BASELINE: Q9, Q12" on the branch
  as it stands (with and without the new tests). It still ends OK.
