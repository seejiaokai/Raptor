# Walk order S1a: second walker, the second "Refuse" on one man

You are one walker of a live walk of a leave-and-schedule web app with demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. **You are the second walker of these rows.** Another walker has walked, or is walking, them: you never see his report, and you never sign off. Besides the row as written you do three things on every row (D4342): make bad data appear; press the last button again after a switch of person or of squadron; and judge what is **SAVED after a reload**, not only what the screen says. The last row is yours alone.

## The order

1. A live walk for the job MSQ-GUARD, not a bug check of its own: change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser.
2. `git fetch origin 09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`, check that commit out, print `git rev-parse HEAD`. It must be `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. The clock is UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Your clock: Wed 15 Jul 2026 09:00**, set before each world opens and left running, unless a row says otherwise. Print the date the app shows.
4. Serve the build in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. The demo admin's sign-in is in `raptor-port/e2e/app.ts`, the other demo sign-ins in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there, never print one.
   Desktop browser: the installed one, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit` (from `raptor-port/`, or its parent if that has a package).
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   Swipes and drags by finger: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe. No row of yours needs a finger drag; if you use one and it does not work: NOT DONE.
5. Below: the brief, the legend, the worlds, your scenarios whole, the lessons for your part. They are all you need. Read no report, sheet, plan or list of an earlier walk in the repository, and do not look in its history or its notes for what was changed: this walk is blind. Where to click for the common tasks: `raptor-port/docs/find-your-way.md`, only the part of it for your area.
6. Anything about fit, wrapping or an exact look (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, and go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight, **is** yours.
7. When done, push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-593-msqguard-s1a` (a second try adds `-2`); never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`, holding `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture (pictures may be cut to 256 colours to keep the push small, never cropped). Push only that folder: no script, no edited library.
   The repository is public: before the push read through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. The report: the commit, the bundle, the app's date, the browser versions, no model name, the `thinking=` line, start and end times; every scenario below by its number, PASS / FAIL / NOT DONE, with its picture's name and one or two plain sentences of what was seen; every RECORD with its picture; every "THE LISTS DIFFER" with exactly what you saw; the number of pictures; the branch; and a last line `END: <done> of 6`.

## The brief

- **6 scenarios, about 38 minutes of walking** (the designers' estimate, not measured). Walk them in the order given. If time runs out, stop at a finished scenario and mark the rest NOT DONE; push what you have. Save the report and push after every three or four scenarios, so that a stop loses little.
- **Sizes.** D = desktop, the installed Chrome at 1536 × 864. P = phone, WebKit at 402 × 874, touch, scale 3. "touch Chrome" = the installed Chrome at 402 × 874 with touch. **The phone engine keeps no file** ("Couldn't save that document"): on P leave the files out, or walk the file part in touch Chrome, and say which.
- **PASS or FAIL against the EXPECTED line, as a person would see it.** RECORD = picture it and say what happened; never pass or fail. **THE LISTS DIFFER** = two designers expected different things: say what you saw, in the words on the screen, and pass or fail only the rest of the row. Where the words on screen differ from those quoted, write them down exactly, then judge whether what the row asks is there: who, what, which day.
- **Prove a control is on screen before you press it.** Never scroll or move the page for the person first. If a control named here is not where the row says, look for it as a person would (a menu, a folded panel), take one picture, and say where it was. The names come from the code and from earlier walks, not from a run of this order.
- **A picture after EVERY press:** one within about 100 ms, the pointer left where it was, and one settled. For windows over windows, picture the overlap.
- **"Saved" is claimed only after a reload.** Wait until no saving mark shows, reload, sign in again (the sign-in card shows after a reload, and the Undo list is then empty: reload last in a row that uses Undo), look again: the days, the person, the state, the hours, the remark, the "till" tick, the files.
- **Every refusal:** the words exactly, their full stops, the record at once, what Undo and Redo offer.
- **Before a FAIL is written:** what does the world really hold; what did the script really press; what did the box really read? Read a list or a note by looking it up afresh each time. Try it a second time in a fresh world. A fault seen in passing is written as a lead, with its picture. A tap the test browser sent with no click after it is NOT DONE, not a FAIL. A set-up step that could not act is NOT DONE, not a FAIL.
- **Three failed tries at one gesture:** write NOT DONE with what was sent, and go on.
- **Second presses** come 0.6 s after the first, unless a row says fast.
- **Two people act in turn in ONE tab,** signing out and in; never two live tabs. A sign-in empties the Undo list, so nobody's Undo can meet another person's change on screen: that is as meant.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell. A script outside `raptor-port/` finds its package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. Print a version line at the top of each run. Never run a rewritten script in the same step as the rewrite. No page-wide style that stops motion while you judge a motion or a first frame.
- **Ready helpers**, never pushed changed: `raptor-port/scripts/handpass/r375/rr-lib.mjs` (sign in, tap a day, press, picture, Undo, read a cell), used as in `raptor-port/scripts/handpass/r435/r15-host.mjs`. Run with `CHROMIUM_PATH=/usr/bin/google-chrome` and `--base http://localhost:4610 --dist none --out <folder>`; its `press()` scrolls to a control that is off the screen, so first prove the control is in sight. Its clock zone needs `'Etc/GMT-8'` in `raptor-port/scripts/handpass/c299/c299-lib.mjs`, in your working copy only: an earlier walker's edit of that file was refused by the repository's guard. If so, or if it does not fit, write your own small helper; do not spend more than ten minutes on it.
- **Real storage, never `?fresh=1`:** each world is a new browser context at the plain address.

## The legend

**People (all demo).** 142 and 149 are the two squadrons.

| Person | Sign-in | Who he is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: he may also work in 149 |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member |
| Kestrel | `ad9` | 149's admin |
| Osprey | `us9` | 149's member |

Hex, Blade and Cutter are members of 142.

**The app's names.** The Leave War's grid; its drag window is titled "Selected days"; the window over one day; **the day's list** (a day that holds two things opens a list, each with its own buttons); Approvals, Balances, OIL as tabs; ⚙ Settings with "Calendar…", "Events…". OIL is earned leave. "Changes" is the change history, opened by the clock in the top bar. "The bell" is the notifications list. A decided leave wears its button **lit**: "Approved" or "Refused"; pressing the lit one sends it back to waiting. "The names" are the four sign-off boxes of a day.

**The ruling behind this build (D4510), in short.** A refused leave forgets its hours and counts as its whole half of the day, and a half keeps one refused bid. So a second leave of the same half cannot be refused, or sent back to waiting, beside a refused one: the app stops the press and says why. New leave over a refused bid still replaces it (D4069).

## The worlds

**Each world:** a new browser context on real storage, the clock at Wed 15 Jul 2026 09:00. Saber signs in. Leave War → the chip that reads "Bidding closed" → JUL → ✕ (there is no Apply; the chip then reads "Open for bidding 15 Jul – 31 Jul"), so that July is open for bidding. Edit Schedule → the calendar button → 22 Jul, so that the week of 20 Jul is loaded ("Changes" shows only the loaded week). Look at Ranger's 20 to 24 Jul on the Leave War: they should hold no leave; if one does, use another man and say so. The demo gives Ranger a meeting on Thu 23 Jul at 10:00 and an appointment on Thu 16 Jul at 17:00: neither is leave. Make one unrelated change first (an LL for Blade on Wed 8 Jul), so that an Undo too many or too few shows.

**THE PAIR on a day ("Dentist" and "Bank").** Two approved LLs of one morning. All by Saber, never by the man himself (an admin's change of hours keeps the leave the war's own, a member's does not). Earlier walks pressed these steps in this order:
1. Leave War → JUL, Auto-approve on → the man's day → AM → Remarks "Dentist" → LL.
2. The same day again (the morning's window opens, "Dentist" in its Remarks) → PM first, which empties the box → then type Remarks "Bank" → LL.
3. Inputs → List → the button with the dates → "All dates" → his "Dentist" row → start 08:00, end 09:00 → Save. Then his "Bank" row → 10:00, 11:00 → Save.
4. Leave War → the day (its list opens) → on the first entry's Document add `A.pdf`, on the second's `B.pdf`. Close.
5. **Assert before going on:** the day's list shows two approved LLs, 08:00–09:00 and 10:00–11:00, each with its own remark and file. If a change of hours dropped a remark, put it back in the day's list and say so. Write down +LVE as it stands.

(Two small PDFs with different words in them, made by your script.)

**DRAG.** On D: press in the first box, move at least 10 px **even when it is one box only**, then to the last box, let go. A press that does not move is a click, and a click on a day of two opens the day's list instead. By finger: rest about 300 ms until the box lights, then slide at an ordinary speed, rest 120 ms, lift. The window "Selected days" says which days it holds: read it before you press anything in it.

**HOW "CHANGES" IS READ, on every row.**
1. Edit Schedule, the week that holds the day loaded → the clock in the top bar → "All changes" (your own changes are never under "New to you"). Read it on "Week", then on each day, by Item and by Who.
2. A member has no clock: on View-only Sched he presses the count beside the day. A day with no line has no count.
3. By Item the heading carries the man's name and the line may leave it out. Judge man, leave, days, old and new.
4. A line that leads somewhere is a button. One that does not is plain text and says, resting the mouse on it, "This change has no place on this page to go to" (D338). On a phone a tap shrinks the window to a bar with "Show ▴".
5. Undo and Redo take back only the signed-in person's own steps, made with that squadron on screen; signing out empties them. Close every Leave War window before pressing Undo.

**What is told:** every change to an absence is one line, on its days (D263). A leave's half is said, "LL (AM)" (D4419); a leave with set hours says its hours, "LL (08:00–09:00)", never a half (D4434). Not told: placing a bid, its Undo and Redo (D4435); a member changing his own waiting bid from one kind to another, its Undo and Redo (D4511).

## Known already: not findings

- A problem only in data already stored; a scheduler who is not an admin (none exists); what the web page's own sign-in card or Logout loses; words for screen readers; two live tabs of one browser.
- Edit Schedule marks Mon 13 Jul as "Today" whatever the clock says: the demo's own week.
- On a computer the first press on Undo with a day's window open only closes that window.
- "Refuse" over days already refused gives an untrue reason, "a decision needs a bid, not a leave filed on the Inputs page".
- In the one-day window with a picked range, a remark, the "till" tick or a file set beside it is not saved by "Approve" or "Refuse".
- A remark typed with one "Refuse" of two leaves also lands on the one kept approved.
- His own list may say "put back to a bid by …" of a refusal.
- On a phone Approvals does not say "posting out"; a landed day may stand a few pixels under the +LVE column.
- The document viewer may name the approver as the one who placed the leave.
- A member clearing his own refused bid is not listed, but its Undo is.
- One man's **hours** changed on a shared input read "taken out" and "added".
- A sick leave filed in the middle of a leave tells "LL added" for the days after it.
- "Tap a gold dot" may stand where there is no dot; the bubble at a dot may leave out the name of a man put in or taken out.
- A line that names nobody ("OD added · …") goes to the input's first row.
- On a weekend day that earns OIL, one man's own remark on a shared duty may count twice.
- "To go out" says "moved off this day" also of a day that was deleted.

## Your scenarios

### W1-1 · Saber · the day's list: refuse one, then the other · D and P, both whole · 10 min
World: fresh, PAIR on Fri 24 Jul. In this row, on D, put each file on **with** its leave (steps 1 and 2 of the pair), before the hours are typed, and see that the change of hours keeps remark and file (it did when pressed once on a computer). Write down the +LVE figure, Ranger's War bal and the Pending figure before press 2, after 2 and after 3.
1. Tap Ranger's 24 Jul. The day's list opens. Measure where every button of both rows stands.
2. "Refuse" on Dentist.
3. "Refuse" on Bank.
4. The lit "Approved" on Bank.
5. "Refuse" on Bank again, as a fast double tap.
6. The lit "Refused" on Dentist.
7. If 6 sent Dentist back to waiting, refuse it again. On P tap, on D rest the mouse on, the grey "Approve" on Dentist.
8. Close, open again, reload, open the day again. D: open both files.

EXPECTED
- 2: Dentist reads lit "Refused" and keeps "Dentist" and its file.
- 3: an amber line, "Delete the refused LL (AM) first. Then this LL can be refused." Bank stays "Approved", 10:00–11:00, remark and file whole (D4510). On P the amber line is **in sight**: it is drawn at the list's foot.
- 4: "Delete the refused LL (AM) first. Then this LL can go back to pending." Still approved.
- 5: the same line as 3; nothing else pressed.
- 6: nothing is lost. Either Dentist waits with its words, or a reason names what holds the time. RECORD the exact words.
- 7: the grey Approve cannot be pressed; its reason names what holds the time (D1544).
- 8: one refused morning bid and one approved leave, as they stood: remarks, files, Bank's hours.
- No button in either row moved under the finger, at any press (D1361; the lesson 27).
- **THE LISTS DIFFER, say what you saw:** designer 1: the +LVE figure changes for Dentist only. Designer 2: Dentist refused alone moves nothing, since Bank still costs that half (D3031).

Lessons: 1, 3, 19, 27, 28, 30, 33, 55, 63.

### W1-2 · Saber · doing what the line says, then Undo and Redo to the bottom and back · D · 7 min
World: fresh, PAIR on Fri 24 Jul, "Refuse" on Dentist once (so the Undo list is clean).
1. "Delete" on the refused Dentist.
2. Open the day again. "Refuse" on Bank. Close.
3. Undo three times, a picture after each.
4. Redo three times.
5. Undo three times again.
6. Redo three times, reload.
7. "Approve" on the refused Bank.

EXPECTED
- 2: it goes now. Bank is a refused bid with "Bank" and its file.
- 3, first Undo: Bank approved again, 10:00–11:00. Second: Dentist's refused bid back with its remark and file, beside Bank. Third: Dentist approved, 08:00–09:00.
- 4 to 6: the same steps, forward and back. None is refused. No line says "Leave was added…" (D148, D4093: Bank stood all along, so it is not newer leave).
- 7: Bank comes back as the whole morning, "LL (AM)", its hours gone. That is as ruled until a later job (D4510). RECORD.

Lessons: 42, 63.

### W1-5 · Saber · Undo puts leave back beside a refused bid, three ways of taking it away · D · 5 min

**Yours: (b), (c) and (d). Leave (a) out.**
World: fresh, PAIR on Fri 24 Jul, Dentist refused. After each of (a), (b), (c): Undo, Redo, Undo.
- (a) "Delete" on Bank in the day's list.
- (b) Delete Bank on the Inputs page.
- (c) On the Inputs page change Bank's hours to 13:00–14:00.
- (d) After the last Undo of (c): Undo once more.

EXPECTED
- Every Undo goes. Bank is back approved at 10:00–11:00 with its words and file; the refused Dentist is untouched beside it (D148, D4093).
- (c): the Redo gives 13:00–14:00.
- Nowhere "changed this after your action".
- (d): Dentist approved, 08:00–09:00.

Lessons: 63.

### W2a-2 · Saber · a stopped press writes nothing; Delete and Approve in that window · D · 4 min

**Yours: steps 1, 3 and 4. Leave step 2 out.**
World: fresh, PAIR on Fri 24 Jul, Dentist already refused from the day's list.
1. DRAG the one box. Type "No cover". "Refuse". Read. What does the Undo arrow offer?
2. Empty the Remarks box. Press "Delete" ONCE. Read. ✕. Reload; read both leaves.
3. DRAG again. Type "No cover". "Refuse". This time ✕ with the words still in the box. Read both. Undo once.
4. DRAG again. "Approve".

EXPECTED
- 1: "1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Nothing is decided, "No cover" is still in the box (D4510, D4240, D4276). No Undo step was made: the arrow still names the step before.
- 2: the first press on Delete only asks; nothing goes. After the reload neither leave carries "No cover".
- 3: ✕ puts "No cover" on the leave dragged, the approved and the refused one alike, replacing what they held (D1339, D1341, as it is until D4480 is built). One Undo puts both old remarks back.
- 4: nothing is approved or lost; the reason names what holds the morning (D1544).

Lessons: 16, 19, 63.

### W2b-1 · Saber · the one-day window on a leave of several days, and one day of it · D and P · 7 min

**Yours: all of it, step 2 and the reload above all.**
World: fresh, PAIR on Fri 24 Jul; stretch Bank on Inputs to Tue 21 – Fri 24, still 10:00–11:00; only then refuse Dentist from the day's list.
1. Tap Wed 22. The window is titled with the leave's dates, "All 4 days" picked.
2. "Refuse".
3. The lit "Approved".
4. Pick "Wed 22" alone, "Refuse".
5. "Changes", All changes. Undo, Redo.
6. Undo, then do what the line of 2 says: open 24 Jul, "Delete" on the refused one, then "Refuse" from Wed's window again on "All 4 days".

EXPECTED (D4510, D1461, D1565)
- 2: "Nothing was decided. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." All four days unchanged.
- 3: the same, ending "can go back to pending."
- 4: Wed alone is refused; Bank stands on the other three. 5: "Changes" has one line, on Wed.
- 6: following the words works.

Lessons: 1, 19, 23, 33, 63.

### S1a-X · Saber · make it go wrong, one man · D · 5 min
World: fresh for each.
1. Bad data: hours that touch but do not overlap (08:00–10:00 and 10:00–11:00); the same hours twice; a leave from 11:00 to 13:00 beside the refused morning; a remark of 200 letters; a file named with an accent. Each with the second "Refuse".
2. The last press after a switch: open the day's list on Ranger, press another man's day, then "Refuse". Undo after picking 149 and coming back to 142.
3. After every one: reload, and compare what is SAVED with what the screen said.

EXPECTED (D4342, D4510)
- No refused bid ever loses its remark or its file unsaid. A press never lands on another man or in another squadron. RECORD the words of every refusal.

Lessons: 1, 16, 63.

## What earlier walks missed: check these on your rows

- 1. A surface with more than one state: a table of state × every reading it shows, each cell looked at.
- 3. After every press: what tells the person it happened, and what is out of sight, pictured.
- 16. After a refusal or warning at a box: tap away, tap it afresh, type the figure or words it shows.
- 19. Every window over another closed by each of its own ways; the window under it as it was. The app's question over a window: answered each way; then the same way out again, answered again; what stayed, closed and was saved.
- 23. Before saying what a tap opened: what does a tap on that kind of entry open on an ordinary day? Walk the two side by side.
- 27. Every press that changes what stands beside a control: each neighbouring control's box measured before and after; a move is a fault unless ruled.
- 28. On a phone, what a press opens proved on screen before anything in it is pressed; never a script that scrolls first.
- 30. On a phone every tap pictured within about 100 ms of the lift, beside the settled picture.
- 33. Every line of words pictured is read as its reader: who sees it, does it ask him to do what is his, is what it tells him to use on his screen?
- 42. Change a guarded value and put it back, by another admin and by Undo then Redo. Does the guard see it?
- 55. Double-tap each answer of a question quickly. What did the second tap press? Try the Undo and Redo keys while it stands.
- 63. A save's answer, or a count, set beside the screen, the Undo steps and what is saved after a reload; a press repeated, which changes nothing.

Last: the report, the pictures, the push, and the line `END: <done> of 6`.
