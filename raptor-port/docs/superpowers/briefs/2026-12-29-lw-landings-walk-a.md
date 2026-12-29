# Walk order A: the Leave War's grid stays where it lands (chat 648, 29 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** is the day he asked for the day he sees, from the first moment to the last; does the grid ever move when he did not move it; is what he then presses saved on the day and the person he pressed?

## The order

1. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no handoff, evidence sheet, plan, brief, scenario list, report or git history; if a start hook pasted a handoff block into your context, do not use it, and say so.
2. You may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps), and `raptor-port/docs/find-your-way.md` §Before any route, §The Leave War and OIL and the parts of the pages you visit, **after your plain-user round**. Code: only to find a control's test id. A result is never read from the code.
3. **The driver** is `D:/raptor-work/648/walk/grid-lib.mjs`, over `press-lib.mjs` beside it and `D:/raptor-work/642/walk/gw-lib.mjs`: read the three whole first; `walk/host-grid.mjs` is a worked example. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.**
   Run from `D:/raptor-work/chats/Raptor/focused-robinson-606099/raptor-port`: `GW_NEW=<the build named in your run facts> node --import ./scripts/pc-browser.mjs <your script>`. Scripts are files made with the file tool, never typed into the shell, and no encoded or `data:` loader. End each with `await done(browser, 0)`.
4. **Your folder** is `D:/raptor-work/648/walk/grid-a/` for scripts and logs; pictures go to `D:/raptor-work/648/walks/2026-12-29-lw-landings/a/`. Write nowhere else and never change the drivers.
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

**PA. An ordinary quarter hour, Saber, D, without the where-to-click guide.** Open the Leave War; find today; look at March and back; scroll the year with the wheel and with the grid's own bar; fold a group; tap a name; put a day's leave on someone, think better of it, Undo; make the window half as wide and wide again; open Manning; rearrange two rows; drag a week for two men, delete it; approve two requests one after the other; press one's dates, go back; pick the other period and return; go to Inputs and back. After each step write "where am I, and did I move it?": any move you did not make is a find.

**A1. The year's end stands** (D). JAN, 1.5 s, DEC, 3 s; then, one at a time from there: a group heading folded, unfolded; Manning shut, open; ⚙ → Rearrange the grid → ⇅ Done; the window 250 px narrower, then as wide as before. Again with DEC pressed 80 ms after JAN; again with `slow: 6`. EXPECTED: 31 December whole at the right edge, DEC lit, after every step [D1477]. Then the window 650 px narrower, so that December no longer fits: 1 December clear of the names, DEC lit.

**A2. A month in the middle stands** (D and P). JUN on D, SEP on P, 2 s; the same steps (on P by taps, no window sizes); then an LL placed on a day wholly in view and taken back by Undo, that day still wholly in view, a code that widens its day if you find one, an event added and deleted, a counter added through ⚙. EXPECTED: the month's 1st stays, its month lit; a tap is not a move [the promise].

**A3. The other period's people** (D and P). In JAN - DEC 27 post Blade out from 5 Jan 27. Back to JAN - DEC 26, AUG, then View → JAN - DEC 27; then View → 26 again. EXPECTED: Blade's row is there in the first frame that shows January 2027, and the list of people does not change after it [a man's row stands while he is in the squadron: his rule of 19 Aug 26]; 27 opens on its first day, 26 with today in view [D1177: a period lands on its first open date from today, else today, else its first day].

**A4. Opening the war** (`at` 28 Dec 2026; D and P, Chromium and WebKit). The first visit straight after signing in; again after 5 s on the schedule first. EXPECTED: today, 28 December, whole in view at the first sight of the grid and 3 s later [D1177]; on D 31 December whole too; on P DEC lit [D1477: the first month at least half in view, else the one filling most of the screen]. RECORD on D which month is lit (no month was pressed), and on both which day stands first.

**A5. A press before the grid is ready** (D, `slow: 6`). The first visit, DEC pressed as soon as the button shows; Inputs, back, FEB at once. EXPECTED: the pressed month lit from the press on, its days at rest, no undrawn (striped) days once it has landed [D1477].

**A6. One press on top of another** (D and P; at full speed and `slow: 6`). OCT, DEC, MAR 80 ms apart; then on Approvals a request's dates, and as the grid shows, JAN 80 ms after. EXPECTED: the last press stands, nothing moves for 5 s, sideways or up and down [the promise].

**A7. A press, then away at once, then back** (P in WebKit and Chromium, D). OCT, 60 ms later Approvals; 8 s; the Grid tab. The same by Balances, by OIL and its ✕, by Inputs. Then FEB, 60 ms, Approvals, and there at once Grid. EXPECTED: that month with its own people in the first frame back, no blank and no striped days [the promise; a page kept as he left it]. While on Inputs, put a leave in that month: the same.

**A8. His own wheel and bars** (D). After DEC, and after JUN, at 50, 300 and 1,000 ms: a sideways wheel; Shift and the wheel; a wheel straight down; the bar under the grid dragged; Then a fold, and the window narrower. EXPECTED: where he moved the grid sideways, his first day stays and the old month never comes back; a wheel straight down is no move, the landed month stands [the promise]. The lit month after his own scroll: the first month at least half in view, else the one with the most days in view [D1477].

**A9. A name is a name** (D and P). NOV, ⚙ → Rearrange the grid → ⇅ Done, then at once a press on a man's name; the same after JAN; after NOV, Approvals and the Grid tab at once; after View. On P press the name in the pinned column by its place on the screen. EXPECTED: his window opens every time, never a day's [D1468, a tap on a name opens his window].

**A10. The page's own scroll bar, and frozen dates** (D). Scroll the page down until the dates freeze under the top bar: DEC, a fold, the window 250 px narrower. EXPECTED: in every picture each frozen date stands over its own column [the pinned dates row], the last day whole. Then fold every group until the page needs no upright bar; DEC; open what makes the page long again. EXPECTED: as A1.

**A11. A very wide screen** (`size: {width: 2560, height: 1300}`). Every month button from JAN to DEC and back. EXPECTED: the pressed month lit [D1477], its 1st at the names, or the year's end at the right.

**A12. A new period** (D and P). View → + New period: 1 Nov 2028 to 28 Feb 2029; and another of ten days in 2030. Press each of its months; fold; go from one to the other. EXPECTED: it opens on its first day [D1177]; its last month as A1; the year in the corner is the year of the first date in view [D1561]; the ten days cannot scroll and their month stays lit. RECORD what Undo of a new period does.

## The report

Your whole report is your final message, at most 2,500 words, sent once, after stopping everything you started. First line: the bundle walked (`index-….js` in the build's `assets`) and the date the app showed. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times, what was measured (first and last day, how far off, the lit month, the longest wrong place in ms), its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen.
