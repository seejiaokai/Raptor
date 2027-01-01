# Who a Tracker student is: the design for D4900, accepted 31 Dec 26 ([TRK-NO-TYPED-STUDENT])

Pull request 1109. By D4871, step 3: a fresh Astra designed it alone on extra thinking, a fresh Opus listed first how a cure could fail, refused it once on one
point (part D), and accepted the mended design with conditions. Not built. The cure for numbers 4, 6, 7 and 8 of [FAILED-FIX-TRIAL].

**How to read it:** the eight conditions and the host's settlements below stand over the two reports. In the first report, part D is replaced whole by the
second report's; parts A, B and C stand with the second report's replacement sentences. "FOR HIM" in the first is settled below.

**Beside it:** the trial change, `../briefs/2026-12-31-trk-roster-only-trial.diff.txt` (app code only, tried on commit `d20b906568`; a trial to learn from, never to
apply as it is). The tests, `../briefs/2026-12-31-trk-roster-only-tests/` (parked as text; `zz-c1` to `zz-c11` the Opus's, `zz-read-holds` Astra's). How a cure could
fail, the 34 lines, and the three verdicts whole: `D:/raptor-work/698/redesign/report-check-1.md`, `-2`, `-3`. The drawings: `../../mock/2026-12-31-trk-roster-only/` (D4901).

## What the host settled (31 Dec 26, chat 698)

1. **A person the app does not hold is shown by the callsign he came with, as today.** So the design's "—" is not built and nothing new is on screen (D1625).
2. **The strict reading of student lists is left out.** No test needs it, and it is what makes + Add, Remove and Export fail without a word (condition 7). What protects is the check inside the list command.
3. **Its three questions are not put to him.** A student linked to nobody, and a person the app does not hold, keep all their marks, kept apart: told to him, 31 Dec 26. A list of names alone reaches Import only in a file edited by hand (D4568): it is left in the backup, and the report says so in the app's own words.
4. **To settle in the plan:** the other checks of part D that no test needs (the Opus's §4), each kept with its reason or left out, as he wants the simplest complete fix; whether the grey "archived" and "deleted" words, drawn and approved (D4610, D4611, D4901's second reading), are built here. Recommended: yes, as two students of one callsign can then stand on one chart and nothing else tells them apart.
5. **Condition 8, the words of a report where part of an import was refused:** first look whether sentences the app already has can say it. If not, it is drawn for him before it is built (D1625). It has only been met by force.

## Every condition that now stands

1. **Import's report matches what was saved**, chart and students apart, with no "could not be saved" box over a save that worked. Tests: N4, N5, L05.
2. **A person the app does not hold** is shown by the callsign he came with, never "—", and that callsign stays in the store and the next backup. Tests: Z07, Z08, I12, I19, B1.
3. **An import names each deleted man it left out**, with his course, once each, and the file's date, in D4611's words. Test: U3.
4. **A real man still on any chart of the course keeps his number.** Off every chart, he returns with a fresh one, never his old one or one made from his person. Only a course that never held records may keep the file's numbers. Tests: Z11, Z12, the designer's unused-course case.
5. **The wider list of callsigns never widens + Add.** Test: Z06.
6. **After an import, Crew order is the order here**, newcomers last. Test: U4.
7. **A student list that cannot be read never ends a press in silence:** + Add, Remove and Export say so, and one spoilt row on one chart does not stop + Add on another. Tests: E4, E9. Leaving out the strict reading passes both.
8. **The closing report's failed part is new on screen** ("Students & courses", then "This change could not be saved."), so he is shown it before it is built (D1625). Test: N5, with the words he approves.

Tests to keep with the build: N1, N2, E1, E2, E3, E5, E6, E8, K1 to K7, `zz-read-holds`, and the students-file case above given its new premise.

---

# Astra's first report, whole (part D replaced by the second)

> “Not a walk: find the cause of faults that came back after a redesign, and redesign the fix.”
>
> “Begin your report by quoting this order's first sentence and its last.”

# Astra redesign — chat 698

**Extra-high thinking. Design ready for the fresh Opus to challenge.** I worked alone in the exported copy. Nothing built in the project.

**Faults 1 and 2 are one fault.** The Tracker has been trying to reconstruct somebody’s identity from information that can change or disappear. D4900 removes the reason to do that.

## 1. Why the fixes failed

