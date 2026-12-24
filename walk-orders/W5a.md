# Walk order W5a: "Keep editing" on a phone

You are one walker of a live walk of a leave-and-schedule web app with demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. Yours is the walk that counts; another walker may walk some of the same rows later.

## The order

1. A live walk for the job MSQ-GUARD, not a bug check of its own: change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser.
2. `git fetch origin e6d469981cf1bf21774c7bef7f312d18d7ff0e02`, check that commit out, print `git rev-parse HEAD`. It must be `e6d469981cf1bf21774c7bef7f312d18d7ff0e02`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. The clock is UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Your clock: Wed 15 Jul 2026 09:00**, set before each world opens and left running, unless a row says otherwise. Print the date the app shows.
4. Serve the build in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. The demo admin's sign-in is in `raptor-port/e2e/app.ts`, the other demo sign-ins in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there, never print one.
   Desktop browser: the installed one, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit` (from `raptor-port/`, or its parent if that has a package).
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   Swipes and drags by finger: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`; `finger()` in `raptor-port/scripts/handpass/c299/c299-a-lib.mjs` does it), since the phone engine's driver cannot swipe. Rows W5a-2, W5a-3, W5a-4 and W5a-5 use one. If it does not work: NOT DONE, for the PC.
5. Below: the brief, the legend, the worlds, your scenarios whole, the lessons for your part. They are all you need. Read no report, sheet, plan or list of an earlier walk in the repository, and do not look in its history or its notes for what was changed: this walk is blind. Where to click for the common tasks: `raptor-port/docs/find-your-way.md`, only the part of it for your area.
6. Anything about fit, wrapping or an exact look (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, and go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight, **is** yours.
7. When done, push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-593-msqguard-w5a` (a second try adds `-2`); never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`, holding `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture (pictures may be cut to 256 colours to keep the push small, never cropped). Push only that folder: no script, no edited library.
   The repository is public: before the push read through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. The report: the commit, the bundle, the app's date, the browser versions, no model name, the `thinking=` line, start and end times; every scenario below by its number, PASS / FAIL / NOT DONE, with its picture's name and one or two plain sentences of what was seen; every RECORD with its picture; every "THE LISTS DIFFER" with exactly what you saw; the number of pictures; the branch; and a last line `END: <done> of 7`.

## The brief

- **7 scenarios, about 35 minutes of walking** (the designers' estimate, not measured). Walk them in the order given. If time runs out, stop at a finished scenario and mark the rest NOT DONE; push what you have. Save the report and push after every three or four scenarios, so that a stop loses little.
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

**DRAG.** On D: press in the first box, move at least 10 px **even when it is one box only**, then to the last box, let go. A press that does not move is a click, and a click on a day of two opens the day's list instead. By finger: rest about 300 ms until the box lights, then slide at an ordinary speed, rest 120 ms, lift. The window "Selected days" says which days it holds: read it before you press anything in it.

**THE KEEP RULE, for every "Keep editing" (D3413).** The question is "Discard what you typed?"; its safe answer is "Keep editing". It comes at two changed boxes; one is enough in the Input window; a file picked always asks (D3613).
- **Before the press** write down where the page stands, where the window's own list stands, and whether the box typed in last is really out of sight. **A box that was in sight proves nothing.**
- **After it:** the card is gone; the words, ticks and files are as typed; the keys (the caret) are in the box last typed in (`document.activeElement`).
- A press at the box's middle, and one just above its foot, both meet THAT box: not a title strip, not a button row.
- The page has not moved for a window fixed to the screen, and the window has not moved. Nothing at all has moved where the box was in sight.
- Type one letter without clicking: it lands at the caret. Then the same way out again, and "Discard": only that form closes, nothing saved after a reload.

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
- "Changes" open at the right counts as a thing pinned over the page.
- With the drag window open, a new drag replaces it with no question.
- "Keep editing" at an Undo pressed from another page leaves you on that page.
- A door reached by the **keys** (Tab, Enter) while a pop-up covers the bar brings the question behind the pop-up.
- The input's pop-up on the schedule or the board closes without asking.
- The keys are on nothing after the board closes on a saved time.
- The type list ("?") stays open when a window behind is pressed on its title bar.
- Enter held on "+ Block" opens the menu again after the pick.
- On a phone "Calendar…" closes Settings.

## Your scenarios

### W5a-1 · Saber · the Leave War's one-day window, its own list scrolled · P at 402 × 874 and at 402 × 667 · 6 min
World: fresh. An EMPTY day of Ranger's in the week of 20 Jul.
1. Tap the day. Type a long remark, several lines, starting "Dentist". Change the "till" tick. Open "Pick a range", so that the window grows and scrolls.
2. Scroll the window's own list so that Remarks is (a) above, behind the stuck title; (b) below the foot; (c) in sight. Each time ✕, then "Keep editing".
3. Ask once more by a tap outside the window, and once by the squadron button.
4. Type one letter after each. At the end ✕ → "Discard".

EXPECTED (D3413)
- (a) and (b): Remarks is brought clear under the title or above the foot, **by the window's own list only**. (c): nothing moves at all.
- The page never jumps. (An earlier walk saw it jump 243 px.)

Lessons: 5, 13, 19, 38.

### W5a-2 · Saber · the same window after a file (it failed twice before) · P in touch Chrome (files) · 3 min
World: fresh, an empty day of Ranger's, the page scrolled down 300 or more.
1. Type a remark, add a PDF LAST. ✕ → "Keep editing".
2. Fresh: only a PDF and the "till" tick, nothing typed. ✕ → "Keep editing".

EXPECTED
- Nothing jumps, not by one pixel: page, grid, window. 1: the keys are in Remarks, the words and the file kept. 2: the file and the tick kept, the keys in Remarks (RECORD if they are elsewhere).

Lessons: 5.

### W5a-3 · Saber · the Input window, its buttons stuck to its foot · P · 6 min
World: fresh. Inputs → "+ Input": a Meeting for several people, so that Remarks sits low.
1. Type in Remarks. Scroll the window until Remarks is (a) below the foot; (b) half behind Delete / Cancel / Save; (c) in sight. Each time leave, then "Keep editing".
2. Leave by ✕. Then, with the window drawn down by its title so that ☰ can be reached: ☰ → another squadron; ☰ → "Switch to the member view"; ☰ → Logout.
3. "Add a holiday" (Leave War → ⚙ Settings → "Calendar…") on a short screen: its own ✕ with its short name under the buttons.

EXPECTED (D3413, D3442, D3613)
- One change is enough for the question here.
- Remarks stands clear **above** the button row. Neither the page nor the window moves. The menu it was asked from is closed.
- **THE LISTS DIFFER, say what you saw:** designer 1: on a phone the window covers ☰, so Logout is the desktop's way only. Designer 2: another squadron is reached from ☰ on the phone. An earlier walk reached the bar only after drawing the window down by finger. RECORD whether ☰ can be reached before and after that.

Lessons: 5, 12, 56.

### W5a-4 · Saber · the other windows fixed to the screen · P · 8 min
World: fresh; a day of Ranger's with two entries for the day's list; two OIL awards for him, one of them on that day.
In each: change two boxes, scroll its own list if it has one, ✕ (or a tap outside), "Keep editing". Say of each which box scrolled.
1. The drag window ("Selected days"), with "Grant OIL" open.
2. The day's list, two entries, typing in the lower one; then "Edit…" pressed again, and on another line.
3. The OIL tracker's award editor, far down its list.
4. The tracker's credit bar.
5. "New leave war".
6. "Open for bidding".
7. A counter's form.
8. An event.
9. The Required panel.
10. "Every Monday" (a weekday's heading in the Calendar).
11. "Add a holiday".
12. The Duty templates window (Admin → Squadron config).
13. A Tracker window ("ST-02 details").

EXPECTED
- The KEEP rule each time. In the OIL tracker its own list brings the row back from under its headings.
- In the day's list "Edit…" pressed again, or on another line, asks or keeps, and never drops the typing.
- If one does not ask, say what you changed: two boxes are needed. Name any form that asks and is neither here nor in the next row.

Lessons: 14, 57.

### W5a-5 · Saber · the forms that are part of a page · P · 5 min
World: fresh. Two boxes changed in each: Admin → Users "+ Add a person", and a man's open row; Admin → Squadrons "+ New squadron", and a place's row; Quals → Edit → "Add qualification"; the Inputs page's "Default window"; Admin → Data's two clearing forms (**never press the clearing button**); Help's "Report a problem".
1. The form in sight: ☰ → Logout, and once ☰ → another squadron. "Keep editing".
2. The page scrolled so that the form is above; then below. The same.
3. Once after a hard flick to the page's very foot.

EXPECTED (D3413, D3442)
- 1: the page does not move. The ☰ menu is closed.
- 2 and 3: the form's top comes to just under everything pinned (the top bar, and Admin's jump buttons), never behind it.
- "Add qualification" is one box: RECORD whether it asks.

Lessons: 11, 15, 17, 24, 34, 38.

### W5a-6 · Saber · the answer itself · P · 2 min
World: any window with two boxes changed.
1. A fast double tap on "Keep editing"; then on "Discard".
2. While the card stands: Ctrl+Z.
3. "Keep editing", ✕ again, "Discard", reload.

EXPECTED
- 1: the second tap presses nothing beneath. 2: it changes no box. 3: closed, nothing saved.

Lessons: 19, 55.

### W5a-7 · Saber · after the keys · P with a stand-in keyboard · 5 min
World: W5a-1 (b) and W5a-3 (b), once each, with the keys up at "Keep editing".
- The stand-in: copy `stubVV`, `keysUp` and, in the test KS3g, `hisMeasure` from `raptor-port/e2e/kbscroll.spec.ts` (that one file you may read). It starts at the full screen height. Walk it in Chromium's measure **and** in the iPhone's (every box less the pan).

EXPECTED
- After "Keep editing" the box stands above the keys AND above the window's buttons, in one place: not first here and then there.
- The real keyboard's slide is the real iPhone's alone: say so in the report.

Lessons: 5, 7, 14, 21, 47.

## What earlier walks missed: check these on your rows

- 5. A box or row moved into sight: checked at its resting place against everything that can stand over it, pictured there.
- 7. Something steered against the phone's own motion: no stand-in proves it. Say what only the real phone shows.
- 11. A reading or a mark that depends on how much fits on screen: also zoomed out, and at the year's two ends.
- 12. Every page each window can be opened from: open and close it from each; the window in sight, the page under it as left.
- 13. A gesture part-way down a list as well as at its top.
- 14. Every box to type in, of every window, not only the ones remembered.
- 15. Every bar over a scrolling area: its own fill, in front; scrolled.
- 17. Every control that shows, hides or resizes part of a page: pressed both ways and back, the page measured after each.
- 19. Every window over another closed by each of its own ways; the window under it as it was. The app's question over a window: answered each way; then the same way out again, answered again; what stayed, closed and was saved.
- 21. A test browser's touch is not the real phone's: name what only the phone can show.
- 24. Anything placed against the top bar: flicked to the page's very foot and back.
- 34. With pinned rows: type, Tab, and press a partly covered row with real keys and mouse. Read the page's place after each.
- 38. Boxes that stand inside a pinned part itself: the page's place read after each.
- 47. Measures taken against both the phone's visible screen top and its layout top.
- 55. Double-tap each answer of a question quickly. What did the second tap press? Try the Undo and Redo keys while it stands.
- 56. Reach the controls behind a pop-up by keyboard too. Does the question open in front, and can it be answered?
- 57. With two boxes typed, press the opener again, another row's opener and every sibling button. What happens to the typing?

Last: the report, the pictures, the push, and the line `END: <done> of 7`.
