# Walk order b: the Leave War's event window, part 3: the question at "Move…" (job EVENT-WINDOW-ASKS)

You are one walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Thinking level high throughout. 8 scenarios, about 65 minutes. Two other walkers have other parts.

## What changed, and the promise you judge by

On the **Leave War** page an admin taps an Event cell above the names, and the **event window** opens: Presets (PH, Off day, No Leave, SC, Other…), Name, On grid (its short letters), Kind under "Other…", "This day" or "A range" with a calendar, "One merged bar" or "Repeat each day", and at its foot **Move…**, **Save**, **Delete**. The same public holidays and Off days stand in the **Calendar** window's **Holidays** list, opened from the gear of Inputs, of SANS or of the Leave War.

1. **One change asks.** The event window asks "Discard what you typed?" before it closes with even one change not saved, a change of capitals included. Untouched, or put back as it was, it closes without asking. Its "Edit presets" still asks only from two boxes of its ＋ row [D4992]. Every way out that would lose the change asks: ✕, Escape, a press outside, Undo, Redo, Logout, another squadron, another leave period, the member view [D3413; that all of them count: D4992, reading]. Letters or a kind the app fills in by itself are no change of his [D3613, D4992, reading].
2. **A holiday changed closes it.** When he adds, changes or deletes a holiday of the leave period on screen in the Calendar window, or brings holidays in by "Import sheet", the open event window closes by itself. If anything in it is not saved, "Discard what you typed?" comes first, **before the holiday changes**: "Keep editing" leaves the holiday and his typing as they were [D4991]. A holiday moved from one leave period to another counts for both; a save that is refused or changes nothing, and a sheet only looked at, close nothing [D4991, reading].
3. **"Move…" with something not saved asks first** [D4993, D4994]: **Save and move** saves, then he picks the day; **Discard and move** drops the changes, then he picks; **Keep editing** goes back. A refused save moves nothing: the window stays open and says why. No "Save and move" where the change makes a word repeated on several days. Nothing changed, no question. Undo takes two presses, the move first, then the changes. The grey line names what is not saved.
4. **His own Undo or Redo of an event, an Event row or a preset** of the period on screen closes the event window, the question first where something is not saved; an Undo of something else, such as a leave bid, leaves it open with what he typed [D4990, D4992].
5. **The question itself:** only "Discard", "Keep editing" or Escape (the same as Keep editing) answers "Discard what you typed?"; a press beside it does nothing [D4942]. Every other question card, the one at "Move…" too, goes at a press beside it, as its safe answer, and presses nothing else [D3225, D3286]. While a mouse button or a finger is held down, Escape or Enter brings up no "Discard what you typed?"; let go, press again, and it comes [D4980].

**A number in brackets is the ruling behind a line.** "reading" means: how the builders read that ruling, not yet told to the owner. Judge it PASS or FAIL like the rest, and list it under "For the owner" with its picture. "[promise]" means: no ruling, only what the build's cleared plan says it does; the same.

**Three things go to the owner: RECORD them wherever you meet them, never PASS or FAIL.** (i) Which control holds the keys after "Keep editing" where the Calendar stands over the event window on the Leave War. (ii) "Delete" in the event window with something not saved: what it asks, if anything. (iii) One day given the very name of the days beside it: whether "Save and move" shows, and what moves.

**Faults the owner found that earlier walks had missed; look for their kind:** a question card answered by one clean press only, where a fast double press lands on what comes up under it; the browser's own undo emptying the boxes behind a card; the keys left on a button nobody can see; a refusal still standing once it is no longer true, or the same figure typed afresh and the words staying; a button that moves from under the finger as words come; what was saved and what was not never said; a reading checked in one state only; an event opened by a tap that is not the one tapped; something imitated (a phone's keys) taken for the real thing.

## The order