### Faults 1 and 2 — ownership

The live code already had the problem (`live-core.js:5930,5946,5959`, `live-ids.js:119`). The first fix protected some matches against another person taking them. Fable correctly identified that the course’s records were the evidence to consult. Its redesign still assumed that the enrolment number, person and name could jointly establish ownership.

In the submitted code, before my trial:

- `core.js:6055–6065` gathers links across charts. `6087–6091` can refuse even an exact person match because of a callsign. `6105–6122` records the link on one chart. `6320` spreads a rename without spreading ownership. Removal at `6141–6168` or deletion at `6792–6794` can destroy the last evidence.
- `pidOf:1740` and `downDaysOf:5347` consult the current entry alone.
- `ids.js:107–169` gives a matching enrolment number precedence over the person, then falls back to the name. Its vacancy check at `151–158` looks only one move ahead. Line `169` can keep yesterday’s label even when the check allowed the incoming one.
- `applyStudents:7740–7751` uses names again to decide whom to retain. A missed half of that condition can drop somebody the file omitted.

The fixes added more places that had to agree about identity. Neither made a surviving chart sufficient evidence on its own.

### Fault 3 — permission

The first hold allowed Import to write throughout its waits. Fable suspended that permission in `_dlgShow` and restored it on an answer, with a run number protecting late answers.

The number was removed on a false assumption. `trkRefused:884–892` raises a message without awaiting it. `dlgClose:2758–2763` opens the next box before resolving the previous one. `_dlgShow:2750–2755` restores permission regardless. Import can already have ended at `7961`.

I reproduced both the queued-report and thrown-Import cases. A forced Font 12 change overwrote the held layout in both. The run number alone would have cured only the latter.

## 2. The design, in build order

### A. Give every entry its owner

Keep the existing course enrolment number for filing records. Every real membership carries its fixed `pid`. Enforce one enrolment per person per course, one person per enrolment, one occurrence per chart.

1. Remove typed creation, unmatched-search creation, `renameStudent`, its command and student pencil. Keep the course and chart pencils. Follow D4901 for the already-approved controls. Keep Course start above the picker.
2. Serialize the pick with chart and course loading. Resolve the destination when answered, recheck the session, squadron and eligibility immediately before saving. Search all course memberships, hidden charts included, by `pid` alone. Reuse the enrolment or mint one. Save the membership, empty chart records and any genuinely new course start together.
3. Removal deletes that membership’s chart records. Keep shared pace and lulls while another membership survives. A duplicate starts empty. Chart deletion sweeps its own records. Restore uses whatever records legitimately survived. Course deletion retains the course and memberships for Restore. Switching never reconstructs ownership.
4. `leaveCoursesOf` reads each entry’s own `pid`. Preserve the existing completion test and `goneKept` protection, including deleted courses. Archive retains all memberships.

**Remove** name matching, name vacancy calculations, cross-chart relabelling, link gathering and callsign conflict refusals. Refuse contradictory ownership before writing. The cost is refusing an ambiguous student section instead of guessing which grades belong together.

### B. Read the callsign

In one enumeration of `PEOPLE`, produce the existing eligible local aircrew list, a lookup by fixed ID containing callsign, CAT, archive/deletion status and local membership, and the deleted IDs. Include other squadrons’ people in the lookup. A changed lookup must trigger repaint even when the picker is unchanged.

`nameOf` and `linkedPerson` consult that lookup. A missing person shows **—**, with no inferred medical days. An unlinked demo shows its stored label, including STUDENT A and STUDENT B. Neither can acquire a person through spelling.

Use enrolment IDs for Crew order, movement, selection, saving and lull-copy targets. Sort by current callsign with stable ties. I found direct label reads in `Header.jsx:262`, `SidePanel.jsx:109,320`, `renderKeyBall:5498` and `Modals.jsx:371,527,551`, besides `saveCrewOrder:6568`. Retire the smoke helper’s name-based lookup too.

The collapsed bar, failure windows, Undo descriptions and marking displays already use IDs or `nameOf`. Preserve the historical grading stamp (`core.js:5283`, D1589).

Both functional faults of **[TRK-CALLSIGN-REUSED]** fall away. The approved status words, puck presentation, import omissions and Delete explanation remain to be built. The lookup supplies their evidence.

### C. Import once by identity

