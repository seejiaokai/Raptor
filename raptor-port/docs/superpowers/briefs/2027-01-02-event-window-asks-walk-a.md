# Walk order a: the Leave War's event window, parts 1 and 2: one change asks, and a holiday changed closes it (job EVENT-WINDOW-ASKS)

You are one walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Thinking level high throughout. 10 scenarios, about 65 minutes. Two other walkers have other parts.

## What changed, and the promise you judge by

On the **Leave War** page an admin taps an Event cell above the names, and the **event window** opens: Presets (PH, Off day, No Leave, SC, Other…), Name, On grid (its short letters), Kind under "Other…", "This day" or "A range" with a calendar, "One merged bar" or "Repeat each day", and at its foot **Move…**, **Save**, **Delete**. The same public holidays and Off days stand in the **Calendar** window's **Holidays** list, opened from the gear of Inputs, of SANS or of the Leave War.

1. **One change asks.** The event window asks "Discard what you typed?" before it closes with even one change not saved, a change of capitals included. Untouched, or put back as it was, it closes without asking. Its "Edit presets" still asks only from two boxes of its ＋ row [D4992]. Every way out that would lose the change asks: ✕, Escape, a press outside, Undo, Redo, Logout, another squadron, another leave period, the member view [D3413; that all of them count: D4992, reading]. Letters or a kind the app fills in by itself are no change of his [D3613, D4992, reading].
2. **A holiday changed closes it.** When he adds, changes or deletes a holiday of the leave period on screen in the Calendar window, or brings holidays in by "Import sheet", the open event window closes by itself. If anything in it is not saved, "Discard what you typed?" comes first, **before the holiday changes**: "Keep editing" leaves the holiday and his typing as they were [D4991]. A holiday moved from one leave period to another counts for both; a save that is refused or changes nothing, and a sheet only looked at, close nothing [D4991, reading].
3. **"Move…" with something not saved asks first** [D4993, D4994]: **Save and move** saves, then he picks the day; **Discard and move** drops the changes, then he picks; **Keep editing** goes back. A refused save moves nothing: the window stays open and says why. No "Save and move" where the change makes a word repeated on several days. Nothing changed, no question. Undo takes two presses, the move first, then the changes. The grey line names what is not saved.
4. **His own Undo or Redo of an event, an Event row or a preset** of the period on screen closes the event window, the question first where something is not saved; an Undo of something else, such as a leave bid, leaves it open with what he typed [D4990, D4992].
5. **The question itself:** only "Discard", "Keep editing" or Escape (the same as Keep editing) answers "Discard what you typed?"; a press beside it does nothing [D4942]. Every other question card, the one at "Move…" too, goes at a press beside it, as its safe answer, and presses nothing else [D3225, D3286]. While a mouse button or a finger is held down, Escape or Enter brings up no "Discard what you typed?"; let go, press again, and it comes [D4980].

**A number in brackets is the ruling behind a line.** "reading" means: how the builders read that ruling, not yet told to the owner. Judge it PASS or FAIL like the rest, and list it under "For the owner" with its picture. "[promise]" means: no ruling, only what the build's cleared plan says it does; the same.

**Three things go to the owner: RECORD them wherever you meet them, never PASS or FAIL.** (i) Which control holds the keys after "Keep editing" where the Calendar stands over the event window on the Leave War. (ii) "Delete" in the event window with something not saved: what it asks, if anything. (iii) One day given the very name of the days beside it: whether "Save and move" shows, and what moves.

**Faults the owner found that earlier walks had missed; look for their kind:** a press with nothing to say it did anything; a window or a list coming up over the one he is in; a page left and come back to that shows the old thing for a moment; a question answered once and never raised a second time; a door nobody tried; a press that answers yes and changes nothing; two things of one name, where the press takes the wrong one; a count or a sentence that says one thing while the list holds another; something kept after the thing it belonged to had gone; a sentence that tells a person to do what is not on the screen in front of them.

## The order

1. A live walk, not a bug check of its own. Change no code, write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper.
2. `git fetch origin 477beffa4528239f0705d3fadf80a7198d2160c0`, check it out, and print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`; print the bundle's name from `dist/index.html`. Copy `dist` to `/tmp/walk/dist`.
3. **The browsers.** Computer: the installed one, `/usr/bin/google-chrome`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. If the machine's rules refuse that, do not work round it: set `EV_PHONE=chrome` (the phone then runs in Chrome with a touch screen), and say so in the report's first lines.
4. **The driver stands at the foot of this order, tried by the host on this very app.** Take it out by script, never by retyping: save this order to `/tmp/walk/order.md` (the same `git show` that gave it to you), then `sed -n '/^\/\/ DRIVER BEGINS/,/^\/\/ DRIVER ENDS/p' /tmp/walk/order.md > /tmp/walk/scripts/ev-lib.mjs` (its first line must be `// DRIVER BEGINS`). Your scripts are files beside it, written with the file tool, never inline or encoded. Run each from `raptor-port/`:
   `EV_DIST=/tmp/walk/dist EV_PICS=/tmp/walk/pics EV_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs /tmp/walk/scripts/<yours>.mjs`
   The driver serves the build inside the browser (no server, no port), closes every browser, and keeps the clock: UTC+08:00, **Wed 15 Jul 2026, 10:00**, left running. Print the date the app itself shows, once.
