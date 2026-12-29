# Walk order: a press taken away ends for everyone (chat 648, 29 Dec 26)

You are the walker of a short live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** does a second tap do something he did not mean, does anything stay lifted or held after the finger is gone, is a tap or a typed word he did mean lost?

## The order

1. Change no app code and write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/walk-ledger.md`, `OUTSTANDING.md` or `.claude/plan-clearances/`, and no file of 2026-12-28 or 2026-12-29 in `raptor-port/docs/superpowers/` but this order; no git history. If a start hook pasted a handoff block into your context, do not use it, and say so.
2. **Two builds.** Your start names two commits in its Run facts: `commit=` the build you walk, `old=` the live app as it was. In `raptor-port/`, for `old` first, then `commit`: `git fetch origin <it>`, check it out, `npm run pc -- ci`, `npm run build`, and copy `dist` to a folder outside the checkout, `/tmp/walk/old` and `/tmp/walk/new`. Stay on `commit`. Print `git rev-parse HEAD`, each bundle's name from its `index.html`, and `echo "thinking=${CLAUDE_EFFORT:-none}"`.
3. **The driver** is `raptor-port/scripts/handpass/press-walk-lib.mjs`: read it whole first. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.** Run from `raptor-port/`: `PW_NEW=/tmp/walk/new PW_OLD=/tmp/walk/old PW_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`. Your scripts are files, in `/tmp/walk/scripts`, importing the driver by its full path; no encoded or `data:` loader. End each with `await done(browser, 0)`. For WebKit: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
4. After your plain-user round you may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps; these before your first script), and `raptor-port/docs/find-your-way.md` §Before any route and the parts of the pages you visit. Code: only to find a control's test id. A result is never read from the code.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Make each script finish in about a minute, at most 4 browsers at once. Close every browser from inside its script, never `kill -9`.
6. The driver keeps the clock at UTC+08:00; print the date the app shows. The Leave War opens on the month that holds it.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` types the passwords; never print one). P = phone, 402 × 874, touch. D = desktop, 1536 × 864, mouse. T = a wide touch screen, fingers: `size: {width: 1180, height: 820, touch: true}`. Only Chromium gives real fingers with their own times (`tap`, `twice`) and can be slowed; in WebKit use `page.touchscreen.tap`.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state. `busyOnce` only keeps the page busy, as a slow phone is. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press** with `trace`: which finger, when made, when heard, what it met. "Nothing happened" needs that proof too. Where a scenario says the busy page, say how many of the runs truly had the second press heard before the first one's click: only those count.
- One picture for each result that matters, one of everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (a real iPhone): say so, never guess.

## Not faults, or being mended elsewhere

The Events list's ✕ double-tapped on a phone opening the bell's list, and a tap on the same spot straight after an event window, the one-day window or any other Leave War window was closed by a tap on the grid beside it, which opens that day: both left so on purpose [D1984, D1985]. On the schedule, after a changed text box, a puck, an empty seat or another box of the same block needing a second press: known, on the live app too. While a question card is up, the first press off it only closes the card, on a text box too; the next press there, even a quick one, is an ordinary press [D3286, D3225]. A counter's Delete and an Events line's ✕ pressed twice deleting at once. A request's dates on Approvals pressed twice, Approve all and the drag window's Delete pressed twice on a busy page: another job has them. The Calendar window's ✕ pressed twice opening Settings, Admin → Users' Archive or "Tap again to delete" pressed twice opening the next person, and, on a page busy at the first press, a tap 60 px from a window's ✕ that opens no day: known. The grid sliding after DEC or after opening: another job. Anything wrong only in data already stored.

## The promise [the plan's step 3; the owner's D3286; but for what stands under Not faults]

The second tap of a double tap opens, places, answers or deletes nothing on what came under the finger. A press the app takes away leaves nothing lifted, held or stuck. What is his own still works at its first press, and what he typed is kept.

