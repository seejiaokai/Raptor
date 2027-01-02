# Walk order c: the Leave War's event window, money, Undo, reloads and bad orders (job EVENT-WINDOW-ASKS)

You are one walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Thinking level high throughout. 6 scenarios, about 60 minutes. Two other walkers have other parts.

## What changed, and the promise you judge by

On the **Leave War** page an admin taps an Event cell above the names, and the **event window** opens: Presets (PH, Off day, No Leave, SC, Other…), Name, On grid (its short letters), Kind under "Other…", "This day" or "A range" with a calendar, "One merged bar" or "Repeat each day", and at its foot **Move…**, **Save**, **Delete**. The same public holidays and Off days stand in the **Calendar** window's **Holidays** list, opened from the gear of Inputs, of SANS or of the Leave War.

1. **One change asks.** The event window asks "Discard what you typed?" before it closes with even one change not saved, a change of capitals included. Untouched, or put back as it was, it closes without asking. Its "Edit presets" still asks only from two boxes of its ＋ row [D4992]. Every way out that would lose the change asks: ✕, Escape, a press outside, Undo, Redo, Logout, another squadron, another leave period, the member view [D3413; that all of them count: D4992, reading]. Letters or a kind the app fills in by itself are no change of his [D3613, D4992, reading].
2. **A holiday changed closes it.** When he adds, changes or deletes a holiday of the leave period on screen in the Calendar window, or brings holidays in by "Import sheet", the open event window closes by itself. If anything in it is not saved, "Discard what you typed?" comes first, **before the holiday changes**: "Keep editing" leaves the holiday and his typing as they were [D4991]. A holiday moved from one leave period to another counts for both; a save that is refused or changes nothing, and a sheet only looked at, close nothing [D4991, reading].
3. **"Move…" with something not saved asks first** [D4993, D4994]: **Save and move** saves, then he picks the day; **Discard and move** drops the changes, then he picks; **Keep editing** goes back. A refused save moves nothing: the window stays open and says why. No "Save and move" where the change makes a word repeated on several days. Nothing changed, no question. Undo takes two presses, the move first, then the changes. The grey line names what is not saved.
4. **His own Undo or Redo of an event, an Event row or a preset** of the period on screen closes the event window, the question first where something is not saved; an Undo of something else, such as a leave bid, leaves it open with what he typed [D4990, D4992].
5. **The question itself:** only "Discard", "Keep editing" or Escape (the same as Keep editing) answers "Discard what you typed?"; a press beside it does nothing [D4942]. Every other question card, the one at "Move…" too, goes at a press beside it, as its safe answer, and presses nothing else [D3225, D3286]. While a mouse button or a finger is held down, Escape or Enter brings up no "Discard what you typed?"; let go, press again, and it comes [D4980].
6. **Leave and OIL.** OIL is earned leave, time off banked. A day of LL, the one kind of leave used here, is not charged on a public holiday, and is on an Off day [D3214]. Work on a public holiday can earn OIL: when one is saved on a day with such work, one list opens by itself, and the schedulers' bell carries one line a holiday, counting what is left [D783]. A published day's crew earn it once the day is published again [D4740]. An Off day earns none [D21].
7. **A waiting move** moves the event he pressed "Move…" on and no other [D4993].

**A number in brackets is the ruling behind a line.** "reading" means: how the builders read that ruling, not yet told to the owner. Judge it PASS or FAIL like the rest, and list it under "For the owner" with its picture. "[promise]" means: no ruling, only what the build's cleared plan says it does; the same.

**Three things go to the owner: RECORD them wherever you meet them, never PASS or FAIL.** (i) Which control holds the keys after "Keep editing" where the Calendar stands over the event window on the Leave War. (ii) "Delete" in the event window with something not saved: what it asks, if anything. (iii) One day given the very name of the days beside it: whether "Save and move" shows, and what moves.

