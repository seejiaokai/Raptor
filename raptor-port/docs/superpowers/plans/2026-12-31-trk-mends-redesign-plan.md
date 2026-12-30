# [TRK-EVENTS-LIST-UNCHECKED]: two of its mends redesigned, after a first fix that was not whole

31 Dec 26, chat 683, second version. **High risk: saved data.** The job's plans before it: `2026-12-30-tracker-edit-events-refusals-plan.md` (V-9c28549e) and `2026-12-31-trk-three-mends-plan.md` (V-9918fef9), both built. This one takes the place of the second's §2 (b)'s last paragraph and (a)3's roll back and Import's leave; the rest stands as built. **The design is a fresh Fable's, alone (D4870, numbers 4 and 6 of [FAILED-FIX-TRIAL]),** with what its two readers added (`D:/raptor-work/683/plan-read/report-astra-3.md`, `report-opus-r1.md`). An Opus builds it by hand from this page, never by pasting the trial. Nothing new on screen, no new words (D1625).

**What left this plan: how a drawn line gives and takes a prerequisite (number 5).** The first version changed `deriveLineLinks`. He has ruled how lines behave, on a branch this one does not hold (`claude/nostalgic-tu-23cd72`): D4673 (once saved, no change to a line takes its prerequisite out), D4676 and D4677 (the saving first, lines linking as today until then), D4820 (↺ Reset layout puts a shipped chart back whole). So linking stays word for word here, with the first mend as built (`letLinksGo`), and what is still lost, each case as on the live app, goes to that job, [TRK-LINE-LOSES-LINK], with the Fable's cause and every road the readers ran. Told to him as a known gap (D4870).

## 1. The two faults still there, each run by the host on this branch
1. **A students file reaches a student it does not list,** through the plan of a course deleted here: the pace, end dates and lulls of a man with none of his own (live too).
2. **The view-only hold leaves a refused change in hand,** and says nothing where the typed details still cannot be read as he presses.

## 2. The causes
1. `applyStudents` asks a list of names (`COURSES`) whether the course is here; what the file's plan reaches is every student filed under that course. `reconcileIds` settles who a file's entry is by person and name before the enrolment's own id, one chart at a time, and never asks who holds that enrolment here.
2. The roll back is no reading of the records: its snapshot is taken at the door, after the press changed the chart in hand; it reads the typed details again with no net, so it throws under the very thing that set the hold; and Import's leave to write covers the time its questions are up.