Export each membership’s enrolment number, person ID where present, current display label, and genuine `goneKept` status, with the existing chart catalogue, records and export date.

Before writing students:

- Keep the existing chart and course reconciliation. Filter stray records by the file’s own lists first.
- Index the file and local course independently. Reject contradictory bindings across any charts.
- Translate every incoming real student by `pid`, using the existing local enrolment or a fresh local number. A foreign enrolment number is only a reference within its file. Translate marks, dates, pace and lulls through that same map once.
- Archived here means eligible for restoration. Deleted here means omit unless the incoming entry explicitly carries `goneKept: true`. Preserve any locally protected entry, its marks, dates and shared settings. Ignore a foreign deletion flag for somebody living here.
- Merge by enrolment, preserving every omitted membership. Filter records again after omissions. Keep `courseHasRecords` protection for shared defaults.
- Prepare every course before committing the student records together. Recheck ownership of the operation and intervening changes before committing. A refusal writes no student.

Keep D1015 for unresolved charts and pre-v3 files. Keep D122, D124 and D132 chart behaviour. Whole-file refusal is the following job.

The old rename remedy and unconditional restoration report can become false. D4611 requires the file date and omitted deleted people with their courses. Any further explanation of excluded records needs approved wording.

### D. Give Import permission only at its own save

Delete `importing` and all permission handling from dialogs.

Give the operation a private, revocable ticket bound to its session and squadron. Pass it explicitly to its synchronous save commands. Check it at the actual write, wait for the dialog queue to clear, and revoke it in `finally`. A refused command stops that Import. An unreadable details record still blocks it.

Ordinary commands, Undo and delayed answers never receive the ticket. Keep a sheet held until a successful reading.

## FOR HIM

These three choices concern marks that cannot safely be assigned to a person.

**A. An unlinked student.** A backup contains STUDENT A with three grades. Keep that separate demo record, or leave its grades in the backup. Keeping it can leave two similarly labelled entries. **I recommend keeping it separately**, matching only its own demo number.

**B. A person missing from this app.** A backup contains six grades for someone whose puck cannot be found. Keep them separately against his original fixed ID, showing no guessed callsign, or leave them in the backup until his person exists. Keeping them permits an unidentified entry. **I recommend keeping them separately**, subject to the same fixed-ID system.

**C. An older file containing names alone.** Its student shares a callsign with someone on today’s roster. Import the grades as a separate, unlinked historical record, or leave them in the backup. Separate records can accumulate on repeated imports. **I recommend leaving them in the backup.** Retaining them from pre-v3 files would also change D1015.

My trial exercised retention for A, B and name-only entries inside an otherwise valid current-format file. These are trial choices, awaiting his decision.

## 3. Evidence

All tests ran individually.

| Set-up and action | Required result | Trial |
|---|---|---|
| Remove the second membership, reuse or change the callsign, pick again or restore another person’s backup | Separate grades, original enrolment retained | Passed |
| Copy and delete a chart, delete and restore a course | Ownership survives, duplicate starts empty | Passed |
| Move two or three callsigns, exchange two, import twice or pick on another chart | Current labels and correct grades immediately | Passed |
| Restore a partial list, reverse foreign enrolment numbers, reuse a demo callsign, reorder equal names | Nobody omitted loses records | Passed |
| Import before and after deletion, contradict file ownership, refuse the student save | Protected records survive, refusal writes nothing | Passed |
| Change student and grader callsigns, archive, reopen | Current student label, historical grader unchanged | Passed |
| Search unsuccessfully, press Enter with one match, empty the roster | Only an eligible pick adds | Passed |
| Switch during Add in both orders, answer forced refusals during and after Import | Correct destination, held layout unchanged | Passed |

**15 of the first 18 student trials failed before my changes. Both forced hold trials failed.** The revised student file finished 20/20, hold 2/2, switch 1/1. Eight randomized histories passed, checking membership, ownership, grades, live labels and stored versus displayed lists after recorded actions.

Existing files, unchanged:

| File | Passed |
|---|---:|
| `trk-opening` | 73/73 |
| `trk-students-file` | 57/74 |
| `app/ids` | 12/20 |
| `gone-kept` | 32/41 |
| `gone-random` | 0/1, four histories failed |
| `tracker` | 46/86 |

