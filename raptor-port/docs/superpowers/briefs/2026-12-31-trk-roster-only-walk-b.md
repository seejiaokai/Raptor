# Walk order B: the Tracker's students, what is saved (chat 713, 31 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app; the part under test is its Tracker, where a squadron follows its students through a course. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. **What matters:** does any grade, date or person end up lost, doubled or on somebody else? You are the breaker: make the bad data appear, press the last button after a switch, and judge by what is stored, not by the screen alone. You do not decide whether the app may go live.

## The order

1. It is a walk, not a bug check of its own: change no app code, write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/walk-ledger.md`, `OUTSTANDING.md` or `.claude/plan-clearances/`, no file of 2026-12-30 or 31 in `raptor-port/docs/superpowers/` but this order, no test of the app and no git history. If a start hook pasted a handoff block into your context, do not use it, and say so.
2. **Two builds.** NEW is commit `c44379817f5973d372cedbf250ad1c2bab09c847`; BEFORE is `2fc5c4c75938a3498d6f6bb42f762bdc8640b98e`, the live app. In `raptor-port/`, for BEFORE first, then NEW: `git fetch origin <it>`, check it out, `npm run pc -- ci`, `npm run build`, and copy `dist` to a folder outside the checkout, `/tmp/walk/old` and `/tmp/walk/new`. Stay on NEW. Print `git rev-parse HEAD`, each bundle's name from its `index.html`, and `echo "thinking=${CLAUDE_EFFORT:-none}"`.
3. **Serve them** with `npx vite preview --outDir <folder> --port <p> --strictPort`, NEW on 4610, BEFORE on 4611, in the background; open `http://localhost:<p>/`. Every fault you find is tried on both and named NEW or OLD, where BEFORE can do it at all.
4. **The browsers.** Your scripts are files in `/tmp/walk/scripts`, run from `raptor-port/` as `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`; load the library with `createRequire(process.cwd() + '/package.json')('playwright')`; no encoded or `data:` loader. D = desktop: the installed Chrome (`executablePath: '/usr/bin/google-chrome'`), 1536 × 864, mouse and keys. P = phone: WebKit, 402 × 874, touch, mobile (with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset: `npx playwright install webkit`, then `npx playwright install-deps webkit`); a finger's drag or swipe is made in Chrome with touch, by `Input.dispatchTouchEvent`, for WebKit's driver cannot. Close every browser from inside its script, never `kill -9`. Watch the console's errors, page errors and failed requests throughout.
5. **The clock** at UTC+08:00: `timezoneId: 'Etc/GMT-8'`. Print the date the app shows.
6. **One tab, one saved world a scenario:** a fresh browser context, the plain address (never `?fresh=1`, which keeps nothing), people signing out and in in the same tab.
7. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Make each script finish in about a minute, at most 4 browsers at once.
8. Before your first script read `raptor-port/docs/walk-scripts.md` §3 to §7. You may read `raptor-port/docs/find-your-way.md` §The Tracker, §Quals and §Admin (new since the live app: "Add a student to a course", "Change the callsign a student shows"). Code: only to find a control's id. A result is never read from the code.

## Who, and what things are called

