# Walk order B: the Leave War's windows, the grid and the lists (chat 656, 29 Dec 26)

You walk a flying-schedule, leave and training web app as a person would. Everything in it is demo data. You press the running app, look at the pictures and recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** does a second tap do something he did not mean, and does a tap he did mean always work the first time?

## The order

1. Change no app code and no file of the project. Write only in `D:/raptor-work/656/walk/b` (scripts, logs, pictures, the report), every file's name beginning `b-`. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high.
2. **Blind:** open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/` or `.claude/plan-clearances/`, not `raptor-port/docs/walk-ledger.md`; no file of 2026-12-28 or 2026-12-29 in `raptor-port/docs/superpowers/` but this order; no git history; nothing else under `D:/raptor-work/`, but the files this order names. If a start hook pasted a handoff block into your context, do not use it, and say so.
3. **Two builds, already made:** the one you walk, `D:/raptor-work/656/dist-new` (bundle `index-BA-TmrKg.js`), and the same app without this change, `D:/raptor-work/656/dist-before` (`index-l65-7nA-.js`). Check both names in their `index.html` first; another name: stop and say so. **Every fault you find is tried on both and named NEW (only in the first) or OLD (in both).**
4. **The driver** is `raptor-port/scripts/handpass/press-walk-lib.mjs`: read it whole first. It opens a real browser, signs in, and gives taps with their own times. `open({build: 'new'})` is the build you walk, `open({build: 'main'})` the one without the change. Run from `raptor-port/`, in Git Bash: `PW_NEW=D:/raptor-work/656/dist-new PW_OLD=D:/raptor-work/656/dist-before node --import=file:///D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/scripts/pc-browser.mjs D:/raptor-work/656/walk/b/b-<name>.mjs`. Import the driver by its full `file:///` path. End every script with `await done(browser, 0)`. A script is written with the file tool, then run; no encoded or `data:` loader, nothing typed inline. **A worked example that passes on this build:** `D:/raptor-work/656/walk/try2.mjs` (the posting sheet).
5. Another walker works beside you on this PC: at most 2 browsers open at once. "WAIT" from the launcher means the PC is full: it goes on by itself. Make each script finish in about a minute. One wait in a step, 4 minutes at most, then a look; a run that may pass 4 minutes goes in the background. Stop only what you started, by its own id.
6. After your plain-user round you may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps) and the parts you need of `raptor-port/docs/find-your-way.md` (where to click). Read code only to find a control's test id; a result is never read from the code.

## Who, and the screens

Saber signs in as `ad`, the admin; Ranger as `us`, a member: `open({who})` types the passwords, never print one. P = phone, 402 x 874, by finger. T = a wide touch screen, `size: {width: 1180, height: 820, touch: true}`. D = desktop, 1536 x 864, by mouse. The app's clock is the PC's; print the date it shows once.

**The finger's names.** On the owner's iPhone each touch has a number of its own and its click carries that number, calls itself a mouse's, and is stamped when the page hears it. Three ways, and unless a scenario says otherwise do **both of the first two**:
- `names: 'iphone'`: so named, the second tap's click sent as well;
- `names: 'iphone-real'`: so named, and a second tap within 0.75 s on the same spot makes no click at all, as measured on his phone;
- no `names`: Chromium's own. `engine: 'webkit'`: Safari's kind, `page.touchscreen.tap` only.

**Busy A:** `busyOnce(page, 400)` before the gesture (the page stands still as it hears the first press). **Busy B:** `busyOnce(page, 700, 'click')` (it stands still once the first click is answered). Keep `twice`'s own times: `gap` is lift to lift.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press** with `trace` and `heard`: which finger, when made, when heard, what it met. "Nothing happened" needs that proof too. For a busy run say how many truly heard the second press before the first click: only those count.
- Look at what stands under the finger before each run (`under`) and choose a spot where a wrong press would do something you can see.
- 3 good runs of each case; 5 of any that ever goes wrong. One picture for each result that matters and for everything you call a fault. Open them.
- Three failed tries at one gesture: stop, NOT DONE, go on. About 45 minutes in all: if time runs out, finish the scenario in hand and mark the rest NOT DONE.
- **EXPECTED** is what should happen, its source in brackets: PASS or FAIL, with what you measured. **RECORD:** write exactly what happens, no pass or fail.
- What only a real iPhone can show: say so, never guess.

## Not faults

The Events list's ✕ double-tapped on a phone opening the bell's list [D1984]. A tap beside an event window or another Leave War window closing it, and the same spot tapped again at once opening that day [D1985]. While a question card is up, the first press off it only closes the card, on a text box too; the next press there is an ordinary one [D3286, D3225]. Ruled, not built yet: a Leave War window that has just opened ignoring a tap for half a second, so today two quick taps on the grid may press what came up, "Auto-approve" too [D4790]; the Calendar window's ✕ tapped twice opening Settings [D4791]. On Approvals a decided line leaves at once, the lines below move up, and a tap on a line that has just moved up is ignored for a split second [D4036]. Known and filed elsewhere: Admin → Users' Archive or "Tap again to delete" pressed twice opening the next person; a counter's Delete and an Events line's ✕ pressed twice deleting at once; "Approve all", a request's dates and the drag window's Delete pressed twice on a busy page; on a page busy at the first press, a tap 60 px from a window's ✕ that opens no day; the grid sliding after DEC or after opening; on the schedule, after a changed text box, a puck or an empty seat needing a second press. Anything wrong only in data already stored.

