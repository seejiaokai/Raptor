# [TRK-EVENTS-LIST-UNCHECKED]: three of its mends redesigned, after a first fix that was not whole

31 Dec 26, chat 683. **High risk: saved data.** The job's plans before it: `2026-12-30-tracker-edit-events-refusals-plan.md` (V-9c28549e) and `2026-12-31-trk-three-mends-plan.md` (V-9918fef9), both built. This one takes the place of the second's §2 (b)'s last paragraph, (c)2, the owned list in (c)3, and (a)3's roll back and Import's leave; the rest of both stands. **The design is a fresh Fable's, alone (D4870, numbers 4, 5 and 6 of [FAILED-FIX-TRIAL]),** made on a copy of `b44c69d664`, its trial change and trials run there. An Opus builds it, by hand from this page, never by pasting the trial. Nothing new on screen, no new words (D1625).

## 1. The three faults still there, each run by the host on this branch, the first two on the live app's code too
1. **An event loses a prerequisite when he deletes, draws or turns another line.** On a shipped chart: an event added by a file with no place and a line with no arrowhead to it; a shipped ball's place missing; an arrow's number typed as text. **And with no file at all** (the Fable, run; not yet by the host): Reset layout, a ball moved, a reload, one line drawn: 43 events of a shipped chart lose a prerequisite.
2. **A students file reaches a student it does not list,** through the plan of a course deleted here: the pace, end dates and lulls of a man with none of his own.
3. **The view-only hold leaves a refused change in hand,** and says nothing where the typed details still cannot be read as he presses.

## 2. The causes
1. `deriveLineLinks` takes back every link the drawing owns (`layout.__derived`) that the lines, as read at that moment, do not make, over the whole chart. It never asks what this act changed, so any gap between the owned list and the reading is charged to the next line he touches. The first fix closed the gaps at the opening from a list of how one arises; each miss was one more way.
2. `applyStudents` asks a list of names (`COURSES`) whether the course is here; what the file's plan reaches is every student filed under that course. `reconcileIds` settles who a file's entry is by id and name, and never asks who holds that enrolment here.
3. The roll back is no reading of the records: its snapshot is taken at the door, after the press changed the chart in hand; it reads the typed details again with no net, so it throws under the very thing that set the hold; and Import's leave to write covers the time its questions are up.

