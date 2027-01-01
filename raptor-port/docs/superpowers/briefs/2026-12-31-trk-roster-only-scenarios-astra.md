# The walk's scenarios for [TRK-NO-TYPED-STUDENT]: Astra's list, as handed back (31 Dec 26; high; blind to the Opus's; the copy of 9e94e8cbcc)

“Scenario design brief: the FULL check of the Tracker's students as the app's people, and of the window that went (chat 713, 31 Dec 26)” — “At most 3,500 words.”

# 713 · Blind scenario design · High

**The first place I would press is a real instructor's sign-in under the callsign Unknown.** There is a separate path that decides who made a mark and whose place to remember. It can mistake that callsign for nobody being signed in.

## 1. Roll-call

★ marks coverage beyond the five promises as stated.

| Surface or writer | Visible sign and working gesture |
|---|---|
| ★ Sign-in, Logout, subsequent sign-in | Own last course, syllabus, Crew and chart landing. New visitor gets the first course and its last-graded or first student. Previous person's Undo and unfinished questions gone. |
| ★ Admin → Users | Add a person, approve a request against a new or existing person, choose Pilot/WSO, CAT, posting-in date, sign-in and role. Suspend, Enable, Archive, archived rename, Restore as, Delete. Check People, Incoming, Outgoing, Archived, searches, filters, counts and bell landings. |
| ★ Quals | + Add person leads to Users. Edit → Callsign/Name, CAT, SANS, SXO, Done, Undo, Redo. Compare the actual puck, including seat and markings. Members change their own permitted fields only. |
| ★ Leave War | One-day and drag sheets, posting sheet, changed date, Undo post out and automatic run. Overseas, Delete and SANS have different effects. Users shows the outcome. |
| ★ Squadron and access | Schedules picker, phone menu, name badge, bell landing, return home. Master admin and Plan holder can edit. View alone has no Tracker. Check a new squadron's first saved work against Undo of its creation. |
| Tracker entry and empty states | First opening, return from another page, empty course list where available, empty chart, zero students, no eligible roster. Add course, Import a file, Students → + Add, disabled Reorder and marking without Crew. |
| Add window | Course start and calendar, roster headings, search, seat/CAT, scroll, eligible names, one-result Enter, tap, Cancel, Escape, surround, no-match message and empty-roster message. |
| Students and Crew | Empty and populated cards, numbers, same-width pucks, CAT, removal crosses, large key ball, selected name, Crew closed/open, Reorder by grip, arrows or alphabet, Cancel/Save order. |
| Chart | Every event shape, grade wedges, failure ticks, active edge, selection rings, centre, keyboard, Find results, details bubble, grade window, dates, failure buttons and Edit details. |
| Info and Show All | Overall and remaining, Currency & flex, Last Flown twice, Course start, down-days breakdown, pace and both targets, Next event, Plannable now, Failures count/chips/log/date correction, lull calendar/edit/remove/copy, Show All grade and event editor. Check names in headings, hovers, questions and Undo labels. |
| Course and Syllabus pencils | Add, rename, reorder, delete, restore, duplicate, edit layout, save/discard, delete ball, revert edits. Check hidden and deleted lists, shared charts and unaffected courses. |
| File | Export selection, warning, downloaded contents, Import chooser, chart conflicts, new name, students question, omission and completion reports, failed/cancelled selection. Include flex settings and event details. |
| ★ Background readers and writers | Roster refresh while Tracker is hidden, saved enrolments and person links, chart-specific marks/dates, course-wide pace/lulls, remembered choices, marker/time, medical inputs, deletion assessment, protected finished entries, outstanding saves and reload. |

**Readings.** Supported by D4900, D4901, D1589, D4610–11, D372 and the accepted design are immediate current names even on finished courses, historical marker names, retained course/chart pencils, status in questions, a phone row for each departed student, plain incoming name without a known puck, no Undo of membership, and a fresh enrolment after the last removal.

