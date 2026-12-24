# Walk order S2b: second walker, "Keep editing", windows and keys

You are one walker of a live walk of a leave-and-schedule web app with demo data. You press the running app as a person would, look at the pictures you take, and say what you saw. **You are the second walker of these rows.** Another walker has walked, or is walking, them: you never see his report, and you never sign off. Besides the row as written you do three things on every row (D4342): make bad data appear; press the last button again after a switch of person or of squadron; and judge what is **SAVED after a reload**, not only what the screen says. The last row is yours alone.

## The order

1. A live walk for the job MSQ-GUARD, not a bug check of its own: change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser.
2. `git fetch origin e6d469981cf1bf21774c7bef7f312d18d7ff0e02`, check that commit out, print `git rev-parse HEAD`. It must be `e6d469981cf1bf21774c7bef7f312d18d7ff0e02`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. The clock is UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Your clock: Wed 15 Jul 2026 09:00**, set before each world opens and left running, unless a row says otherwise. Print the date the app shows.
4. Serve the build in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`. The demo admin's sign-in is in `raptor-port/e2e/app.ts`, the other demo sign-ins in `raptor-port/src/state/accounts.ts` (`SEED_PASS`): read them there, never print one.
   Desktop browser: the installed one, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit` (from `raptor-port/`, or its parent if that has a package).
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   Swipes and drags by finger: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`; `finger()` in `raptor-port/scripts/handpass/c299/c299-a-lib.mjs` does it), since the phone engine's driver cannot swipe. Rows W5a-3 and W4-5 use one. If it does not work: NOT DONE, for the PC.
5. Below: the brief, the legend, the worlds, your scenarios whole, the lessons for your part. They are all you need. Read no report, sheet, plan or list of an earlier walk in the repository, and do not look in its history or its notes for what was changed: this walk is blind. Where to click for the common tasks: `raptor-port/docs/find-your-way.md`, only the part of it for your area.
6. Anything about fit, wrapping or an exact look (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, and go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight, **is** yours.
7. When done, push to the branch this session was given or, if none, to a new branch `claude/cloud-walk-593-msqguard-s2b` (a second try adds `-2`); never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`, holding `report.md`, `steps.txt` (a `.log` file is left out by git) and EVERY picture (pictures may be cut to 256 colours to keep the push small, never cropped). Push only that folder: no script, no edited library.
   The repository is public: before the push read through the report, the steps and the pictures for personal details, passwords, tokens, environment values (the `thinking=` line is fine) and place names, and take them out.
8. The report: the commit, the bundle, the app's date, the browser versions, no model name, the `thinking=` line, start and end times; every scenario below by its number, PASS / FAIL / NOT DONE, with its picture's name and one or two plain sentences of what was seen; every RECORD with its picture; every "THE LISTS DIFFER" with exactly what you saw; the number of pictures; the branch; and a last line `END: <done> of 7`.

## The brief

