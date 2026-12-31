# D4885 built in the throwaway copy: the builder's report (1 Jan 27, chat 680)

For [ASTRA-LOOK-BACK-FAULTS]. A fresh Opus built it, tests first; its order: `D:/raptor-work/680/pub/left/build-order.md`. The older tests it turned are listed for the closing report (D4503).

BUILT, in D:/raptor-work/680/pub/try. Last commit 08a48f41c2 (detached head, tree clean, nothing pushed to a branch; test sends went to GitHub). Neither stop condition was met: no load in the tests or the random roads put an input on or off a day unasked.
PLAN GATE (D4643): NOT CHECKED. Its hook says this branch brings code under no cleared plan, and GitHub's docs guard would keep it out of main. Nothing was refused by it.

## What was built (under raptor-port/src)
- engine/drafts.ts: a load now goes the way a plan pick goes (dayFromPlan, on a copy; the version's record is never written). Hidden warnings and marks as before. The old put-back and take-off code is gone.
- engine/publish.ts: "Discard N edits" counts no input change.
- engine/overlay.ts, hooks.ts, schema.ts, slots.ts, state/sched-commit.ts: the "left off by a load" state removed.
- ui/leftout.ts (new): the box, its lines, its reasons, when it goes. undo/timeline.ts: a small question, "is this step undone?".
- ui/interactions.ts, board.ts, html.ts, SchedBoard.tsx, EditWeek.tsx, scheduler/03-week.css: the note, History, the ✕, the box above the sign-off and first in the board's checks.
- ui/OilDayList.tsx changed and ui/oilputback.ts deleted: a load opens no OIL list. The keyboard return after that list (the load half of D4004) went with it.
- Comments only: penditems, weekstash, holderbase, notices, pops, oilsign.

## New tests, before and after
- ui/load-inputs.test.tsx (reader 4's faults and the nearby cases): before 23 failed, 8 passed; now 31 pass. Reader 4's own files on the old code: zz-plan-8, 7 of 7 failed; zz-plan-9, F7 and F8 failed, F7b passed. F1a and F2 to F6 rested on the "left off by a load" state, which no longer exists, so I adapted them.
- ui/load-inputs-random.test.tsx: before, 5 of 8 seeds failed; now seeds 1 to 60 pass.
- ui/leftout.test.tsx (the box): 19 pass; nothing to run it on before.
- e2e/oil-uncancel-load.spec.ts: the box in a real browser, 2 pass.
- ground-ownership random roads, seeds 1 to 16: pass.

Two faults of my own, found late and mended:
- A long input name squeezed the callsigns to one letter a line. The browser test failed first, then passed.
- The ✕ had a font line browsers drop. It now has the drawing's size.

## Older tests turned (the rule for all: his "Yes" of 1 Jan 27, changing D98 and D363, and D818/D862 for the OIL list)
**A rejected, deleted or Unavailable input: expected back on the programme; now stays off, still pending, discard 0.**
- engine/accept (discard was 1), amendretest, amendbatch, odreject, ground-rejected RED 5, ground-load J2 to J4, plan-inputs, plan-sheets, reqonerow, state/inputcount (discard was 1).
- p6c-requestonread (D363, the "issued filing" pair, "final #2").
- ground-ownership (older issue; Other from Unavailable).

**An input accepted or filed since: expected taken off; now stays on, at its time.**
- amendbatch, odreject, ground-arrive, ground-load, ground-order ("filed since"), ground-ownership (five).
- In three ground-order tests and one ground-ownership test the input is now rejected first, to keep what they check.

**An input moved to another day: expected brought back or named in the note; now stays there and the box names it.**
- odreject F3, ground-load J2, reqonerow, reqonerow-app.

**The OIL list after a load: expected to open; now never opens.**
- oilwait ON11: six tests became three. holnotice: three now open the list directly.
- msq-oil-list-filed-sqn: 5 openers, now 4. msq-oil-list-whole-run opens it directly.
- oilanswer-told: one turned. e2e "D818": turned.

**Tests removed, because what they tested is gone:**
- One in msq-oil-list-fact, one in oilanswer-told, two in odreject (F2, and the "still named off Thursday and Friday" note).
- In e2e/lookbanner, the tests of the load's OIL list: "closed by Escape / Later" became one box test on each surface; the "closed another way" five, the two "keyboard load on the week" ones and the three D4004 ones were removed.

**Records and lists:**
- testing/pendbefore.ts: only discard counts rewritten. 5 worked cases and 139 of 1,200 made-up days read fewer, none more. On the made-up days that already carry a known earlier difference I kept the old marks; the unit test still accounts for them (122 pass).
- unitswitch and inputs-readers: name lists only.

"Dead rows" from older saves are now laid by a helper, test-support/dead-row.ts, because no load makes one. Those tests still guard the code that reads them.

## Checks run
- Type check clean at its last run; after that only one style line changed, and the build passed.
- About 1,050 unit files (engine, state, screens without the msq ones in the last batch, undo, storage), at GitHub or here. Every file that failed was rerun here after its fix, except the failures below.
- Browser files: lookbanner 97, save-note 69, oil-uncancel-load 2, all pass.

**Still failing, and failing before this change too** (each run on 57419b8a00): whodid-twohands (4), al-baseline (1), boot (1), state/demostamps (1), state/view-reset (1), engine/inputsfor-readers (1). I did not look for their causes.

## Not checked
- About 700 unit files not run: Leave War, Tracker, Power Apps, and msq files outside my first two lists. The other browser files were not run.
- No walk. Printing and View-only Sched were tested only in unit tests, not looked at in a browser. Pictures are from Windows, not an iPhone.
- Documents not edited, as ordered. raptor-port/docs/file-map.md still lists oilputback.ts and lacks leftout.ts and dead-row.ts.
- The code that reads the old "kept" mark still stands.

## What a person would see that is not in the drawing
- People are listed A to Z by callsign (the drawing had Anvil, Basher, Nomad, Ace).
- Past about five lines the box scrolls, with "↓ N more" at its foot. A long name wraps. On the board's narrow column "Under Unavailable" takes two lines.
- Other reasons: "Now on Fri 24 Jul" for another week, and "Off the programme" when nothing else fits.
- Older version: "1 input accepted or filed since the Original stays on the programme."
- History ends "Left out: REVIEW (Nomad), rejected; …".
- The box returns if the later publish, unpublish or plan pick that closed it is itself undone. A line does not return if its input is accepted and then rejected again. Copying the day to a new plan keeps the box.
- After ✕ by the keys, the keys go to the day's plans selector.
- An input dragged by hand since: the load brings back the version's order and counts that as 1 edit.

## Files
- Pictures of the built box: D:/raptor-work/680/pub/left/built/ (b-desk-week, b-desk-board, b-phone-week, b-phone-board; the long list ends in 1).
- New tests: D:/raptor-work/680/pub/left/tests/. Scripts: D:/raptor-work/680/pub/left/.

FIND 1 | NO PRESSES KNOWN | "To go out" names both Saber (admin) and Hunter (admin) for an order change where the test expects only Hunter, the newest. The test's road: a published day with four notes (or In-time lines) reading Alpha, Bravo, Alpha, Bravo; Saber moves the first below the second; Hunter moves the third below the fourth. Seen only in whodid-twohands, not pressed on screen; there before this change
FIND 2-6 | NOT THE APP | src/ui/al-baseline.test.tsx, src/boot.test.ts, src/state/demostamps.test.ts, src/state/view-reset.test.ts, src/engine/inputsfor-readers.test.ts: failing before this change too, causes not looked into
FIND 7 | NOT THE APP | raptor-port/docs/file-map.md names a deleted file and lacks two new ones