Qualifications matter. Capitals apply to known student labels, with the puck and roster picker retaining their own presentation. A missing person's spelling survives. A stale Remove must refuse. Add uses the chart reached when its turn begins and checks eligibility again. A cancelled session must do nothing. A failed whole-list read must speak. D132 protects stored marks on a **chart** import. D122 permits the separate, expressly accepted student import to replace the named students' marks. D4860's stricter whole-file rejection is a later job.

## 2. Ranked cases

**Set-up for every case.** Run independently at 402 WebKit touch and 1536 Chrome with mouse and keys. Use one persistent production tab. A = 142 admin, M = actual 142 member, S = master admin, J = 149 admin. Unless stated, use A on Tracker. On phones use ☰, Flow chart, Info and Show All.

Make two new aircrew P and Q through Users, different seats and CATs. Make course R through the course pencil → Add course → name → OK. Make syllabus X through the syllabus pencil → Add syllabus → name → OK → Edit chart layout → add four distinct events → position → Save changes → Done editing. Duplicate X as Y. Make empty Z. Make course F similarly.

- **Pick P** means Students → + Add → Course start → choose day → search → tap P.
- **Grade P** means Crew → P → event centre → Done on → day → chosen grade. Fail through Failed on → day → + → Close.
- **Out** means File → Export → Students & courses → Export. Preserve the actual download.
- **In** means File → Import → choose that download → answer each chart question → answer the dated students question → read and close the report.
- For every saved change compare the immediate screen, leave and return, wait for saving, reload, sign back in and export again. Compare actual person and enrolment identifiers, order, grades, attempts, dates, marker, pace, lulls and untouched neighbours. Record failed presses and unexpected errors. Edit copies of genuine downloads only where specified.

### Identity and retention

**01 · 1 · A then M, Quals.** Rename M to `Unknown` → Done → Logout → M signs in → pick a non-first course and Crew → grade → change Last Flown → Out → Logout → return. Repeat after A renames M. **Expected** D1589/D376, marker recorded as then named and own place remembered. **Disproof** missing marker or anonymous reopening.

**02 · 1,4 · J, 149.** Make a same-labelled course with local graded crew. In A's differently ordered 142 backup. Accept students. S switches between both, renames P at home, revisits both. **Expected** D4900/design, imported identity survives, local order first, newcomers last, home rename follows, + Add remains local. **Disproof** merged grades, foreign picker entry or changed 142 marks.

**03 · 1,3,4 · A, built-in syllabus.** Pick and grade P. J deletes that built-in through its pencil and exports all charts. Import that chart catalogue into 142, decline students. Pick P on Y → Reorder syllabi → Restore. **Expected** D127/D132/design, hidden membership still identifies P. **Disproof** second enrolment or missing original grade.

**04 · 1,3,4 · A, F and R.** On F finish X and Y with DCO, DPCO, Marginal and N.A., including an earlier failure. On R finish X but leave Y outstanding. Pick P on Z too. Out → Users → P → Delete → inspect → confirm. **Expected** D4591/D4611, F retained, R removed across charts, unstarted Z removed. Warning should name losses and archiving. **Disproof** wrong survivor, lost finished history or generic warning.

**05 · 3,4 · A, after 04.** Out again → add and save another event on F → reopen → In pre-delete backup → In post-delete backup. Remove protected P and repeat both imports. **Expected** D4591, previously protected entry survives syllabus growth, earlier backup cannot resurrect him, later evidence of completion can. **Disproof** resurrected running enrolment or lost protected marks.

**06 · 1,3 · A, same F/R preparation.** Archive P instead → inspect both courses → rename on Archived → Save → Restore with today. Repeat with Q holding P's former name, attempt taken Restore then Restore as a free name. **Expected** D286/D295/D4592, all work retained, collision refused, status clears only on restoration. **Disproof** silent rename, dropped course or duplicate identity.

**07 · 1–4 · A then M.** Archive P with marks, create Q with P's callsign → pick Q alongside P → grade same event differently → Out → remove Q → Out → In first file twice. Repeat with deleted finished P. **Expected** D4900/D4610–11, two distinct records and grades, only departed one labelled, no third entry. **Disproof** either grade changes owner.

