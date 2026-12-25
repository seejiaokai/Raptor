# Walk order W6b: a man between two squadrons: what his old squadron still sees, the refusals, midnight

You are one walker of a live walk of a leave-and-schedule web app with demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. Yours is the walk that counts; another walker may walk some of the same rows later.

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
7. When done, push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-593-msqguard-w6b` (a second try adds `-2`); never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`, holding `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture (pictures may be cut to 256 colours to keep the push small, never cropped). Push only that folder: no script, no edited library.
   The repository is public: before the push read through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. The report: the commit, the bundle, the app's date, the browser versions, no model name, the `thinking=` line, start and end times; every scenario below by its number, PASS / FAIL / NOT DONE, with its picture's name and one or two plain sentences of what was seen; every RECORD with its picture; every "THE LISTS DIFFER" with exactly what you saw; the number of pictures; the branch; and a last line `END: <done> of 5`.

## The brief

- **5 scenarios, about 30 minutes of walking** (the designers' estimate, not measured). Walk them in the order given. If time runs out, stop at a finished scenario and mark the rest NOT DONE; push what you have. Save the report and push after every three or four scenarios, so that a stop loses little.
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
- "This change could not be saved." is said without a reason when a day has become another squadron's.
- An Undo or Redo that would put leave back into a squadron whose day it no longer is, is refused in words, and Undo stays on that step.
- A meeting shared by two squadrons can stick after an Undo of its acceptance, and 142's next amendment may carry what 149 typed on a meeting that has become 149's: a job of its own.

**If time runs short,** leave out the look on P of W6b-1 first. Walk W6b-5 before W6b-4, and keep the last 5 minutes for W6b-4.

## Your scenarios

### W6b-1 · Saber, Hunter, Kestrel · a line about a day that is no longer that squadron's · D and P · 8 min
World: MOVE. Before the plant: a Meeting of Ranger's own, 15–17 Jul, re-worded by Hunter; and, for step 3, an LL of Ranger's on Fri 17 Jul.
1. In 142 tap the line on "Week", 15, 16, 17.
2. Kestrel, in 149: re-title the meeting "Private". Back in 142: read the line, its heading and its hover.
3. In 149 move his leave from the 17th to the 15th–16th. Tap 149's own line, from the 17th.

EXPECTED (D2194, D2243, D4432)
- 1: from "Week" and from the 15th it opens the 15th. With the 16th or 17th picked it is plain text.
- 2: "Private" is nowhere in 142.
- 3: it goes to the 16th, never the 15th.

Lessons: 25, 28.

### W6b-2 · Hunter, Kestrel, Saber · 142's published day, "To go out", after he has gone · D, a look on P · 8 min
World A: before the plant: Fri 17 Jul published in 142; **then** an LL for Ranger on the 17th ("1 pending"). World B: before the plant: Ranger's approved LL 16–17 Jul, and Fri 17 published **with** it. MOVE in both.
1. A: Hunter: "Changes" → "To go out" → Fri. Kestrel changes that leave's remark to "Knee". Hunter reads again.
2. B: Saber: 142's Friday, "To go out". In 149 change that leave's remark to "Secret", and its kind. Back in 142 read "To go out", "All changes", "Week" and every day.
3. A leave of Ranger's of 15–17 Jul (a world of its own): in one save cut it to the 15th with a new remark. Read 149.

EXPECTED (D2194, D4432)
- 1: "Ranger · LL", "moved off this day", no button, and never "Knee".
- 2: "… moved off this day", plain text. Neither "Secret" nor the new kind appears anywhere in 142.
- 3: 149 hears only that it was shortened.

Lessons: 25, 33.

### W6b-3 · Saber · the refusals there · D · 5 min
World A: MOVE; before the plant Ranger has a **waiting** LL on Fri 17 Jul. World B: MOVE; before the plant an **approved** LL on Fri 17 Jul.
1. A, from 142: Approvals: "Refuse". Then "Approve". Then "Delete" where it is offered.
2. A, fresh: the grid, if it lets a drag reach that day: DRAG it, "Refuse".
3. B, from 142: "Refuse" the approved leave of the 17th.

EXPECTED (D2243)
- 1: Refuse: "This change could not be saved.", ONE full stop, the line kept. Approve names 149 and the date. Delete, where offered, goes.
- 2: "1 not changed: This change could not be saved.", one full stop.
- 3: stopped in the same words, one full stop, the leave whole.
- Known: that this sentence gives no reason.

Lessons: 33.

### W6b-4 · Saber · midnight with "Changes" open · D, a browser of its own, clock Wed 15 Jul 23:50 · 3 min
World: MOVE, one line in 142 about a day of Ranger's after his move.
1. Open "Changes" in 142. Run the page's clock past midnight; touch the page. Read again. Reload. Read again.

EXPECTED (D2194)
- Nothing appears that 142 may not see. Every reading follows the new day without a reload.

Lessons: 29.

### W6b-5 · Ranger; read by Saber in 142 and by Kestrel in 149 · his own medical across his move, told in both · D · 6 min
World: MOVE. Before the plant Ranger files on Inputs an ATT C 15–17 Jul, remark "Knee", "No document". A sign-in empties the Undo list, so in each step he makes the change **with** its Undo and Redo first and only then signs out; the lines stay to be read.
1. Ranger: the remark "Knee" → "Knee, light duty". Undo, Redo. Read both squadrons.
2. Ranger, in ONE save: the end date 15 Jul and the remark "Secret". Undo, Redo. Read both.
3. A fresh world: Ranger deletes it. Undo, Redo. Read both.
Read "Changes" (All changes) on "Week" and on 15, 16 and 17 Jul, by Item and by Who.

EXPECTED (D4512, D4432)
- 1: the line about the remark is in 142 on the 15th, and in 149 on the 16th and the 17th, in the same words; Undo and Redo on the same days.
- 2: 142 has the dates and the remark. 149 has the dates ALONE, on the 16th and the 17th: "Secret" stands nowhere in 149, not on "Week", not on a day, not by Item, not by Who. Undo and Redo are told in both, on the same days.
- 3: told in each squadron on its own days.
- Nothing is missing or told twice in either list. Neither Ranger nor Osprey (sign him in once) gains a button on the other squadron's rows.

Lessons: 25, 33.

## What earlier walks missed: check these on your rows

- 25. The thing made through the app's own controls in every place it can be put, not only where the demo data has it; each result read there.
- 28. On a phone, what a press opens proved on screen before anything in it is pressed; never a script that scrolls first.
- 29. Anything that reads today: the clock moved past midnight with the page open, and again on reopening.
- 33. Every line of words pictured is read as its reader: who sees it, does it ask him to do what is his, is what it tells him to use on his screen?

Last: the report, the pictures, the push, and the line `END: <done> of 5`.