## 3. The design
**(1) A link is taken back only by the act that unmakes it.**
- `deriveLineLinks(before)`: each of its four callers (`finishLine`, `deleteLine`, the drag of a line's end, at pointer-down before the end is freed, `arrowClick`) asks `pairsDrawn()` before it changes a line. Taken back: owned links in `before` that the drawing no longer makes. With no `before` nothing is taken back: a caller missed one day keeps a prerequisite, it does not lose one.
- As today, a link follows a ball he drags past the other end, at his next line act: a ball drag, alone or of a group, notes the links it turned (`pairsDrawn()` at its start against its drop), kept by the layout object in hand (a `WeakMap`), so any reading, Undo or Redo drops the note. The next line act takes those back too.
- `loadLineDefaults` adopts the shipped list of owned links only together with the shipped lines.
- **Out:** `letLinksGo` and its four calls, `layoutMended`, the owned list written by `healPlaces`. The opening then writes missing places and nothing else.
- How links are added is unchanged.

**(2) "Here" is asked of the records.**
- In `applyStudents`, before that course's first write: does the store hold any key under `v3:<course>:` (`storage.list`, as `storeSylIds`). If it cannot be asked, the course counts as here. Then, as now, only the chart comes from the file's plan.
- `reconcileIds`: a file's entry that lands on an enrolment held here by another person (both carry a person id and they differ) is a conflict; `applyStudents` already refuses a conflict before any write, in its own words. A person id is only ever set where there was none, so his own backups come in.

**(3) The roll back cannot throw, and under a hold it is a fresh reading.**
- All that `restore` reads again runs inside one net: a throw holds the sheet, and the refusal is still said. In `trkReloadGlobalsFromMem` the typed details and the flex settings get the nets their opening twins have.
- While either hold stands, `restore` keeps nothing of the snapshot's chart, Undo, Redo or Save-changes light, and reads the sheet from the records. A hold lifts only at a whole reading, so nothing in hand under one could ever have been saved.
- Import's leave is put down as each of its questions is asked and taken up as it is answered, in `_dlgShow`, where every question passes; a run number stops a late answer raising it once that Import has ended.
- `letPass`, `passing` and the plan read again in `openSylHere` serve only a session with nobody signed in as a person, whom the gate refuses anyway (the Fable read this, did not run it): **taken out only if a test shows a pick on a held sheet still works without them, for an admin and a member;** otherwise kept, with that test.
- Kept, each now with a test: `heldBare`, the hold in `trkWriteRecords`, the hold on `step`, the catch in `trkReloadCurrentFromMem`, `delCourse` stopping when refused.

## 4. Tests, each red first on today's code where it says so
**(1)** in `trk-opening` (c), each: another line deleted, saved, opened again, the prerequisite there. *Red today:* an added event with no place on a shipped chart; a shipped ball's place missing there; an arrow's number as text (0, 1, 2); a joined line whose id is `__proto__`; Reset layout, a ball moved, a reload, a line drawn (no event loses anything). *Green today, must stay:* his own line deleted takes its link; an arrow turned turns it; an end dragged off takes it; a ball, and a group, dragged past, then another line act: the link has followed, and after Undo of the drag it has not; each of the four callers, by its own gesture. **A random walk:** a chart of his own and a shipped one, spoiled (places out, arrows as text, ends odd), two hundred line acts and ball drags from a fixed seed: every prerequisite that changed was made, before or after, by the line touched or turned by a drag since the last act. The 33 fingerprints of the shipped charts as they were; they own 87, 77, 75 and 65 links and keep them.
**(2)** in `trk-students-file`. *Red today:* a deleted course, a pace and an end date in the file's plan; the same, a lull, for a student added since; a course no list names; another person's enrolment under the file's id (refused, nothing written). *Must stay:* a new course takes the plan whole, its odd values read (break 5); his own full backup into an empty Tracker and over itself; a student renamed here, then an older backup of his brought in.
**(3)** in `trk-opening`'s net. *Red today:* with the details still unreadable, a grade, + Sim, the pace, the font box: "This change could not be saved." said, no ball, no Undo step, ✓ Save changes unlit, no error loose; the font box pressed while Import's Replace question is up on a held sheet: the stored layout as it was, and the Import still mends the chart. *Added:* one for each piece kept above; Import answered No at each question leaves no leave behind.
**The tests that were hollow:** Connect by its own two presses, not the ball editor; ⧉ Duplicate before the line is deleted, no failure swallowed; "an edit the gate refuses leaves no Undo step", a ball without a place added (`msq-fix2-trksave`); events and layout written from memory together (`trk-write-seam`).
**Turned (D4503), none ever live:** in `trk-opening` (c), two cases expected the opening to store the owned list cut to nothing and now expect it as it came; the case of a shipped chart whose own list cannot be read expects no owned link, an absent list among them.
**Break list:** the entries on what is taken out go (45, 85, 86, 87 as numbered today); 5, 48 and 72, which nothing caught, and 16, which ran out of time, get a test or a truer break; one for each new piece, and one for the order number in quotes.

## 5. Left as they are, and why
- A link he takes off in the ball editor comes back at his next line act (live too): curing it changes when a moved ball's link follows. For the line fix, with the question whether a prerequisite should turn at all when he drags a ball past.
- A command refused by the squadron gate, outside a hold, leaves its change in hand (live too): it needs his rights to change under him.
- Discard after a deleted ball leaves its line's end loose (live too): [TRK-READ1-LIVE-FINDS], first there.
- Once the store answers late (the database), Import yields between two writes with no question up: for the database step.

## 6. Order
Read by Astra and a fresh Opus, blind to each other, one round; the Opus clears it. The tests, red; the build in the order (1), (2), (3), every other Tracker test after each; the records (`ui-contracts`, `data-schema`, the evidence sheet); GitHub's quick check and the break list; a fresh read of all since `b44c69d664`, two Astras and an Opus. If one of the three is found again after this: a fresh Astra alone (D4870).

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/app/ids.js, raptor-port/src/tracker/app/fileFormat.js, raptor-port/src/tracker/msq-fix2-trksave.test.tsx, raptor-port/src/tracker/trk-opening.test.tsx, raptor-port/src/tracker/trk-students-file.test.tsx, raptor-port/src/tracker/trk-write-seam.test.ts, raptor-port/src/tracker/trk-chart-net.test.tsx, raptor-port/src/tracker/trk-line-acts.test.ts, raptor-port/scripts/handpass/breaks/2026-12-30-trk-events-list.json, raptor-port/docs/ui-contracts.md, raptor-port/docs/data-schema.md, raptor-port/docs/file-map.md
