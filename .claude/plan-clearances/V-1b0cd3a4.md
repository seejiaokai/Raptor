Cleared: V-1b0cd3a4 by helper a6e26bb555239dbaa, 648 lines of its files written before
Build: claude/trk-events-list-668
# A Tracker student is one of the app's people: the build plan ([TRK-NO-TYPED-STUDENT], D4900, D4901)

> **For agentic workers:** REQUIRED SUB-SKILL: Use executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status:** written 31 Dec 26 by chat 703; read by Astra and a fresh Opus, blind, one round, and mended once by chat 704 (reports and verdicts: `D:/raptor-work/704/plan-read/`, `judged.md`). Owed before any code: its clearing (`node raptor-port/scripts/plan-gate.mjs check <this file>`).

**Goal:** a student on a course is a person of the app, known by his fixed id alone, so no name, rename or backup can give one man's grades to another.

**Architecture:** the accepted design, `../specs/2026-12-31-trk-roster-only-design.md`: its eight conditions and the host's settlements stand over the two reports in it. The enrolment id stays the key records are filed under; every entry of a real student carries his person's id (`pid`); the callsign is read live from the app. A reading of a course writes nothing; every change to a student list goes through one command that first compares the whole list with the store.

**Tech stack:** plain JS / JSX in `raptor-port/src/tracker/`, TypeScript in `peoplewire.ts`, Vitest, the Tracker's browser suite (`npm run smoke:tracker`), Playwright.

**Risk:** high (saved data). **Check:** FULL, walk first (a new look on the Students card: order §5, D4692).

## Global constraints

- The trial change (`../briefs/2026-12-31-trk-roster-only-trial.diff.txt`) is read to learn from, never applied as it is. Where this plan and the trial differ, this plan wins (§What differs).
- D4900 (who a student is), D4901 (the drawings), D4610 and D4611 (the grey words, the import's words), D4591 (what Delete means), D981, D132, D124, D122, D1015, D1018 (course start asked in + Add), D1589 (a mark's giver keeps his name), D121 and D1014 (a member does all an admin does, flex figures aside), D372 (adding and removing students and Import stay outside Undo), D56 (stored demo data is no finding), D4568 (what nobody can do today is not worked on).
- Nothing new on screen but what is drawn: `docs/mock/2026-12-31-trk-roster-only/` (`index.html`, `card.html` way A) and `docs/mock/2026-12-26-five-drawings/` 3a to 3c, 4a, 4b. Words exactly as written there. A departure is named to him with its picture (D1424, D1625).
- No student name, mark or date in the repository beyond made-up test names.
- Before Task 5 open `docs/design-practices.md` head, §0, §4, §6, §9 and `docs/performance.md` Part 1. Before Task 2 and Task 3 open the bug-check order's §6 saved-write and wait/reload rows.
- Each case is red first, on the code before its task. A kept test turns only with its ruling named beside it (D4503).
- `src/tracker/` keeps its file style. No tidying beside the change. `npx tsc -b` and `npm run lint:changed` before each push.

## What differs from the trial, and why