**Turned expectations.** D4900 supersedes the typed, pencil, uppercase, name-match and callsign-refusal cases in `tracker`, `trk-students-file`, `ids`, `fileFormat`, `trk-write-seam` and Tracker smoke. D4591 supersedes `gone-kept`’s pre-delete restoration cases at 138, 146, 155, 173 and 259, and `gone-random`’s corresponding judgement. Archived fixtures need the wider lookup. Some failures concern my choice to mint local numbers. Others cascade from unanswered obsolete dialogs. The custom-chart rename passed separately. I have not established that every failure is harmless.

## 4. Limits and handback

A dishonest completion flag, inconsistent fixed IDs between installations, or an incomplete course-list read could still defeat assumptions. Test each before acceptance. Test repeated imports of isolated historical entries too.

Leave chart drawing, event links, scheduling, the old stored-data conversion and the forthcoming general file validator alone.

Trial changes remain in `app/{core,ids,fileFormat}.js`, `components/{Header,Modals,SidePanel}.jsx`, `people.js`, `peoplewire.ts` and `zz-{r5,held,doors,histories}.test.tsx`.

**Rulings:** None new. Three choices above remain his.

**Not checked:** Browser or device walk, actual squadron transfer, database, full suite, withheld handoff and backlog material. No handoff block was pasted after compaction. No project tests edited, commit or push.

Next is the fresh Opus’s independent challenge under D4871.

FIND 1 | TODAY | Member ; Tracker ; type a callsign on X, pick its person on Y, rename, remove from Y, pick the new holder on X  
FIND 2 | TODAY | Member ; Tracker ; pick two students on X, exchange their labels through a temporary name, pick the first on Y  
FIND 3 | NO PRESSES KNOWN | Forced refusal during Import, then a queued report or exception and a late answer

---

# Astra's second report, whole (31 Dec 26, 14:01)

> “Not a walk: your design came back refused on one point; mend the design.”
>
> “Do not argue the verdict in general: where you think a point of it is wrong, show it with a test.”

**698 · Extra high · Design returned for independent recheck.** All six conditions accepted. The refusal cases pass. Trial only, nothing built for the project.

## D — replace the whole of part D

**The mistake was treating a reading as harmless until it threw.** In my first trial `loadCourseNow:2519` took an ordinary return as proof of success. But `healPlaces:2658`, `savePlan:2586,2594` and `loadCourses:1741` could enter the command gate. Refusal restored the previous records, emptied the held sheet (`trkStore.restore:956`, `trkReloadCurrentFromMem:1042`) and returned normally. The reading continued with its own work destroyed.

I reproduced N1 and N2 before changing the trial. Both stored lists fell from two students to one. N4 and N5 failed too.

### 1. Read first, repair afterwards

Every course reading, including a chart pick, runs on the existing load queue. Hold the sheet throughout. Record its squadron, session and the number of times the sheet has been emptied. Collect the repairs as record keys and values belonging to this reading alone.

In the mended trial, `loadCourseNow:2526` accepts the reading only if it finished, the destination and session still stand, nothing emptied the sheet meanwhile, and the complete student list agrees with the stored records. A course whose old conversion is incomplete retains its separate roster hold.

Only then release the sheet and submit the repairs together through the ordinary command gate. Grant the reading **no special permission**. A refused repair restores the records, says so and leaves an empty held sheet. A fresh reading can retry. An interrupted reading discards its repairs. A failure reading event details retains its independent hold.

The complete inventory follows.

| Where | What happens |
|---|---|
| Opening and entering a squadron | The existing seed and stamp, course list and retired-course filter, course and syllabus conversions, roster and enrolment conversions, their journals, moves, deletes and flags, built-in catalogue reconciliation, old event details and conversion flag, and departure sweep remain opening work, before commands are enabled. Keep their verification, retry and failure rules. Never run these conversions through an existing sheet hold. |
| Reading a course or chart | Stage the missing-chart plan correction, anonymous chart choice, inherited old student dates and missing ball places with the drawing’s corrected links. No shared write during the reading. |
| Reload after Import | Read the course list without saving it. Stage an actual built-in catalogue correction. Read the converted details, order, preferences and flex. No conversion or redundant list save. |
| Deleted people | Read every list and marks from storage, including the chart on screen. Under a hold defer the sweep until a successful reading. A refused course gesture changes no rows and remains due. |
| Personal place | Last course, squadron, chart and crew preferences remain private browser writes. Failure costs the remembered place alone. |
| Leaving a chart or squadron | The existing explicit Save of a draft precedes departure. Refusal preserves the draft and stops the requested switch. Discard rereads. End gestures, cancel questions, drain the old queue, clear memory, then open the new squadron. |