## The promise [the owner's D3286, D3225 and D4347, the app's own contract]

The second tap of a double tap opens, places, answers or deletes nothing on what came under the finger. His own next press works at its first try, and what he typed is kept.

## Your scenarios, in this order

**PB. An ordinary quarter of an hour, on D with a mouse, then five minutes on P with his iPhone's names, without the where-to-click guide.** As Saber: the Leave War's months, a leave placed, changed, moved and deleted, a drag over days, Approvals, Balances, the bell; Edit Schedule: type in boxes, drag a puck and back, Undo and Redo. As Ranger: a bid placed and deleted, MY LEAVE. Write down every dead press, every lost word, every window that stays or goes when it should not.

**B1. A window's ✕ twice, then a tap he means** (Saber, P; `iphone`, `iphone-real`, Chromium's own, and WebKit without busy). The day panel, a person's window, the one-day window, MY LEAVE's ✕; the number pad's Done on a Required cell. 200 ms, busy A; 650 ms and 4 px aside, busy `busyOnce(page, 800)` (not in WebKit, which cannot be kept busy so: the window is gone by then and the tap is his own). Put a day of the grid behind the finger wherever one can stand. EXPECTED: closed, nothing opened [the promise]. Then the same spot once, 0.8 s after the window went, and another day or a month button at once after a single ✕: each works at its first tap.

**B2. A tap that only closes something small** (Saber, P, busy A, 200 ms). (i) Approvals, **Pick dates…**, no dates picked: note whose Approve will stand under your finger once the calendar folds, then tap the empty card there twice. EXPECTED: the calendar closes, nobody is approved or refused [the promise]. (ii) ☰, the squadron's number so its list opens in the menu, then a menu line below the list twice. EXPECTED: the list closes; RECORD whether a page opens, and by which tap. (iii) Leave War, a free day, **⋯**, then **LL** beside the little menu twice. EXPECTED: the first tap only closes the menu; RECORD whether LL is placed, and by which tap. Each on both builds, and each once more not busy.

**B3. The grid after a ✕ or a Move** (Ranger, then Saber; P, `iphone-real`). (i) His pending bid on an open future day, **Move** twice, 4 px aside, 180 ms, busy B. EXPECTED: nothing lands and nothing is asked; then one tap on the day he wants and Confirm: only that day gets the bid [D262]. (ii) The one-day window, **LL**, the second press 200 ms later on the day under it: held 0.6 s; slid 60 px sideways after 0.3 s; scrolled down. EXPECTED for the scroll: the page scrolls, nothing opens. RECORD the other two. A plain tap on another day then opens it. (iii) A day closed, 160 ms later a sideways swipe of 80 px in 100 ms; then a pinch (two touch points by CDP); then one tap on a day. EXPECTED: nothing is picked by the swipe or the pinch, and that tap opens its day at once. (iv) Ranger: a bid placed by its leave button pressed twice, 200 ms, busy B. EXPECTED: one bid, no other day opened.

**B4. Quick taps he means** (Saber; T, then P; all three sets of names). The number pad on a Required cell: **1**, **1**, 150 ms apart, not busy and busy A: EXPECTED 11 where both clicks are sent; RECORD with `iphone-real`. **›** three times, 250 ms apart. Approvals: **Approve** on five lines one after another, 1.2 s apart, each on the line standing there once the list is still: EXPECTED five people approved, each the one tapped; the same 700 ms apart: RECORD which taps count (a line that has just moved up ignores one, below). Three leaves placed on different people, then **Undo** twice, 160 ms, busy A, both clicks sent: EXPECTED two steps back; then Redo, one forward, and Undo again. Three Undos, 250 ms apart, with `iphone-real`: RECORD how many steps.

**B5. Presses piling up** (Saber, T, Chromium's own names, then `iphone`). Three pending bids dragged over; **Refuse** four times on one spot, 140 ms apart, busy A. EXPECTED: refused once, nothing placed or approved by what moved under the finger [the promise]. Then 18 taps on two month buttons in turn, 250 ms apart: each works. Then ten quick taps on one empty day, 300 ms apart: RECORD the end; the next tap elsewhere works, nothing stays shaded.

**B6. The schedule's boxes** (Saber, Edit Schedule and the scheduler board; P with his names, then D with a mouse, then WebKit). A wave with three In-time lines, the caret in the third with half a word typed: the first line's ✕ twice, 250 ms, not busy and busy A. EXPECTED: one line goes and the typed word is kept [the promise]; RECORD if a second line goes. Two taps on two different ✕ remove both. The board's note box: a line typed, then the button that closes or saves it pressed twice, 160 ms, busy A; again held 0.9 s. EXPECTED: one note saved, on its day. A text box, then another text box at once: the caret is in the second and the first word is kept.

**B7. By mouse only** (Saber, D). A double click on the ✕ of the windows of B1, on "Discard what you typed?" and on Undo. EXPECTED: nothing opened or answered behind; Undo two steps.

**B8. What is saved.** After B1 to B7 reload, sign in again: the leaves placed, moved and undone, the people approved and refused, the In-time lines, the note. EXPECTED: as you left them, nothing else changed.

## The report

Your whole report is your final message; save it too as `D:/raptor-work/656/walk/b/b-report.md`. At most 1,500 words: both bundles' names, the date the app showed, the browsers' versions, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the screen and the names used, how many runs (and how many truly heard the second press first), what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD, tried on both builds; its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, page errors seen, that every browser and script you started has ended, and a last line "END: <done> of <planned>".