1. A live walk, not a bug check of its own. Change no code, write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper.
2. `git fetch origin 477beffa4528239f0705d3fadf80a7198d2160c0`, check it out, and print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`; print the bundle's name from `dist/index.html`. Copy `dist` to `/tmp/walk/dist`.
3. **The browsers.** Computer: the installed one, `/usr/bin/google-chrome`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. If the machine's rules refuse that, do not work round it: set `EV_PHONE=chrome` (the phone then runs in Chrome with a touch screen), and say so in the report's first lines.
4. **The driver stands at the foot of this order, tried by the host on this very app.** Take it out by script, never by retyping: save this order to `/tmp/walk/order.md` (the same `git show` that gave it to you), then `sed -n '/^\/\/ DRIVER BEGINS/,/^\/\/ DRIVER ENDS/p' /tmp/walk/order.md > /tmp/walk/scripts/ev-lib.mjs` (its first line must be `// DRIVER BEGINS`). Your scripts are files beside it, written with the file tool, never inline or encoded. Run each from `raptor-port/`:
   `EV_DIST=/tmp/walk/dist EV_PICS=/tmp/walk/pics EV_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs /tmp/walk/scripts/<yours>.mjs`
   The driver serves the build inside the browser (no server, no port), closes every browser, and keeps the clock: UTC+08:00, **Wed 15 Jul 2026, 10:00**, left running. Print the date the app itself shows, once.
