# Walk order: the Leave War's grid, part B (chat 642, 28 Dec 26)

You are one walker of a live walk of the Leave War page of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. Another walker has the other half; you see no report of theirs, and you do not decide whether the app may go live.

**What matters:** does anyone see the grid go blank or jump, does a second tap do something he did not mean, is a tap he did mean lost, does anyone lose work?

## The order

1. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no handoff, evidence sheet, plan, brief, scenario list, report or git history; if a start hook pasted a handoff block into your context, do not use it, and say so.
2. You may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps), and `raptor-port/docs/find-your-way.md` §Before any route and §The Leave War and OIL (where to click), **the second only after your plain-user round**. Code: only to find a control's test id. A result is never read from the code.
3. **The driver** is `D:/raptor-work/642/walk/gw-lib.mjs`: read it whole first (it serves the frozen build inside the browser: no server, no port). Its `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was, for a side-by-side when something looks wrong: **every fault you find is tried on both and named NEW or OLD.** The proof that its recorder works: in WebKit, a phone, every roster group folded by its heading with 1.2 s after each, then OCT and FEB by turns: `main` loses the days in about 19 of 20 presses.
   Run from `D:/raptor-work/chats/Raptor/happy-lovelace-c863ce/raptor-port`: `node --import ./scripts/pc-browser.mjs <your script>`. Scripts are files made with the file tool, never typed into the shell (backslashes are lost), and no encoded or `data:` loader (his antivirus stops it). End each with `await done(browser, 0)`.
4. **Your folder** is `D:/raptor-work/642/walk/b/` for scripts and logs; pictures go to `D:/raptor-work/642/walks/2026-12-28-lw-grid/b/`. Write nowhere else, and never change `gw-lib.mjs`: copy what you need to change into your own file.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Before it starts the PC may say WAIT: that is normal. Close every browser you open; stop only what you started.
6. The PC is Windows, its clock UTC+8, today 28 December 2026: the war opens on December 2026. Print the date the app shows once. Two periods exist, JAN - DEC 26 and JAN - DEC 27.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` and `login` type the passwords; never print one or let one show in a picture). A person's row in a test id is a hidden name: Drifter `slipway`, Static `wolf`, Cinder `ammo`, Ranger `bane`, Blade `slash`, Gambit `bruise`. P = phone, 402 × 874, touch. D = desktop, 1536 × 864, mouse. "Both engines" = Chromium and WebKit. Only Chromium can be slowed, and only Chromium gives real fingers with their own times (`tap`, `twice`); in WebKit use `page.touchscreen.tap`.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press:** the control on screen, nothing over it (`under`), and that the press reached it. A right result that is "nothing happened" needs that proof too.
- **A blank lasts 0.05 to 0.3 s: no single picture shows it.** Record with `watch` from before the press until 2 s after the grid rests, then `judge`. Waiting for the stripes to go before recording proves nothing.
- One picture for each result that matters, one within 100 ms of a tap on a phone, and one of everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (an iPhone's own fling, bounce, toolbar): say so, never guess.

## Not faults

A second try at a ✕ about 0.9 s after the first on a page slowed ten times, while the window still shows. Stripes seen before the month he jumped to has first shown, or while a fling runs faster than the drawing. The Events list's ✕ double-tapped on a phone opening the bell's list (left so on purpose), and a tap on the same spot straight after an event window was closed by a tap on the grid beside it opening that day (the same). Anything wrong only in data already stored.

## Your part: B, the second tap

**What was changed.** On a phone or a tablet, the second tap of a double tap on a window's way out must open nothing behind it. The moment (0.6 s from the close) used to be kept by a timer of the page and judged by when the page **heard** the tap, so a slow device let the second tap through, and could also eat a tap made after the moment. It is now judged by when the browser says the finger **lifted**. **The promise** [the plan's step 2]: a second tap lifted within 0.6 s of the close and within 32 pixels of the first opens nothing on the grid; and what is his own still works at the first press: a tap after that moment on the same spot, a quick finger's tap elsewhere on the grid, a mouse's single click, a month button, the top bar, a key, and a tap after a window was closed by a key, a scroll or a tap on the grid itself.

**For each double tap:** use `twice` (its `gap` is lift to lift). Before it, note what lies under the point once the window is gone (`under`); if it is no day, date, name or row of the grid, scroll the page until it is, or write "no grid there". After it, write the lifts' times, what the second tap reached, the windows open 1 s later, and whether the waiting count, the Undo arrow or a cell changed. EXPECTED, unless it says otherwise: nothing opens, nothing changes but what the first tap does.

About 90 minutes in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PB. An ordinary half hour, Saber, D (mouse), without the where-to-click guide.** Open the war, note where it lands, look at three months. Place LL on a day; drag over four days of one person and place leave; approve, refuse, delete, Undo each. Manning; a Required cell, typed; ＋ Counter in ⚙, made and deleted; Rearrange, then Done; Events: add one, open it, move it, delete it; Calendar from ⚙; Open for bidding: open a month, close it; New period, made and used; Legend; a person's window and his OIL; Balances: Days taken, Grades; Approvals: dates, Back, a decision, its note's Undo. Then look at every other place that should show what was done: Inputs, View-only Sched, Changes, Balances; reload once and look again. Write down every flicker, dead press and stray window, wanted or not.

