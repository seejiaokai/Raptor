# Walk order B: the Leave War's grid stays where it lands (chat 648, 29 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** is the day he asked for the day he sees, from the first moment to the last; does the grid ever move when he did not move it; is what he then presses saved on the day and the person he pressed?

## The order

1. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no handoff, evidence sheet, plan, brief, scenario list, report or git history; if a start hook pasted a handoff block into your context, do not use it, and say so.
2. You may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps), and `raptor-port/docs/find-your-way.md` §Before any route, §The Leave War and OIL and the parts of the pages you visit, **after your plain-user round**. Code: only to find a control's test id. A result is never read from the code.
3. **The driver** is `D:/raptor-work/648/walk/grid-lib.mjs`, over `press-lib.mjs` beside it and `D:/raptor-work/642/walk/gw-lib.mjs`: read the three whole first; `walk/host-grid.mjs` is a worked example. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.**
   Run from `D:/raptor-work/chats/Raptor/focused-robinson-606099/raptor-port`: `GW_NEW=<the build named in your run facts> node --import ./scripts/pc-browser.mjs <your script>`. Scripts are files made with the file tool, never typed into the shell, and no encoded or `data:` loader. End each with `await done(browser, 0)`.
4. **Your folder** is `D:/raptor-work/648/walk/grid-b/` for scripts and logs; pictures go to `D:/raptor-work/648/walks/2026-12-29-lw-landings/b/`. Write nowhere else and never change the drivers.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. The PC may say WAIT first: that is normal, other walkers share it. Make each script finish in about a minute: several gestures in one page, at most 3 browsers. Close every browser you open; stop only what you started.
6. The PC is Windows, its clock UTC+8. Two periods exist, JAN - DEC 26 and JAN - DEC 27. `open({at:'2026-12-28T10:00:00'})` sets the app's day and leaves its clock running: use it only where a scenario names the day; else today, 29 December 2026.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` types the passwords; never print one). A person's row in a test id is a hidden name: Drifter `slipway`, Static `wolf`, Cinder `ammo`, Ranger `bane`, Blade `slash`, Gambit `bruise`. P = phone, 402 × 874, touch. D = desktop, 1536 × 864 (his PC's 125%), mouse. Only Chromium gives real fingers (`tap`, `drag`) and can be slowed (`slow: 6`); in WebKit use `page.touchscreen.tap`.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state, no script that scrolls the grid for him. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **A slide lasts 0.05 to 0.3 s and no single picture shows it.** So every press that should land the grid, and every redraw after it, is recorded: `await rec(page)` before the press, `await place(page)` at least 2.5 s after, `story()` for the log. Judge on the story: each place the grid stood, how long, which month was lit, who wrote the sideways place and whether a finger was down. A test tool that scrolls a control into view moves the grid itself: press grid cells by their place on the screen, and see that no write of yours is in the story.
- **"Stays" means:** the day asked for is the first whole day clear of the names, at most 1 px off; near the period's end, where there is no room for that, the last day whole at the right edge and the scroll at its end; the pressed month lit all along. Before the grid first shows the day (up to about 0.3 s, longer on a slowed page) the old place may still stand; once it shows the day, no later frame may show another. After a redraw one or two frames on the way are RECORD, not FAIL, if the place is right again within 0.1 s: write how many.
- **A redraw that moves no day proves nothing.** Write `max` before and after: it changes when the days' widths or number did. Where it did not change, choose another group, row or leave, else say so.
- One picture for each result that matters, one of everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (a real iPhone's fling): say so, never guess.

## Not faults, or being mended elsewhere

The days shifting at a change of squadron, or when a phone is turned after he has moved the grid himself. The grid's look while his own finger flings it faster than it draws. On a phone, in the first second after a month press with a finger down, the days up to a day's width off when a row leaves. On a phone in Chromium, the page scrolled up or down by a finger ends the hold on the day, and so does a finger that slid sideways and moved nothing: a later fold may then shift the days. A line of My leave of the other period does nothing. A second quick tap on Approve all, on the drag window's Delete, on a request's dates, on the last day of Pick dates…, on "Decide it in Approvals ›"; a counter's Delete and an Events line's ✕ pressed twice. A click repeated while the caret stands in a schedule text box; a puck lifted by a second finger. Anything wrong only in data already stored.

## The promise

Only he moves the grid off the day he asked for [the build's own promise, from D1477, D1177, D670, D672]. A fold, a leave placed, a window made narrower or the app's own late redraw puts the day back where it was; once he has moved the grid himself, sideways, nothing puts the old day back and nothing moves under his finger.

About 90 minutes in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PB. An ordinary half hour, Saber, P (touch), without the where-to-click guide.** Open the Leave War; find today; look at March and back with a finger and with the buttons; fold a group; tap a name; put a day's leave on someone; think better of it, Undo; approve two requests at an ordinary pace, refuse one; tap one's dates, go back; pick next year and return; My leave and a line of it; Manning; the day panel, its ‹ ›; Inputs and back; Balances and back. Reload once and look again. After each step write "where am I, and did I move it?": any move you did not make is a find.

**B1. A tap is not a move** (P, Chromium by `tap`, WebKit by its own). SEP, 2 s. Then one at a time, from a fresh SEP: a group folded, unfolded; Manning opened, shut; ⚙ → Rearrange the grid → ⇅ Done; a leave placed on a day in view; its Undo; the day panel opened and closed. EXPECTED: 1 September stays at the names, SEP lit [the promise].

**B2. Today on 28 December** (`at` 28 Dec 2026, P, both engines). The first visit (to record it: `open({war: false})`, then `rec`, then the page by its name, for `open()` goes there by itself); then an LL on his own (Saber's) 30 December; then Approvals and back. EXPECTED: 28 December whole in view each time [D1177]. RECORD which day stands first and whether 31 December is whole.

**B3. His finger** (P, Chromium, `drag`). After MAR, at 50, 300 and 1,000 ms: a slow sideways drag, a quick flick (`rest: 0`), a finger held still 1.5 s then lifted. Again after SEP with `slow: 6`, the finger down before September shows. After each: a group folded. EXPECTED: no sideways write while a finger is down (the story marks them); after a drag or a flick his own place stays, never MAR's again; after the still finger MAR stands [the promise].

**B4. A request of the other period** (P and D, at full speed and `slow: 6`; WebKit too). Auto-approve off, a bid for Ranger on 15 Feb 27, then period 26 in View. Approvals → the link to the other period's waiting requests → his dates, 50, 300 and 1,500 ms after the list shows. EXPECTED: the grid at 15 Feb 27, his cell ringed and clear of the slim bar [D1231, D1254], and no frame shows January 2027 after February.

**B5. An Undo goes to the leave's first day** (D and P). (a) Approve Ranger's bid of 12 and 13 February, Undo, approve again; AUG; Undo. (b) A bid of one day moved from 20 to 9 February; AUG; Undo; AUG; Redo. (c) For one man an OIL award on 10 February and a pending LL on 17 February; drag 10 to 17, Delete, a full second, Delete; AUG; Undo. (d) The other way round, the bid on the 10th, the award on the 17th, for another man. (e) As (a), but scrolled so that the 13th is whole and the 12th half hidden. EXPECTED: the grid at the 12th; at the 20th, then at the 9th; at the 10th in (c) and (d); at the 12th in (e): the leave's first day, brought in when it is out of view [D670]. **What is saved, each time:** that man's days before, after the step, after its Undo, and after a reload, on the grid and on the Inputs page: only what the step changed has changed.

**B6. In view, nothing moves** (D and P). A leave placed on a day wholly in view and its window shut; then `rec`; then Undo, Redo, Undo, and before each of the three see that the day and the man's row stand wholly on the screen, clear of the top bar and the dates (placing the leave may itself have moved the page or opened Manning, rightly). The same with DEC standing. EXPECTED of these three presses: no sideways move, no move up or down [D670, D672]; then a group folded: the landed month still stands. RECORD: the same Undo with only the row out of view; only the day out of view.

**B7. What he presses after a jump is what is saved** (P and D, both speeds). Ten times: a month button, and 100 to 400 ms after the days show, a press on a man's day by its place on the screen, then LL. Then a request's dates, and at once a press on the ringed cell. Then a period picked in View while a bid window of the old period is open (and once while the drag window is), and its last button pressed if it is still there. EXPECTED: the leave stands on the day and the man that stood under the finger in that frame, or nothing happened; never another man, day or year [the promise]. Read it from the window's title, the grid, and the Inputs page after a reload. **RECORD** what the open window does at the change of period.

**B8. Bad or odd things on the days** (D). A day holding two whole leaves' worth of entries, an entry over New Year (30 Dec 26 to 3 Jan 27, on the Inputs page), a leave after a posting out, a very long callsign on Admin → Users if one can be typed: then MAR, DEC, fold, View → 27 and back. EXPECTED: as the promise. RECORD what Undo of the leave over New Year shows.

**B9. The other roads to a day** (P and D; each begun from a month far away). A line of the under-manned list; a line of the clash note that reads "Decide the bid" or "Change the approved leave", of a man who has a row on the grid (a clash comes of leave over weekend or holiday work that earns OIL on a published day; none to be had: NOT DONE); a line of My leave of this period, opened from Grid, Approvals and Balances; a member's bell line about his own leave (sign in as Ranger after a decision); the dates of an "Also since you last looked" line on Approvals; "Show ›" on the note that a leave takes a Manning row to amber or red, the page first scrolled down until the Manning button and its rows are off the screen. EXPECTED: that day at the names or, near the year's end, whole in view, and it stays [D1141, D1142, D1231, D827]; the clash line opens that man's day as well [D827]; "Show ›" moves the page up and nothing sideways [D1358].

**B10. Pinch** (P, Chromium: two fingers sent by `Input.dispatchTouchEvent`, in your own script; D: Ctrl and the wheel). After SEP, at 400 ms and at rest: pinch out, pinch in; let it draw; fold a group. EXPECTED: the day under his fingers stays under them, the dates over their own columns [D1282], September is not put back afterwards, no days vanish.

**B11. Midnight** (`at` 2026-12-31T23:59:20, P and D). The grid open and untouched over midnight; again after AUG. EXPECTED: nothing slides; today's mark goes from 31 December [D1266]. RECORD where it goes. Then Approvals and back.

**B12. The phone turned** (P, WebKit and Chromium: the page's size set to 874 × 402 and back). After SEP with nothing else touched. RECORD the first day at each turn and 2 s after.

**B13. A member** (Ranger, P; two fresh worlds). (a) Nothing opened: his first visit (recorded as in B2); MAR, DEC, SEP; a group folded; a line of My leave. EXPECTED: today in view at the first visit [D1177]; the months as for the admin. RECORD how his closed days look. (b) As Saber open January 2027 ("Open for bidding"), sign out, sign in as Ranger: the first visit. EXPECTED: JAN - DEC 27 at 1 January, the first open day from today [D1177]; the green outline round the open days and the dimmed, locked days each stand with their dates. Then a bid on a day of January, FEB, Undo: back at the bid's day [D670]. Then View → 26 and View → 27: 1 January again.

## The report

Your whole report is your final message, at most 2,500 words, sent once, after stopping everything you started. First line: the bundle walked (`index-….js` in the build's `assets`) and the date the app showed. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times, what was measured (first and last day, how far off, the lit month, the longest wrong place in ms), its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen.
