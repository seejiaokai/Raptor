# Walk order S2a: second walker, "Changes" and a man between two squadrons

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
7. When done, push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-593-msqguard-s2a` (a second try adds `-2`); never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`, holding `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture (pictures may be cut to 256 colours to keep the push small, never cropped). Push only that folder: no script, no edited library.
   The repository is public: before the push read through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. The report: the commit, the bundle, the app's date, the browser versions, no model name, the `thinking=` line, start and end times; every scenario below by its number, PASS / FAIL / NOT DONE, with its picture's name and one or two plain sentences of what was seen; every RECORD with its picture; every "THE LISTS DIFFER" with exactly what you saw; the number of pictures; the branch; and a last line `END: <done> of 5`.

## The brief

- **5 scenarios, about 49 minutes of walking** (the designers' estimate, not measured). Walk them in the order given. If time runs out, stop at a finished scenario and mark the rest NOT DONE; push what you have. Save the report and push after every three or four scenarios, so that a stop loses little.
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

**HOW "CHANGES" IS READ, on every row.**
1. Edit Schedule, the week that holds the day loaded → the clock in the top bar → "All changes" (your own changes are never under "New to you"). Read it on "Week", then on each day, by Item and by Who.
2. A member has no clock: on View-only Sched he presses the count beside the day. A day with no line has no count.
3. By Item the heading carries the man's name and the line may leave it out. Judge man, leave, days, old and new.
4. A line that leads somewhere is a button. One that does not is plain text and says, resting the mouse on it, "This change has no place on this page to go to" (D338). On a phone a tap shrinks the window to a bar with "Show ▴".
5. Undo and Redo take back only the signed-in person's own steps, made with that squadron on screen; signing out empties them. Close every Leave War window before pressing Undo.

**What is told:** every change to an absence is one line, on its days (D263). A leave's half is said, "LL (AM)" (D4419); a leave with set hours says its hours, "LL (08:00–09:00)", never a half (D4434). Not told: placing a bid, its Undo and Redo (D4435); a member changing his own waiting bid from one kind to another, its Undo and Redo (D4511).

**MOVE (planted: no screen can move a man between squadrons).** Ranger is 142's to Wed 15 Jul and 149's from Thu 16 Jul. In this order:
1. In a world of its own, load the **week of 13 Jul** instead. Make everything the row needs first, on screen. Ranger's 14 to 17 Jul should hold no leave.
2. Wait until no saving mark shows. Sign out.
3. On the sign-in card lay two rows in the app's own saved form, in the page, then reload:
```js
await page.evaluate(men => {
  men.forEach((m, k) => {
    const id = n => 'h' + (Date.now() + k * 10 + n).toString(36) + Math.random().toString(36).slice(2, 6)
    const put = r => localStorage.setItem('raptor:settings/home:' + r.id, JSON.stringify(r))
    put({ id: id(0), pid: m.pid, unit: 'u142', from: '2026-07-15' })   // his squadron of today: his FIRST row covers every day before it too
    put({ id: id(1), pid: m.pid, unit: 'u149', from: '2026-07-16' })   // the new one, from tomorrow
  })
}, [{ pid: 'bane' }])
```
   `bane` is Ranger. For Cutter as well add `{ pid: 'psy' }` to the list. Both rows are needed: the second alone would move his past too.
   (`saveMove(w, { pid: 'bane', from: 'u142', to: 'u149', day: '2026-07-16' })` in `raptor-port/scripts/handpass/msq/msq-rs-lib.mjs` does the same: it lays the two rows, the first from 1 Jan 2026, reloads and signs in again. Use either, never both.)
4. Sign in. **Assert before any step:** on 142's Leave War he is 142's on Wed 15 and not on Thu 16; on 149's he stands from Thu 16; what you made is still there.
5. Write "planted" beside every result of this world.

**Which squadron is on screen:** the top bar's number ("142 ▾") → "Schedules" → 149. Saber sees both; Kestrel only 149; Hunter only 142. Read a change in 142, then in 149; go back to the first before you press Undo; read both again after Undo, after Redo and after a reload. Only then sign out.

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
- "This change could not be saved." is said without a reason when a day has become another squadron's.
- An Undo or Redo that would put leave back into a squadron whose day it no longer is, is refused in words, and Undo stays on that step.
- A meeting shared by two squadrons can stick after an Undo of its acceptance, and 142's next amendment may carry what 149 typed on a meeting that has become 149's: a job of its own.

## Your scenarios

### W3-4 · Saber · a man put into and taken out of a shared input · D; the taps on P too · 11 min
World: a fresh world for each input, so that none covers another. Each on the Inputs page, Wed 22 – Fri 24 Jul: (a) a Meeting "Sync" for Hunter, Ranger and Cutter; (b) an LL for Hunter and Ranger; (c) an OD for Hunter and Ranger.
1. Take Ranger out in the input's window, Save. Read "Changes" on "Week" and on all three days; tap the line on each.
2. Undo; tap. Redo; tap.
3. Put him back; read and tap on "Week" and each day.
4. In (a): put ALL AVAIL in beside the others. Read. (If the picker does not offer it for three days, use a one-day meeting.)
5. In (a): delete the meeting. Tap the older lines.

EXPECTED
- Lines: "Ranger · Sync 22 Jul–24 Jul · taken out", then "… · added"; each ONCE, never doubled, on "Week" and on all three days (D4514 adds a second copy only for a second squadron).
- Taps:

| Input | "taken out" | "added" |
|---|---|---|
| Meeting (one row for all) | the meeting's one row, on the day picked, though Ranger is out of it | Ranger's place on it |
| LL or OD, he has no part left | plain text, no button (D4498) | Ranger's own row |

- 4: told once. 5: the older lines are listed, no button, and never lead to another input.

Lessons: 12, 23, 25, 28.

### W4-1 · Saber · a shared input on a published day: who is marked, what the names do, where each line leads · D; steps 3 to 7 on P too · 9 min

**Yours: steps 3 to 7. Do the set-up and steps 1 and 2 quickly, and judge only what they must hold for the rest.**
World: fresh. On Inputs file ONE OD for four men, Hex among them, Mon 20 – Wed 22 Jul (it stands under Unavailable). Sign and publish Tue 21.
1. Make a small unrelated change on Tuesday, then sign the four boxes for the next amendment.
2. On Hex's own Unavailable row type a remark. Look at Tuesday on the week, on the board, and on View-only Sched's working copy.
3. "Changes", All changes: tap every line about Hex on "Week", then with Mon, Tue and Wed picked. The same line in "To go out".
4. Undo; tap again. Redo; tap again. Does the mark go and come?
5. Take **another** man out in the input's window. Tap "taken out" on "Week" and each day.
6. Put him back. Tap both lines.
7. Give Hex sick leave on Tue alone. Tap Hex's lines on Mon, Tue and Wed.
8. Publish AL1, reload, look at the rows again.
9. File one OD for Blade alone on Thu 23, remark "Family". Sign and publish Thursday. Then file the very same OD for Blade again. Look at the marks on Thursday.

EXPECTED (D4498, D4499, D3013; the names: D103, D178)
- 2: the four names clear. "1 pending" more than before. Only Hex's row is dotted, on all three surfaces.
- 3: every line that is a button lights **Hex's own row**, on the day looked at, or from "Week" on a day the line is about. Never a neighbour, never the sick leave. The window stays open.
- 4: after Undo the line leads to Hex's place in the shared input; after Redo to Hex's own row. The mark goes and comes.
- 5: plain text, no button. 6: buttons again, to that man's row.
- 8: the mark is on the rows that read differently and on no other; the same after the reload.
- 9: the two rows read exactly alike, and both are marked (D4499).
- Known: a line that names nobody ("OD added · …") goes to the input's first row.

Lessons: 1, 3, 5, 9, 22, 25, 28.

### W6a-1 · Ranger; read by Saber in 142 and by Kestrel in 149 · his own things, changed by himself across his move · D · 12 min
World: MOVE. Before the plant, on screen: Ranger's Appointment "Physio" 14–17 Jul, remark "Room 2"; an LL 15–17 Jul; a medical 15–17 Jul (in a world of its own: it would cut the LL). Plant, then as Ranger:
1. Cut Physio to 16–17 Jul, remark "Room 5", in ONE save. Undo. Redo.
2. Change the LL's remark.
3. Change the medical's remark.
4. File a new Meeting 15–17 Jul.
5. Delete it.
Read 142's and 149's "Changes" after each, on "Week" and on each day, 14 to 17. Tap the lines.

EXPECTED (D4512, D4432)
- 1, in 142: one line, the dates, on 14 and 15 Jul; no word of "Room 5"; it opens nothing. In 149: the dates AND the remark, on 16 and 17 Jul; it opens the entry there. Undo and Redo told in both, on those same days.
- 2 to 5: each told in 142 on the 15th only and in 149 on the 16th and 17th.
- Ranger gains no edit on anybody else's row in either squadron.

Lessons: 1.

### W6a-2 · Saber, then Ranger · a meeting both squadrons hear of · D · 11 min
World A: MOVE for Ranger. Before the plant: a Meeting "Sync", 15–17 Jul, Hunter and Ranger. World B: the same with Cutter in it too, and Cutter's move planted beside Ranger's (his id is `psy`), so that one of 149's stays in the meeting.
1. A: take Ranger out. Read "Changes" in 142 and in 149 on "Week", 15, 16 and 17. Tap each. Undo. Redo. Put him back. Read both each time.
2. A, fresh: take him out **while** the hours, title and remark change in the same save. Read 149.
3. B: as 1.
4. A, fresh: Ranger signs in and presses "Take me out".

EXPECTED (D4514, D2243)
- 1: "Ranger · Sync … · taken out" in 142 on all three days and in 149 on 16 and 17 Jul, the same words; "· added" the same; Undo and Redo in both. 142's line opens the meeting, on each day; 149's opens nothing while he is out of it.
- 2: 149 hears only that he is out, by the name it had.
- 3: the lines as in 1. 149's tap may lead to the meeting where Cutter's days keep it 149's; otherwise it is plain text. RECORD which: designer 1 could not settle it.
- 4: told in both.

Lessons: 25.

### S2a-X · Saber · make it go wrong · D · 6 min
World: fresh for each.
1. Bad data: a shared input whose men are taken out one by one until one is left; the same man put in twice; a remark of spaces only; a title that is another man's callsign.
2. The last press after a switch: with "Changes" open in 142, pick 149, then press where the line was; pick another week, then tap; Undo with "Changes" open on another day.
3. After every one: reload, and compare what is SAVED with what "Changes" says.

EXPECTED (D4342)
- A tap never lands on another man's row or in another squadron. No line is told twice, none lost. RECORD every plain line that you expected to be a button.

Lessons: 1, 25, 63.

## What earlier walks missed: check these on your rows

- 1. A surface with more than one state: a table of state × every reading it shows, each cell looked at.
- 3. After every press: what tells the person it happened, and what is out of sight, pictured.
- 5. A box or row moved into sight: checked at its resting place against everything that can stand over it, pictured there.
- 9. Every list measured, heading against figures on every line, phone and desktop, each kind of row inside it.
- 12. Every page each window can be opened from: open and close it from each; the window in sight, the page under it as left.
- 22. What a person is meant to see is checked by what is drawn, pixels in its box, first frames included.
- 23. Before saying what a tap opened: what does a tap on that kind of entry open on an ordinary day? Walk the two side by side.
- 25. The thing made through the app's own controls in every place it can be put, not only where the demo data has it; each result read there.
- 28. On a phone, what a press opens proved on screen before anything in it is pressed; never a script that scrolls first.
- 63. A save's answer, or a count, set beside the screen, the Undo steps and what is saved after a reload; a press repeated, which changes nothing.

Last: the report, the pictures, the push, and the line `END: <done> of 5`.