About 45 minutes in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PB. An ordinary quarter of an hour, Saber, D then P, without the where-to-click guide.** Edit Schedule: type in several text boxes of a day, going from one straight to another, to a button, to a puck; drag a puck to another seat and back; open a puck's window and close it; Undo. The Scheduler Board: the same. The Leave War: place LL, delete it, drag over days, a month button. Write down every dead press, every word typed that is gone, every puck or window that stays held.

**R1. A button pressed with the caret in a schedule text box** (Saber, Edit Schedule, D with a mouse, and P or T with a finger). Type a word in a box, then press once, at once: a button of the day's bar; a tab; Undo while it is lit. EXPECTED: the word is saved and the button acts, at that first press [D4408]; Undo saves the word and takes back that same typing, so the box shows what stood before, and Redo brings it back [D4360]. The same press on another text box, and on a puck: RECORD what the first press does and whether the word is saved. **Slid off,** D, mouse only: the press on a button of the day's bar, and on a lit Undo, slid off before the lift. EXPECTED: nothing pressed, nothing saved, the caret still in the box [D4408]. With a finger the same slide: RECORD.

**R2. The same, pressed twice, where the first press closes a window over the schedule.** With the caret in a schedule text box and a movable window open over the schedule (the list of OIL questions of a weekend day with an unanswered input, that comes up when one of that day's sign-off boxes is used; the Calendar's "Add a holiday" with two boxes typed): press twice at 200 ms, mouse and finger: "Later", "Save", "Close", ✕ in the list; ✕ in the holiday window. EXPECTED: the list closes at the first press and the second presses nothing behind it (if "Save" has nothing picked and does something else, write what) [the promise]; at the holiday window nothing is answered: the window and both typed boxes are still there. RECORD whether its question still stands after the second press.

**R3. The second finger lands beside a window, on a puck** (Saber, T, Edit Schedule, the page busy at the first press, `busyOnce(page, 300)`). The holiday window with two boxes typed, moved so that a puck stands within 30 px of its ✕; first finger on ✕, second 200 ms later on the puck. EXPECTED: the question comes up; no puck floats lifted, then or a second later; answer the question, and the page scrolls by a finger, the puck can be dragged and dropped at the first try, and the window can be moved by its bar and lets go when the finger lifts. The same on the Leave War, P: a counter's form with words typed, the second finger on the grid beside it: the grid scrolls and a hold picks days afterwards.

**R4. A press off a question card** (Saber, P and D). A question up over a window ("Delete Ridge?" on the posting sheet; "Discard what you typed?" on a counter's form): one press on another button beside it, held 0.6 s before the lift; and one quick press with the page busy 700 ms as it hears it. EXPECTED: the card closes, that button is not pressed, then or later; the next press on it presses it once [D3286].

**R5. Again, on this build** (Saber, P, `busyOnce(page, 300)` then `twice` at 200 ms, until 5 runs of each had the busy order). The ✕ of the day panel, a person's window, the one-day window and Open for bidding, a day of the grid under it where one can stand; "Discard what you typed?", twice on Discard and twice on Keep editing; the day's list, Delete twice with another entry's Delete coming under it; an input for several people on Inputs, Delete twice, then its answer twice. EXPECTED: one thing done, nothing opened, nothing else gone.

**R6. A tap he means, after all that** (P, Chromium and WebKit). After a double tap on a ✕: the same spot 0.75 s after the window went; a month button, ⚙ and the bell at once after one tap on a ✕; two quick taps on two different days of the grid with nothing open; Undo twice quickly after two leaves placed. EXPECTED: each works at its first press; two steps back for Undo.

**R7. What is saved.** After R1 to R5, reload and sign in again: every word typed in R1 but those Undo took back, the LL placed and the one deleted, the inputs of the people touched and of their neighbours. EXPECTED: as you left them, nothing else changed.

## The report

Push to a new branch `claude/cloud-walk-648-press-mend-1` (never another), no pull request, never `main`: a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (what each script printed) and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names.

The report, at most 1,800 words: the commit, both bundles, the date the app showed, the browser versions, no model name, the `thinking=` line, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times (and how many truly had the busy order), what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen, the branch, and a last line "END: <done> of <planned>".