5. **Blind:** open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/superpowers/`, `raptor-port/docs/mock/` or `.claude/plan-clearances/` (this order aside), no git history. If a start hook pasted a handoff block into your context, do not use it, and say so. **The plain round comes first and finds its own way: for it, read no list of controls, neither the one below nor a guide.** After it read `raptor-port/docs/walk-scripts.md` §3 to §7 and, in `raptor-port/docs/find-your-way.md`, §Before any route and the part of the page you are on. No route was added for this job.
6. **Fit, wrapping, an exact look** are judged on another machine: write NOT DONE for that part. Whether a control can be reached, whether a line is in sight or covered, and whether a control moved (1 px or more, measured) are yours.
7. Save and push after every second scenario: to the branch this session was given or, if none, to a new branch `claude/cloud-walk-735-event-a` (a second try adds `-2`), never the job's own, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (what your scripts printed; git leaves `.log` files out), your scripts, and EVERY picture, never cropped. Push nothing else. **The repository is public:** before each push look through them for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names.
8. One wait in a step, 4 minutes at most, then a look. Keep each script under two minutes, at most 3 browsers at once (the driver's `run` does it); a longer run goes in the background. Never `kill -9`.

## Who is who (all demo)

**Saber** signs in as `ad`: 142's master admin. **Ranger** as `us`: 142's member. The driver types the passwords; never print one. **Cinder** (member; hidden id `ammo`) and **Blade** (member; `slash`) have no sign-in. "Camp", "Visit", "Fair", "Fest", "Trip" are names of events. 1 Jan, 17 and 18 Feb, 9 Aug and 25 Dec are the demo's own public holidays: never change those, make your own.

## The sizes, and the set-ups (each pressed by the host on 2 Jan, and it worked)

- **P** = a phone, 402 × 874, touch. **D** = a computer, 1536 × 864, a mouse. **L** = a computer with a touch screen, the same size. **F** = the phone in Chrome, for fast double taps.
- **On D a see-through shade lies over the whole page while the event window is open**, the top bar too: every press outside lands on it. So with a mouse alone the event window cannot be left open behind another page, nor the Calendar be used over it. On P and L the page behind stays in reach: the top bar's Undo, ☰, VIEW, the grid. That is why the holiday scenarios run on P and L.
- **CAMP** (`k.camp()`): Leave War, **JUL**, the empty Event 1 cell of Tue 14 Jul, **Other…**, "Camp", Off day, **Save**. Opened by its cell, then **Edit** in the small box (`k.open(14)`).
- **AWAY** (`k.away(change)`, P and L): with CAMP made, a meeting for Blade filed on Inputs (List, **+ Input**, Person, Type Meeting, Title, 16 Jul, **Add**); back to the Leave War, Camp opened, your change made (left out: "camp" for "Camp"; `null`: none), the top bar's **Undo**. The meeting goes, the **Inputs** page shows, and the event window stays open behind it.
- **HOLIDAYS** (`k.holidays()`): Inputs' gear, **Calendar…**, on a phone the **Holidays** tab. A line of the list opens its form (`k.hol('2026-07-14')`); **+ Add** a new one (`hol-add`).
- **In a holiday form with one day picked, a press on a later day makes a run; the same day pressed again then stands alone.** So "to 15 Jul alone" is 15 pressed twice. In a new form one press is one day.
- **A public holiday put on a day that has work filed opens its OIL list by itself** [D783]: **Later**, unless the scenario is about it. An Off day opens none.

## How to walk

- **A world is a fresh browser on real storage; each scenario, each size and each lettered case begins in a fresh one** unless it says "then". A world costs about 20 seconds: run three at once.
- **Press, never plant.** No writing to storage, no calling the app's code, no forced state (the one stand-in is `keysUp`, where a scenario names it). Reading the page is fine. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Press as a person does.** `k.press` proves that the control is in sight with nothing over it, and says in the log when it first had to bring it into sight: read those lines. `k.poke` presses a place whatever lies there, for a press "beside". Never a forced click.
- **After a press that matters, two pictures:** within 0.1 s, the pointer left where it is, and settled (`k.press(sel, ms, 'name')` takes both). Look at both. A step with no picture did not happen. Open the deciding ones; what you write comes from the picture, not from the log.
- **After every press ask: what told the person it happened, and is anything out of sight?** Read every sentence twice: are the words right, and would the one reading it know what to do on that screen?
- **Saved** is claimed only after a reload (`k.reload()`), at the end of a scenario. A reload or a sign-in empties the Undo list: as meant.
- A passing note lasts seconds: read it at once (`k.note()`).
- **EXPECTED** is PASS or FAIL as a person sees it. Words in "quotation marks" must stand exactly so. **RECORD** means the exact words and what happened, never PASS or FAIL; if a recorded thing saves what nobody pressed for, loses typing or blocks a person, say so as a lead.
- **Before a FAIL:** what does the world hold, what was pressed, what did the box read? Then a second time in a fresh world: say "twice" or "once of two".
- Three failed tries at one gesture: NOT DONE, and go on. Log every page error with the press before it (the driver does).
- **Leave the script when something looks wrong,** or when you think of a road nobody wrote down; about a fifth of your time, each in a fresh world, under "My own roads".
- If time runs out, stop at a finished scenario; the rest is NOT DONE.

## Not findings

- On a phone, an untouched event window closed by a press on a control of the page behind it: the press closes the window and does nothing else. As on the live app.
- Older than this change, and filed: a bar opened, "This day" lit and saved, the other days going; a one-day event given other dates staying on its old day too; a bar opened by a tap on a later day showing its first day; Undo of a Move said as "the war’s dates or name"; a second quick press on a holiday form's Save putting the Calendar in front of the OIL list just opened, and on "Save and add another" putting red words where "Saved: …" stood; a quick tap where the window stood just after an Undo closed it opening a leave window; a holiday saved in another year than the list shows saying nothing; a PH repeated on several days saved unchanged in the Holidays form becoming one bar; two days of one name shown as one line; a tap on an event within a third of a second of a month pressed showing no small box; the Kind already lit pressed again turning to Note; the note after Undo covering the window's foot for about 2.5 s; "Edit presets": a name typed, then that same row's own kind or ✕ pressed, the press lost; on an upright phone the head "EVENT 1" on two lines with dates picked.
- Ruled, or left as it is: a quick second tap on the Events list's ✕ opening the bell [D1984]; a quick THIRD press on "Keep editing" [D4942]; the window dragged below the screen [D4749]; words over the lowest dates until a swipe [D4747].
- A problem that lives only in data already stored. Two people, two devices or two live tabs at once: nobody can today. Words for screen readers.

## Your scenarios, in this order

**a10. A plain user's round, no guide, no list of controls** · Saber · P, then D · about 20 minutes together
- **The tasks:** keep the squadron's 2026 holidays from the **Inputs** page. Find where they are. Add a public holiday and an Off day in July; change one; delete one; export the sheet, put two more days in it, bring it in, cancel once, then add. Look at the same days on the Leave War's grid, in its Events list, on the Inputs calendar and on the SANS calendar. Open one from the grid, change a thing, change your mind half way; then once more and save. Undo twice, Redo once. Leave each window once by its ✕, once by Cancel or ‹, once by Escape and once by a press outside, with something typed and with nothing. Sign out, reload, sign in, look again.
- **Write after each press what told you it happened,** each moment you were unsure whether something was saved, and each thing you had to hunt for.
- **EXPECTED:** the grid, the Events list and the Holidays list tell one story throughout [D638]; nothing typed in the event window itself is lost without a question [D4992]; the holiday form asks at its ✕, Escape and its other ways out only from two boxes changed, one alone going quietly [D3349, D3613], and a **Cancel**, the form's or the sheet's, never asks [D3413]; nothing goes that you did not take away.
- **PICTURES:** each page after the reload; anything that surprised you.

**a1. A holiday changed from Inputs, one change waiting in the event window** · Saber · P (WebKit), then L
- **Presses:** (a) AWAY, HOLIDAYS, Camp's line, to 15 Jul alone, **Save**. **Keep editing**. Look: the holiday list, the form, and the calendars behind. **Save**, Escape. **Save**, **Discard**. Wait 3 s. Leave War (☰ or the top bar), the first picture within 0.1 s. Open the event. Then **Undo** once. Reload.
 (b) AWAY, HOLIDAYS, **+ Add**, Off day, "Fair", 21 Jul, **Save**, **Keep editing**, **Save**, **Discard**. Again as a Public holiday.
 (c) "Fair", an Off day on 21 Jul, made first; AWAY; its line: change one thing alone, **Save**, **Discard**: its name; its On grid letters; its kind; its dates to 22 Jul. A fresh world each.
 (d) "Fair" on 21 Jul on Event 1, another "Fair", Public holiday, on 21 Jul on Event 2, and a "Fair" on 20 Jul 27; AWAY; the 2026 Off day's line, **Delete**, **Keep editing**; **Delete**, **Discard**. Undo once.
 (e) The Leave War never written to before: no Camp; file the meeting, then the empty Event 1 cell of 14 Jul, "Trip" typed and NOT saved, Undo; HOLIDAYS, **+ Add**, Off day, "Fair", 21 Jul, **Save**, **Discard**. Undo, Redo.
- **EXPECTED:** the question comes at the button pressed, before anything is written: "Discard what you typed?" and under it "Leave War event: Camp, 14 Jul" ((e): "New Leave War event, 14 Jul"), never the name he typed [D4991; the name: promise]. After Keep editing and after Escape: the holiday stands as it was, in the list and on the calendars, the form and the event's typing are as he left them, the page shown has not moved [D4991]. After Discard: the holiday is changed, the event window is gone, and the Leave War's first picture shows no old window [D4991]. One Undo takes back the holiday alone [D4991]. (c) each of the four asks once. (d) the chosen "Fair" alone goes, and one Undo brings it alone back.
- **RECORD:** which control has the keys after Keep editing on Inputs.
- **DISPROVED BY:** a question after the writing; a page that jumped; the typed "camp" saved; two Undo steps; the other "Fair" touched; an old window on the first picture.
- **PICTURES:** the question; after Keep editing; the Leave War's first 0.1 s; the event opened again; (d) both lists.

**a2. The event window untouched: no question** · Saber · P
- **Presses:** (a) AWAY with no change (`k.away(null)`), HOLIDAYS, **+ Add**, Off day, "Fair", 21 Jul, **Save and add another**; "Visit", 22 Jul, **Save**. Leave War. (b) AWAY with "camp" typed and "Camp" typed back; the same first save. (c) AWAY with "camp"; **Save and add another**, **Discard**; fill "Visit", 22 Jul, **Save and add another**; then Undo, Redo from Inputs.
- **EXPECTED:** (a), (b) no question at all; both holidays saved; the event window gone [D4991, D4992]. (c) asked at the first only; the form stays in front, emptied, the kind kept, "Saved: Fair, Tue 21 Jul." said; the second asks nothing [D4991; promise].
- **RECORD:** (c) what the form says after the Undo and after the Redo.
- **DISPROVED BY:** any question in (a) or (b); the form closing at the first save; the first holiday saved twice.
- **PICTURES:** after each save; the Leave War at the end.

**a3. The Calendar in front, on the Leave War and by its other doors** · Saber · P, then L
- **Presses:** (a) CAMP; the meeting filed; the Leave War's gear, **Events…**, Camp's **pencil**, "camp"; Undo; HOLIDAYS; then ☰ or the top bar, **Leave War**, the Calendar still up. **+ Add**, Off day, "Visit", 21 Jul, **Save and add another**. **Keep editing**. Again, **Discard**. Look at what stands in front. Fill "Fair", 22 Jul, **Save and add another**. Escape once; the Calendar's ✕.
 (b) The same, the event window untouched, and plain **Save**.
 (c) The same with the Calendar reached from the **SANS** tab's gear, and once from a **SANS day's** "Calendar…"; on those two only the first save and **Discard**.
 (d) As (a) up to the Calendar in front on the Leave War; then the top bar's **Undo** (the step is Camp itself), **Discard**.
 (e) L: as (a), then a press on the event window where it shows beside the Calendar, to bring it in front; then the Calendar in front again by its title; **Save**.
- **EXPECTED:** in (d), where the question comes from the top bar's Undo and no holiday is being saved, it names "Event 1", and after Discard Camp is taken back and the Calendar stays in front [D4990; promise]. In (a), (c) and (e) the question names "Leave War event: Camp, 14 Jul" here too, though the Leave War is the page shown [promise]. After Discard the holiday is saved, the event window is gone, and the holiday form or the Calendar he is in stays in front: neither the event window nor the Events list comes up over it [D4991; promise]. The second save asks nothing. Escape closes the form he sees, nothing unseen [promise].
- **RECORD:** the keys after Keep editing (the first of the three). What stands on the page once the Calendar is closed: the Events list?
- **DISPROVED BY:** a list or a window over the form; a press that lands on what he cannot see.
- **PICTURES:** the question; after Discard, at once and settled; after the Calendar is closed.

**a4. A holiday kept for a year that has no leave period** · Saber · P; (a) on L too
- **Presses:** (a) AWAY, HOLIDAYS, Camp's line, to 4 Jan 2028 alone (pressed twice), **Save**: read what it says; **Create the 2028 leave period**. **Keep editing**. Wait 3 s. Undo, then Redo (the period goes and comes). **Save**, **Discard**.
 (b) The same, and **Discard** at once.
 (c) First VIEW, **+ New period**, a name, 1 Jan to 31 Mar 28, **Create**; VIEW back to JAN - DEC 26. Then AWAY, Camp's line to 3 Apr 2028 alone, **Save**, **Add a leave period for 1 Apr – 31 Dec…**, **Create**, **Keep editing**; **Create**, **Discard**.
 (d) As (a) up to the waiting; change the name in the form; is **Create the 2028 leave period** still offered? Close the form with its **Cancel**, and make the period another way, if the Holidays list of 2028 offers one (`hol-create-year`).
- **EXPECTED:** (a) one question, at the moment the year is made, naming "Leave War event: Camp, 14 Jul" [D4991]. After Keep editing: the 2028 period stays, Camp is still on 14 Jul, both the form and the event's typing stand; nothing saves itself, not after the 3 s, not at the Redo [D4991; "never again by itself": promise]; **Save** asks afresh. After Discard: Camp is on 4 Jan 2028, 14 Jul is empty, the event window is gone. (c) one question only, at **Create**; after Keep editing no new period and everything as typed [D3413]; after Discard the period is made and on screen and the holiday saves itself with no second question [promise].
- **RECORD:** (a) does anything tell him, after Keep editing, that the holiday no longer waits? (c) what the question calls the event. (d) what happens: is anything saved that he did not press Save for?
- **DISPROVED BY:** a holiday saved or moved unasked; two questions; the holiday lost; the old window back.
- **PICTURES:** the waiting words; the question; after Keep editing; the end of (a) and (c) with VIEW on 2028.

**a5. A sheet brought in** · Saber · P; (c) on L too
- **The sheet** (a file you write; `From,To,Name,Kind,On grid`, dates as 2026-07-20, kinds `PH` or `Off day`): an Off day "Visit" 21 Jul 26; a PH "Fest" 22 Jul 26; an Off day "Fest" 6 Jan 27.
- **Presses:** (a) AWAY, HOLIDAYS, **Export sheet**: open the file and read it. **Import sheet**, your sheet; turn the year › and ‹; **Cancel**. (b) AWAY, the sheet, **Add 3 holidays**, **Keep editing**; **Add** again, Escape. (c) **Add**, **Discard**. Undo once, Redo once. (d) A sheet with the 2027 row alone: **Add**. (e) The first sheet plus a row given twice, a row that cannot be read (`2026-13-40`) and Camp's own day: read the counts. Then, the sheet still up, **+ Add** "Fest", Off day, 6 Jan 27, **Save**; then **Add** on the sheet. **Add** again. (f) A sheet whose every row is there already.
- **EXPECTED:** (a) the exported sheet holds the year's public holidays and Off days, Camp among them, and nothing else [D1501]; nothing asked, nothing closed, the event's typing kept [D4991, reading]. (b) the question names the event; the sheet's list stands as it was, nothing added [D4991]. (c) all three in, as one Undo step [D1501], the event window gone. (d) nothing asked, the event window still there with "camp" [D4991, reading]. (e) saving "Fest" in 2027 asks nothing; **Add** then stops, says the holidays changed, and asks nothing; the next **Add** asks. (f) nothing can be added.
- **RECORD:** each count and each sentence, exactly; (c) what tells him of the one in 2027; the OIL list, if the PH opens one.
- **DISPROVED BY:** a part of the sheet saved; a holiday twice; a question at a look.
- **PICTURES:** the list read in; the question; after Discard; (e) the stop.

**a6. What is not of this leave period, and what is refused** · Saber · P
- **Presses, each from AWAY with "camp", in HOLIDAYS:** (a) year 2027: an Off day "Fest" 6 Jan 27 added; its name changed; deleted. (b) "Fest" of 6 Jan 27 moved to 23 Jul 26; then, in a fresh world, "Fair" of 21 Jul 26 moved to 6 Jan 27. (c) VIEW on JAN - DEC 27 with an event of 12 Jan 27 open and changed (its own AWAY): "Fair" of 2026 renamed; then "Fair" moved to 2027.
 (d) **+ Add**, **Save** with no day picked; On grid "#"; 30 Dec 26 to 2 Jan 27; 21 Jul with both Event rows used that day (make two Off days there first). (e) "Fair" opened, **Save** with nothing changed; the same with a bar over 21 to 23 Jul. (f) PH repeated on 20 to 22 Jul by the event window ("Repeat each day"), opened in the list, **Save** with nothing changed. (g) One Event row free on 21 Jul: a sheet with two different holidays on 21 Jul, **Add**, **Discard** if asked.
- **EXPECTED:** (a) nothing asked, the event window still open with "camp" [D4991, reading]. (b) both ask; after Discard the window is gone [D4991, reading]. (c) the first asks nothing, the second asks [D4991, reading]. (d) each says why, asks nothing, and the form and the event's typing stay [D4991, reading]. (e) the form closes, nothing asked, the Undo arrow names the same step as before [D4991, reading].
- **RECORD:** (d) the exact words. (f) whether it asks, and what the days become. (g) everything: what is asked, said, added.
- **DISPROVED BY:** the question, then a refusal; a question for the other year; a window that stayed after a change of its own period.
- **PICTURES:** each refusal; (b) the question and the end; (g) the end.

**a7. Every way out, one change made** · Saber · P, then D; (c) also L
- **The change:** the name "Camp" to "camp". For each way out: the way, **Keep editing**, the same way again, Escape, again, **Discard**.
- **(a) P, on the Leave War:** ✕; Escape; a tap on a grid day; on VIEW; on another month; on the gear; on the Approvals tab; on ☰; on the bell; **Undo** (the last step: an event, so make "Visit" on 15 Jul last); **Redo** (Visit undone first). **D:** ✕; Escape; a click on the grid, on the top bar, on VIEW; Enter in the Name box; Tab pressed 25 times: where can the keys go?
- **(b) P, another period:** an Off day made on 12 Jan 27 (VIEW 2027), VIEW back to 2026, an empty cell of 14 Jul, "Camp" typed, **Undo**.
- **(c) P and L, from AWAY:** Logout; squadron 149; the member view. And two that lose nothing: to Quals and back to the Leave War; the bell opened and closed.
- **(d) P:** a leave bid as the last step (Cinder, 22 Jul, LL), Camp open and changed, **Undo**.
- **EXPECTED:** "Discard what you typed?" each time, "Event 1" under it on the Leave War, "Leave War event: Camp, 14 Jul" from another page [D4992, D3413; the names: promise]; nothing of the way done while it stands: no page left, no period, squadron or view changed, no event gone; after Keep editing everything as typed and, on the Leave War, the cursor back in his box [D3413]; a press beside the question does nothing [D4942]; after Discard the window is gone and Undo, Redo, Logout, the squadron, the member view and the period do what was pressed [D3413]. Enter in Name saves nothing (as on the live app). (c) the page and the bell ask nothing and the typing stands on coming back [D3442]. (d) the leave goes, the window stays with "camp", nothing asked [D4990].
- **RECORD:** after Discard at a press on the page behind (VIEW, a month, the gear, ☰, the bell): does that control then act? The keys after Keep editing from another page.
- **DISPROVED BY:** any quiet loss; the way acting before the answer.
- **PICTURES:** each question once at each size; after each Discard.

**a8. Put back: quiet. Each change alone: asks** · Saber · P and D, one script for both
- **(a) Put back, then ✕, and once each by Escape and Undo:** untouched event; untouched new event; Camp A, then Camp again; letters typed, then typed back; the kind and back; PH, Off day, then PH again on a PH; dates 14–16 on a bar, then back; "A range", then "This day"; typing undone by Ctrl+Z; a PH whose presets were looked at in **Edit presets**, nothing changed there; "Other…" pressed where it is lit already, on a Work event.
- **(b) Each alone, then ✕:** capitals; a second space inside the name; the kind; the letters; "A range" alone; the shape of a bar; one date of a bar; "Other…" alone on a PH, on an SC and on a new event; on a Work event PH, then "Other…" (its Kind now reads Public holiday); ph typed over PH; with XY in On grid as well; the Name emptied.
- **(c)** "A range", 14 to 16 Jul picked, then "This day", ✕.
- **(d)** An event named "ph" (small letters, made so), Off day, then PH, ✕.
- **EXPECTED:** (a) closes with no question [D4992]; after ✕ and Escape the Undo arrow names the step it named before; after Undo on P that one step is undone, and the arrow names the one before it [D4990]. (b) each asks [D4992]. (c) quiet: dates hidden by "This day" are not saved [promise].
- **RECORD:** (d) whether it asks, and what the name box then shows.
- **DISPROVED BY:** one change missed; a question where nothing differs; an extra Undo step.
- **PICTURES:** one table in the report, a row a case: asked or not, at P and at D; a picture of each that went wrong, and of five that went right.

**a9. "Edit presets", and a new event's window** · Saber · P and D
- **Presses:** (a) CAMP, "camp", **Edit presets**: ‹; again, **Done**; again, Escape; a press outside; on P **Undo**. (b) the same with "Range" typed in the ＋ row alone; then with "RG" in its letters too: Escape, **Keep editing**, ‹, **Keep editing**, ‹, **Discard**. (c) the event untouched, one box of the ＋ row, ✕ by way of ‹; two boxes, ‹.
 (d) The event untouched, **Edit presets**: PH renamed "Holiday"; its letters HOL; No Leave deleted; **Reset to standard**; a new preset added; **Done**, ✕.
 (e) **Events…**, **Edit presets** (opened by itself), two boxes of the ＋ row; then, on P, the top bar's Undo of a meeting filed just before; HOLIDAYS, a holiday saved; back to the Leave War.
 (f) **Events…**, **＋ Event**: which month does its calendar open on? ✕ untouched. "Trip", ✕, **Keep editing**; 16 Jul picked, ✕, **Discard**. On P the same left open behind Inputs, once with no day and once with 16 Jul; a holiday saved.
- **EXPECTED:** (a) ‹ and Done ask nothing and "camp" is still there; Escape, a press outside and Undo ask, naming "Event 1" [D4992, D3413]. (b) one box: no more named; two: "Event 1 · Event presets"; at ‹ the presets alone are asked about, and after Discard there the event still holds "camp" [D4992, D3413]. (c) one box asks nothing, two ask [D4992]. (d) ✕ asks nothing: what he saved in the presets is no change of the event [promise]. (e) no question at the holiday, and the presets' two boxes still there on coming back [promise]. (f) "New event" on the Leave War; "New Leave War event" from the Holidays form, with no day picked and with 16 Jul picked alike, as **＋ Event** opens its window with no day [promise]; no "Move…" in a new event's window.
- **RECORD:** (f) the month, today being 15 Jul.
- **DISPROVED BY:** the event's change dropped at ‹ or Done; a question about the event when only presets changed.
- **PICTURES:** the question with both names; (b) after Discard at ‹; (e) on coming back; (f) each name.

## The report

`report.md`, at most 1,500 words, its text your final message too, sent once after every browser is closed:
1. The commit, the bundle, the app's date, the browsers and their versions (which engine the phone ran in), no model name, the `thinking=` line, start and end times.
2. One row a scenario and size: PASS / FAIL / NOT DONE / RECORD, its deciding picture's file name, one or two plain sentences. One failed line makes it FAIL: name the line.
3. Every RECORD, with the exact words and its picture. **"For the owner":** the three things above and each "reading" or "[promise]" line you judged, with its picture.
4. Each fault: who, which page, every press, what is seen, what it costs; twice or once; script and picture. Then leads, and "My own roads".
5. What was hard to find in the plain round. What you did not look at, and why; what only a real iPhone can show.
6. Pictures, how many; page errors; the branch. After the table write SIGNED OFF, or NOT SIGNED OFF and why: you sign off parts 1 and 2 of this walk, a1 to a10.
7. `FINDS: none`, or one line for each fault: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`.
8. The very last line: `END: <done> of 10`.