## 3. The design
**(1) Who a file reaches is asked of the records.**
- In `applyStudents`, before that course's first write: does the store hold any key under `v3:<course>:` (`storage.list`, as `storeSylIds`). If it cannot be asked, the course counts as here. Then, as now, only the chart comes from the file's plan.
- `reconcileIds`: **an enrolment id held here is that enrolment, before any match by person or name** (Astra 1: A renamed B, a new A added, an older backup brought in: the old A's marks went to the new A). The person an enrolment is linked to is gathered over all the course's charts here (Astra 2); a file's entry linked to another person is a conflict, and `applyStudents` refuses a conflict before any write, as it does today; a file's entry with no person never takes a known link off.
- A file's course is still matched by name where its id is not here, as today: a course deleted and made again under its name takes an old file of it, for the students that file lists (Astra 3).

**(2) The roll back cannot throw, and under a hold it is a fresh reading.**
- All that `restore` reads again runs inside one net: a throw holds the sheet, and the refusal is still said. In `trkReloadGlobalsFromMem` the typed details and the flex settings get the nets their opening twins have.
- While either hold stood before the press, `restore` keeps nothing of the snapshot's chart, Undo, Redo or Save-changes light, and reads the sheet from the records. A hold lifts only at a whole reading, so nothing in hand under one could ever have been saved. **A hold the roll back itself sets, on a press made with none standing, is the one case where real unsaved work may be in hand:** the snapshot's chart is kept then, view-only.
- `persistSyl` no longer lights ✓ Save changes itself after a refusal: the roll back has set it (the Opus, run).
- What changes the chart in hand and saves nothing itself (Connect) asks the door first under a hold: refused, said, nothing changed.
- Import's leave is put down as each of its questions is asked and taken up as it is answered, in `_dlgShow`, where every question passes; a run number stops a late answer raising it once that Import has ended.
- **An Import whose squadron was left stops at once** (Astra 9): `ended()` is asked after every answer, before anything more is written. To be shown first by a test on today's code, and on the live app's: if it writes into the other squadron there, he is told.
- `letPass`, `passing` and the plan read again in `openSylHere` are taken out only if a test shows a pick on a held sheet still works without them, for an admin and a member; otherwise kept, with that test.
- Kept, each now with a test: `heldBare`, the hold in `trkWriteRecords`, the hold on `step`, the catch in `trkReloadCurrentFromMem`, `letLinksGo` after a layout written from memory, `delCourse` stopping when refused.

## 4. Tests, each red first on today's code where it says so
**(1)** in `trk-students-file`. *Red today:* a deleted course, a pace and an end date in the file's plan; the same, a lull, for a student added since; a course no list names; another person's enrolment under the file's id (refused, nothing written); a student renamed, another added under his old name, an older backup brought in: each keeps his own marks; one enrolment linked on one chart and not on the other, a file with another person, in either order of the charts: refused; a file with no link: the known one stays. *Must stay:* a new course takes the plan whole, its odd values read (break 5); his own full backup into an empty Tracker and over itself; a student renamed here, then his older backup; another browser's file, matched by person and by name; one man on two courses.
**(2)** in `trk-opening`'s net. *Red today:* with the details still unreadable, a grade, + Sim, the pace, the font box, Connect, ✓ Save changes: "This change could not be saved." said, no ball, no link, no Undo step, ✓ Save changes unlit, no error loose; the font command run while Import's Replace question is up on a held sheet: the stored layout as it was, and the Import still mends the chart. *Added:* unsaved edits in hand, then a press whose roll back is the first to meet the unreadable details: the edits are still on screen; one for each piece kept above; Import answered No at each question leaves no leave behind; Import of two charts, the first skipped, the squadron switched at the last question: neither squadron's records change.
**The tests that were hollow:** Connect by its own two presses, not the ball editor; ⧉ Duplicate before the line is deleted, no failure swallowed (`trk-opening`); "an edit the gate refuses leaves no Undo step", a ball without a place added (`msq-fix2-trksave`); events and layout written from memory together (`trk-write-seam`). No test turns.
**Break list:** 5, 48 and 72, which nothing caught, and 16, which ran out of time, get a test or a truer break (48's is in `trk-chart-net`); one for each new piece, and one for the order number in quotes.

## 5. Left as they are, and why
- Everything about how a line gives and takes a prerequisite: above. For him until that job is live: do not press ↺ Reset layout.
- The conflict's sentence offers a rename, which does not help where one enrolment holds two people: a hand-changed file only; its words are the next job's.
- A command refused by the squadron gate, outside a hold, leaves its change in hand (live too): it needs his rights to change under him.
- Discard after a deleted ball leaves its line's end loose (live too): the line job.
- Once the store answers late (the database), Import yields between two writes with no question up: for the database step.

## 6. Order
The first version was read by Astra and a fresh Opus, blind, one round; the Opus checks what changed since and clears it. The tests, red; the build in the order (1), (2), every other Tracker test after each; the records (`ui-contracts`, the evidence sheet); GitHub's quick check and the break list; a fresh read of all since `b44c69d664`, two Astras and an Opus. If one of the two is found again after this: a fresh Astra alone (D4870).

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/ids.js, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/trk-opening.test.tsx, raptor-port/src/tracker/trk-students-file.test.tsx, raptor-port/src/tracker/trk-write-seam.test.ts, raptor-port/src/tracker/trk-chart-net.test.tsx, raptor-port/scripts/handpass/breaks/2026-12-30-trk-events-list.json, raptor-port/docs/ui-contracts.md