5. **Blind:** open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/superpowers/`, `raptor-port/docs/mock/` or `.claude/plan-clearances/` (this order aside), no git history. If a start hook pasted a handoff block into your context, do not use it, and say so. **The plain round comes first and finds its own way: for it, read no list of controls, neither the one below nor a guide.** After it read `raptor-port/docs/walk-scripts.md` §3 to §7 and, in `raptor-port/docs/find-your-way.md`, §Before any route and the part of the page you are on. No route was added for this job.
6. **Fit, wrapping, an exact look** are judged on another machine: write NOT DONE for that part. Whether a control can be reached, whether a line is in sight or covered, and whether a control moved (1 px or more, measured) are yours.
7. Save and push after every second scenario: to the branch this session was given or, if none, to a new branch `claude/cloud-walk-735-event-b` (a second try adds `-2`), never the job's own, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (what your scripts printed; git leaves `.log` files out), your scripts, and EVERY picture, never cropped. Push nothing else. **The repository is public:** before each push look through them for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names.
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
- Ruled, or left as it is: a quick second tap on the Events list's ✕ opening the bell [D1984]; on a phone, a quick second tap at the spot on the grid that closed the event window opening that day [D1985]; a quick THIRD press on "Keep editing" [D4942]; the window dragged below the screen [D4749]; words over the lowest dates until a swipe [D4747].
- A problem that lives only in data already stored. Two people, two devices or two live tabs at once: nobody can today. Words for screen readers.

## Your scenarios, in this order

**b9. A plain user's round, no guide, no list of controls** · Saber · P, then D · about 20 minutes together
- **The tasks:** keep the squadron's events for July 2026 on the **Leave War**. Put three events on the grid and two from its Events list. Rename one. Move one you have not touched; then open one, change two things, and move it, keeping the changes; then open one, change it, and move it without them. Cancel a move once. Draw an event over three days with the mouse or your finger. Delete one and take the delete back by the note. In **Edit presets** rename one, add one, delete it, press Reset to standard. Put a public holiday on Fri 17 Jul: answer one line of the list that opens, leave the rest for later; then answer the rest from the bell. Press every ✕, Cancel, ‹, Later, Close at least once. Change your mind half way twice. Sign out, reload, sign in, and look at the grid and the Events list; then sign in as Ranger and look at the same days.
- **Write after each press what told you it happened,** each moment you were unsure whether something was saved or moved, and each thing you had to hunt for.
- **EXPECTED:** nothing typed in the event window itself is lost without a question [D4992, D4993]. Elsewhere one box alone goes quietly, the ＋ row of "Edit presets" and the holiday form asking only from two [D4992, D3349], and a **Cancel** never asks [D3413]. What you were told was saved is there after the reload; Ranger sees the events and can change none.
- **PICTURES:** each page after the reload; anything that surprised you.

**b2. Each answer of the card, and "Move…" again** · Saber · P and D
- **Setup:** CAMP; opened; "Camp A" and the Kind Work; the cursor last in the Name box.
- **Presses:** (a) **Move…**: read the card (`k.card()`) and compare it with the promise's words. **Keep editing**. **Move…**, Escape. **Move…**, a press beside the card on **Save** (`k.poke`); **Move…** again, one on the grid; **Move…** again, one on the top bar. (Each such press closes the card, so it must be brought up afresh before the next, or the press lands outside the window and rightly asks "Discard what you typed?".) **Move…** again: **Discard and move**, 22 Jul. (b) **Save and move**, 22 Jul, in a fresh world. (c) Nothing changed: **Move…**, 22 Jul; the same after Camp A was typed back to Camp.
 (d) Keys alone, D: from the Name box Tab to **Move…**, Enter; Tab and Shift+Tab six times each; Enter on each of the three in turn; then the same with Space. First a real click on **Move…**, then Tab at once: where are the keys?
 (e) With the card up: Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z; then **Keep editing** and read every box.
 (f) P: with the card up, the top bar's **Undo** pressed (the last step being Camp).
 (g) Each of these alone, then **Move…**, and read the grey line: the On grid letters; the date; "A range" 14 to 16; PH pressed then "Other…".
- **EXPECTED:** heading "Move “Camp” with or without your changes?", under it "The new name and kind aren’t saved yet.", the buttons "Save and move", "Discard and move", "Keep editing" [D4993, D4994]; nothing saved or moved while it stands. Keep editing, Escape and a press beside it: the card goes, everything as typed, the cursor in his box [D4993, D3225], and what lay under that press is NOT pressed [D3286]. Discard and move: the OLD Camp, an Off day, goes to 22 Jul, as one Undo step; Save and move: "Camp A", Work, goes there, as two [D4993]. (c) no card at all [D4993]. (d) the keys never leave the card; Keep editing holds them as it opens [promise]. (e) nothing behind the card has changed. (f) the card goes as Keep editing, and no step is undone.
- **RECORD:** (g) each grey line, exactly.
- **DISPROVED BY:** typing changed behind the card; Save pressed by the press beside it; keys on something unseen; a card where nothing differs.
- **PICTURES:** the card; after each answer, at once and settled; (d) the ring on each button.

**b3. "Save and move" refused** · Saber · P and D
- **Presses, each in a fresh world, from Camp open:** (a) "A range", 14 to 16, both Event rows being used on 15 Jul (first "Rest" made there on Event 1 and "Visit" on Event 2, Off days); (b) On grid "#"; (c) the name "!!!" with On grid emptied; (d) the Name emptied; (e) Kind Note, the name "PH". In each: **Move…**, **Save and move**; read; then put it right, **Move…**, **Save and move**, 22 Jul. Then (a) again, and pick the very same days afresh. (b) again: type the same "#" afresh.
- **EXPECTED:** the window stays, nothing is saved, no move bar; why it did not save is in red just above the buttons, in sight [D4993, D4747]; Save, Move… and Delete stand where they stood before the words came, to 1 px [D4747]. Put right, the words go, the card asks again and it works [D4993].
- **RECORD:** the words of each refusal; (e) whether it is refused at all, and if not, what is saved.
- **DISPROVED BY:** a move bar after a refusal; a reason out of sight; the old words standing over a day that is free; a reload that shows a part saved.
- **PICTURES:** each refusal; (a) after it is put right.

**b4. Saved, and then not moved** · Saber · P and D
- **Presses:** Camp open, the Kind Work, **Move…**, **Save and move**; then, each in a fresh world: (a) **Cancel** in the move bar; (b) Escape; (c) a press on an empty part of the page (and on D a right click); (d) to Inputs and back; (e) **Undo** before any day is tapped, then 22 Jul tapped; (f) 14 Jul itself tapped; a day that has an event; 31 Dec with a bar of three days; then a free day; on P another day tapped before **Confirm**.
 After (a) to (d): open Camp: what is its Kind? **Undo** once. (g) **Save and move**, 22 Jul, Undo, Undo, Redo, Redo, reload.
- **EXPECTED:** (a) to (d) the move is over, Camp stands on 14 Jul as Work, and one Undo makes it an Off day again [D4993, reading]. (e) the save is taken back and the move ends; the tap moves nothing [promise]. (f) a refused day says why in the bar and the move goes on [promise]; on D one tap on a free day lands it; on P the tap stages the day ("Move this event here?") and **Confirm** lands it, or says why not [D262]. (g) back on 14 Jul, still Work; then an Off day; then Work; then on 22 Jul [D4993].
- **RECORD:** at the moment the move bar comes and after Cancel: does anything on screen say that Camp was SAVED? Would a person think Cancel took back both? The words of each refused day.
- **DISPROVED BY:** an Off day after Cancel; both taken back by one Undo; the move still waiting after coming back from Inputs.
- **PICTURES:** the move bar just after the save; after Cancel; each step of (g).

**b5. The days and the row the move starts from** · Saber · D, then (a), (c) and (f) on P
- **Presses:** (a) CAMP; an Off day "Rest" on 16 Jul, Event 1. Camp open, "A range", 14 to 18: read the amber line. **Move…**, **Save and move**, 20 Jul. (b) The same with "Visit" on 21 Jul, Event 2: first 20, then 24 Jul.
 (c) "Camp" a bar over 14 to 18 Jul, a new name, **Save and move**, 20 Jul. (d) The bar, "This day" lit, nothing else: **Move…**, **Save and move**, 22 Jul. (e) Camp on 14 alone, the dates to 16–18 as one bar, **Save and move**, 21 Jul. (f) The bar over 14 to 18, "Repeat each day", a new name, the Kind Work, **Move…**: read; **Keep editing**; **Move…**, **Discard and move**, 21 Jul.
 (g) CAMP, "A range" 14 to 16, **Repeat each day**, "Camp A", Work, **Move…**: read; **Keep editing**; the dates to 14 alone, still "Repeat each day", **Move…**: read.
- **EXPECTED:** (a) amber first: "“Rest” is already on 16 Jul, so Save moves this event to the Event 2 row." [D4950]; then the whole bar moves from Event 2 to 20–24 Jul, Rest untouched [D4993, reading]. (b) 20 is refused and says why, 24 is taken. (c) 20–24 Jul, under its new name. (f), (g) two buttons only, "Move “Camp” without your changes?", and the grey line ends "Once saved, the event repeats each day and can’t be moved in one go." [D4993, D4994]; in (f) the OLD bar moves whole, under its old name. (g) with one day picked, three buttons [D4993].
- **RECORD:** (a) and (e) whether Camp also stays on 14 Jul. (d) which days are left.
- **DISPROVED BY:** "Nothing to move."; a move from the wrong row; Rest gone; a dropped change that travelled.
- **PICTURES:** the amber line; each card; the grid before and after each landing.

**b6. One day among its like** · Saber · P; (c) on D
- **Presses:** (a) "Camp", Off day, made one by one on 14 and on 16 Jul, "Visit", Off day, on 15. Visit opened, its name to "Camp", **Move…**, **Save and move**, 22 Jul. (b) Camp on 14, 15 and 16, each made by itself; the 15th opened by a tap, its letters to XY; the same. (c) Camp on 14, a bar "Camp" over 15 to 17; the 14th opened, "A range", 15 alone, **Repeat each day**, **Save and move**, 21 Jul. (d) Camp repeated on 14 to 16, opened whole by the Events list's pencil: is there a "Move…"? Opened by a tap on the 15th?
- **RECORD all of it (the third of the three):** whether "Save and move" shows; what the heading and the grey line say; which days moved and which stayed; whether the 14th is still there in (c).
- **A LEAD, if you see it:** a day nobody opened moving or going.
- **PICTURES:** each card; the grid before and after.

**b7. Quick second presses, the keys up, a button held** · Saber · F (fast double taps), P, D
- **(a) Two presses at one place, 0.12 s and again 0.25 s apart (`k.twice`), each on a fresh world:** **Move…**; **Save and move**; **Discard and move**; the card's **Keep editing**; "Discard what you typed?"'s **Discard** and **Keep editing** (raised by ✕). Then two of them again with the grid slid first so that a free day, or the move bar's **Cancel**, lies under the finger.
- **(b) F: in the Holidays form, from AWAY with "camp":** **Save**; the question's **Discard**; **Delete**; the sheet's **Add**.
- **(c) P, the keys up** (the world made with `{ keys: true }`; the Name box tapped, one letter typed, then `k.keysUp(440)`): ✕; the top bar's Undo; **Move…**; each answer once. Then the Holidays form's Name, one letter, the keys up, **Save** from AWAY.
- **(d) D, CAMP opened, "Camp A" typed first** (untouched, Escape rightly closes with no question and **Move…** brings no card)**; then the left button held down on the window's title, and on the Name box:** Escape; let go; Escape. A fresh world, held on a grid day: Escape; let go; look; Escape. Held, Enter with the keys on **Move…**.
- **EXPECTED:** (a), (b) one effect each: no day landed, no second save, no window of a day opened, no Cancel pressed [promise; D4942 for the question]. (c) the whole card stands above the keys, each button pressed where it stands; Keep editing brings his box into sight [D3413]. (d) held: no "Discard what you typed?", the form as it was; let go and pressed again: it comes [D4980]. On the grid day the see-through shade lies over the grid, so the let-go is itself a press outside: the question comes by that alone [D3413], and the Escape after it answers it as Keep editing [D4942]. Held, Enter on **Move…**: its card comes all the same [D4980, reading].
- **RECORD:** what lay under every second press. In (b) what the second press does where the OIL list or the Calendar comes up.
- **DISPROVED BY:** an event moved, a second event saved, a button under the keys.
- **PICTURES:** after each double press; (c) each card with the keys up. What a real iPhone's keys do: say it is not shown here.

**b8. "Move…" from the Events list, over another page of the Leave War** · Saber · P and D
- **Presses:** (a) the **Balances** tab, the gear, **Events…**, Camp's pencil, the Kind Work, **Move…**, **Save and move**; 22 Jul. (b) The same from **Approvals**. (c) Each again with **Discard and move**, then **Cancel**. (d) From Approvals: **Move…**, **Keep editing**, ✕, **Discard**: where are you?
- **EXPECTED:** the grid comes up with the move bar, the Events list gone, the day can be tapped and the event lands [promise; as on the live app with nothing changed]. (d) the Events list again, over the page he came from.
- **DISPROVED BY:** the tap taken by a list; the bar over a page with no grid.
- **PICTURES:** the first 0.1 s after **Save and move** and settled; after the landing; (d).

## The report

`report.md`, at most 1,500 words, its text your final message too, sent once after every browser is closed:
1. The commit, the bundle, the app's date, the browsers and their versions (which engine the phone ran in), no model name, the `thinking=` line, start and end times.
2. One row a scenario and size: PASS / FAIL / NOT DONE / RECORD, its deciding picture's file name, one or two plain sentences. One failed line makes it FAIL: name the line.
3. Every RECORD, with the exact words and its picture. **"For the owner":** the three things above and each "reading" or "[promise]" line you judged, with its picture.
4. Each fault: who, which page, every press, what is seen, what it costs; twice or once; script and picture. Then leads, and "My own roads".
5. What was hard to find in the plain round. What you did not look at, and why; what only a real iPhone can show.
6. Pictures, how many; page errors; the branch. You sign off nothing: write what you would hold back, and why.
7. `FINDS: none`, or one line for each fault: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`.
8. The very last line: `END: <done> of 8`.