| # | Point | Decision |
|---|---|---|
| 1 | A person the app does not hold | Shown by the callsign he came with, never "—" (the host's settlement 1). |
| 2 | Capitals | The trial shows the callsign as typed on Quals ("Recon"). The approved drawings show capitals everywhere but on the puck. The Tracker keeps capitals; the puck draws its own letters. |
| 3 | Strict reading of student lists | Left out (settlement 2). `sGet` is unchanged. |
| 4 | Checks at the end of a reading | Kept: "the list on screen agrees with the command store" (Y1: without it a grade was lost), and with it "no marks or dates record the command store holds was missed by the reading". Kept: "the sheet was emptied meanwhile". Out: "the session, squadron or course is another now", as no test is red without it and a squadron move waits for the queue. |
| 5 | Lists read by the departure sweep, Import, + Add's search and Export; the "Unconverted details" stop | One small helper, `wholeList(course, chart)`, reads a stored list and compares it with the command store: a row missing from the reading is a failure, a spoilt row that both hold is not (E9). A failure stops that one job and says so; the sweep stays due and tries again. The "Unconverted details" stop is left out: the conversion flag is set at the first opening. |
| 6 | Import waiting for every box to close before each save | Left out. The ticket is private to Import's own commands, so answering a box gives nobody leave to write. Instead each of Import's saves runs on the load queue, so none lands inside a reading. Tests L01, L02, L05 and `zz-held` decide it. Remove keeps the course, chart and man its question named, and is refused if the chart on screen is another when its turn comes. |
| 7 | "It was made on Mon 3 Aug." | In the QUESTION, after "This file also contains students and marks.", as drawn (4a). The trial put it in the closing report. |
| 8 | The report when part of an import was refused (condition 8) | The app's own sentences, nothing new to draw: the refusal's box, "This change could not be saved."; for the students, "The students could not be brought in."; then the closing report, naming what did come in, and under "Skipped, left as they are here: …" only charts that are here and did not come in. If Import stopped before its students question and the file holds students, "The students could not be brought in." is said too. |
| 9 | The squadron flag in the wider list of people, and the chip's "On the squadron roster as …" | Left out: the dot and that hover go with the drawing. |
| 10 | `byName` kept for the browser suite | Removed. The suite looks a student up by his id. |
| 11 | The file's enrolment numbers kept in a course that never held records | Kept: condition 4 and its test. |

## Files

Files it changes: `raptor-port/src/tracker/App.jsx`, `raptor-port/src/tracker/people.js`, `raptor-port/src/tracker/peoplewire.ts`, `raptor-port/src/tracker/app/core.js`, `raptor-port/src/tracker/app/ids.js`, `raptor-port/src/tracker/app/fileFormat.js`, `raptor-port/src/tracker/components/Modals.jsx`, `raptor-port/src/tracker/components/SidePanel.jsx`, `raptor-port/src/tracker/components/Header.jsx`, `raptor-port/src/tracker/components/Pop.jsx`, `raptor-port/src/tracker/components/ShowAllPanel.jsx`, `raptor-port/src/tracker/components/Who.jsx`, `raptor-port/src/tracker/tracker.css`, `raptor-port/scripts/tracker/smoke.mjs`

| File | Change |
|---|---|
| `src/tracker/people.js`, `peoplewire.ts` | A second list beside the one + Add offers: every person by id, with callsign, archived, deleted. |
| `src/tracker/app/core.js` | Names read live; + Add, Remove, Crew order through one list command; `renameStudent` gone; a reading that writes nothing; Import's ticket; `applyStudents` by person. |
| `src/tracker/app/ids.js` | `reconcileIds` by person; no name matching. |
| `src/tracker/app/fileFormat.js` | Two entries of one name, or one id under two names, are no longer damage. Bare name lists keep today's checks. |
| `src/tracker/components/Modals.jsx` | + Add without its typed box and OK; Crew order by id. |
| `src/tracker/components/SidePanel.jsx`, `Header.jsx`, `Pop.jsx`, `ShowAllPanel.jsx`, new `Who.jsx`; `src/tracker/App.jsx` (the collapsed bar names the student) | The Students card as drawn; the grey word. |
| `src/tracker/tracker.css` | The card; the pencil's and the dot's styles gone. |

---

**In every task:** a kept test that turns is turned in the task that changes its code, by Task 6's list, never left red for later. Cases that pass on today's code (N1, N2, E1, E2, E4 to E6, E9, K1 to K3, K5 to K7, L03, L04, Z06 to Z08, Z23, Z25) are guards: shown to fail with their piece broken, not red first. `zz-held` and the two readers' cases (Y1 to Y5) are parked beside the others.

### Task 1: The people the Tracker can name

**Model:** Opus 5.6 · high · saved data read by every later task. **Review during build:** No: nothing is saved here.

**Produces:** `people.js`: `personFor(id) → { id, cs, archived, deleted } | undefined`; `setPeople(list, directory)`. `core.js`: `labelOf(entry) → string`; `nameOf(id) → string` (name alone); `goneWord(id) → '' | 'archived' | 'deleted'`; `fullName(id) → 'RECON' | 'RECON · archived'`.

- [ ] Red tests, `src/tracker/trk-who.test.tsx`, from the parked `zz-c1-who`: Z01, Z05, Z06, Z07, Z08, Z23, Z25. Z07 and Z08 assert the exact callsign shown. Z06 is condition 5: archived, deleted, ground crew and posted-out men are in the wider list and never offered by + Add.
- [ ] `peoplewire.ts`: add `directoryForTracker(PEOPLE)`, every person but the sentinels. `projectForTracker` and `deletedForTracker` stay as they are.
- [ ] `people.js`: the signature that decides whether to tell the Tracker covers both lists, so a callsign changed, an archive, a restore and a delete each repaint, and an unrelated change repaints nothing (Z23). `setPeople(list)` with no directory uses the list itself as one, as the kept tests call it.
- [ ] `core.js`: `labelOf(e)` is the person's callsign in capitals where `e.pid` is known to the app, else the name stored on the entry. `linkedPerson` reads `personFor`. `downDaysOf`: a person the app does not hold reads as an unlinked student does today.
- [ ] Replace each direct read of `r.name` for display: `core.js` `renderKeyBall`, `Header.jsx` the crew box, `SidePanel.jsx` the lull copy list and the card, `Modals.jsx` Crew order. A mark's giver keeps his stamped name (D1589).
- [ ] Run `trk-who`, `tracker.test.tsx`, `app/ids`; commit.

### Task 2: A reading writes nothing, and one door to a student list

**Model:** Opus 5.6 · high · the fault that came back twice. **Review during build:** Yes: every later save goes through it. A fresh Opus reads this task's change against design part D and this plan's rows 3 to 6.

**Consumes:** Task 1. **Produces:** `wholeList(course, chart)` (row 5); `changeRoster(change)` (synchronous, inside one command); `loadCourseNow(c, restoreLast, picked)`; `importWrite(ticket, body, type)`.

- [ ] Red tests: `src/tracker/trk-reading.test.tsx` from `zz-read-holds`, `zz-c6-design` N1 and N2, `zz-c10-door` E1 to E3, E6, E8, E4 and E9, Y1 and Y5, `zz-c11-app` K1 to K7; `src/tracker/trk-import-leave.test.tsx` from `zz-c3-app` L01 to L05 and `zz-held`.
- [ ] `loadCourseNow`: the sheet is held from the start of a reading to its good end. `readCourse`, `loadStudent` and `healPlaces` put what they would mend into `repairs` (a Map of key to value) and save nothing. At a good end (row 4's checks) the hold is lifted, then the repairs go as ONE ordinary command; while his typed details are held they wait and the chart stays shown (Y5). Refused: the sheet is held again and says so; reading it again retries.
- [ ] The opening's own conversions stay opening work, before commands are on. `loadCourses(true)` alone may store the course list.
- [ ] `switchSyllabus` and `switchSylNow` hand the picked chart to the reading; `openSylHere` goes.
- [ ] `changeRoster(change)`: inside the command, before `change()`, compare the list in hand with the stored one: count, order, ids, `pid`, `goneKept`, no id twice. Differs: the command fails, and the refusal puts the stored list back. + Add, Remove and Crew order use it; `saveRoster` goes.
- [ ] `loadEventInfo` lifts its own hold only after a reading that worked.
- [ ] `leaveRunningCoursesNow`: under a hold it is remembered and done after the next good reading; it reads every list (`wholeList`) and every mark from the store, the chart on screen too. A man whose marks the command store holds and the reading missed is not judged.
- [ ] Undo and Redo: a refused Remove or sweep puts back each step as it stood, a "Copy to…" step's members with it: the steps are replaced, never changed in place. Tests: copy lulls, refuse Remove, then Undo; the same after Undo, then Redo; the same for the sweep.
- [ ] Export: a list that cannot be read whole (`wholeList`), or a store that fails, ends in "This change could not be saved." and no file is written. E4 and E9 assert the sentence, the rows unchanged and what the file holds.
- [ ] Import's leave: `importing` and its handling in `_dlgShow` go. `importClick` makes a ticket (the session and the squadron it began in), known only to `bringFileIn`, taken back in `finally`. `importWrite` runs one command on the load queue: past a held sheet with a live ticket, never past `detailsHeld`. Refused: Import stops writing and goes to its report. Ended (another session or squadron): it stops and says nothing, as today.
- [ ] `applyCharts`: one chart is one command. `writeCourseBlock` is synchronous, for Task 4's single command.
- [ ] Run the two new files, `trk-opening*`, `trk-commit`, `trk-restore`, `trk-write-seam`, `gone-kept`; commit; the build review.

### Task 3: + Add, Remove and Crew order by person

**Model:** Opus 5.6 · high. **Review during build:** No.

**Consumes:** `changeRoster`, `labelOf`. **Produces:** `findEnrolment(pid) → entry | undefined`; `saveCrewOrder(ids)`.

- [ ] Red tests into `trk-who.test.tsx`: Z02, Z03, Z04, Z09 to Z17, Z20 to Z22, Z24, Z18 (`zz-c3-app`), D1 in both orders (`zz-c9-choices`); Remove answered while an import moves the chart, in both orders; `trk-add-window.test.tsx`: no typed box, no OK, "No aircrew on the roster match “Zzyx”.", Enter with one name left adds him, Enter with none adds nobody, no aircrew at all gives the plain message box and no window.
- [ ] `findEnrolment(pid)`: every list of the course (`wholeList`), hidden charts too, by `pid` alone.
- [ ] `addStudent`: with nobody to offer, `uiAlert('There are no aircrew on the squadron roster. An admin can add them on Admin → Users.')` and end. Else `uiPick` with the course start. On the queue, and only then: the chart on screen is the destination; check again the session, the squadron, that no conversion holds the list, that he is still offered; reuse his enrolment or make a fresh one, never one worked out from his person (Z11, Z12); save the entry, empty marks and dates and, where he has no pace or a pace with no course start, the picked course start, as one command.
- [ ] Remove `renameStudent`, its export and its words. The course's and the chart's pencils stay.
- [ ] `Modals.jsx`: `DlgPick` loses `searchAsNew`; the OK button is not drawn for a pick; Cancel stays. Crew order lists ids and shows `fullName`; A–Z sorts by callsign alone, never the grey word, ties keeping their place.
- [ ] Run the files, then `leftovers.test.tsx`; commit.

### Task 4: Import by person

**Model:** Opus 5.6 · high · saved data. **Review during build:** No: the finished code's three readers take it whole.

**Consumes:** `importWrite`, `writeCourseBlock`, `personFor`. **Produces:** `reconcileIds(block, existing, neverHeld) → { block, remapped, conflicts }`; `applyStudents(…, ticket) → { courses, omitted: [courseId, pid][] }`.

- [ ] Red tests, `src/tracker/trk-import-who.test.tsx`: `zz-c2-import` I01 to I26, `zz-c9-choices` B1, C1, U3, U4, Y2 to Y4, E5, the designer's unused-course case, `zz-c6-design` N4 and N5 with row 8's words; `src/tracker/trk-histories.test.tsx`: `zz-c4-histories`, eight seeds; `app/ids.test.ts`: the new cases.
- [ ] `ids.js`: index the file's course and this one apart. Refuse an id bound to two people, or a person to two ids, on any chart. A real student takes his enrolment here, else a fresh one (the file's own only where the course never held a record). An unlinked one keeps its id, matching only an unlinked one of that id; where that id is a real student's here, the file contradicts the course and the students are refused (Y2). A list of names alone in a current file is left in the backup before any conversion: "The students could not be brought in." (C1, twice over; settlement 3). Marks, dates, pace and lulls move through that one map. Labels have no vote.
- [ ] `applyStudents`, in this order: D1015's guard as today; prepare every course without writing; leave out a man deleted here unless the entry carries `goneKept: true`, noting course and person; drop his marks, dates, pace and lulls with him; keep everyone the file leaves out; a closed place keeps its entry, marks, dates, pace and lulls; Crew order is the order here, newcomers last; a course already here takes only the plan's chart (D132). Then ONE command writes every course and the course list, first checking that nothing here changed since the preparing (Y4). It sets the two "converted" flags of a course that is new here, or + Add there is refused (Y3). Lists are read by `wholeList`. Refused: no student is written.
- [ ] `collectStudents`: each entry goes out with his present callsign, and with the name he came with where the app does not hold him.
- [ ] The question: after "This file also contains students and marks." put " It was made on Mon 3 Aug." from the file's `savedAt`, in Singapore's day as the file's name is (`fileFormat.js`, `SG_DAY_FMT`); another year "3 Aug 25"; no date, no sentence.
- [ ] The report: "Not brought in, deleted since the backup was made: RECON (26ABSG)." with each man and course once; row 8 for a refused part. "It is saved." is never said when nothing was.
- [ ] Run the files, `trk-students-file`, `gone-kept`, `gone-random`, `fileFormat`; commit.

### Task 5: The Students card and the grey words, as drawn

**Model:** Opus 5.6 · high. **Review during build:** No: it is held beside the drawings, and he looks at it.

- [ ] Red tests, `src/tracker/trk-students-card.test.tsx`, each naming D4901, D4610 or D4611: the number, the puck, the ✕; no dot, no pencil; a press on a puck changes nothing anywhere in the app; the grey word on an archived and a deleted man, gone once restored; a person the app does not hold and a demo student show the plain name.
- [ ] The puck is the app's own, `puck(pid, false, true, false)` from `src/ui/html.ts`, without its `data-person` and `tabindex`: with them a press lights that man all over the app (`ui/interactions.ts`, the `.puck[data-person]` branch), and D4901 says it does nothing.
- [ ] Phone: two equal columns, every puck one width; one column when any name is cut at two that the puck shows whole at its usual width, measured only when the names or the card's width change; an archived or deleted man takes the whole row. Desktop as drawn. Letters, ✕ and buttons keep their size (D487).
- [ ] `Who.jsx` draws the name and the grey word; every heading and label that names a student uses it, the collapsed bar's too (`App.jsx`, `barpeek-who`). Questions, Undo's words and hovers use `fullName`. The big ball puts the word small under the name (3b).
- [ ] The crew box: its list says "RECON · archived"; closed it always says "RECON · arch" or "· del", in grey, as drawn (3c). A closed native box shows its option's own words, so the closed words are drawn over the box, whose own letters are clear, and take no press. For such a man alone the box widens to its words. Pictures at 402 and 360 wide and on a desktop, with RECON, TALISMAN and a 14-letter callsign: if a name or its word is cut, or the bar takes another row, that look is drawn and shown to him before Task 5 goes on (D1625, D4610).
- [ ] `e2e/trk-students-card.spec.ts`, phone and desktop: card height with 6 and 12 students against the drawing's figures (172 and 234 on a phone 402 wide, at most 2 off), no name cut, ✕ 8.8 wide. Pictures beside `card-A-p`, `card-A-p-12`, `card-A-d`, `add-new-*`, `nomatch-new-*`, `empty-new-*`, 3a to 3c; each difference listed.
- [ ] Commit.

### Task 6: The kept tests, the browser suite, the break list, the records

**Model:** Opus 5.6 · high. **Review during build:** No.

- [ ] **Tests that turn, each with its ruling and old and new answer on the sheet (D4503):**
  - D4900: `tracker.test.tsx` and `leftovers.test.tsx` set-ups that type a name now pick one; `tracker.test.tsx` typed adds (811, 906, 1002, 1096, 1116, part of 1450), the renames (1212 to 1272), name matching at Import (part of 1609, 1646), the callsign refusals (1664, 1720); `ids.test.ts` 32, 49, 63, 111 to 147; `fileFormat.test.ts` 61; `trk-write-seam.test.ts` 137; `leftovers.test.tsx` 154, its second half; `trk-students-file.test.tsx` 112, 150, 188 to 206, 215 to 240; `trk-restore` 82; `trk-down-days`, its typed case and those after it; the `byName` look-ups in `trk-commit`, `trk-restore` and `state/changebatch-rollcall`, by id now; `gone-kept.test.ts` 180, 191, 251.
  - D4901: `tracker.test.tsx` 171 (the pencil), 891 (the dot).
  - D4591: `gone-kept.test.ts` cases where a backup from before his delete brings him back (138, 146, 155, 173, 259); `gone-random.test.ts`'s judge (`zz-c7`). In 138 and 146 he had never left the course: both named to him in the closing report.
  - `trk-students-file.test.tsx` 180: only its set-up changes, a course with records and no students.
  - Any other that fails is a finding until shown otherwise. Line numbers as on `962ee24847`.
- [ ] `scripts/tracker/smoke.mjs`: `addStudent` picks from the roster; its two students come from the demo's people; `idOf` goes by the crew box's value; the rename steps go; the steps on the typed box become "it is not there".
- [ ] The break list: one break for each guard: the list command's comparison; `pid` alone in `findEnrolment`; the hold during a reading; repairs after it; the end checks; `wholeList`; the chart Remove was asked on; Undo's steps replaced; the ticket's session, squadron and `finally`; the deleted man left out; `goneKept` honoured; labels without a vote; the wider list kept out of + Add. Break 126 gets its test or goes.
- [ ] `docs/find-your-way.md`: the route for adding a student, and for changing his callsign.
- [ ] Records: the Tracker page's D4900 lines, the architecture's rename and typed-name sentences, `ui-contracts.md` (§The Tracker tab, and "renaming students" in what Undo leaves out), `data-schema.md` (near 1074 and 1131: `name` on an entry is what he came with, never who he is), `data-model.md` where it names `Enrolment.studentName`, `known-gaps.md` 101 and 111, `feature-impact.md` 171, `file-map.md`. The dead `whole(byPid)` goes with `findEnrolment`.
- [ ] [TRK-CALLSIGN-REUSED] closes. [TRK-GONE-OLD-BACKUP] keeps 5a and 5b only, with [ASK-TWICE-AMBER].
- [ ] Every Tracker test, the browser suite and the break list on GitHub.

## Conditions, each with its place

| Condition | Task | Tests |
|---|---|---|
| 1 the report matches what was saved | 2, 4 | N4, N5, L05 |
| 2 a person the app does not hold | 1, 4 | Z07, Z08, I12, I19, B1 |
| 3 each deleted man left out is named, and the file's date | 4 | U3, with his course, once each, and the date |
| 4 he keeps his number while on any chart, a fresh one after | 3, 4 | Z11, Z12, the unused course |
| 5 the wider list never widens + Add | 1 | Z06 |
| 6 Crew order is the order here | 4 | U4, with newcomers added |
| 7 no press ends in silence | 2 | E4, E9, with the sentence asserted |
| 8 a refused part, in the app's own words | 4 | N5 |

**After the build** (the checklist's steps): roll-call and door check; scenarios by Astra and a fresh Opus; the walk sized and he is told; two Opus walkers; fixes; the read by two Astras and a fresh Opus; the re-walk; the sheet; the full check; his look. The same fault found again: stop and tell him (D4871).