**08 · 1,4 · A, Tracker already visited.** Pick P on X only → Out → Quals rename → return immediately → pick P on Y and F → Out → exchange P/Q callsigns using a temporary free name → In both backups. **Expected** D4900/D1589, all course labels follow current people, historical graders stay. **Disproof** old name after idle/reload or matching by name.

**09 · 1,3 · A, Leave War.** Open day → posting → Overseas Sqn → future date → Post out. Change date, undo posting, repeat through drag sheet. Run Overseas, Delete and SANS separately across midnight, both with Tracker previously opened and before first opening. **Expected** D4591–92/D283, correct outcome at effective date and bell landing. **Disproof** early disappearance, retained unfinished deleted entry or SANS mistaken for archive.

**10 · 1,3 · A, Users.** Add future arrival, suspend and enable another, arrange a last-admin posting that must wait. Compare Users counts, dated crew lists and Tracker + Add before/after dates and replacement admin. **Expected** D2328/D3081, dated planning excludes absent men. For Tracker's undated picker **RECORD exactly what it says**. **Disproof** suspension alone destroys grades or blocked posting partly deletes a person.

### Files and switching

**11 · 4 · M, three courses.** Export before deleting two men on overlapping courses. A deletes them. M imports, accepting students. Repeat with everyone omitted and a previous-year file. **Expected** D4611/4a–b, accurate file date, each omitted person once per affected course, honest saved count. **Disproof** missing name, duplicated omission or false success.

**12 · 4 · A, edited download copies.** Separately supply bare names, one person under two enrolments, two people sharing one enrolment, marks without their chart, and a valid unfamiliar person identifier. In each, accept students. **Expected** D4900/D1015/design, ambiguous students refused, unknown person kept separately with plain original name and marks. **Disproof** partial reassignment, invented puck or lost spelling on Out.

**13 · 4,5 · M, X.** Grade and edit event details. Export charts only → remove one event in copy → In → Replace it → bring original back. Repeat Add as new with students, Skip, and Cancel students. **Expected** D122/D132, hidden marks return, new chart receives its own students, unrelated details remain. **Disproof** permanent wipe or marks on wrong copy.

**14 · 1,4 · S, three questions independently.** Open + Add, Remove and Import's students question. Attempt Course, Syllabus, Schedules → 149 by pointer and keys, then reverse the order rapidly. Repeat via phone menu, badge, live bell and Logout. **Expected** D2395/design, covered controls inert or question closes, successful switch ends old work. **Disproof** late confirmation changes another destination or remaining import questions follow.

**15 · 4,5 · S, dirty X.** Move/add event → switch squadron, member view and Logout separately → Stay, Discard them, Save them. Repeat from an import between chart questions and with an event form containing two changes. **Expected** D129/D2395/D3413, only agreed work saved, no switch after refused save. **Disproof** lost draft on Stay, silent late save or duplicate question.

**16 · 1,4 · S/J.** Create third squadron through Admin → Squadrons → New squadron. Give Plan, open Tracker, save first work, return home → Undo creation. Compare Plan, View and member view, then J's own sign-in. **Expected** D4249/D2252/D2381, work protects squadron, View has no Tracker, choices separate. **Disproof** erased work or exposed foreign Tracker.

**17 · 1,4 · A, course pencil.** Delete graded course → Out → recreate same name → pick replacement callsign holder → In old backup → Reorder courses → Restore original. **Expected** D131/D375/D4900, deleted course absent from backup, separate restored course and people retained. **Disproof** inherited marks or overwrite of restored course.

### Card, grades and every reader

**18 · 1,2 · M, empty X.** + Add → calendar → search zero, multiple, one → Enter each → Cancel/Escape/surround → reopen → tap. Repeat existing P and empty aircrew squadron. **Expected** D4901, no typing route or OK, only unique Enter adds, duplicate selects, exact empty messages as drawn. **Disproof** fabricated student, reset start or missing explanation.

**19 · 2,3 · A, Info.** Add six, nine, ten, twelve, then a usual-width long name and a fourteen-letter name. Archive one. Resize both ways, press puck, number and adjacent ✕ separately. **Expected** D4901/card A, paired outlines, equal pucks, unchanged letters/buttons, single rows where needed, big ball below. **Disproof** clipped normally fitting name, action on puck or wrong removal.

