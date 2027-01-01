# Walk order A: the Tracker's students, what a person sees (chat 713, 31 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app; the part under test is its Tracker, where a squadron follows its students through a course. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. **What matters:** is the right person, by the right name, in every place, at once? You do not decide whether the app may go live.

## The order

1. It is a walk, not a bug check of its own: change no app code, write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/walk-ledger.md`, `OUTSTANDING.md` or `.claude/plan-clearances/`, no file of 2026-12-30 or 31 in `raptor-port/docs/superpowers/` but this order, no test of the app and no git history. If a start hook pasted a handoff block into your context, do not use it, and say so.
2. **Two builds.** NEW is commit `c44379817f5973d372cedbf250ad1c2bab09c847`; BEFORE is `2fc5c4c75938a3498d6f6bb42f762bdc8640b98e`, the live app. In `raptor-port/`, for BEFORE first, then NEW: `git fetch origin <it>`, check it out, `npm run pc -- ci`, `npm run build`, and copy `dist` to a folder outside the checkout, `/tmp/walk/old` and `/tmp/walk/new`. Stay on NEW. Print `git rev-parse HEAD`, each bundle's name from its `index.html`, and `echo "thinking=${CLAUDE_EFFORT:-none}"`.
3. **Serve them** with `npx vite preview --outDir <folder> --port <p> --strictPort`, NEW on 4610, BEFORE on 4611, in the background; open `http://localhost:<p>/`. Every fault you find is tried on both and named NEW or OLD, where BEFORE can do it at all.
4. **The browsers.** Your scripts are files in `/tmp/walk/scripts`, run from `raptor-port/` as `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`; load the library with `createRequire(process.cwd() + '/package.json')('playwright')`; no encoded or `data:` loader. D = desktop: the installed Chrome (`executablePath: '/usr/bin/google-chrome'`), 1536 × 864, mouse and keys. P = phone: WebKit, 402 × 874, touch, mobile (with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset: `npx playwright install webkit`, then `npx playwright install-deps webkit`); a finger's drag or swipe is made in Chrome with touch, by `Input.dispatchTouchEvent`, for WebKit's driver cannot. Close every browser from inside its script, never `kill -9`. Watch the console's errors, page errors and failed requests throughout.
5. **The clock** at UTC+08:00: `timezoneId: 'Etc/GMT-8'`. Print the date the app shows.
6. **One tab, one saved world a scenario:** a fresh browser context, the plain address (never `?fresh=1`, which keeps nothing), people signing out and in in the same tab.
7. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Make each script finish in about a minute, at most 4 browsers at once.
8. Before your first script read `raptor-port/docs/walk-scripts.md` §3 to §7. Do the plain-user round first, finding your own way; only after it may read `raptor-port/docs/find-your-way.md` §The Tracker, §Quals and §Admin (new since the live app: "Add a student to a course", "Change the callsign a student shows"). Code: only to find a control's id. A result is never read from the code.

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

### W0. The plain-user round, P then the same on D

No guide yet. Sign in as the member.
1. Tracker; read whose chart it is. Info. + Add, Cancel. + Add: set Course start to last Monday, tap Talisman. + Add: search "wil", Enter.
2. Flow chart. For Talisman: five events over a week (three DCO, one DPCO, one Fail +, then DCO), changing "Done on". Two for Wildcard. One wrong; Undo; Redo.
3. Info: read every card aloud against what was pressed. Open and close Failures, Down days, + Set lull period (set one), Copy to…, Legend, Show All, ⓘ, Find, the flex gear, ^ and back.
4. Reorder: Wildcard to first; Save. Look again at balls, big ball, crew box.
5. ✕ on Tally: Cancel; ✕ again, OK.
6. File → Export…, Students & courses, Export; read the message. File → Import that file: answer each question; read the report.
7. Then look at Quals (nothing changed), the change history's Everything, the top bar's Undo hover, Show All for each man; sign out, in, reload.