## Controls, by name (all `data-testid` unless they start with # ; from the host's passing scripts)

- **Pages** `#topnav [data-page="…"]`, on a phone `#burger` then `#drawer [data-page="…"]`: `inputs`, `leavewar`, `editsched`, `quals`. Undo, Redo `#undoBtn`, `#redoBtn`; bell `#notifyBell`, its list `bell-list`. Logout `#logout`, phone `#drawerLogout`. Squadron `#sqnMenuBtn` then `#sqnMenu .sqm-row:has-text("149")`, phone `#drawerSqnBtn` then `#drawerSqnList .sqm-row:has-text("149")`. Member view `#roleBadge`, phone `#drawerRole`.
- **Leave War:** `month-JUL`; an Event cell `event-0-2026-07-14` (row 0, date), a merged bar `event-band-0-<first date>`; the small box `event-peek`, its Edit `event-peek-edit`; VIEW `war-picker` (a browser's own list: `selectOption({ label: 'JAN - DEC 27' })`; its first line "+ New period" (`selectOption({ label: '+ New period' })`) opens `war-sheet`: `war-name`, calendar `war-day-<date>`, `war-create`); tabs `lw-tab-grid`, `lw-tab-balances`, `lw-tab-approvals`; gear `settings-open`, in it `settings-days` (Calendar…), `settings-events` (Events…), `event-add` (＋ Event row); a man's day `cell-ammo-2026-07-15`, then `bid-LL`; Balances, Cinder's line `bal-row-ammo`.
- **The event window** `event-sheet`: presets `event-quick-0` (PH), `-1` Off day, `-2` No Leave, `-3` SC, `event-other`; Kinds `event-tag-off` (Public holiday), `-free` (Off day), `-nolv`, `-work`, `-note`; `event-text` (Name), `event-short` (On grid); `event-scope-day`, `event-scope-range`; `event-mode-merge`, `event-mode-repeat`; a date `event-day-2026-07-16`, arrows `event-prev`, `event-next`, the dates in words `event-selection`; amber line `event-otherrow`, green `event-outofdate`, red `event-problem`; `event-move`, `event-apply` (Save), `event-delete`, `event-cancel` (✕), `event-edit-types`.
- **The card at "Move…"** `event-move-ask`: `event-move-save`, `event-move-discard`, `event-move-keep`. **The move bar** `event-move-banner`: `event-move-confirm` (a phone), `event-move-cancel`.
- **"Discard what you typed?"** `discard-card`: `discard-go`, `discard-stay`.
- **Edit presets** `event-types-sheet`: `evtype-name-<n>`, `evtype-short-<n>`, `evtype-kind-<n>-off|free|nolv|work`, `evtype-del-<n>` (PH 0, Off day 1, No Leave 2, SC 3); the ＋ row `evtype-add-name`, `evtype-add-short`, `evtype-add-kind-<kind>`, `evtype-add-btn`; `types-reset`, ‹ `types-back`, `types-done`. In the ＋ row's name box Enter adds the preset.
- **The Events list** `events-sheet`: `events-add` (＋ Event), `events-presets`, a line `evline-0-2026-07-14`, pencil `evedit-…`, ✕ `evdel-…` (pressed twice), its note's Undo `events-undo`, `events-close`.
- **The Calendar** `win-days`, its ✕ `win-days-x`; gears: Inputs `#inGear` then `iset-days`; SANS `#page-inputs [role="tab"]:has-text("SANS")`, `sc-gear`, `sset-days`; a SANS day `sc-day-2026-07-15`, then `sd-days`. **Holidays:** `days-tab-holidays` (phone), `hol-prev`, `hol-next`, `hol-year`, `hol-add`, a line `[data-testid="hol-list"] [data-from="2026-07-14"]`, `hol-export`, `hol-import` (a file chooser opens), the sheet read in `hol-preview`, `hol-pv-counts`, `hol-pv-err`, `hol-pv-add`, `hol-pv-cancel`, `hol-added-note`.
- **The holiday form** `win-holiday`: `hol-kind-ph`, `hol-kind-off`, `hol-name`, `hol-short`, a date `holcal-day-2026-07-15`, `hol-save`, `hol-save-more`, `hol-delete`, `hol-cancel`, ✕ `win-holiday-x`; what it says `hol-room`; the waiting holiday's button `hol-wait-create` or `hol-wait-period`.

## The driver

```js
// DRIVER BEGINS
/* THE DRIVER of the event window's walk (chat 735). Run from raptor-port:
   EV_DIST=<the built dist> EV_PICS=<picture folder> [EV_CHROME=/usr/bin/google-chrome] node --import=file://<raptor-port>/scripts/pc-browser.mjs <your script>
   The build is served inside the browser: no server, no port. A world = a fresh browser on real storage. */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { finishWalk } = await import(pathToFileURL(process.cwd() + '/scripts/handpass/walk-late.mjs').href)
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('@playwright/test')
const DIST = process.env.EV_DIST, PICS = process.env.EV_PICS, ORIGIN = 'http://localhost:5999'
fs.mkdirSync(PICS, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }
/* kind: 'iphone' = WebKit, touch (with EV_PHONE=chrome: Chrome, touch, where WebKit cannot be installed) · 'finger' = Chrome, touch · 'desk' = Chrome, mouse */
export const SIZES = { P: [402, 874, 'iphone'], F: [402, 874, 'finger'], N: [320, 693, 'iphone'], S: [874, 402, 'iphone'], D: [1536, 864, 'desk'], L: [1536, 864, 'finger'] }
export const J = n => `2026-07-${String(n).padStart(2, '0')}`
const pass = u => { const s = fs.readFileSync('src/state/accounts.ts', 'utf8'), l = s.slice(s.indexOf('const SEED_PASS')).split('\n')[0]; return l.match(new RegExp(`\\bac${u}: '([^']*)'`))[1] }

