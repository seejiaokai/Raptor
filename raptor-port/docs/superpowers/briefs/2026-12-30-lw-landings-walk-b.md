# Walk order B: the days stay, the ring, and what is saved (chat 666, 30 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person with quick fingers would, look at the pictures and the recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** do the days ever move when he did not move them; does the ring say "today" only where today is; and is what he presses saved on the day and the person he pressed?

## The order

1. Change no app code and write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/walk-ledger.md`, `OUTSTANDING.md` or `.claude/plan-clearances/`, and no file of 2026-12-28, 29 or 30 in `raptor-port/docs/superpowers/` but this order; no git history. If a start hook pasted a handoff block into your context, do not use it, and say so.
2. **Two builds.** Your start names two commits in its Run facts: `commit=` the build you walk, `old=` the live app as it was. In `raptor-port/`, for `old` first, then `commit`: `git fetch origin <it>`, check it out, `npm run pc -- ci`, `npm run build`, and copy `dist` to a folder outside the checkout, `/tmp/walk/old` and `/tmp/walk/new`. Stay on `commit`. Print `git rev-parse HEAD`, each bundle's name from its `index.html`, and `echo "thinking=${CLAUDE_EFFORT:-none}"`.
3. **The driver** is `raptor-port/scripts/handpass/land-walk-lib.mjs`, over `press-walk-lib.mjs` beside it: read both whole first. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.** Run from `raptor-port/`: `PW_NEW=/tmp/walk/new PW_OLD=/tmp/walk/old PW_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`. Your scripts are files, in `/tmp/walk/scripts`, importing the driver by its full path; no encoded or `data:` loader. End each with `await done(browser, 0)`. For WebKit: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
4. Do the plain-user round first, finding your own way. After it you may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps; these before your first script), and `raptor-port/docs/find-your-way.md` §Before any route, §The Leave War and OIL and the parts of the pages you visit. Code: only to find a control's test id. A result is never read from the code.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Make each script finish in about a minute, at most 4 browsers at once. Close every browser from inside its script, never `kill -9`.
6. The driver keeps the clock at UTC+08:00. `open({at:'2026-12-30T10:00:00'})` sets the app's day and leaves its clock running; never freeze it, for a frozen clock never ends a half second. Print the date the app shows. The demo holds two periods, JAN - DEC 26 and JAN - DEC 27.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` types the passwords; never print one). A person's row in a test id is a hidden name: Drifter `slipway`, Static `wolf`, Cinder `ammo`, Ranger `bane`, Blade `slash`, Gambit `bruise`. P = phone, 402 × 874, touch. D = desktop, 1536 × 864 at 125%, mouse. T = a wide touch screen, fingers: `size: {width: 1180, height: 820, touch: true}`. Only Chromium gives real fingers with their own times (`tap`, `twice`, `drag`) and can be slowed (`slow: 6`); in WebKit use `page.touchscreen.tap`. `open({names: 'iphone'})` (Chromium, touch) names each touch as an iPhone does, its click calling itself a mouse's; `'iphone-real'` also drops the click of a second tap within 0.75 s on the same spot, as that phone does. "Quick" means the second press begins 0.15, 0.3 and 0.45 s after the first lift, each tried; "later" means 0.7 s after what came can first be seen: the window drawn, or the calendar gone. On a slowed page that is well after the lift, so wait for it, never count from the lift.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state, no script that scrolls for him. `busyOnce` only keeps the page busy, as a slow phone is. A test tool that scrolls a control into view moves the page itself: press by the place on the screen. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press** with `trace`: which finger, when made, when heard, what it met. "Nothing happened" needs that proof too, and a second look 0.7 s later that shows the same control works.
- **Saved** means read again after a reload, on the grid and on the Inputs page: the person, the day, the kind. Read the Undo arrow's words before the reload: signing in again empties its list [D148].
- One picture for each result that matters, one of everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (a real iPhone): say so, never guess.

## Left as they were on purpose, so RECORD where you meet them, never FAIL