Sign in by username: `ad` (Saber, the master admin), `ad2` (Hunter, an admin of 142), `us` (Ranger, a member of 142), `ad9` (Kestrel, 149's admin), `us9` (Osprey, a member of 149). Their passwords are `SEED_PASS` in `raptor-port/src/state/accounts.ts`, by the account ids just above it there: the one thing you take from the app's code. Never print one. In the scenarios: A142 or A = Hunter; M142 or M = Ranger; MA or S = Saber; A149 or J = Kestrel. "142" and "149" are the two squadrons of the demo. Take any two aircrew on the roster where a scenario names Recon, Tally, Zulu, Talisman and nobody wears that callsign, and say whom you took. "Small course" and "Second Recon" are:

> Short forms: P = phone 402 WebKit touch, D = desktop 1536 Chrome. A142, M142, MA, A149 = admin of 142, its member, master admin, admin of 149. "Small course" = Course pencil → + Add course "27X"; Syllabus pencil → + Add syllabus "Mini"; Edit chart layout → + Acad `A1`, + Sim `S1`; ✓ Save changes. Two events, so a man can finish it. "Second Recon" = Archive Recon on Admin → Users, then + Add a person "Recon" (D286).

In the second designer's words (the passages that begin with a number, as "04 ·"): P and Q there are two aircrew, new ones of different seats and CATs made on Admin → Users, never the phone; X and Y are two charts (syllabi) of four events, Y a duplicate of X, and Z a chart with no events; R is a course, F another made the same way; Out is File → Export with Students & courses ticked; In is File → Import of that file, each question answered yes unless said.

The Tracker's own parts: the bar (crew box, Course and Syllabus with a pencil each, Find, File ⇪, the gear); on a phone three tabs, Flow chart, Info, Show All; Info holds the cards. The demo's own two students, STUDENT A and STUDENT B, are not people of the app: they have a plain name and no puck, and that is right.

**The promise.** A Tracker student is one of the app's people, known by the app and never by a name: picked in + Add from the squadron's roster, never typed, never renamed in the Tracker (D4900). He wears the callsign he has in the app now, everywhere, in capitals but on his puck; a mark keeps the name of who gave it as it was then (D1589). The Students card shows his number, the app's own puck with his CAT, and the ✕; two to a row on a phone, but an archived or deleted student has a row to himself there, and the whole list goes one to a row where two would cut a name; a press on the puck does nothing; no blue dot, no pencil (D4901). An archived man stays on his courses and can be marked, with a grey "archived" after his name everywhere, "arch" in the closed crew box (D4592, D4610). A deleted man leaves every course he had not finished and every chart with no events; a course he had finished keeps him, marked "deleted" / "del" (D4591, D981). A backup made before the delete never brings him back, and Import's report names him, once a course (D4591, D4611). Import adds to the students here and takes nobody away; a student in both has his marks from the file (D132, and the words of its own question). Adding and removing a student are outside Undo (D372). The "Edit events" button and its window of code are gone; no odd name and no bad file blanks the app; a new event goes last in the order (D4822).

**Every place that shows him.** The Students card (number, puck, ✕); the big ball under it; the crew box, closed and its open list; the bar put away (^); the headings of Overall, Plannable now, Pace & expected end, Failures and Lull periods; the windows Failures, Down days, the lull calendar, Copy to… (its heading, each tick, its foot) and Crew order; the marking window's title; the bubble of an event and of a failure; Show All (the hover of a mark); the questions of Remove and of removing a lull period; the hover words of Undo and Redo on the app's top bar; Import's report.

**Known, never a fault (RECORD only).** Harm that lives only in data stored before this build (D56). The names round the big ball running into each other with many students. A new or changed event graded before ✓ Save changes (a grade that stays, Last Flown that does not follow). A code twice in a file, still taken, its two events sharing a grade. ↺ Reset layout on a shipped chart losing a prerequisite: do not press it. A chart that cannot be read opening empty with no word. What the Delete question says of the Tracker. An event's own words in a refusal that names a chart by its code. Anything in `raptor-port/docs/cannot-happen-today.md`.

## How to walk

- **Press, never plant.** No writing to the store, no call into the app's code. A file for Import is a real Export, saved, and changed by hand only where the scenario says so; hand it over through the browser's own file chooser. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Saved** means read again: leave the Tracker and come back, reload, sign in again, and where the scenario is about what is kept, Export once more and compare the file: who, which grades, dates, pace, lull periods, order, and that nobody else's changed.
- After each press ask: what told me it happened, and is it true? A picture for each result that matters, one of everything you call a fault. Open them. On a phone also a picture about 0.1 s after a tap that opens or closes something.
- When a step fails, find out why, press further in, and try it once more from a fresh start. Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, the rule's number in brackets: the answer is PASS or FAIL, with what you saw. Any line under **Expected** in the second designer's words is the same. **RECORD:** write exactly what happens, no pass or fail.
- Rows on fit, wrapping or exact looks are not yours: this machine's letters are of another width. Where a scenario touches them, do the rest and say so. What only a real iPhone can show: say so, never guess.
- About two hours in all. If time runs out, stop at a finished scenario and mark the rest NOT DONE.

## The rows

Each row has a line of its own first, which wins over the text under it; then the words of the two people who designed the walk, each unseen by the other. Walk what either asks, once. "FIND", "§1", "the plan" and "drawing" in their words point to papers you do not have: leave those.

### W15. Two men of one callsign, one deleted, a backup between

**S1 · 1,3,4 · Two Recons, one deleted.** D, A142. Small course: + Add Recon, Tally. Grade Recon A1 DCO, S1 DPCO. File → Export… all (file F1). Admin → Users: Delete Recon. Add a new person Recon; + Add him to Mini; grade A1 Marginal. Crew box: pick each Recon. Reload; pick each again. Remove the new Recon (read the question). Import F1, Replace it, yes. **EXPECTED** two rows, one "deleted", each with his own grades and Overall; the question names the right one; after Import the deleted man's record is as it was, and the new Recon, who was off the course, has not joined it (D4900, D4591, D981). RECORD whether the report says "Not brought in, deleted since…" for a man still on the list. **Disproved by** any grade on the other Recon, or the new one gaining F1's grades.

**07 · 1–4 · A then M.** Archive P with marks, create Q with P's callsign → pick Q alongside P → grade same event differently → Out → remove Q → Out → In first file twice. Repeat with deleted finished P. **Expected** D4900/D4610–11, two distinct records and grades, only departed one labelled, no third entry. **Disproof** either grade changes owner.

### W16. Two men of one callsign, one archived, both graded and dated

**This row:** P and D.

**S2 · 1 · Two Recons, one archived, both graded and dated.** P, M142 grades after A142 sets up the second Recon on 26ABSG. For each: one DCO, one Fail +, Last Flown (Currency), pace, end date A, a lull. Then Export, remove the new one, Import. **EXPECTED** before the removal, two records apart in Overall, Next, Plannable, Failures, Pace, Lull, ball wedges and Show All; after Import, the new man back with all of his, the archived man's unchanged (D4900, D4592, D1014). **Disproved by** one figure moving on the other, or one man replacing the other.

### W17. A callsign changed after a backup, then given to another

**S3 · 1,4 · A callsign changed after a backup, then given on.** D, A142. Recon and Tally on 26ABSG, chart 1; Recon on chart 2 too. Grade both; Export. Quals → Edit: Recon→"Falcon", Done; Tally→"Recon", Done. Back to the Tracker: read charts 1 and 2. Import, yes. Reload. **EXPECTED** FALCON and RECON at once on both charts, own grades; after Import the same names and grades, no third man (D4900). **Disproved by** Falcon's grades on the new Recon, an old name on chart 2, a refusal, or a doubled man.

**08 · 1,4 · A, Tracker already visited.** Pick P on X only → Out → Quals rename → return immediately → pick P on Y and F → Out → exchange P/Q callsigns using a temporary free name → In both backups. **Expected** D4900/D1589, all course labels follow current people, historical graders stay. **Disproof** old name after idle/reload or matching by name.

### W18. A backup from before the delete, and one from after it

**This row:** S8 leans on S7: make its men first, in the way S7 says (a small course he has finished, and a course he has not). 05 follows a step of its own: P finishes every event of F (DCO, DPCO, Marginal or N.A.) and leaves R unfinished; Out (the backup from before); P deleted on Admin → Users; Out again (the backup from after); then the event added to F and saved, and on with 05.
**S7 · 3 · Delete, finished and unfinished.** D, A142, with Recon the man on screen and the Tracker visited. Recon: Mini finished; 26ABSG part graded; a third course on an empty new syllabus. Also delete a fourth course he is unfinished on, before deleting him. Delete him. Read all; Restore the fourth course. **EXPECTED** only Mini keeps him, "deleted" / "del", record whole; off 26ABSG, the empty chart and the restored course; the next man on screen, chart and crew box agreeing (D4591, D981). Reload: same. **Disproved by** his name left on an unfinished list, or a blank crew box.

**S8 · 4 · A backup from before the delete.** After S7, D. Before it, Export F2 with two such men, one on two charts of 26ABSG. Import F2. **EXPECTED** question: "This file also contains students and marks. It was made on <day>."; report: "Not brought in, deleted since the backup was made: RECON (26ABSG), …", each man and course once (D4611, drawings 4a, 4b); neither returns. Then a file holding only deleted men: "Nothing was brought in.", never "It is saved.". A file dated last year by hand shows "3 Aug 25". **Disproved by** a man named twice, missing, or returning after a reload.

**05 · 3,4 · A, after 04.** Out again → add and save another event on F → reopen → In pre-delete backup → In post-delete backup. Remove protected P and repeat both imports. **Expected** D4591, previously protected entry survives syllabus growth, earlier backup cannot resurrect him, later evidence of completion can. **Disproof** resurrected running enrolment or lost protected marks.

**11 · 4 · M, three courses.** Export before deleting two men on overlapping courses. A deletes them. M imports, accepting students. Repeat with everyone omitted and a previous-year file. **Expected** D4611/4a–b, accurate file date, each omitted person once per affected course, honest saved count. **Disproof** missing name, duplicated omission or false success.

### W19. Import adds, never takes away

**This row:** P and D.

**S9 · 4 · Merge promises.** P, M142. Tracker: Recon, Tally, Zulu. A142's file holds Tally, Recon, Talisman in another order, Zulu left off, other grades. Import, yes. **EXPECTED** order Recon, Tally, Zulu, then Talisman; Zulu's marks, dates, pace and lulls untouched; the wedges follow; "It is saved." true after a reload (the question's own words, D132; the plan's condition 6). **Disproved by** Zulu losing anything, or Crew order becoming the file's.

### W20. On two charts, off one; a course deleted, made again, restored

**This row:** A chart's empty card says "No students on this course yet." while he is on another chart of it: older words, RECORD.

**S10 · 1 · On two charts, off one.** D, A142. Recon on charts 1 and 2 of 26ABSG with grades on both, pace, end dates, a lull, course start. Remove from chart 2; read chart 1. Add again to chart 2. Then remove from both; add again. **EXPECTED** chart 1 whole; chart 2 starts empty, with his pace, lull and course start (they are the course's); after both removals he starts clean, with the start day picked in the box (readings; D1003). **Disproved by** old grades returning, or pace lost while still on chart 1.

**17 · 1,4 · A, course pencil.** Delete graded course → Out → recreate same name → pick replacement callsign holder → In old backup → Reorder courses → Restore original. **Expected** D131/D375/D4900, deleted course absent from backup, separate restored course and people retained. **Disproof** inherited marks or overwrite of restored course.

**24 · 1,2 · M.** Grade P on X/Y → set pace/lulls → remove X only → pick again → remove both → pick again. **Expected** design condition 4, shared enrolment survives first removal, X grades gone, last removal gives clean new enrolment. **Disproof** surviving Y wiped, old grades revived or reused identifier. Check empty-card wording while Y remains.

### W21. A backup from another squadron

**This row:** "0 days" of down days for a man of the other squadron is known and filed: RECORD, never a fault.

**S11 · 4 · A backup from another squadron.** D, MA. On 142 grade Recon and file an HL input for him inside his course; Export. Pick 149: Import, yes. Read his name, puck, grades, down days. Open + Add. Remove him; look for him in + Add. **EXPECTED** RECON with his puck and own grades; + Add offers 149's people only (D4900, the plan's condition 5). RECORD "No. of Down Days" (see FIND 2). Pick 142: nothing changed there. **Disproved by** his grades on a 149 man, or a 142 man offered.

**02 · 1,4 · J, 149.** Make a same-labelled course with local graded crew. In A's differently ordered 142 backup. Accept students. S switches between both, renames P at home, revisits both. **Expected** D4900/design, imported identity survives, local order first, newcomers last, home rename follows, + Add remains local. **Disproof** merged grades, foreign picker entry or changed 142 marks.

### W22. Another chart, course, squadron or sign-out while a box is up

**This row:** Answer each box also the way that would lose work, after the switch was tried. In 15, with an event form of two changed boxes open over an unsaved chart, two questions in turn are right: first "Discard what you typed?" (Keep editing, Discard), then, after Discard, the Tracker's own about the chart (Save them, Discard them, Stay) [D3413, D2592]; what he typed and discarded is rightly gone if he then stays [D3442]. A fault only if the same question comes twice.

**S12 · 1 · Another chart, course or squadron while a box is up.** D and P, MA. With each of + Add, Remove's question and Import's Replace and students questions up: try the Course, Syllabus and crew boxes, the squadron button and the tabs by touch, mouse, then Tab and Shift+Tab. Then the race: pick chart 2 and at once + Add → Recon; Remove, answer, then at once pick chart 2. **EXPECTED** behind the box nothing can be pressed; a pick lands on the chart on screen at its turn; Remove acts only on the chart its question named, else "This change could not be saved.". **Disproved by** a man added to, or marks taken off, the other chart. If no road opens under a box, say so and name the tests.

**14 · 1,4 · S, three questions independently.** Open + Add, Remove and Import's students question. Attempt Course, Syllabus, Schedules → 149 by pointer and keys, then reverse the order rapidly. Repeat via phone menu, badge, live bell and Logout. **Expected** D2395/design, covered controls inert or question closes, successful switch ends old work. **Disproof** late confirmation changes another destination or remaining import questions follow.

**15 · 4,5 · S, dirty X.** Move/add event → switch squadron, member view and Logout separately → Stay, Discard them, Save them. Repeat from an import between chart questions and with an event form containing two changes. **Expected** D129/D2395/D3413, only agreed work saved, no switch after refused save. **Disproof** lost draft on Stay, silent late save or duplicate question.

### W23. Undo and Redo round an add and a remove

**This row:** P and D.

**S21 · 1 · Undo and Redo round an add and a remove.** D and P. Grade Recon, grade Tally, + Add Zulu, Undo, Redo; Undo, + Add Talisman, Redo; remove Tally; Undo twice; Copy to… three men, remove one, Undo, Redo. **EXPECTED** Undo never adds or removes a man; it takes back Tally's then Recon's grade; a removed man's steps are gone; Copy to… is taken back from the others only (D372). RECORD if Redo stays lit after an add. **Disproved by** a grade on another man, or a man returning.

**25 · 1,3 · M.** Grade → add Q → Undo → Redo → copy lulls to several → remove one recipient → Undo/Redo via arrows and shortcuts → switch chart → sign out. **Expected** D372, membership stays, eligible surviving changes follow correct people, nothing crosses login. **Disproof** restored membership, wrong recipient or misleading Undo count.

### W24. The costs of the change: a new event last, a chart changed in its file, one code twice

**This row:** Three charts in one file: Replace it, Add as new with its students, Skip this one.

**S23 · 5 · The costs, as he meets them.** D, A142. (a) Edit chart layout, P and D: no Edit events, the tools close up. (b) + Acad `B1`, ✓ Save changes: last in Show All and Find. (c) Export one chart, open the file, change ten names and copy one event line twice, Import, Replace it: taken. Grade one twin. (d) Export again, Import. **EXPECTED** last in the order; both twins show the grade; other marks untouched (D4822, D132). RECORD what names the twice-used code, if anything (D4860 is the next job). **Disproved by** a refusal or a blank page.

**13 · 4,5 · M, X.** Grade and edit event details. Export charts only → remove one event in copy → In → Replace it → bring original back. Repeat Add as new with students, Skip, and Cancel students. **Expected** D122/D132, hidden marks return, new chart receives its own students, unrelated details remain. **Disproof** permanent wipe or marks on wrong copy.

**28 · 5 · A then M.** Export X → change several events in copy, repeat a code → Import → Replace it → grade one occurrence → reopen both. Try truncated file, wrong-shaped events, invalid names and malformed failures separately. **Expected** D4822, shared grade for duplicate code, app stays usable. **Disproof** crash, inaccessible navigation or divergent grades.

### W25. Odd names by the add buttons

**S24 · 5 · Odd names by the add buttons.** D, M142. Each of `__lines`, `constructor-1`, `A,B`, `A▸B`, `A|B`, `"`, `<b>`, `constructor`, a blank and 60 letters; then Connect, Edit poke-ball → Save untouched, Show All, Find, grade, ✓ Save changes, reload, Export, Import. **EXPECTED** drawn, linked and graded each time; `constructor` refused by "An event with that name already exists."; a blank adds nothing (the plan). **Disproved by** a chart with no lines, a blank page, or a link changed by an untouched Save.

**27 · 5 · M, layout.** Open both pencils, Edit chart layout, Show All, double-click event, phone sideways Tools. Try + Flight, + Acad, + Test, + Sim, + CFT/IAT/EPT with ordinary and odd codes including `A,B`, `A→B|C`, `__lines`, `constructor`. Save accepted events. **Expected** D4822, no Edit events window, safe refusal or usable addition last in order. **Disproof** blank page, damaged old chart or new event inserted earlier.

### W26. Bad files

**This row:** In S26 only the file of 150,000 prerequisites; its "looking only" half is carried by tests.

**S25 · 5,4 · Bad files.** D, M142, from his own export, by hand: not JSON; a loop; an event with no name; one student under two ids; two men under one id; names in place of students; a course listed twice. **EXPECTED** a plain sentence each, the Tracker as it was after a reload; the last four bring in no student ("The students could not be brought in." or the damaged-file words). A good chart beside bad students: the report names only the chart. **Disproved by** a part-saved student, or "students & marks restored".

**S26 · 5 · A chart that cannot be drawn.** D, A142. Pick a second chart as the way out. Import a file whose one event holds 150,000 prerequisites (the plan names it). **EXPECTED** an empty sheet, the bar there; another chart opens, marks and saves; Import over it, or delete, mends it. RECORD what its buttons do. The "looking only" hold has no known stored value that starts it: `trk-opening*.test.tsx` carry it, listed under `Not checked:`. **Disproved by** "Loading…" for ever.

**03 · 1,3,4 · A, built-in syllabus.** Pick and grade P. J deletes that built-in through its pencil and exports all charts. Import that chart catalogue into 142, decline students. Pick P on Y → Reorder syllabi → Restore. **Expected** D127/D132/design, hidden membership still identifies P. **Disproof** second enrolment or missing original grade.

**12 · 4 · A, edited download copies.** Separately supply bare names, one person under two enrolments, two people sharing one enrolment, marks without their chart, and a valid unfamiliar person identifier. In each, accept students. **Expected** D4900/D1015/design, ambiguous students refused, unknown person kept separately with plain original name and marks. **Disproof** partial reassignment, invented puck or lost spelling on Out.

### W27. Four people on one browser, who marked it, a member's import

**This row:** EXPECTED here wins over the text below: somebody new to the Tracker on that browser opens on his squadron's first course and the student last graded there, else the first (D376), so Ranger opening on the man Hunter graded last is right; each then picks another course, chart and student, signs out, comes back, and opens on his own. The last part in this order: Saber opens the Tracker on 142, picks 149, deletes a 149 man on Admin → Users (only his own squadron's page has Delete: D2625), then opens the Tracker: he is off his unfinished course there. Leave out the callsign "Unknown": known and filed.

