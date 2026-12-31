# Re-walk order 3: what is left open on a student, as a person meets it (chat 713, 1 Jan 27)

You are the walker of a short live walk, on the owner's own PC, of a flying-schedule, leave and training web app; the part under test is its Tracker, where a squadron follows its students through a course. Another walker beside you takes the other half. Everything in it is demo data. You do not decide whether the app may go live.

## The order

1. It is a walk, not a bug check of its own: change no app code, write no project records, commit nothing. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `docs/handpass/`, `docs/walk-ledger.md`, `OUTSTANDING.md`, no plan, spec or brief but this order, no test of the app. If a handoff block is pasted to you, do not use it, and say so.
2. Work from `D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port`. **Do not build.** The build stands ready, frozen: `D:/raptor-work/713/open-dist`; its bundle must be `index-TzxQKDLJ.js`: print it.
3. **Where you write:** only `D:/raptor-work/713/rewalk-3/` (scripts, every name starting `r3-`, written with the Write tool, never typed into the shell) and its `shots/` (pictures). Read `docs/walk-scripts.md` §3 to §7 before your first script.
4. **Serve it:** reserve a port with `node scripts/gatelock.mjs port --who "claude/trk-events-list-668 — re-walk 3"`, serve with `npx vite preview --outDir D:/raptor-work/713/open-dist --port <p> --strictPort` in the background. Run a script from raptor-port as `WALK_PORT=<p> node --import ./scripts/pc-browser.mjs D:/raptor-work/713/rewalk-3/r3-….mjs`; it books its place on this shared PC. Load the library with `createRequire(process.cwd() + '/package.json')('playwright')`; no encoded or inline loader. One browser open at a time; a script under 4 minutes; close every browser from inside its script. At the end stop your own server and release the port (`node scripts/gatelock.mjs port --release <p>`). Stop only what you started.
5. **The sizes.** P: WebKit, 402 × 874, touch, mobile, two device pixels a point (his phone is an iPhone). D: Chromium, 1536 × 864, started at `--force-device-scale-factor=1.25`, as his PC is. A fresh browser context a row, the plain address, never `?fresh=1`. The clock at UTC+08:00 (`timezoneId: 'Etc/GMT-8'`).
6. Sign in by username: `ad` (Saber, the master admin); the password is `SEED_PASS` in `src/state/accounts.ts`, by the account ids just above it: the one thing you take from the app's code. Never print it. Finding your way: `docs/find-your-way.md` §The Tracker, §Quals, §Admin. Code otherwise: only to find a control's id.

**The promise.** A Tracker student is one of the app's people, picked in + Add from the squadron's roster, never typed (D4900). He wears the callsign he has in the app now, everywhere, in capitals but on his puck. The Students card shows his number, the app's own puck with his CAT, and the ✕, two to a row on a phone, one to a row where two would cut a name; a press on a puck does nothing (D4901). **An archived or deleted student (D4960, the owner's newest word, 1 Jan 27): wherever the Tracker draws his name it is grey, with no "archived" or "deleted" after it, on every course he is on, an archived one's until he is restored; on the Students card his whole puck fades instead (name, colour and CAT together), his number and the ✕ as bright as anybody's, and he has no row to himself; on the big ball the student who is picked stays blue, gone or not. Where grey cannot be drawn the word stays, "RECON · archived": the crew box's open list, questions such as Remove, hovers, and Undo's words.** An archived man stays on his courses and can be marked (D4592). A deleted man leaves every course he had not finished; one he had finished keeps him (D4591, D981).

**The rule under test (new tonight):** what is open on a student stands only over the course and chart it was opened on, and while he is on its list. So Failures, Down days, the lull calendar, Copy to…, the marking window and Crew order shut by themselves, without a word, when the chart or the course changes or the chart is read again by an Import; the first four and the marking window also when their student leaves the chart; in Crew order a man who leaves loses his row, and a row in the hand is let go where it was; a ticked man who leaves loses his tick in Copy to…. A question about a man who has left is taken away. A half-made choice (a first day, ticks) goes with its window. A link begun with Connect goes with its chart. Nothing is saved by any of this. In Copy to…'s list and the marking window's title a student still here is white, one who has left grey.