**B1. The day panel's ✕, a slow page** (Saber, P, Chromium). Tap a date's heading, then its ✕ twice at 200 ms and at 400 ms: at full speed, slowed 4 and 6 times, six times each. Then on `main`, slowed 6 times, twelve times, to show the difference.

**B2. The page busy between the lift and the click** (Saber, Chromium, 768 × 1024 touch). Open the war, and while the year still fills (the first seconds) open the day panel and press its ✕ twice, slowed 6 times.

**B3. Open for bidding's ✕ on a tablet** (Saber, 1024 × 768 touch, Chromium). ✕ twice at 200 ms; at 580 ms; slowed 6 times, the same. Six times each.

**B4. Every window's way out, twice at 200 ms** (Saber, P, Chromium, full speed; then six of them slowed 6 times). Each window, each way out it offers: the one-day window (✕, LL, Approve, Delete, Grant OIL); the day's list; the drag window (✕, LL, Move); the posting form (Cancel or ✕, Post out); the person window; ⚙; the event window (✕, Save, Delete) and the event box (Edit); the Events list; Edit presets; the Manning sheet; a counter's window (✕, Save, Delete's two presses); the OIL tracker; the Required panel (✕, Apply, Clear), its rename form and the number pad's Done; the under-manned list (✕, and a day of it); New period (✕, Create); the move banner (Cancel, Confirm), an entry's and an event's; the "Back to Approvals" bar's ✕; the Calendar window; a "Discard what you typed?" card's two answers. The day panel's › steps twice, rightly.

**B5. Move, tapped twice** (Saber, P and D). Open a leave, Move twice at 200 ms and at 450 ms, with another person's day under the button. The same for an event's Move and the drag window's. EXPECTED: the leave is picked up, nothing is landed or shown as landing. RECORD what the grid shows after.

**B6. The hand's ways** (Saber, P, on the day panel's ✕ and on the one-day window's LL). Lift to lift 80, 200, 400, 550 ms; the second tap 20 and 40 pixels off; the first ✕ held 1.2 s, then tapped again at once; three quick taps; D: a mouse's double click. EXPECTED: within the moment and 32 pixels, nothing. At 40 pixels it is his own tap and works. The third of three taps, and the tap after the held one: RECORD.

**B7. What must still work, at the first press** (Saber, P; then slowed 6 times). After a day panel's ✕: the same spot 0.8 s later; another day 0.2 s later; a month button at once; ⚙; Undo; the bell. After Escape closed it: the same spot at once. After the event box went by a scroll: a day at once. Then close a window, wait 10 s, go to Inputs and back, tap the old spot. D: ✕ by mouse, then one click at once on the day behind. EXPECTED: each works at its first press.

**B8. "Show ›" on the manning note** (Saber, P). Manning folded and out of view; place a leave that lowers a row that is amber or red (type a Required figure to make one). Tap Show › twice at 200 ms; again, the second tap at 700 ms. EXPECTED: Manning is shown [D1358]; the 200 ms tap opens nothing; the 700 ms one works. A quick tap far from it on the grid within 0.45 s: RECORD, on both builds.

**B9. A request's dates tapped twice** (Saber, P both engines, and D by double click). Approvals, a line in the middle of the screen, 200 and 400 ms. RECORD on both builds: which window opens, on whose day.

**B10. "Back ▴" tapped twice** (Saber, P and D). From a request's dates, the list placed so that Approve, then Refuse, stands under Back when it returns; 120, 200, 300 and 400 ms; also slowed 4 times. EXPECTED: no request is decided [D4062's double tap that approves nothing, read here for Back: the host's reading]. Say what the second tap reached and why nothing came of it, if it can be seen.

**B11. The bell's line tapped twice** (P). Saber approves one of Ranger's leaves; Ranger, on Inputs, taps the bell's line twice, 200 ms, the line placed over where the grid will stand. RECORD on both builds.

**B12. A question answered twice** (Saber, P). With two things typed in a window that asks "Discard what you typed?", ✕, then Keep editing twice; ✕, then Discard twice. EXPECTED: Keep keeps the words; Discard closes and nothing behind opens.

**B13. A member, and someone who may only look** (Ranger, P). His own Remarks window's ✕ twice; the window on a closed day, ✕ twice; Open for bidding's list, if it opens for him, ✕ twice. Then as a person given only View of 149 (an admin gives it on Admin → Users, if the page offers it): RECORD whether the war of 149 can be reached at all, and if so a person window's ✕ twice.

**B14. Today, after midnight** (Saber, P, the clock set by `at: '2026-12-28T23:59:20'`, left running). Rest on a month he chose; let midnight pass; then a day panel's ✕ twice. EXPECTED: the grid has not moved by itself [D1266]; nothing opens.

**B15. The last button after a switch, and what is saved** (Saber, P). LL placed by a double tap on LL (the window closes at the first): then at once Approvals, Balances, Grid; reload. EXPECTED: one leave made, on the right person and day, none on the day behind: count that person's and the neighbours' leave before and after, on the Inputs page too.

## The report

Your whole report is your final message, at most 2,500 words, sent once, after stopping everything you started. First line: the bundle walked (`index-….js` in the build's `assets`) and the date the app showed. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times, what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen.