Then, from the second designer:
- **0–5 minutes.** M signs in, opens Tracker, explores both pencils, creates a course, chooses a syllabus, adds three real students with Monday starts. Opens and closes the picker and calendar twice.
- **5–15.** Find each week's events, clear Find, select Crew, record grades and failures on different days, correct one, inspect details, close and reopen. Try Legend, gear, bar hide/reveal, zoom and chart navigation.
- **15–22.** Read every Info card, open breakdown and Failures, change pace, targets and a lull, copy it. Open Show All, filter, edit, Cancel, reopen, Save. Check the resulting ball and names.
- **22–30.** Reorder, Cancel, reorder and save. Remove one man after cancelling once. Export, bring the backup back, inspect the report, revisit Crew, all charts, Info, Show All and Quals. Reload and compare a second download.

At every opening use every available close route, including ✕, Cancel, Escape, surround, repeated opener and navigation. Check the first press after closing, twice.

Say what was hard to find.

### W3. + Add, every way in and out

**This row:** A double tap: say what the second tap pressed, with a picture 0.1 s after it and one a second later. Every way of closing: Cancel, Escape, a tap outside; the window has no ✕ of its own, the one in the search box only empties it. A search that finds nobody says "No aircrew on the roster match “…”." with the words searched.

**S15 · 1 · + Add, every way.** P and D, M142. Search "rec" + Enter; search "zzyx" + Enter; search "o", several left, + Enter; clear with ✕; tap a name twice fast; hold Enter; Cancel; Escape; a tap outside. Pick a man already on the chart. Set Course start first, and pick another day. **EXPECTED** no typed box, no OK; "No aircrew on the roster match “zzyx”."; only a lone name is added by Enter; a man already there is only shown, his start unchanged (D4901, D1003). Picture after the double tap: nothing under it pressed. **Disproved by** a doubled man, a ✕ or Reorder pressed by the second tap, or a man added by a search.

**18 · 1,2 · M, empty X.** + Add → calendar → search zero, multiple, one → Enter each → Cancel/Escape/surround → reopen → tap. Repeat existing P and empty aircrew squadron. **Expected** D4901, no typing route or OK, only unique Enter adds, duplicate selects, exact empty messages as drawn. **Disproof** fabricated student, reset start or missing explanation.

### W4. Nobody to offer, a new squadron

**This row:** With no aircrew to offer, + Add opens no window but the plain message box: "There are no aircrew on the squadron roster. An admin can add them on Admin → Users." (D4901). Whatever the Undo of adding the squadron says: RECORD it word for word.

**S16 · 1 · Nobody to offer.** MA: Admin, add squadron 150, pick it; Tracker; + Add course; + Add. Then add only a Personnel person; + Add again; then a pilot. **EXPECTED** the message, no window, twice; then the window with one name (D4901, the `empty-new` drawing). Then the Undo of adding 150. RECORD exactly what it says. **Disproved by** an empty picker, or 150 taken back with his work and nothing said.

**16 · 1,4 · S/J.** Create third squadron through Admin → Squadrons → New squadron. Give Plan, open Tracker, save first work, return home → Undo creation. Compare Plan, View and member view, then J's own sign-in. **Expected** D4249/D2252/D2381, work protects squadron, View has no Tracker, choices separate. **Disproof** erased work or exposed foreign Tracker.

### W7. Archive, a callsign changed on the archived row, Restore, Restore as

**This row:** Also: on Quals, one Undo after the archive: RECORD what it does and what the Tracker shows (an archive itself is not undone, and the grey button says why).

**S6 · 3 · Archive, Restore, Restore as.** D and P, A142. Recon on 26ABSG (unfinished) and on Mini (finished). Archive him. Read every place. As M142, grade him. Admin → Users, Archived: "Save name" to Raven; read again; Restore as "Recon". **EXPECTED** he stays on both; "archived" everywhere, "arch" in the closed box; markable; Raven shows with the word; after Restore no word anywhere (D4592, D4610, D295). + Add offers him only once restored. **Disproved by** a place with no word, a word left, or a changed record.