## Controls, by name (all `data-testid` unless they start with # ; from the host's passing scripts)

- **Pages** `#topnav [data-page="…"]`, on a phone `#burger` then `#drawer [data-page="…"]`: `inputs`, `leavewar`, `editsched`, `quals`. Undo, Redo `#undoBtn`, `#redoBtn`; bell `#notifyBell`, its list `bell-list`. Logout `#logout`, phone `#drawerLogout`. Squadron `#sqnMenuBtn` then `#sqnMenu .sqm-row:has-text("149")`, phone `#drawerSqnBtn` then `#drawerSqnList .sqm-row:has-text("149")`. Member view `#roleBadge`, phone `#drawerRole`.
- **Leave War:** `month-JUL`; an Event cell `event-0-2026-07-14` (row 0, date), a merged bar `event-band-0-<first date>`; the small box `event-peek`, its Edit `event-peek-edit`; VIEW `war-picker` (a browser's own list: `selectOption({ label: 'JAN - DEC 27' })`; its last line "+ New period" opens `war-sheet`: `war-name`, calendar `war-day-<date>`, `war-create`); tabs `lw-tab-grid`, `lw-tab-balances`, `lw-tab-approvals`; gear `settings-open`, in it `settings-days` (Calendar…), `settings-events` (Events…), `event-add` (＋ Event row); a man's day `cell-ammo-2026-07-15`, then `bid-LL`; Balances, Cinder's line `bal-row-ammo`.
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
