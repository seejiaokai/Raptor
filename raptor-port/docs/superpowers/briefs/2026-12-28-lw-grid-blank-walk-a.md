# Walk order: the Leave War's grid, part A (chat 642, 28 Dec 26)

You are one walker of a live walk of the Leave War page of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person would, look at the pictures and the recordings you take, and say what you saw. Another walker has the other half; you see no report of theirs, and you do not decide whether the app may go live.

**What matters:** does anyone see the grid go blank or jump, does a second tap do something he did not mean, is a tap he did mean lost, does anyone lose work?

## The order

1. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high. **Blind:** open no handoff, evidence sheet, plan, brief, scenario list, report or git history; if a start hook pasted a handoff block into your context, do not use it, and say so.
2. You may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps), and `raptor-port/docs/find-your-way.md` §Before any route and §The Leave War and OIL (where to click), **the second only after your plain-user round**. Code: only to find a control's test id. A result is never read from the code.
3. **The driver** is `D:/raptor-work/642/walk/gw-lib.mjs`: read it whole first (it serves the frozen build inside the browser: no server, no port). Its `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was, for a side-by-side when something looks wrong: **every fault you find is tried on both and named NEW or OLD.** The proof that its recorder works: in WebKit, a phone, every roster group folded by its heading with 1.2 s after each, then OCT and FEB by turns: `main` loses the days in about 19 of 20 presses.
   Run from `D:/raptor-work/chats/Raptor/happy-lovelace-c863ce/raptor-port`: `node --import ./scripts/pc-browser.mjs <your script>`. Scripts are files made with the file tool, never typed into the shell (backslashes are lost), and no encoded or `data:` loader (his antivirus stops it). End each with `await done(browser, 0)`.
4. **Your folder** is `D:/raptor-work/642/walk/a/` for scripts and logs; pictures go to `D:/raptor-work/642/walks/2026-12-28-lw-grid/a/`. Write nowhere else, and never change `gw-lib.mjs`: copy what you need to change into your own file.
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

## Your part: A, the grid after a jump

**What was changed.** A phone draws only a few months round the one in view; a desktop draws the whole year, a month at a time. A jump to a month not drawn yet draws it and lands on it. Its days used to show, go blank and striped, and come back. **The promise: once the days of the place he jumped to have shown, they stay, and the pressed month stays lit** [D1477; the plan's step 1]. So for each scenario, unless it says otherwise, EXPECTED is: `judge` finds the target shown and `lost` 0, no page error, the first day clear of the pinned names.

First do **PA**, the plain-user round, on a phone, without the where-to-click guide. About 90 minutes in all; if time runs out, stop at a finished scenario and mark the rest NOT DONE. In this order:

**PA. An ordinary half hour, Saber, P (Chromium, real fingers).** Open the war and note where it lands. Look at three other months. Open for bidding: look, close. Legend, open and close. Manning, open and fold. Tap a person's name, look, close. Place LL on someone's day; close whatever is left open. Tap a date's heading, step two days, close. Approvals: tap one request's dates, look, Back, approve it, Undo, approve again. Balances: find a person, open his OIL, close. The OIL tab, close. My leave, tap a line. ⚙: Calendar, Events, a counter, each opened and closed. Pick JAN - DEC 27, look, come back. Move one leave to another month. Undo twice, Redo once. Go to Inputs and come back. Then look at every other place that should show the leave: the Inputs list, View-only Sched on that day, Balances, the Approvals count; then as Ranger: the bell, My leave. Write down every flicker, jump, dead tap and stray window, wanted or not.

**A1. Approvals pressed as a month lands** (Saber, P, both engines, Chromium also slowed 4 times). Rest on MAY; press OCT; press Approvals 0, 16, 50, 120 and 300 ms after October first shows; wait 6 s there; press Grid with the recorder on. The same once by Balances, and once by Inputs and back. EXPECTED: October drawn and lit from the first frame the grid shows [the plan's step 1].

**A2. Another period picked while away** (Saber, P, both engines). In JAN - DEC 26 rest on a month far from where the war opens; Approvals; pick 27, pick 26 again; wait 6 s; Grid. Six times in each engine. Then from Balances. Then pick 27 only and return. Then with the OIL tracker opened from the Grid: pick the other period if it can be reached there, and close by ✕ (opened from Approvals or Balances it rightly goes back there). EXPECTED: the first showing lands on the period's first open date from today, else today, else its first day [D1177], and nothing is lost after.

**A3. The bell's line** (P, both engines). Saber approves one of Ranger's waiting leaves in February or March; sign out; Ranger signs in and taps the bell's line: (a) from View-only Sched, the Leave War not opened yet; (b) with the war up on OCT; (c) with Balances up. EXPECTED: the grid at that day, ringed [D1142, D1449], nothing lost.

**A4. Undo and Redo** (Saber, P and D). Place LL for someone low in the roster on a February day; go to NOV; press Undo; press Redo. Again from Inputs. Then with that February day in view: Undo, Redo. The same, once, for an event added on the grid (tap a cell of an Event row). EXPECTED: out of view, the day and the row are brought into view, nothing lost; in view, nothing moves by a pixel sideways [D672].

**A5. Undo into the other period** (Saber, P). Place LL in February 2027; pick 26; rest on JUN; Undo, then Redo. EXPECTED: 27 comes up at that day [D672], the corner over the names says 2027 [D1561].

**A6. A jump that changes which rows stand** (Saber, P, both engines). The demo has a person whose row leaves after April: JAN, MAY, JAN, OCT. Then post Cinder out from 1 August (tap his day, ⋯, Post out, Overseas Sqn, Post out): JUL, SEP, JUL. Then fold every group and do it again; unfold. EXPECTED: as the promise; the pressed month's 1st stands clear of the names; nothing moves by itself at the unfolding.

**A7. Two jumps, and his own scroll after one** (Saber, P and D). MAR then OCT 80 ms later; OCT twice, 100 ms apart; OCT then JAN 300 ms later; a request's dates on Approvals, then a month button within a second. Then P by finger: OCT, and within 0.3 s a slow drag back; D: OCT, then the wheel sideways at once. EXPECTED: the last thing he did wins and stays; his own scroll is kept.

**A8. January, December, zoomed out** (Saber, P, D, and D at 2560 × 1300). JAN, DEC, JAN; DEC within 0.3 s of coming back from Inputs. Then zoomed out (P: a two-finger pinch in Chromium; D: Ctrl+wheel over the grid) and the same. EXPECTED: the pressed month lit though December cannot reach the left edge [D1477]. On a desktop, and on a phone zoomed right out, December may never be the first month in view, so `judge` says "not shown" there when all is well: read the lit month and whether December's days are in view and stay.

**A9. A desktop while the year still fills** (Saber, D, slowed 4 times, then 10). Sign in, open the Leave War, press SEP the moment the grid shows, touch nothing for 8 s. Again with DEC (read as in A8, not by `judge`). EXPECTED: that month stays in view and lit, the whole year ends up drawn. At 10 times with DEC: RECORD which month is lit, on `new` and on `main`.

**A10. Something being moved** (Saber, P and D). Tap a leave, Move, then a month button to a far month, land it there (P asks Confirm). Then again, leaving for Approvals in the middle. EXPECTED: Move stays on over the month press [D262], the leave lands on the day tapped, one Undo takes it back. In the middle: RECORD.

**A11. A phone on its side** (Saber, 874 × 402, both engines, then turned back to 402 × 874 by `setViewportSize`). Turn during a jump, after a jump, and while Approvals is up. EXPECTED: the same month in view, nothing lost once the turn has settled.

**A12. Every other road, once each** (Saber, resting at least five months away; P in WebKit, and D). A line of My leave, one of a leave in the other period too; a leave's line in another person's window opened from Balances; a day of the under-manned list (the chip on the grid's bar; make a day red by typing a Required figure if there is none); Approvals' "+2 in JAN - DEC 27 ›", then a request's dates there. EXPECTED: the grid at that day, in its period, nothing lost. ＋ New period made, then used: EXPECTED the grid in the new period, nothing lost; RECORD the day it lands on. A clash's line, if one stands: for a person with a row, "Decide the bid ›" or "Change the approved leave ›", EXPECTED the grid at that day with that day's window open for that person (the one a tap on their cell opens), not the person window with the balances; "Change the leave on Inputs ›", EXPECTED that leave's own window on the Inputs page [D827]; for a person with no row, a bid goes to Approvals with the request ringed and approved leave to its window on Inputs [D1542]. From a far month, 142 to 149 and back: EXPECTED the Leave War's Grid still up [D3318] and nothing lost; RECORD the period and the month at each stop, on both builds. A road that cannot be reached: NOT DONE and why. A leave of the other period from My leave: RECORD where it goes, on both builds.

**A13. What is drawn beside the jump** (Saber, P, page scrolled down so the dates are pinned; then with the "Back to Approvals" bar up). Far months by button. EXPECTED: in every recorded frame after the target shows, the pinned dates name the same first day as the grid's own, and the year in the corner is right. Extend the recorder in your own file to read the pinned copy.

**A14. A member** (Ranger, P, WebKit). A2 from Balances; My leave's line; months. EXPECTED: as the promise.

**A15. The last button after a switch, and what is saved** (Saber, P). Press a far month, at once Approvals, approve one request, at once Grid, at once Undo. Then reload. EXPECTED: exactly that one request approved then waiting again, no other leave made or changed: compare the Approvals count and Ranger's leave lines before, after and after the reload.

## The report

Your whole report is your final message, at most 2,500 words, sent once, after stopping everything you started. First line: the bundle walked (`index-….js` in the build's `assets`) and the date the app showed. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size and engine, how many times, what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on `main`); its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, how long it took, page errors seen.