**Faults the owner found that earlier walks had missed; look for their kind:** a button still waiting for its second press while the squadron, the page, the period or the view changes, which then acts on another thing; two things of one name, where the wrong one goes or the words do not tell them apart; a figure right on its full page and wrong in the bar; a figure read before something was taken away and never after; a change put back that the app still counts, or a change it does not; Undo then Redo, tried only once; an answer given on a day that then stops being a holiday; something kept after the thing it belonged to had gone; the thing pressed taken away while a question stands, and the answer then done to another.

## The order

1. A live walk, not a bug check of its own. Change no code, write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper.
2. `git fetch origin 477beffa4528239f0705d3fadf80a7198d2160c0`, check it out, and print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`; print the bundle's name from `dist/index.html`. Copy `dist` to `/tmp/walk/dist`.
3. **The browsers.** Computer: the installed one, `/usr/bin/google-chrome`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. If the machine's rules refuse that, do not work round it: set `EV_PHONE=chrome` (the phone then runs in Chrome with a touch screen), and say so in the report's first lines.
4. **The driver stands at the foot of this order, tried by the host on this very app.** Take it out by script, never by retyping: save this order to `/tmp/walk/order.md` (the same `git show` that gave it to you), then `sed -n '/^\/\/ DRIVER BEGINS/,/^\/\/ DRIVER ENDS/p' /tmp/walk/order.md > /tmp/walk/scripts/ev-lib.mjs` (its first line must be `// DRIVER BEGINS`). Your scripts are files beside it, written with the file tool, never inline or encoded. Run each from `raptor-port/`:
   `EV_DIST=/tmp/walk/dist EV_PICS=/tmp/walk/pics EV_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs /tmp/walk/scripts/<yours>.mjs`
   The driver serves the build inside the browser (no server, no port), closes every browser, and keeps the clock: UTC+08:00, **Wed 15 Jul 2026, 10:00**, left running. Print the date the app itself shows, once.