- **7 scenarios, about 47 minutes of walking** (the designers' estimate, not measured). Walk them in the order given. If time runs out, stop at a finished scenario and mark the rest NOT DONE; push what you have. Save the report and push after every three or four scenarios, so that a stop loses little.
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

### W5b-1 · Saber · the Leave War's one-day window, its own list scrolled · D, the page scrolled 300 or more from the top, then from the foot · 5 min
World: fresh. An EMPTY day of Ranger's in the week of 20 Jul.
1. Click the day. Type a long remark, several lines, starting "Dentist". Change the "till" tick. Open "Pick a range".
2. Scroll the window's own list so that Remarks is (a) above, behind the stuck title; (b) below the foot; (c) in sight. Each time ✕, then "Keep editing".
3. Ask once by a click outside the window, once by the squadron button, once by Escape.
4. Type one letter after each. At the end ✕ → "Discard".

EXPECTED (D3413)
- (a) and (b): Remarks is brought clear under the title or above the foot, **by the window's own list only**. (c): nothing moves at all.
- The page never jumps. (An earlier walk saw it jump 243 px.)

Lessons: 5, 19, 38.

### W5b-3 · Saber · the Input window, its buttons stuck to its foot · D · 6 min
World: fresh. Inputs → "+ Input": a Meeting for several people, so that Remarks sits low.
1. Type in Remarks. Scroll the window until Remarks is (a) below the foot; (b) half behind Delete / Cancel / Save; (c) in sight.
2. In each place leave by: another squadron; the name badge at the right end of the bar; Logout; ✕. "Keep editing" each time.
3. "Add a holiday" in a very short window (about 500 high): its own ✕ with its short name under the buttons.

EXPECTED (D3413, D3442, D3613)
- One change is enough for the question here.
- Remarks stands clear **above** the button row. Neither the page nor the window moves. The menu it was asked from is closed.

Lessons: 5, 12, 56.

### W5b-7 · Saber · where the keys go · D, a real mouse and real keys · 9 min
World: fresh. Edit Schedule. First with the caret put by the mouse in a schedule box and NOTHING changed in it. Then with the caret nowhere. Then with a word typed first.
Open and close each:
- (a) the scheduler board, from a day's date (Escape, and ✓ Done);
- (b) the ☰ menu in a narrow window;
- (c) Traffic: press Undo while it is up, then Escape;
- (d) the jump to a date, on the week **and** on the board: closed by Escape, and by a click outside.
After each close press Enter; in another try Space; in another Tab.

EXPECTED
- The ring is on the control just pressed (the date, ☰, Traffic, the calendar button).
- Enter or Space opens that same thing and presses nothing else. Tab goes to its neighbour.
- A word typed before is saved once.
- Known: the keys are on nothing after the board closes on a **saved time**.
- This row's browser half was never run before, and the jump to a date has no test of its own: walk (d) with care.

Lessons: 35, 36, 61.

### W4-5 · Hunter · an input's window behind its day · D and P · 9 min
World: fresh. Saber first files one leave for Hunter, and a second input for him on another day (so his bell has two lines). Hunter signs in: Inputs, Calendar. On P the window covers most of the screen: draw it down by its title first (by finger).
From this state each time: open the day, open the input's window from its card, press the day again so that it covers the window. Then ask for the input by:
- (a) its card in the day;
- (b) its row in the List, with the Calendar's day in front;
- (c) the bell's line about it;
- (d) the paper clip, then "Edit input" under the opened document;
- (e) "+ Input" on the same day, twice;
- (f) "+ Input" on another day with a remark typed in the first: "Keep editing"; then again, "Discard and open".
- (g) With TWO inputs and two bell lines: each line in turn. Then with a remark typed in the first, ask for the second: "Keep editing", then "Discard and open".
- (h) From the Leave War tap a leave filed on the Inputs page; close it.

EXPECTED
- (a) to (d): it comes to the front at **one** press, the same window, its words kept. Escape closes IT, and the day under it stands as it was; the next Escape closes the day.
- (e): the new one in front. (f): it asks. "Keep editing" leaves both windows as they were.
- (g): each line brings its own input, never the other. It asks first; "Discard and open" brings the second to the front.
- (h): its window opens over the war and closes back there (D2889).

Lessons: 4, 12, 19, 62.

### S2b-X · Saber · make it go wrong · D and P · 6 min
World: fresh for each.
1. Bad data: "Keep editing" with the box emptied; with a 200-letter remark; with an end before the start in the Input window.
2. The last press after a switch: with two boxes typed, press another man's day → "Keep editing" → "LL". With two boxes typed, pick 149 → "Keep editing" → Save.
3. After every one: reload, and compare what is SAVED with what stood in the boxes.

EXPECTED (D4342)
- What was typed goes to the man and the squadron it was typed for, or nowhere. Nothing is saved by "Keep editing" or by "Discard".

Lessons: 19, 55, 63.

## What earlier walks missed: check these on your rows

- 4. A window that leaves the page behind it working: press the page behind it; does what lights match what the window says?
- 5. A box or row moved into sight: checked at its resting place against everything that can stand over it, pictured there.
- 12. Every page each window can be opened from: open and close it from each; the window in sight, the page under it as left.
- 13. A gesture part-way down a list as well as at its top.
- 19. Every window over another closed by each of its own ways; the window under it as it was. The app's question over a window: answered each way; then the same way out again, answered again; what stayed, closed and was saved.
- 35. Test the keys where the app's own presses leave them. Check what actually moved.
- 36. In a real browser press with the pointer, then Space, Enter and Tab. Check where the keys went.
- 38. Boxes that stand inside a pinned part itself: the page's place read after each.
- 55. Double-tap each answer of a question quickly. What did the second tap press? Try the Undo and Redo keys while it stands.
- 56. Reach the controls behind a pop-up by keyboard too. Does the question open in front, and can it be answered?
- 61. A safeguard belongs where every press passes: try every sibling press of the one named.
- 62. Always hold two of a kind: the one pressed for is the one that comes; nothing is done to the other.
- 63. A save's answer, or a count, set beside the screen, the Undo steps and what is saved after a reload; a press repeated, which changes nothing.

Last: the report, the pictures, the push, and the line `END: <done> of 7`.