**06 · 1,3 · A, same F/R preparation.** Archive P instead → inspect both courses → rename on Archived → Save → Restore with today. Repeat with Q holding P's former name, attempt taken Restore then Restore as a free name. **Expected** D286/D295/D4592, all work retained, collision refused, status clears only on restoration. **Disproof** silent rename, dropped course or duplicate identity.

### W8. Delete, finished and unfinished, with him on screen

**This row:** What the Delete question itself says, or leaves out, about the Tracker is known: RECORD, never a fault.

**S7 · 3 · Delete, finished and unfinished.** D, A142, with Recon the man on screen and the Tracker visited. Recon: Mini finished; 26ABSG part graded; a third course on an empty new syllabus. Also delete a fourth course he is unfinished on, before deleting him. Delete him. Read all; Restore the fourth course. **EXPECTED** only Mini keeps him, "deleted" / "del", record whole; off 26ABSG, the empty chart and the restored course; the next man on screen, chart and crew box agreeing (D4591, D981). Reload: same. **Disproved by** his name left on an unfinished list, or a blank crew box.

**04 · 1,3,4 · A, F and R.** On F finish X and Y with DCO, DPCO, Marginal and N.A., including an earlier failure. On R finish X but leave Y outstanding. Pick P on Z too. Out → Users → P → Delete → inspect → confirm. **Expected** D4591/D4611, F retained, R removed across charts, unstarted Z removed. Warning should name losses and archiving. **Disproof** wrong survivor, lost finished history or generic warning.

### W9. A callsign changed with the Tracker already open

**This row:** Read every place in "Every place that shows him" below, one by one.

**S4 · 1 · A callsign changed with the Tracker already open.** D and P, A142. Tracker visited, Recon picked, one mark just given (Undo lit). Quals: rename; Undo there; Redo there; back to the Tracker each time without a reload. **EXPECTED** every place of §1's first list, the Undo hover too, says the new callsign, capitals except the puck; Undo in the Tracker takes back his mark; on Quals, Undo and Redo move the name both ways. **Disproved by** one place with the old name.

**08 · 1,4 · A, Tracker already visited.** Pick P on X only → Out → Quals rename → return immediately → pick P on Y and F → Out → exchange P/Q callsigns using a temporary free name → In both backups. **Expected** D4900/D1589, all course labels follow current people, historical graders stay. **Disproof** old name after idle/reload or matching by name.

### W10. Crew order itself

**This row:** Reorder pressed twice, quick. The phone with a finger on the grip, made with Chromium's real touches.

**S14 · 1 · Crew order itself.** P (finger on ⠿) and D (mouse), M142. Six students, two sharing a callsign, one archived. Drag, ▲▼, A–Z, Cancel, Save. **EXPECTED** A–Z by callsign alone; Cancel changes nothing; card, crew box, big ball and every ball agree; same after sign-out and in. **Disproved by** the archived man sorted by his word, or the lit wedge on another man.

**20 · 1–3 · M, twelve crew.** Reorder → drag grip slowly then flick to edge → arrows → Cancel → repeat → A–Z → Save order. Tap another wedge and failure tick, then selected wedge and centre. **Expected** D922/D924/Tracker contract, order matches numbers and clockwise slices, cyan follows selection, first different slice selects without opening. **Disproof** wrong student graded or unintended movement.

### W11. A window open on a man who then leaves

**This row:** EXPECTED here is newer than the text below: his row goes at once, the rest keep the order set, Save order works; Failures, Down days, the lull calendar and Copy to… shut when they are about him, and he loses his tick in another's Copy to…. Do it for each of the five windows. Then the same with a man archived, and restored, behind the window: nothing shuts, the word comes and goes.

**S13 · 1 · Crew order with people changing behind it.** D, A142. Reorder open, two Recons in it. By the keys (Shift+Tab to the top bar) go to Admin → Users; rename one, archive another, Delete a third who is unfinished; return; read; Save order. **EXPECTED** each row a live name with its word; no row for the man who left; the saved order is the one shown; every ball's wedge and grade follows its man. **Disproved by** a row with a number and no name (FIND 1), or grades that changed hands. Repeat with Failures and Copy to… open on the man deleted.