export async function world(name, size, body, opt = {}) {
  const [w, h, kind] = SIZES[size], phone = kind !== 'desk', id = `${name}-${size}`, log = [], t0 = Date.now(); let n = 0, last = 'the start', p
  const say = (...x) => log.push(x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' '))
  const wk = kind === 'iphone' && !process.env.EV_PHONE, b = await (wk ? webkit : chromium).launch({ ...(!wk && process.env.EV_CHROME ? { executablePath: process.env.EV_CHROME } : {}), ...(opt.launch || {}) })
  try {
    const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Etc/GMT-8', acceptDownloads: true, deviceScaleFactor: phone ? 2 : 1.25, ...(phone ? { hasTouch: true, isMobile: true } : {}), ...(opt.ctx || {}) })
    await c.clock.install({ time: new Date(opt.time || '2026-07-15T10:00:00+08:00') })
    if (opt.keys) await c.addInitScript(() => { class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 } const v = new V(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v }); window.__vv = v })
    await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== ORIGIN) return r.abort(); let f = path.join(DIST, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html'); return r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' }) })
    p = await c.newPage(); p.setDefaultTimeout(6000)
    p.on('pageerror', e => say('!! PAGE ERROR after', last, '::', String(e).slice(0, 250)))
    p.on('console', m => m.type() === 'error' && say('!! CONSOLE after', last, '::', m.text().slice(0, 250)))
    const k = { p, say, phone, size, id, b, ver: b.version() }
    k.wait = n => p.waitForTimeout(n)
    /* a control: its test id, or a selector; the copy on screen */
    k.L = s => typeof s !== 'string' ? s : p.locator(/^[#.\[]/.test(s) || s.includes(' ') ? s : `[data-testid="${s}"]`).filter({ visible: true }).first()
    k.has = async s => await k.L(s).count() > 0
    k.pic = async lab => { const f = `${id}-${String(++n).padStart(2, '0')}-${lab}.png`; await p.screenshot({ path: path.join(PICS, f) }); return f }
    /* where a person would press it: still, in sight, nothing over it. Out of sight, it is brought there and that is SAID in the log */
    k.at = async s => {
      const l = k.L(s); await l.waitFor({ state: 'visible' })
      let a = await l.boundingBox(); for (let i = 0; i < 16; i++) { await k.wait(50); const c = await l.boundingBox(); if (a && c && Math.abs(c.x - a.x) + Math.abs(c.y - a.y) < 1) break; a = c }
      const free = () => l.evaluate(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (t === e || e.contains(t)), over: t ? String(t.dataset?.testid || t.id || t.className || t.tagName) : 'off screen' } })
      let f = await free()
      if (!f.ok) { const was = f.over; await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await k.wait(350); f = await free(); say(`   (brought into sight: ${s}; before, "${was.slice(0, 40)}" was there)`); if (!f.ok) throw Error(`COVERED: ${s} by ${f.over.slice(0, 60)}`) }
      return f
    }
    k.raw = (x, y) => phone ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)
    k.press = async (s, n = 500, lab) => { last = String(s); const f = await k.at(s); await k.raw(f.x, f.y); if (lab) { await k.wait(60); await k.pic(lab + '-at-once') } await k.wait(n); if (lab) await k.pic(lab); return f }
    /* two presses at one place, `gap` ms apart; says what lay under the second */
    k.twice = async (s, gap = 150) => { last = 'twice ' + s; const f = await k.at(s); await k.raw(f.x, f.y); await k.wait(gap); const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return String(e?.closest('[data-testid]')?.dataset.testid || e?.id || e?.className || '') }, [f.x, f.y]); await k.raw(f.x, f.y); await k.wait(700); say('   twice on', s, '| under the second press:', under); return under }
    k.type = async (s, v) => { await k.press(s, 150); last = 'typing in ' + s; await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); if (v) await p.keyboard.type(v, { delay: 15 }); await k.wait(150) }
    k.key = async (x, n = 350) => { last = 'key ' + x; await p.keyboard.press(x); await k.wait(n) }
    k.keys = () => p.evaluate(() => { const e = document.activeElement; return e === document.body ? 'on nothing' : String(e.dataset.testid || e.id || e.textContent || e.tagName).slice(0, 50) })
    k.text = async s => await k.has(s) ? (await k.L(s).innerText()).replace(/\s+/g, ' ').trim() : null
    /* every window and card up */
    k.up = () => p.evaluate(() => ['event-sheet', 'event-types-sheet', 'events-sheet', 'settings-sheet', 'event-move-ask', 'event-move-banner', 'discard-card', 'win-days', 'win-holiday', 'win-oilday', 'event-peek', 'events-undo-note', 'win-inputedit', 'war-sheet'].filter(i => { const e = document.querySelector(`[data-testid="${i}"]`), r = e?.getBoundingClientRect(); return !!r && r.width > 1 && r.height > 1 }))
    k.where = () => p.evaluate(() => document.querySelector('.page.on')?.id)
    k.card = async () => ({ asks: await k.text('.askcard'), keys: await k.keys() })
    k.note = () => p.evaluate(() => { const t = document.querySelector('#toastEl'), c = t && getComputedStyle(t); return t && +c.opacity > .05 && c.visibility !== 'hidden' ? t.textContent : 'no note' })
    k.arrow = (w = 'undo') => p.evaluate(w => { const b = document.querySelector(`#${w}Btn`); return (b.disabled || b.getAttribute('aria-disabled') === 'true' ? 'GREY: ' : '') + b.title }, w)
    k.undo = async (n = 900) => { await k.press('#undoBtn', n); return k.note() }
    k.redo = async (n = 900) => { await k.press('#redoBtn', n); return k.note() }
    k.login = async u => { await p.waitForSelector('#luser'); await p.fill('#luser', u); await p.fill('#lpass', pass(u)); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await k.wait(400) }
    k.page = async x => { if (await k.has(`#topnav [data-page="${x}"]`)) await k.press(`#topnav [data-page="${x}"]`, 900); else { await k.press('#burger', 600); await k.press(`#drawer [data-page="${x}"]`, 900) } }
    k.war = async (m = 'JUL') => { await k.page('leavewar'); await k.L('month-strip').waitFor(); await k.wait(700); if (m) await k.press('month-' + m, 1100) }
    k.saved = async () => { for (let i = 0; i < 60; i++) { if (!/Saving/.test(await p.evaluate(() => [...document.querySelectorAll('.savestat')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent).join(' ')))) return; await k.wait(150) } }
    k.reload = async (u = 'ad') => { await k.wait(800); await k.saved(); await k.wait(400); await p.goto('about:blank'); await p.goto(ORIGIN + '/'); await k.login(u) }
    /* the event window's calendar, or the holiday form's ('holcal'), turned to the date if need be */
    k.date = async (x, cal = 'event') => { for (let i = 0; i < 40 && !(await k.L(`${cal}-day-${x}`).count()); i++) { const t = await k.text(`${cal}-title`), then = Date.parse('1 ' + t); await k.press(then && then > Date.parse(x) ? `${cal}-prev` : `${cal}-next`, 300) } await k.press(`${cal}-day-${x}`, 300) }
    /* an event made from an empty cell of the grid: kind 'off' PH, 'free' Off day, 'nolv', 'work', 'note' */
    k.make = async (day, name, kind, row = 0) => { await k.press(`event-${row}-${J(day)}`, 900); await k.press('event-other', 300); await k.type('event-text', name); if (kind !== 'note') await k.press('event-tag-' + kind, 300); await k.press('event-apply', 900) }
    k.open = async (day, row = 0) => { await k.press(await k.has(`event-${row}-${J(day)}`) ? `event-${row}-${J(day)}` : `event-band-${row}-${J(day)}`, 800); await k.press('event-peek-edit', 900) }
    k.list = async () => { await k.press('settings-open', 700); await k.press('settings-events', 800) }
    /* what each Event row of the grid prints in July */
    k.grid = (m = '2026-07') => p.evaluate(m => [...document.querySelectorAll('[data-testid^="event-"]')].filter(e => new RegExp(`^event-(\\d|band-\\d)-${m}`).test(e.dataset.testid) && e.textContent.trim() && e.textContent.trim() !== '＋').map(e => e.dataset.testid.replace('event-', '').replace('2026-', '') + '=' + e.textContent.trim()), m)
    k.input = async (who, type, day, title) => { await k.page('inputs'); await k.press('#inListBtn', 500); await k.press('#inNew', 700); await k.L('#inpEditPerson').selectOption({ label: who }); await k.L('#inpEditType').selectOption({ label: type }); if (title) await k.type('#inpEditOwnTitle', title); await k.date(J(day), 'inpEdCal'); await k.press('#inpEditSave', 900) }
    /* signs and publishes a day of the week shown: 0 Monday … 4 Friday */
    k.publish = async di => { await k.page('editsched'); await k.press(`#eWeek [data-sbday="${di}"]`, 900); for (const s of ['cur', 'sked', 'plan', 'appr']) { await k.L(`#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await k.wait(250) } await k.press(`#schedBoard [data-beak="${di}"]`, 900); const chip = await k.text('#schedBoard .verchip'); await k.press('#sbDone', 700); return chip }
    /* the Calendar's Holidays, from the Inputs page's gear */
    k.holidays = async () => { await k.press('#inGear', 700); await k.press('iset-days', 800); if (await k.has('days-tab-holidays')) await k.press('days-tab-holidays', 500) }
    /* the phone's keys, imitated: `see` px of the screen left above them; the world needs { keys: true } */
    k.keysUp = async see => { await p.evaluate(see => { const v = window.__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, see); await k.wait(400) }
    /* what a finger or a click would meet at the middle of each: FREE, or the thing that lies there */
    k.over = ids => p.evaluate(ids => ids.map(s => { const e = [...document.querySelectorAll(/^[#.\[]/.test(s) ? s : `[data-testid="${s}"]`)].find(e => e.getBoundingClientRect().width > 1); if (!e) return s + ': not there'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return `${s}: ${!t ? 'off screen' : t === e || e.contains(t) ? 'FREE' : 'under ' + String(t.dataset.testid || t.id || t.className).slice(0, 30)}` }), ids)
    /* a press at the middle of a control, WHATEVER lies there: for a press "beside" a window or a card */
    k.poke = async (s, n = 700) => { last = 'poke ' + s; const r = await k.L(s).boundingBox(); await k.raw(r.x + r.width / 2, r.y + r.height / 2); await k.wait(n) }
    /* Camp, an Off day on 14 Jul, on Event 1 */
    k.camp = async (kind = 'free') => { await k.war(); await k.make(14, 'Camp', kind) }
    /* AWAY: the event of `day` opened, `change` made in it, and it left open behind the Inputs page by an Undo of a meeting filed just before (P and L alone) */
    k.away = async (change = async () => { await k.type('event-text', 'camp'); await k.key('Enter') }, day = 14, row = 0) => { await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(); await k.open(day, row); if (change) await change(k); await k.undo(); const at = [await k.where(), await k.up()]; say('AWAY', at); if (at[0] !== 'page-inputs' || !at[1].includes('event-sheet')) throw Error('AWAY was not reached') }
    /* the Calendar's Holidays: a line opened by its first day; its lines of July as they read */
    k.hol = iso => k.press(`[data-testid="hol-list"] [data-from="${iso}"]`, 800)
    k.lines = (re = 'Jul') => p.evaluate(re => [...document.querySelectorAll('[data-testid="hol-list"] .hol-line, [data-testid^="evline-"]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(t => new RegExp(re).test(t)), re)
    /* the day a waiting move is given: tapped, and on a phone confirmed */
    k.land = async (day, row = 0) => { await k.press(`event-${row}-${J(day)}`, 800); if (await k.has('event-move-confirm')) await k.press('event-move-confirm', 900) }
    await p.goto(ORIGIN + '/'); await k.login(opt.who || 'ad')
    await body(k)
    say('DONE')
  } catch (e) { say('!! STOPPED after', last, '::', String(e).split('\n')[0].slice(0, 300)); try { await p.screenshot({ path: path.join(PICS, `${id}-STOPPED.png`) }) } catch { /* gone */ } }
  await b.close()
  console.log(`\n===== ${id} (${Math.round((Date.now() - t0) / 1000)} s, ${n} pictures)\n` + log.join('\n'))
}
/* several worlds, at most `most` at once: run([['name', 'P', async k => { … }], …]) ; ONLY=<word> runs those whose name holds it */
export async function run(jobs, most = 3) { const q = jobs.filter(j => !process.env.ONLY || `${j[0]}-${j[1]}`.includes(process.env.ONLY)); await Promise.all(Array.from({ length: Math.min(most, q.length) }, async () => { while (q.length) await world(...q.shift()) })); await finishWalk(0) }
// DRIVER ENDS
```