A mouse's click on a window just opened counts at once. The number pad and the desktop's figure box take a press as soon as they show. The day panel's ✕ tapped twice may open Settings on a wide touch screen, and a person's window's ✕ what lies under it on the grid's page. The ring on the first open date in a period that does hold today. With the "Pick dates…" calendar up a tap on a line's Approve only closes it. The Events list's ✕ tapped twice opening the bell's list, and a tap on the same spot just after an event window or a one-day window was closed by a tap on the grid beside it, which opens that day [D1984, D1985]. While a question card is up the first press off it only closes the card [D3286]. A counter's Delete and an Events line's ✕ pressed twice delete. The days shifting at a change of squadron, or when a phone is turned. The grid's look while his own finger flings it faster than it draws. Anything wrong only in data already stored.

## The promise

**After his own sideways scroll, folding or unfolding a group, or the Manning rows opening or closing by any road, leaves the days exactly where he put them,** however many times, on a PC and a phone [D4792]. **The cyan ring that marks today stands only where the period in View holds today;** a date brought into view (Approvals' dates, the bell, a clash line, the under-manned list, an Undo) keeps its ring in any period [D4793, D1449]. **Only he moves the grid off a day he asked for:** a fold, a leave placed, a narrower window or a late redraw puts that day back; nothing ever moves under his finger [D1477, D1177, D670, D672].

**Record every press that could move the grid:** `await rec(page)` before it, `await place(page)` at least 2.5 s after, `story()` for the log: each place the grid stood, how long, which month was lit, who wrote the sideways place and whether a finger was down. "Stays" for a day asked for: the first whole day clear of the names, at most 1 px off; its month lit all along where he pressed a month button or an Undo or Redo brought the day [D1477], and for any other day asked for (Approvals' dates, the bell, a clash line, "1 red ›", the page's own opening) RECORD which month is lit; near the period's end the last day whole at the right edge. "Stays" for his own scroll: `edges(page)` (the left side of each date heading against the names) before and after, at most one screen dot apart on D (0.8 px) and 1.1 px on P, and **never adding up**. One or two frames on the way are RECORD, not FAIL, if the place is right again within 0.1 s. A redraw that moves no day proves nothing: write `max` before and after, and choose groups and rows that change the days' widths.

Some two and a half hours in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PB. An ordinary half hour, Saber, D then P,** without the where-to-click guide: find today; look at March and back with the mouse or a finger and with the buttons; fold two groups, unfold them; open Manning, close it; put a day's leave on someone, Undo; approve two requests, refuse one; tap one's dates, go back; pick next year and return; My leave and a line of it; the day panel, its ‹ ›; Inputs and back; Balances and back; reload once. After each step: "where am I, and did I move it?" Any move you did not make is a find.

**B1. Folding ten times** (D started at 125%, and at 100%; P Chromium at full speed and `slow: 6`). His own scroll (the wheel, the bar, the arrow keys; a flick) until a day is cut through at the names. Fold and unfold SXO and two groups that change the days' widths, ten presses, by the grid's own heading and the pinned copy; Manning ten times; folds and Manning mixed. EXPECTED: every date heading where he put it after EVERY press [D4792].

**B2. The same at the ends, and in between** (D and P). The first day 1 January; the last 31 December; a short period made by "+ New period" that fits whole; zoomed out. Then: fold, a bid placed that widens a day out of view, fold again; fold, the window made narrower (D) or the page scrolled up and down (P), unfold; Tab or the arrow keys, then a fold at once. EXPECTED: as B1; at an end as near as the scroll allows, and unfolding gives his own place back.

**B3. A fold under a finger** (P Chromium). One finger resting on the grid as a second folds a group, then lifted still; the same, then moved sideways; two headings tapped 0.15 s apart on a slowed page; a fold in the coast of a flick. EXPECTED: no sideways write while a finger is down or the coast runs; at rest the days stand where he left them.

**B4. Manning opened by a bid** (P, Manning folded, his own scroll). A bid that turns a row red; "Show ›"; the same by a Move and by a drag. EXPECTED: the rows open, the days stay [D4792].

**B5. The ring** (D and P). 26 in View; 27; a short period without today; one that holds it. Each picked in View with nothing open, then with dates opened in 27; a reload; the page scrolled so that the pinned dates show. EXPECTED: a cyan ring on today only where the period holds it, elsewhere none, not on 1 January nor on the first open date, in both copies of the dates [D4793].

**B6. A date brought into view keeps its ring** (P and D). A bid on 1 January 2027 and one in April 2027: its dates on Approvals; the bell's line (as Ranger); a clash line; "1 red ›"; an Undo from another month. EXPECTED: that date ringed, 1 January too [D1449, D4793]; and no ring on it once JAN - DEC 26 and then JAN - DEC 27 have been picked in View (picking the period already in View does nothing).

**B7. Midnight** (`at` 2026-12-30T23:59:20, then 2026-12-31T23:59:20, D and P, the grid scrolled to June by hand). EXPECTED: the first night the ring goes to the 31st and the view stays [D1266]; the second, with 26 in View, it leaves 31 December and stands nowhere, never on 1 January 2026; with 27 in View 1 January 2027 gains it [D4793]. RECORD the corner's year.

**B8. A landed day stays** (P both engines, D). A month pressed, then one at a time: a group folded, unfolded; Manning opened, shut; Rearrange and Done; a leave placed in view, its Undo; the day panel opened and closed. After SEP a slow drag, a flick, a finger held still 1.5 s, then a fold. EXPECTED: the month's first day stays at the names, the month lit; after his own drag his own place stays, never the month's again.

**B9. A request of the other period** (P and D, full speed and `slow: 6`, WebKit too). A bid for Ranger on 15 February 27, 26 in View; Approvals → the link to the other period → his dates, 50, 300 and 1,500 ms after the list shows. EXPECTED: the grid at 15 February 27, his cell ringed, clear of the slim bar, no frame showing January after February [D1231].

**B10. An Undo goes to a day it changed** (D and P). (a) Ranger's bid of 12 and 13 February approved, AUG, Undo. (b) A bid moved from 20 to 9 February, AUG, Undo, AUG, Redo. (c) For one man an OIL award on the 10th and a pending LL on the 17th, both dragged and deleted, AUG, Undo. (d) Two men dragged over three days and given leave, one of them already holding it on the first day; AUG; Undo. EXPECTED: the grid at the first day the step changed, and for (b) at the day the bid comes back to: Undo at 20 February, Redo at 9 February [D670]; that man's days, before, after, after the Undo and after a reload, changed only by the step. Then the same Undo with the day in view: nothing moves [D672].

**B11. What he presses is what is saved** (P and D, both speeds). Ten times: a month, 100 to 400 ms after the days show a press on a man's day by its place on the screen, half a second, then LL. The same straight after a fold. EXPECTED: the leave stands on the day and man under the finger in that frame, or nothing happened; never another man, day or year.

**B12. The last button after a switch** (P and D). "Approve all" asking; a Delete asking; Move's bar up; the drag window over days that hold his leave, with words typed; the "Pick dates…" calendar up. Each: pick the other period, then the other squadron (149), press the same spot at 0.2 and 0.7 s, go back. EXPECTED: nothing done that was not asked for on the screen now shown [D4062], but the drag window saves its words as it closes, on the leave dragged, one Undo taking them back [D4240]; both squadrons' grids, bids and slim counts as they were, after a reload too; the Undo arrow as it was on coming back to the squadron, read before the reload, for signing in again empties it [D148]. RECORD which days another squadron's war lands on and rings.

**B13. Bad and odd things on the days** (D and P). A very long callsign, and two nearly alike (Admin → Users); a leave of 30 December to 3 January; a day of two whole entries; a leave after a posting out; an event with a very long name. Then B1's folds, a month, View → 27 and back; approve one of the two alike; delete one of the two entries with a double tap. EXPECTED: as the promises; one entry goes; the note and the bell name the right man.

**B14. Pinch, and the phone turned** (P; D by Ctrl and the wheel). After a month and after his own scroll: pinch out, in, let it draw, fold. EXPECTED: the day under his fingers stays under them, the dates over their own columns [D1282]. RECORD the first day at each turn of the phone.

**B15. A member** (Ranger, P). His first visit; folds as B1; January 2027 opened by Saber, then Ranger's first visit. EXPECTED: today in view, then the first open day [D1177]; the days stay; no admin's control.

## The report

Push to a new branch `claude/cloud-walk-666-landings-b1` (never another), no pull request, never `main`: a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (what each script printed), your scripts and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names. Push what you have after every third scenario too, so nothing is lost if you are stopped.

The report, at most 2,500 words, its text your final message too: the commit, both bundles, the date the app showed, the browser versions, no model name, the `thinking=` line, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times, what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on the old build); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen, the branch, and a last line "END: <done> of <planned>".