5. **Blind:** open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/superpowers/`, `raptor-port/docs/mock/` or `.claude/plan-clearances/` (this order aside), no git history. If a start hook pasted a handoff block into your context, do not use it, and say so. **The plain round comes first and finds its own way: for it, read no list of controls, neither the one below nor a guide.** After it read `raptor-port/docs/walk-scripts.md` §3 to §7 and, in `raptor-port/docs/find-your-way.md`, §Before any route and the part of the page you are on. No route was added for this job.
6. **Fit, wrapping, an exact look** are judged on another machine: write NOT DONE for that part. Whether a control can be reached, whether a line is in sight or covered, and whether a control moved (1 px or more, measured) are yours.
7. Save and push after every second scenario: to the branch this session was given or, if none, to a new branch `claude/cloud-walk-735-event-c` (a second try adds `-2`), never the job's own, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (what your scripts printed; git leaves `.log` files out), your scripts, and EVERY picture, never cropped. Push nothing else. **The repository is public:** before each push look through them for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names.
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

**PUB** (the published working day, c1's setup; `k.input('Cinder', 'Duty', 17, 'Gate')`, then `k.publish(4)`): on Inputs a Duty for Cinder, Title "Gate", Fri 17 Jul, **Add**; Edit Schedule, the date **Jul 17**, a name in each of CUR CK, SKED CK, PLANNED BY, APPROVED BY, **Publish day**: the day reads ORIG. The demo has another duty that day, Nomad's.

**c1. A public holiday saved by "Save and move" on a published working day with a duty** · Saber · (a), (c), (d) P; (b), (e) D
- **Setup:** PUB; note Cinder's line in the OIL tracker (`oil-tracker`, then `oil-row-ammo`); a Note "Camp" on 17 Jul; open it, press **PH**: read the green words. **Move…**, **Save and move**.
- **Presses:** (a) the list opens: read it; **Later**; the bell, and close it; then 24 Jul (**Confirm**). The bell again. Cinder's OIL. Then Undo step by step until Camp is gone, naming each step and what it put back. Reload.
 (b) **Yes · FO** for Cinder alone, **Save**; the bell: how many are left? 24 Jul. Undo step by step; then Redo as many. In a second world, with the answer saved and the event moved: publish the 17th again (sign the four, **Publish AL1**), and read Cinder's OIL.
 (c) **Cancel** the move in place of a day; the bell's line, answer both there, **Save**; publish the 17th again; Cinder's OIL; then Undo of the event's save, and publish once more; Cinder's OIL.
 (d) The list left by its ✕; by Escape; and, each in a fresh world, a press on the grid beside it, which does not leave it: the list is a window that stays while the page behind it works [D641]. Does it stay, and is the day under that press picked for the move (on P, is **Confirm** offered)? In each: is the move still on?
 (e) Two controls: **Off day** pressed in place of PH; and PH on Sat 18 Jul, which is no working day.
- **EXPECTED:** the list opens by itself over the grid, "Camp is now a public holiday." above it, a line for each input that earns [D783]; the move is still on beneath it [promise]; no tap on the list lands the event. After **Later** the schedulers' bell carries one line for the holiday, counting what is left [D783]; a part answered, it counts the rest. OIL is earned only once the day is published again, as the green words say [D4740]. Undo takes the move first and the changes last, no step skipped [D4993]. (e) an Off day opens no list and earns nothing [D21].
- **RECORD:** is the answer a step of its own, and its place in the order. After the event has moved: what the bell says; any OIL on 17 Jul, now a working day again, before and after it is published again; whether 24 Jul asks anything.
- **DISPROVED BY:** after **Later**, ✕ or Escape, the tap for the day taken by something else; OIL kept for a day that is no holiday, once published again; a count in the bell that differs from the list it opens.
- **PICTURES:** the list; the bell each time; the tracker's line each time; the grid at each Undo.

**c2. Two holidays of one name side by side, one deleted** · Saber · P; then look on L · then Ranger
- **Setup:** Cinder's line in Balances; LL for Cinder on Wed 15 Jul (`cell-ammo-2026-07-15`, `bid-LL`); CAMP, an Off day on 14 Jul; a second "Camp", Public holiday, on 15 Jul. Her line after each.
- **Presses:** (a) AWAY with "camp" (the 14th); HOLIDAYS, the line of the 15th, **Delete**, **Keep editing**; then **Delete**, **Discard**. Read her days left in Balances, in her own window (her name there), in the bar over the grid, and on the Events and Holidays lists. Reload; again. Undo is gone with the reload: in a second world Undo before it, and read again.
 (b) The case this job began with: "Camp" an Off day over 14 and 15 Jul, LL on the 15th; AWAY with no change; the holiday cut to 14 Jul alone; **+ Add** a Public holiday "Camp" on 15 Jul. Leave War: is the old window there? Open the 14th's Camp, **Delete**. Her days left.
 (c) The two Camps made two ROWS: Event 1 and Event 2, both on 15 Jul, a PH and an Off day; delete the Off day.
 (d) Ranger signs in (`k.reload('us')`) after (a): the grid, a tap on Camp, his Inputs and My Leave.
- **EXPECTED:** her days left: one fewer with the LL, back again once the 15th is a public holiday, one fewer once it is deleted [D3214]; on the host's run 19, 18, 19, 18. (a) asked; Keep editing: both stand, the figure unchanged; Discard: the 15th alone goes [D4991]. (b) the old window is gone, and Delete takes the 14th alone; her figure does not change [D4991, its very case]. (c) the one chosen goes. Every place shows the same figure, before and after the reload. (d) Ranger can open no edit.
- **DISPROVED BY:** the other Camp touched; two figures that differ; a holiday lost that nobody opened.
- **PICTURES:** both lists before and after; her figure in each place after the reload; (b) the Leave War as he comes back.

**c3. Undo and Redo of a holiday, the event opened afresh each time** · Saber · P; (b) on D
- **Presses:** (a) AWAY with "camp"; Camp to 14–15 Jul, **Save**, **Discard**. Then, from the Leave War: Camp opened, "camp", **Undo**, **Keep editing**, **Undo**, **Discard**; opened again, "camp", **Redo**, **Discard**; opened, "camp", **Undo**, **Discard**. The last once more with the window left open behind Inputs, the Undo pressed there. (b) D: the same by ✕ first, for the shade covers Undo: is there any way to reach Undo with the window open?
 (c) The last step, each in a fresh world, the event window open with "camp": another event ("Visit" on 21 Jul); a bar; a preset renamed; an Event row added; a leave bid (Cinder, 22 Jul); a meeting. **Undo**; then open again, "camp", **Redo**.
 (d) The same with the window untouched. (e) An untouched and a changed NEW event's window; **Edit presets** up over a changed event.
- **EXPECTED:** where the step changes an event, an Event row or a preset: asked when something is not saved, quiet when not, and then the window is closed [D4990, D4992]; Keep editing undoes nothing [D3413]. A leave bid: nothing asked, the window stays with "camp" [D4990]. Redo the same [D4990, reading].
- **RECORD:** the meeting, whose Undo shows the Inputs page: what the event window holds on coming back.
- **DISPROVED BY:** a window left showing an event that is no longer so; a step taken before the answer; an Undo that took two steps.
- **PICTURES:** each question; the grid after each Discard; the window after the leave bid's Undo.

**c4. Two forms half filled, then out** · Saber · P, then L
- **Presses:** AWAY with "camp"; HOLIDAYS, **+ Add**, "Visit", 21 Jul. **Logout**: read. **Keep editing**: where is the cursor, is his box in sight? **Logout**, **Discard**. Sign in again. Then in a fresh world the same with squadron **149**; **Discard**; look at 149's Leave War and Holidays; go back to 142. Then with only the holiday's name typed (one box) beside "camp". Then, in the form, **Cancel**: what of the event?
- **EXPECTED:** one card names both: the holiday form and "Leave War event: Camp, 14 Jul" [D3413, D3442; the long name: promise]. Keep editing: signed in, both as typed, the cursor in the holiday form, in sight [D3413]. Discard: signed out; on signing in neither draft is there and Camp is as saved. 149 shows nothing of 142's drafts or days, and Camp and its holiday are untouched on coming back. With one box in the holiday form only the event is named [D4992, D3613].
- **RECORD:** the exact words of the card. The form's **Cancel**.
- **DISPROVED BY:** two cards, one after the other; a draft that comes back; anything of 142 on 149.
- **PICTURES:** each card; after Keep editing; after signing in; 149's pages.

**c5. A waiting move keeps to its own event** · Saber · D, then (a), (c), (d) and (h) on P
- **Newest part of the build.** Each case twice: once by **Move…** with nothing changed, once after "Camp A" and **Save and move** (then it is Camp A that waits). The move bar "Tap a day to move this event" is up; then:
 (a) the gear, **Calendar…**, Holidays: Camp deleted, "Visit", Off day, put on 14 Jul; the Calendar's ✕; 22 Jul tapped (`k.poke` at the cell, for the bar may be gone). (b) Camp deleted, nothing in its place; 22 Jul. (c) Camp's date to 16 Jul; in another world its name to "Fair"; 22 Jul. (d) the gear, **Events…**, Camp's ✕ twice, the note's **Undo**, the list closed; 22 Jul. And ✕ twice, then **＋ Event** "Visit" on 14 Jul.
 (e) A bar over 14 to 16 Jul waiting: in the Holidays form cut to 14–15; 22 Jul. (f) **Events…**, Camp's pencil: its Kind changed, **Save**; 22 Jul. A PH of the preset's own name waiting: **Edit presets**, PH renamed; its kind changed; 22 Jul.
 (g) **What must go on:** an unrelated Off day saved on 28 Jul by the Holidays form; an event made or deleted elsewhere by the Events list; an Event row added; 22 Jul.
 (h) The move waiting: Undo; Redo; squadron 149 and back; VIEW 2027 and back; Inputs and back; the member view and back; then, each time, 22 Jul tapped. On 149 and in 2027 tap a day too.
- **EXPECTED:** only the event he pressed "Move…" on ever moves [D4993]. Where it no longer stands where it was picked, under its name and on its days, the bar goes by itself and the tap moves nothing: (a) Visit stays on 14 Jul; (b), (c), (d), (e) the same [promise]; (d) the note's Undo brings Camp back, never the move [promise]. (f) a changed Kind, or its preset changed, is still that event: it moves, as it now is [promise]. (g) the move goes on and Camp lands on 22 Jul [promise]. (h) after Undo, the squadron, the year and Inputs the move is over, and nothing moves on any of them [promise]; in the member view a day tapped moves nothing.
- **RECORD:** (h) the bar in the member view, and what a day tapped does once he is back in the admin view. What tells him that the move is over. What a tap on 22 Jul does instead.
- **DISPROVED BY:** Visit, or any other event, moving; a bar that stands for an event that is gone; a move that ends for an unrelated holiday.
- **PICTURES:** the bar before; the moment the event went; after the tap; the Events list at the end of each.

**c6. Letters put back keep following their preset** · Saber · P and D
- **Presses:** (a) PH on 14 Jul by its preset. Open it, On grid to XY, then back to PH, **Save**. **Events…**, **Edit presets**, PH's letters to HOL, **Done**: what does the 14th print? (b) The same for a PH made in the Holidays form; for a PH over 14 to 16 Jul repeated, opened whole by its pencil; for a bar. (c) A PH with its Kind picked under **Other…** and its letters typed by hand, which stands on its own. (d) As (a) but through **Move…**: XY, back to PH, its date changed and its name left as it is, **Save and move**, 22 Jul; then the preset's letters. (e) A name of its own, "Polling Day" under PH, its letters typed and put back.
- **EXPECTED:** (a), (b), (d) the day follows: it prints HOL; each day of the run does [D4971: an event that follows a preset stays one that follows it; putting back is no change, D4992]. (c) it stands on its own and keeps PH [D4971]. After each **Save** with everything put back the Undo arrow names the same step as before.
- **RECORD:** (e) what it prints, before and after.
- **DISPROVED BY:** a follower that no longer follows; a run split in two lines in the Events list; an Undo step for a Save that changed nothing.
- **PICTURES:** the grid before and after HOL; the Events list.

## The report

`report.md`, at most 1,500 words, its text your final message too, sent once after every browser is closed:
1. The commit, the bundle, the app's date, the browsers and their versions (which engine the phone ran in), no model name, the `thinking=` line, start and end times.
2. One row a scenario and size: PASS / FAIL / NOT DONE / RECORD, its deciding picture's file name, one or two plain sentences. One failed line makes it FAIL: name the line.
3. Every RECORD, with the exact words and its picture. **"For the owner":** the three things above and each "reading" or "[promise]" line you judged, with its picture.
4. Each fault: who, which page, every press, what is seen, what it costs; twice or once; script and picture. Then leads, and "My own roads".
5. What was hard to find in the plain round. What you did not look at, and why; what only a real iPhone can show.
6. Pictures, how many; page errors; the branch. You are the second walker of a high-risk change and sign off nothing: you look for bad data. Write what you would hold back, and why.
7. `FINDS: none`, or one line for each fault: `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FIND <n> | NO PRESSES KNOWN | <what was seen, what was tried>`.
8. The very last line: `END: <done> of 6`.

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
- **The OIL list** `win-oilday`: `odl-lead` (the line above it), `odl-count`, a row `[data-testid^="odl-row-"]:has-text("Cinder")`, in it `[data-testid^="odl-yes-"]`, `[data-testid^="odl-no-"]`; `odl-yesall`, `odl-noall`, `odl-left`, `odl-later`, `odl-save`, ✕ `win-oilday-x`. The bell's line: `[data-testid="bell-list"] button:has-text("Camp")`. **The OIL tracker** `oil-tracker` opens `oil-sheet`, Cinder's line `oil-row-ammo`.
- **Edit Schedule:** the date `#eWeek [data-sbday="4"]` (Friday) opens the board; `#schedBoard [data-sign="cur"]`, `"sked"`, `"plan"`, `"appr"` (a list each: `selectOption({ index: 1 })`); **Publish day** `#schedBoard [data-beak="4"]`; again after a change **Publish AL1** `#schedBoard [data-alpub="4"]`; `#schedBoard .verchip`; **Done** `#sbDone`. On the board Undo is `#sbUndo`.
- **A person's window:** her name in Balances `bal-name-ammo` opens `person-window`. My Leave `my-leave`.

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
