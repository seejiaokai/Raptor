# Re-walk order 1: an archived or deleted student's look (chat 713, 1 Jan 27)

You are the walker of a short live walk, on the owner's own PC, of a flying-schedule, leave and training web app; the part under test is its Tracker, where a squadron follows its students through a course. Another walker beside you takes the other half. Everything in it is demo data. You do not decide whether the app may go live.

## The order

1. It is a walk, not a bug check of its own: change no app code, write no project records, commit nothing. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `docs/handpass/`, `docs/walk-ledger.md`, `OUTSTANDING.md`, no plan, spec or brief but this order, no test of the app. If a handoff block is pasted to you, do not use it, and say so.
2. Work from `D:/raptor-work/chats/Raptor/interesting-bhabha-c374e8/raptor-port`. **Do not build.** The build stands ready, frozen: `D:/raptor-work/713/grey-dist`; its bundle must be `index-DY-6TxQv.js`: print it.
3. **Where you write:** only `D:/raptor-work/713/rewalk-1/` (scripts, every name starting `r1-`, written with the Write tool, never typed into the shell) and its `shots/` (pictures). Read `docs/walk-scripts.md` §3 to §7 before your first script.
4. **Serve it:** reserve a port with `node scripts/gatelock.mjs port --who "claude/trk-events-list-668 — re-walk 1"`, serve with `npx vite preview --outDir D:/raptor-work/713/grey-dist --port <p> --strictPort` in the background. Run a script from raptor-port as `WALK_PORT=<p> node --import ./scripts/pc-browser.mjs D:/raptor-work/713/rewalk-1/r1-….mjs`; it books its place on this shared PC. Load the library with `createRequire(process.cwd() + '/package.json')('playwright')`; no encoded or inline loader. One browser open at a time; a script under 4 minutes; close every browser from inside its script. At the end stop your own server and release the port (`node scripts/gatelock.mjs port --release <p>`). Stop only what you started.
5. **The sizes.** P: WebKit, 402 × 874, touch, mobile, two device pixels a point (his phone is an iPhone). D: Chromium, 1536 × 864, started at `--force-device-scale-factor=1.25`, as his PC is. A fresh browser context a row, the plain address, never `?fresh=1`. The clock at UTC+08:00 (`timezoneId: 'Etc/GMT-8'`).
6. Sign in by username: `ad` (Saber, the master admin); the password is `SEED_PASS` in `src/state/accounts.ts`, by the account ids just above it: the one thing you take from the app's code. Never print it. Finding your way: `docs/find-your-way.md` §The Tracker, §Quals, §Admin. Code otherwise: only to find a control's id.

**The promise.** A Tracker student is one of the app's people, picked in + Add from the squadron's roster, never typed (D4900). He wears the callsign he has in the app now, everywhere, in capitals but on his puck. The Students card shows his number, the app's own puck with his CAT, and the ✕, two to a row on a phone, one to a row where two would cut a name; a press on a puck does nothing (D4901). **An archived or deleted student (D4960, the owner's newest word, 1 Jan 27): wherever the Tracker draws his name it is grey, with no "archived" or "deleted" after it, on every course he is on, an archived one's until he is restored; on the Students card his whole puck fades instead (name, colour and CAT together), his number and the ✕ as bright as anybody's, and he has no row to himself; on the big ball the student who is picked stays blue, gone or not. Where grey cannot be drawn the word stays, "RECON · archived": the crew box's open list, questions such as Remove, hovers, and Undo's words.** An archived man stays on his courses and can be marked (D4592). A deleted man leaves every course he had not finished; one he had finished keeps him (D4591, D981).

**Known, never a fault (RECORD only).** Harm that lives only in data stored before this build (D56). Names round the big ball touching each other with ten students or more, as they do for people who have not left. On Edit Schedule a faded puck means the man has a task that day: another screen, another meaning, told to the owner. A new or changed event graded before ✓ Save changes. ↺ Reset layout losing a prerequisite: do not press it. "Quals saved" covering the reason a callsign was refused. What the Delete question says of the Tracker. Anything in `docs/cannot-happen-today.md`.