**20 · 1–3 · M, twelve crew.** Reorder → drag grip slowly then flick to edge → arrows → Cancel → repeat → A–Z → Save order. Tap another wedge and failure tick, then selected wedge and centre. **Expected** D922/D924/Tracker contract, order matches numbers and clockwise slices, cyan follows selection, first different slice selects without opening. **Disproof** wrong student graded or unintended movement.

**21 · 1,3 · M, namesakes.** Give each different pace, targets A/B and starts. Set lull → choose two dates → edit → Copy to → one, then all → Copy → remove → confirm. Check each on Y. **Expected** D372/design, course-wide values follow person, copy names and replacement targets unambiguous. **Disproof** wrong projection, copied source altered or status absent.

**22 · 1,3 · A, Inputs.** File overlapping medical entries including ATT B and partial days. Change dates, finish one early, remove, Undo. Return → down-days number → breakdown → change start. **Expected** D1002–03, counted inputs and dates follow P since start, no typed override. **Disproof** Q's days, future days or stale total.

**23 · 1,3 · M.** Record two failures → Failures title → correct date → N.A. → regrade → correct Done on → inspect Show All, Overall, Next, Plannable, Currency and details. Try future and partial dates. **Expected** D370/D374/D377/D979, hidden failures recover, no extra attempt, totals and dates agree. **Disproof** lost history or wrong man's readings.

**24 · 1,2 · M.** Grade P on X/Y → set pace/lulls → remove X only → pick again → remove both → pick again. **Expected** design condition 4, shared enrolment survives first removal, X grades gone, last removal gives clean new enrolment. **Disproof** surviving Y wiped, old grades revived or reused identifier. Check empty-card wording while Y remains.

**25 · 1,3 · M.** Grade → add Q → Undo → Redo → copy lulls to several → remove one recipient → Undo/Redo via arrows and shortcuts → switch chart → sign out. **Expected** D372, membership stays, eligible surviving changes follow correct people, nothing crosses login. **Disproof** restored membership, wrong recipient or misleading Undo count.

**26 · 4 · M then A.** Gear → try Track flex and figures → Export → All/None → Students & courses on/off → manually untick syllabus → export → import differing settings. **Expected** D1014/D4670, selection remembers exceptions, member can transfer marks but cannot change flex, report says so. **Disproof** changed member settings or omitted chosen records.

### The removed window

**27 · 5 · M, layout.** Open both pencils, Edit chart layout, Show All, double-click event, phone sideways Tools. Try + Flight, + Acad, + Test, + Sim, + CFT/IAT/EPT with ordinary and odd codes including `A,B`, `A→B|C`, `__lines`, `constructor`. Save accepted events. **Expected** D4822, no Edit events window, safe refusal or usable addition last in order. **Disproof** blank page, damaged old chart or new event inserted earlier.

**28 · 5 · A then M.** Export X → change several events in copy, repeat a code → Import → Replace it → grade one occurrence → reopen both. Try truncated file, wrong-shaped events, invalid names and malformed failures separately. **Expected** D4822, shared grade for duplicate code, app stays usable. **Disproof** crash, inaccessible navigation or divergent grades.

**29 · 5 · Conditional only.** If an ordinary import actually yields an unreadable chart, try grade, date, pace, lull, Add, Remove, layout save and Export, then pick another chart/course. **Expected** accepted design, looking only, “This change could not be saved.” and recovery. **Disproof** silent write or trapped screen. Otherwise retain the forced-read tests as evidence only.

## 3. Plain-user half hour

- **0–5 minutes.** M signs in, opens Tracker, explores both pencils, creates a course, chooses a syllabus, adds three real students with Monday starts. Opens and closes the picker and calendar twice.
- **5–15.** Find each week's events, clear Find, select Crew, record grades and failures on different days, correct one, inspect details, close and reopen. Try Legend, gear, bar hide/reveal, zoom and chart navigation.
- **15–22.** Read every Info card, open breakdown and Failures, change pace, targets and a lull, copy it. Open Show All, filter, edit, Cancel, reopen, Save. Check the resulting ball and names.
- **22–30.** Reorder, Cancel, reorder and save. Remove one man after cancelling once. Export, bring the backup back, inspect the report, revisit Crew, all charts, Info, Show All and Quals. Reload and compare a second download.