**S27 · 1,3 · One browser, four people, reload.** A142 adds, grades, renames, archives; signs out. M142, MA, A149 in turn; then A142 again. **EXPECTED** each opens on his own last course, chart and student; member and admin differ only in the flex figures; 149 shows none of 142's men; Undo is empty after sign-in; names and grades equal after a reload (D376, D1014, D2395). MA deletes a 149 man while the Tracker holds 142, then picks 149: he is off his unfinished course there. **Disproved by** another's pick, or a wrong list.

**S28 · 1 · Who marked it.** D. M142 grades Recon; A142 renames M142 and Recon; Export; read the file. **EXPECTED** Recon's new callsign; the marker's name as it was (D1589, D4900). **Disproved by** either swapped.

**26 · 4 · M then A.** Gear → try Track flex and figures → Export → All/None → Students & courses on/off → manually untick syllabus → export → import differing settings. **Expected** D1014/D4670, selection remembers exceptions, member can transfer marks but cannot change flex, report says so. **Disproof** changed member settings or omitted chosen records.

## The report

Push to a new branch, `claude/cloud-walk-713-b` (never another; no pull request, never `main`): a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (what each script printed), your scripts and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names. Push what you have after every third row too, so nothing is lost if you are stopped.

The report, at most 2,500 words, its text your final message too: the commit, both bundles, the date the app showed, the browser versions, no model name, the `thinking=` line, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, what was seen, its deciding picture's file name.
2. Each fault: who, what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD; its script and picture.
3. Where you were stuck finding something.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen, the branch, and a last line "END: <done> of 13".