## How to walk

- Press, never plant: no writing to the store, no call into the app's code. Archive, Restore and Delete are on Admin → Users; a callsign is changed on Quals, an archived man's on Admin → Users.
- STUDENT A and STUDENT B of the demo's own course 26ABSG are not people of the app: number, plain name, ✕, no puck, and that is right. For a deleted man who stays: a course of your own, a small chart of two events, both graded DCO for him, then Delete.
- **Look at every picture you take**, at full size. Measure with the page's own boxes and computed colours, and judge by the picture. A line under EXPECTED is PASS or FAIL; RECORD: write what is there.
- When a step fails, ask why, try it once more from a fresh start. Three failed tries at one gesture: stop, NOT DONE, go on. What only a real iPhone can show: say so.
- Watch the console's errors, page errors and failed requests.

## The rows

### R1. The card, the ball, the crew box, a heading and Crew order beside their drawing (P, D)
A course of your own, 27ABSG, with the twelve of the drawing in its order: Recon, Talisman, Wildcard, Zulu, Tally, Ace, Anvil, Blade, Bolt, Cinch, Comet, Cobra; then Recon and Tally archived. Set your pictures beside `docs/mock/2027-01-01-trk-grey-name/img/`: `list-p`, `list-d`, `box-p`, `order-p`, `head-recon-d`, `head-cobra-d` (their dashed purple marks are not part of the app). EXPECTED: the same, to the eye, and each card within 3 px of the drawing's height (a drawing's picture on P is the page at two or three pixels a point).

### R2. The ball, less and more crowded (P, D)
6, 9, 10 and 12 students; two archived men side by side at the top, then (by Crew order) at the foot, then left; one of 14 letters; then the archived one picked, then a deleted one. EXPECTED: grey for each who left, blue for the picked one whoever he is, no word anywhere, no grey name standing on a neighbour's more than the same name did before he was archived (picture it before and after). Picking him by a tap on his slice works as for anybody.

### R3. Every other place his name stands (P, D)
With one archived and one deleted man, each picked in turn, some marks, a failure and a lull period on each: the closed crew box and its open list; the bar put away (^); every card heading; Failures, Down days, the lull calendar, Copy to… (heading, ticks, foot), Crew order, the marking window, an event's bubble, a failure's bubble, Show All's hovers; Remove's question; Undo's hover on the top bar. EXPECTED: grey and no word where it is drawn, readable on its own background; the word where the promise says so; nothing cut, nothing drawn over something else, the crew box's arrow in its usual colour. At 360 wide too, the crew box alone: the bar no taller than for a man still here of the same callsign.

### R4. He comes and goes (P, then D)
On the card with the Tracker open before and after: archive Recon, read the card, the ball, the crew box; change his callsign on Admin → Users while archived; Restore; read again. Then a new man given an archived man's old callsign, on the same course: EXPECTED one faded, one not, each with his own marks; in the open crew list the word tells them apart. After a reload the same.

### R5. A long name and the rows (P)
Twelve students, one archived with a ten-letter callsign (Sidewinder), then the same man live. EXPECTED: the card's rows are the same either way (archiving moves nobody), his name whole, every puck one width.

### R6. As somebody who has never seen it (P)
Ten minutes, before you read the find-your-way guide's Tracker part again: you are told "two of this course's students have left the squadron: which, and is one of them graded for ST-01?". Find out by looking. RECORD what told you, what you took a faded puck to mean, where you hesitated.

## The report

Your final message is the whole report, sent once, after every browser and your server are closed; write no report file. Under 700 words: the bundle's name, browser versions, start and end times; a table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, size, what was seen or measured, its deciding picture's file name; each fault: who, what is pressed, what is seen, what it costs him, how many times of how many; page errors; what you did not check, and what only a real iPhone can show; the number of pictures, naming the three that show most. Last line "END: <done> of 6".