At every opening use every available close route, including ✕, Cancel, Escape, surround, repeated opener and navigation. Check the first press after closing, twice.

## 4. Lesson coverage

Numbers below are lessons, followed by carrying cases.

- **1–5** 04–10,14,19–23. State table, ordinary-speed gestures, visible feedback, background presses and resting positions.
- **6–10** 08,18–20,27. Native scrolling, drawing comparisons, row measurements, hidden-page first frames. No new frame-steered motion for 7.
- **11–15** 11,18–23,27. Year/zoom boundaries, every opener, drifting pinch top and middle, every input with keyboard raised, pinned spill.
- **16–19** 11–15,18,23,26. Re-enter refusals, resize both ways, inspect actual downloads in both browsers, stacked exits. No print feature.
- **20–24 including 23b** 19–20,27. Trace hand speeds, pixels, ordinary tap baseline, neighbouring heights with iPhone letters, flick to foot and resize. Native bounce needs a real phone.
- **25–30** 09,18–23,27. Own controls, pinch anchor, neighbour geometry, first opening before scrolling, midnight, pictures within 100ms and settled.
- **31–33** 06,11,19–20,26. Real 125% desktop windows at neighbouring fractional heights, wheel containment, readings and role-specific wording.
- **34–41** 06,10,18–20. Pinned search, natural mouse/key focus, Tab, scroll anchoring, visible viewport, width-only changes and focus-ring edges.
- **42–44** 08,14–15,25. Change and put back, every guarded field and unchanged neighbour. No test expectations changed here.
- **45–49** 09–10,14,20. Moving and motionless gestures, repeated bell landing, visible bounds, past posting date and late clock. No new clock-based resting rule.
- **50–54** 16,18,20,25. Never-saved state, repeat runs, stationary presses, first Undo counts, bounded feedback checks.
- **55–57** 14–15,18,25. Every answer, fast double presses, covered keys, same and different reopeners after two changes.
- **58** Another person's intervening rights change cannot arrive today. Use separate sign-ins in 16.
- **59–62** 14–15,29. Every waiting caller, every exit releasing it, sibling guards, exact original target on resumption.
- **63** All cases. Compare result, actual change, Undo and reload including no-ops.

## 5. Negatives and suspected omissions

I checked for another student-entry door, a student rename menu, an independent grading table, a second Tracker accessible under View and a production control that forces a storage read failure. I found nothing to design for there. The latter needs forced conditions unless 29 becomes reachable.

I found no built posting editor in Users. Drive postings through Leave War. No second tab, transfer, borrowed person, legacy demo repair or excluded layout/prerequisite work belongs here.

**Suspected omissions, unconfirmed by running**

1. `raptor-port/src/tracker/peoplewire.ts` treats the literal callsign Unknown as no session. The marker writer in `app/core.js` removes the resulting empty attribution. Case 01.
2. `raptor-port/src/ui/UsersPanel.tsx` uses a fixed Delete warning for both active and archived people. No course lookup accompanies it. Case 04, already ruled.
3. `raptor-port/src/tracker/components/SidePanel.jsx` describes an empty chart as an empty course. Case 24 can leave the same student on Y.

**Rulings:** No new ruling made during this assignment.

**Not checked:** Runtime behaviour, actual saved downloads, physical phone and PC gestures, forced read failures and independent reproduction. This was a blind design assignment only.

FIND 1 | TODAY | 142 admin then member ; Quals then Tracker ; rename member Unknown, sign in as him, grade, export, sign out and return | D1589: breaks it | D376: breaks it
FIND 2 | TODAY | 142 admin ; Admin → Users ; put a student on a running course, open his row and press Delete once | D4611: ruled, not built
FIND 3 | TODAY | 142 member ; Tracker ; add the same student to two charts of one course, remove the only student from the first chart and read its empty card