**Known, never a fault (RECORD only).** In Edit chart layout, a line picked with Merge, Select all or a bend held on one chart acting on the next one picked; Import's "Replace it" naming one chart and replacing another after two were renamed; minus at zero failures ending Redo; Redo still lit after a student is added, removed or reordered; Enter and the arrows dead on the chart while a window is open behind the Flow chart tab. Harm that lives only in data stored before this build (D56). Names round the big ball touching each other with ten students or more, as they do for people who have not left. On Edit Schedule a faded puck means the man has a task that day: another screen, another meaning, told to the owner. A new or changed event graded before ✓ Save changes. ↺ Reset layout losing a prerequisite: do not press it. "Quals saved" covering the reason a callsign was refused. What the Delete question says of the Tracker. Anything in `docs/cannot-happen-today.md`.

## How to walk

- Press, never plant: no writing to the store, no call into the app's code. Archive, Restore and Delete are on Admin → Users; a callsign is changed on Quals, an archived man's on Admin → Users.
- STUDENT A and STUDENT B of the demo's own course 26ABSG are not people of the app: number, plain name, ✕, no puck, and that is right. For a deleted man who stays: a course of your own, a small chart of two events, both graded DCO for him, then Delete.
- **Look at every picture you take**, at full size. Measure with the page's own boxes and computed colours, and judge by the picture. A line under EXPECTED is PASS or FAIL; RECORD: write what is there.
- When a step fails, ask why, try it once more from a fresh start. Three failed tries at one gesture: stop, NOT DONE, go on. What only a real iPhone can show: say so.
- Watch the console's errors, page errors and failed requests.

## The rows

### T1. The window he cannot see (D)
Two students, Ace and Recon, on a chart, each with a lull period of his own; Recon alone on a second chart of the course. Open Copy to… on Ace and tick Recon; make the browser window 1000 wide so that the Flow chart tab hides the Info half; pick the second chart; make it wide again. EXPECTED: no window; back on the first chart both men's periods as they were. The same with the lull calendar after its first day is pressed, with Failures, and with Down days. The same again with the course changed in place of the chart. Then the marking window and Crew order wherever a chart change can be reached with one open: RECORD whether it can.

### T2. What must not shut (D, then P)
With each of the four windows open on Ace, everything else a person can reach while it is up: the page tabs and back, the phone's Flow chart, Info and Show All tabs, a resize that changes nothing else, a reload of nothing. Then in turn, no window shut that he did not shut: another student picked, a pace typed, a grade given and undone, an event searched, a student added. RECORD any window that goes without his asking.

### T3. White and grey (P, D)
A course with Recon archived and a new man who took the callsign Recon after him, and Ace. Copy to… from Ace; the marking window with each Recon picked. EXPECTED: the one still here in white, the one who left in grey, told apart at a glance at both sizes; "Select all", the event's code and the small line under it still grey; tick the right one, Copy, and his periods alone change. Set the pictures beside `docs/mock/2027-01-01-trk-grey-name-2/`.

### T4. Reorder (P, D)
Crew order with six students: a row by a finger on its grip, a row by the mouse, ▲ and ▼, A–Z; Save; the ball's slices and the card follow; reload. Then with a row in the hand by a finger, press A–Z with the mouse or the keyboard if you can: EXPECTED the row is let go, the list is A–Z, and Save keeps just what is shown. The Course and Syllabus order windows the same way once each.

### T5. Lull periods, every day of it (D, P)
Set one; tap it and move its last day alone; set it to the days it has already; Copy to two, one of whom has those periods; Remove one, answering no, then yes; Undo and Redo between each. EXPECTED: each change is one Undo step, a "change" that changes nothing is none and leaves Redo lit, and what stands after a reload is what was shown.

### T6. Connect (D)
Edit chart layout, Connect, press one ball; change the chart; press a ball there. EXPECTED: no link; that press only begins one. Then Connect two balls of one chart, Merge two, draw a line; Save changes: all as before. RECORD what shows him that a link is begun.

### T7. As somebody who has never seen it (P)
Ten minutes, before you read the guide's Tracker part again: "Ace will be away from the 11th to the 15th; Bolt too. Put that in, then put Ace first in the list." Find out by looking. RECORD where you hesitated and whether anything closed that you did not expect.

## The report

Your final message is the whole report, sent once, after every browser and your server are closed; write no report file. Under 700 words: the bundle's name, browser versions, start and end times; a table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, size, what was seen or measured, its deciding picture's file name; each fault: who, what is pressed, what is seen, what it costs him, how many times of how many; page errors; what you did not check, and what only a real iPhone can show; the number of pictures, naming the three that show most. Last line "END: <done> of 7".