There is no shared permission raised by answering a question.

### 2. A second protection at the list itself

`checkSheet:2702`, `changeRoster:2709`. Inside the saving command, **before changing anything**, compare the entire current list with the command store for this course and chart, including count, order, distinct enrolments, person bindings and finished-deleted status.

Add, Remove and Crew order all use that one door. An incomplete list fails the command. Rollback restores the whole list if readable, otherwise the hold. A failed roster enumeration, missing listed row or incomplete reconstruction cannot supply an empty authoritative list.

Import merges against stored lists. The departure sweep uses stored lists too. Neither takes an empty display as evidence of absence.

Take Add’s destination when its turn on the queue begins. The reader’s D1 caught a lost pick when I took it halfway through a switch. Both press orders now pass.

### 3. Import’s permission and report

Keep the first design’s private, session-bound Import ticket. Check it at command application, including that no reading, question or queued question intervenes. Only the individual Import command receives it. Revoke it in `finally`. Refusal stops further writes. An answer arriving afterwards grants nothing.

Keep receipts for completed charts and separately for the single student command. On refusal queue the closing report behind the refusal without keeping Import alive for its answer. Report completed work and the failed part separately. A refused first chart claims no success. An accepted chart followed by refused students remains reported as accepted.

## A–C — replacement sentences for the six conditions and §6

1. Import reports only completed saves, separately as above.
2. Where the directory lacks a person, retain the incoming callsign alongside his fixed id in storage and every subsequent backup. The display still proposes **—**, subject to D1625. Once his person appears, show his actual callsign immediately.
3. Give the backup date and each omitted deleted person with his course, once per person/course pair, using D4611’s approved 4a/4b and date exceptions. Preserve `goneKept` and the pre-delete exclusion.
4. A real person still on any chart retains his course enrolment. Once off every chart he gets a fresh random enrolment on return. Never derive it from his person or reclaim his former number.
5. The wider callsign directory never widens the squadron aircrew offered by Add.
6. Import preserves local Crew order and appends newcomers in incoming order.

**Drop unconditional minting.** `ids.js:83` may adopt a safe incoming number for a genuinely unused course namespace. An empty list alone proves nothing. Existing records, including abandoned pace, or uncertainty require fresh numbers for newcomers. The new trial proves both halves with the same backup.

## Evidence

Ran individually from `raptor-port` with `npx vitest run src/tracker/<file>`.

| File | Passed |
|---|---:|
| zz-c6-design | 6/6 |
| zz-c3-app | 6/6 |
| zz-c1-who | 23/25 |
| zz-c2-import | 24/26 |
| zz-c9-choices | 10/12 |
| zz-r5, zz-doors, zz-held, zz-histories | 24/24 |
| trk-opening | 73/73 |
| zz-read-holds | 7/7 |

**173/179.** All N and L cases pass. B1, U3, U4 and both D1 orders pass. The original eight membership histories pass.

The new three seeded histories made 108 mixed actions, checking both stored lists after every action for lost enrolments, changed owners, duplicates and disagreement with a readable display. Separate tests forced truncation before each list command, an actual repair refusal and an interruption during reading. All passed.

Trial changes this round remain in `app/core.js`, `app/ids.js`, and `zz-read-holds.test.tsx`, beside the five unchanged reader files copied into `src/tracker/`.

**Not checked:** browser presses, actual squadron transfers, delayed database responses or the whole suite. The future database must compare the list against current rows within the saving transaction. A stale mirror alone would defeat that protection.

Rulings: none added. The first report’s owner choices stand.

FIND 1 | NOT THE APP | Z07, Z08, I12, I19 require letters where the proposed missing-person display gives a dash  
FIND 2 | NO PRESSES KNOWN | C1, a hand-made names-only current file imported twice adds another unlinked copy under the trial’s optional keep choice  
FIND 3 | NO PRESSES KNOWN | U2, old half-linked demo records refuse the student import until the data clear  
HIS TO DECIDE: the missing-person display and the original import choices, with the incoming callsign preserved in either case.