### W12. The date does it

**This row:** Set the app's day by the browser's clock before the page opens and leave it running; to pass midnight, move the clock on (`page.clock`), never write to the store. RECORD whether a man still to arrive is offered in + Add.

**S29 · 3 · The date does it.** D, A142. Leave War: post Recon out Overseas tomorrow and Tally with Delete tomorrow, both on unfinished 26ABSG and finished Mini. Clock past midnight with the Tracker open, Failures or Crew order up; then a reload. **EXPECTED** Recon "archived", on both; Tally off 26ABSG, "deleted" on Mini; + Add offers neither (D4592, D1105, D4591). Undo post out for Recon: the word goes. RECORD when it shows without a press. **Disproved by** no word after a reload.

**09 · 1,3 · A, Leave War.** Open day → posting → Overseas Sqn → future date → Post out. Change date, undo posting, repeat through drag sheet. Run Overseas, Delete and SANS separately across midnight, both with Tracker previously opened and before first opening. **Expected** D4591–92/D283, correct outcome at effective date and bell landing. **Disproof** early disappearance, retained unfinished deleted entry or SANS mistaken for archive.

**10 · 1,3 · A, Users.** Add future arrival, suspend and enable another, arrange a last-admin posting that must wait. Compare Users counts, dated crew lists and Tracker + Add before/after dates and replacement admin. **Expected** D2328/D3081, dated planning excludes absent men. For Tracker's undated picker **RECORD exactly what it says**. **Disproof** suspension alone destroys grades or blocked posting partly deletes a person.

### W13. CAT, seat, SANS

**This row:** D only.

**S20 · 1 · CAT, seat, SANS.** D, A142. Recon on a course. Quals: CAT to C, seat to WSO, SANS on; back each time; then Undo on Quals. **EXPECTED** the puck changes at once, his record does not (D4901). **Disproved by** an old CAT until a reload.

### W14. The figures follow the man

**This row:** With an archived man and a deleted, finished man among them.

**S22 · 1 · The figures follow the man.** D, Recon and Tally with different pace, dates A and B, lulls, course starts, down days (Inputs: an HL cut by an upchit) and failures; reorder; switch between them by crew box and by a tap on a wedge. Copy Recon's lulls to Tally. **EXPECTED** every card, Show All, the yellow rings and Down days show the picked man only. **Disproved by** one figure of the other.

**21 · 1,3 · M, namesakes.** Give each different pace, targets A/B and starts. Set lull → choose two dates → edit → Copy to → one, then all → Copy → remove → confirm. Check each on Y. **Expected** D372/design, course-wide values follow person, copy names and replacement targets unambiguous. **Disproof** wrong projection, copied source altered or status absent.

**22 · 1,3 · A, Inputs.** File overlapping medical entries including ATT B and partial days. Change dates, finish one early, remove, Undo. Return → down-days number → breakdown → change start. **Expected** D1002–03, counted inputs and dates follow P since start, no typed override. **Disproof** Q's days, future days or stale total.

**23 · 1,3 · M.** Record two failures → Failures title → correct date → N.A. → regrade → correct Done on → inspect Show All, Overall, Next, Plannable, Currency and details. Try future and partial dates. **Expected** D370/D374/D377/D979, hidden failures recover, no extra attempt, totals and dates agree. **Disproof** lost history or wrong man's readings.

## The report

Push to a new branch, `claude/cloud-walk-713-a` (never another; no pull request, never `main`): a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (what each script printed), your scripts and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names. Push what you have after every third row too, so nothing is lost if you are stopped.

The report, at most 2,500 words, its text your final message too: the commit, both bundles, the date the app showed, the browser versions, no model name, the `thinking=` line, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, what was seen, its deciding picture's file name.
2. Each fault: who, what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD; its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen, the branch, and a last line "END: <done> of 11".
