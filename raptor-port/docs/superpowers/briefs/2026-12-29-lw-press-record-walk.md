# Walk order: a second tap finds its own press (chat 648, 29 Dec 26)

You are the walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** does a second tap do something he did not mean, is a tap he did mean lost, does anyone lose work?

## The order

1. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no handoff, evidence sheet, plan, brief, scenario list, report or git history; if a start hook pasted a handoff block into your context, do not use it, and say so.
2. You may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps), and `raptor-port/docs/find-your-way.md` §Before any route, §The Leave War and OIL and the parts of the pages you visit, **after your plain-user round**. Code: only to find a control's test id. A result is never read from the code.
3. **The driver** is `D:/raptor-work/648/walk/press-lib.mjs`, over `D:/raptor-work/642/walk/gw-lib.mjs`: read both whole first. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.**
   Run from `D:/raptor-work/chats/Raptor/focused-robinson-606099/raptor-port`: `GW_NEW=<the build named in your run facts> node --import ./scripts/pc-browser.mjs <your script>`. Scripts are files made with the file tool, never typed into the shell, and no encoded or `data:` loader. End each with `await done(browser, 0)`.
4. **Your folder** is `D:/raptor-work/648/walk/a/` for scripts and logs; pictures go to `D:/raptor-work/648/walks/2026-12-29-lw-presses/a/`. Write nowhere else and never change the two drivers.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. The PC may say WAIT first: that is normal. Make each script finish in about a minute: several gestures in one page, at most 4 browsers. Close every browser you open; stop only what you started.
6. The PC is Windows, its clock UTC+8, today 29 December 2026: the war opens on December 2026. Two periods exist, JAN - DEC 26 and JAN - DEC 27.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` types the passwords; never print one). A person's row in a test id is a hidden name: Drifter `slipway`, Static `wolf`, Cinder `ammo`, Ranger `bane`, Blade `slash`, Gambit `bruise`. P = phone, 402 × 874, touch. D = desktop, 1536 × 864, mouse. Only Chromium gives real fingers with their own times (`tap`, `twice`) and can be slowed; in WebKit use `page.touchscreen.tap`.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state. `busyOnce` only keeps the page busy, as a slow phone is. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press** with `trace`: which finger, when made, when heard, what it met. "Nothing happened" needs that proof too. For the busy page, say how many of the runs truly had the second press heard before the first one's click: only those count for W1 to W3; run until at least 8 do.
- One picture for each result that matters, one of everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (a real iPhone): say so, never guess.

## Not faults, or being mended elsewhere

The Events list's ✕ double-tapped on a phone opening the bell's list, and a tap on the same spot straight after an event window, the one-day window or any other Leave War window was closed by a tap on the grid beside it, which opens that day (both left so on purpose). While a question card is up, the first press off it only closes the card, on a text box too; the next press there, even a quick one, is an ordinary press: not a dead press, and not a second tap getting through [D3286, D3225]. A counter's Delete and an Events line's ✕ pressed twice deleting at once. A request's dates on Approvals pressed twice, Approve all and the drag window's Delete pressed twice on a busy page: another job has them. The grid sliding after DEC or after opening: another job. Anything wrong only in data already stored.

## The promise [the plan's step 3; the owner's D262, D1984, D1985, D3286, D3292]

The second tap of a double tap opens, places, answers or deletes nothing on what came under the finger, on a slow phone too. What is his own still works at its first press: a tap elsewhere on the grid, a tap on the same spot once 0.6 s have passed since the window went, a mouse's single click, a month button, the top bar, a key.

About 90 minutes in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PB. An ordinary half hour, Saber, P (touch), without the where-to-click guide.** On the Leave War: place LL, approve, refuse, delete, Undo; drag over days; a person's window; Approvals and Back; Manning; ⚙ and a counter; Open for bidding; Legend; the Calendar. On Inputs: add one, change it, close it with words typed, delete it. Admin: open a person, close. The board: open a puck's window, close it. At an ordinary person's pace, quick taps included. Reload once and look again. Write down every dead press, stray window and thing done unasked, wanted or not.

**W1. The page busy at the first press** (Saber, P, Chromium, `busyOnce(page, 300)` then `twice` at 200 ms). The way out, always the window's own ✕ or button, never a tap beside it, of: the day panel, a person's window, the one-day window, Open for bidding, the number pad's Done, the Required panel, the Calendar window, the slim Approvals bar, the move banner's Cancel. Put a day of the grid under the ✕ where one can stand there; else write "no grid there". EXPECTED: nothing opens. Then `busyOnce(page, 700, 'click')`, the same.

**W2. The same, the second finger 20 px off, and 60 px off on another day.** EXPECTED: 20 px, nothing; 60 px, his own tap, that day opens.

**W3. A question's answer, the page busy at the first press** (Saber, P). "Discard what you typed?" tapped twice on Discard, with a pressable thing under it; on Keep editing. The day's list, Delete twice on one entry with another entry's Delete coming under it. A question that comes up as the second finger is already down (a delete that asks, its button near the card's own): EXPECTED: one answer, one thing done; the question that comes up is not answered.

**W4. Questions elsewhere, tapped twice, at full speed and with W1's busy page** (P). Inputs: an input for several people, Delete twice, then its answer twice; "Close it and lose them?" twice. Admin → Users: a question that asks before a change, twice. The board: a window's question twice. The OIL question on a weekend input: Yes then Save twice; its ✕ twice; its dark surround twice. EXPECTED: one thing done, nothing pressed behind.

**W5. A tap he means** (Saber, P; in Chromium and in WebKit). After a double tap on a ✕ was rightly ignored: the same spot again 0.65, 0.75 and 0.9 s after the window went, six times each. After a drag of the grid that ends on a spot: a tap on that spot at once. After a press held 1.2 s: a tap there at once. A question card answered after two quick taps raised it, 0.6 s later, by one tap. EXPECTED: each works at its first press.

**W6. The hand's ways** (Saber, P, the day panel's ✕). Lift to lift 80, 200, 400, 550 ms; three quick taps, page at full speed and busy; two fingers put down together, one on ✕. D: a mouse's double click on ✕, then one click at once on the day behind; Escape, then the same spot at once. EXPECTED: within 0.6 s and 32 px nothing opens; the single click and the tap after Escape work. The third tap, and two fingers: RECORD.

**W6b. Move pressed twice** (Saber, P and D; quick and with W1's busy page). A leave's one-day window, and the drag window over days with leave, another day of the grid under Move: Move twice at 200 ms, then one press on a free day further off in the same period, with room for the whole block. EXPECTED [D262]: the leave is picked up and the second press at 200 ms lands nothing. D: the move bar stays (the day under the mouse is lit as he moves, which is no landing), and the later press lands it. P: the second press shows no landing and brings no Confirm; the later press shows the landing with Confirm, and Confirm lands it.

**W7. Undo pressed twice quickly** (P and D; busy and not). Two leaves placed before. EXPECTED: two steps go back, one a press.

**W8. Back at ordinary things after all that** (P). A month button, ⚙, the bell, a tab, a page change, each pressed at once after a window's ✕. EXPECTED: each works at its first press.

**W9. What is saved** (Saber, P). LL placed by a double tap on LL with W1's busy page, then at once Approvals, Balances, Grid; then "Delete" of that entry, in its one-day window or the day's list (not the drag window, whose Delete asks first), tapped twice; reload. EXPECTED: one leave made, on the right person and day; then that one gone and nothing else. Count that person's and his neighbours' leave before and after, on the Inputs page too.

**W11. The bell under a full-page window's way out** (Saber, P, both builds). ⚙, the Events list, its ✕ tapped twice at 200 ms; the same with W1's busy page; then the bell pressed once 0.7 s after the ✕, and, 0.2 s after the ✕, one press on another top-bar button at least 40 px from it (name it). RECORD whether the bell's list opens, each time; the last two must work at their first press.

**W10. A member** (Ranger, P). His own Remarks window's ✕ twice, and his bid's window's, with W1's busy page; a colleague's day under the finger. EXPECTED: nothing opens.

## The report

Your whole report is your final message, at most 2,500 words, sent once, after stopping everything you started. First line: the bundle walked (`index-….js` in the build's `assets`) and the date the app showed. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times (and how many truly had the busy order), what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen.
