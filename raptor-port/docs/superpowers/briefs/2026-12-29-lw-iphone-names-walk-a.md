# Walk order A: the questions, the forms and the text boxes (chat 656, 29 Dec 26)

You walk a flying-schedule, leave and training web app as a person would. Everything in it is demo data. You press the running app, look at the pictures and recordings you take, and say what you saw. You do not decide whether the app may go live.

**What matters:** does a second tap do something he did not mean, and does a tap he did mean always work the first time?

## The order

1. Change no app code and no file of the project. Write only in `D:/raptor-work/656/walk/a` (scripts, logs, pictures, the report), every file's name beginning `a-`. Never stop to ask. Send no notification. Use no connector. Start no helper. Thinking level high.
2. **Blind:** open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/` or `.claude/plan-clearances/`, not `raptor-port/docs/walk-ledger.md`; no file of 2026-12-28 or 2026-12-29 in `raptor-port/docs/superpowers/` but this order; no git history; nothing else under `D:/raptor-work/`, but the files this order names. If a start hook pasted a handoff block into your context, do not use it, and say so.
3. **Two builds, already made:** the one you walk, `D:/raptor-work/656/dist-new` (bundle `index-BA-TmrKg.js`), and the same app without this change, `D:/raptor-work/656/dist-before` (`index-l65-7nA-.js`). Check both names in their `index.html` first; another name: stop and say so. **Every fault you find is tried on both and named NEW (only in the first) or OLD (in both).**
4. **The driver** is `raptor-port/scripts/handpass/press-walk-lib.mjs`: read it whole first. It opens a real browser, signs in, and gives taps with their own times. `open({build: 'new'})` is the build you walk, `open({build: 'main'})` the one without the change. Run from `raptor-port/`, in Git Bash: `PW_NEW=D:/raptor-work/656/dist-new PW_OLD=D:/raptor-work/656/dist-before node --import=file:///D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/scripts/pc-browser.mjs D:/raptor-work/656/walk/a/a-<name>.mjs`. Import the driver by its full `file:///` path. End every script with `await done(browser, 0)`. A script is written with the file tool, then run; no encoded or `data:` loader, nothing typed inline. **A worked example that passes on this build:** `D:/raptor-work/656/walk/try2.mjs` (the posting sheet).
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

**PA. An ordinary quarter of an hour, on P with his iPhone's names, without the where-to-click guide.** As Ranger: file an input, change it, type in its boxes, attach nothing, close it, answer its question, delete it; open the day on the Inputs calendar; look at the bell and at his Leave War row. As Saber: open a day on the scheduler board, type a note and a title, close it; Admin → Users, open a person, close. Write down every dead press, every lost word, every window or question that stays or goes when it should not.

**A1. "Delete <name>?", when a man is posted out for good** (Saber, Leave War, P; then 568 x 240 as in the worked example, where the question's Delete comes up over "Post out"; then 402 x 600). A man's free day in December, ⋯, Post out, Delete, then **Post out** twice: 200 ms apart, busy A; 700 ms apart and 4 px aside, busy `busyOnce(page, 800)`. EXPECTED: the question stands, unanswered; its Cancel works at one tap [D287, D3225, the promise]. Then a man whose going shows an amber line on the sheet: Kestrel, 149's only admin (pick 149 from the squadron's number in ☰): the same words stand in the question [D4723]. As a squadron's last admin he is not deleted, whatever the day: his posting waits and "Undo post out" is offered [D4723, D4280]; cancel him there. Then, on a man of 142 whose question carries NO amber line, **Delete** in the question twice, 200 ms apart, busy B. On a day still to come (the app's today is late December, so go to a later month or year in View): the posting is saved once, nothing else opens, he stays until that day, and "Undo post out" cancels it. On a day that is today or earlier: he is deleted once and for good, nothing else opens, and there is no "Undo post out" [D287, D299]; take another man, or a fresh browser, for each run. Then a saved Delete posting with a future date: in its calendar tap today twice, busy A. EXPECTED: "Delete … now?" stands and waits for its own answer; after Cancel and reopening, the old date is still there [D1102].

**A2. A second tap that makes no click, then a text box** (`iphone-real`, then `iphone`; P). (i) Ranger, Inputs: open an input of his, type in Remarks, ✕, then **Keep editing** twice, 200 ms apart, busy A. Then one tap in a text box near that spot (within 30 px where one stands; else the nearest) and in one far off, at 300, 550, 1,500 and 5,000 ms after the second tap, a fresh page or a fresh question each time; type a letter at once. EXPECTED: the caret is in at that one tap and the letter is in the box; the question does not come back [the promise]. (ii) Saber, the scheduler board: a window over the board whose Done or ✕ stands over an editable text box (Templates' windows, a day's details, or another you find), closed by a double tap, busy A; then that box tapped once at 950 ms and, on another run, at 8,600 ms, `TEST` typed at once. EXPECTED: no caret from the second tap; all four letters in from the one wanted tap. No such place found: say which you tried. (iii) Ranger, the question of (i) up again, not busy and busy A: one tap on the Remarks box behind it, then the same spot 160 ms later, `AB` typed at once. EXPECTED: the first tap only closes the question, the second puts the caret in the box, both letters are in [D3286, D3225].

**A3. A meeting for three** (Ranger, P, Inputs). File a Meeting for himself and two others (Several people). Open it; **Delete** twice, 4 px aside, 150 ms, busy A. EXPECTED: the question with the names stands, unanswered [D4347]. Then **Take only me out** twice, 150 ms, busy B. EXPECTED: only he leaves, once; the meeting stays for the others; no other input opens. On the calendar's opened day: an input's own ways to delete, twice, the same.

**A4. A row closes and another takes its place** (Saber, Admin → Users, P). Two boxes changed in one person's row; another person's name tapped twice, 160 ms, busy A. EXPECTED: one question, "Discard what you typed?" [D3413]. **Discard** twice, 150 ms, busy B. EXPECTED: the first row's changes gone, the new row open and nothing in it changed or pressed. One deliberate tap 1 s later, on a box of that row: the caret is in. The same with **Keep editing**: the first row stays, both boxes as typed. The same question raised by picking another squadron from ☰ with the two boxes changed: **Discard** twice: RECORD what the second tap meets. Then Squadrons, a squadron with no admin of its own, **Make an admin on … →** twice, 200 ms, busy A. EXPECTED: "+ Add a person" is not opened by the second tap [the promise]; none on the page: say so.

**A5. Held, then tapped** (Saber, P, `iphone-real`). On "Delete <name>?" of A1, hold **Delete** 0.9 s and lift, then tap it 150 ms later, 3 px aside: RECORD what each does. On the day panel's ✕, the same; then, 0.9 s after the last lift, one tap on a day at that spot. EXPECTED: it opens. (Sooner than 0.75 s after a lift on the same spot `iphone-real` takes the click away itself: that is the driver, not the app.) Again with that tap held 0.4 s: RECORD.

**A6. A finger and a mouse on one device, and a resting finger** (Saber, T; the finger by the driver, the mouse by `page.mouse`). The day panel's ✕ twice by finger, 200 ms, busy A; 300 ms after the second lift the mouse clicks a day at that spot once. EXPECTED: that click opens the day (a mouse's press is not the finger's second tap). The other way round, ✕ by mouse, then a finger there 300 ms later: RECORD. Then one finger resting on the page's margin (two touch points by CDP), another double-tapping the day panel's ✕, then **Delete** on a question: EXPECTED nothing opened, nothing answered twice; the next single tap works. With a question up, a finger held off it on another choice, the mouse clicking a third: RECORD.

**A7. What is saved.** After A1 to A6 reload, sign in again, and look: the men deleted (gone), the postings saved and cancelled, the meeting, the inputs typed in, the rows on Admin → Users. EXPECTED: as you left them, nothing else changed.

## The report

Your whole report is your final message; save it too as `D:/raptor-work/656/walk/a/a-report.md`. At most 1,500 words: both bundles' names, the date the app showed, the browsers' versions, start and end times. Then:
1. A table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the screen and the names used, how many runs (and how many truly heard the second press first), what was measured, its deciding picture's file name.
2. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD, tried on both builds; its script and picture.
3. What the plain-user round met, wanted or not, and where you were stuck.
4. What you did not check, and what only a real iPhone can show.
5. How many pictures, page errors seen, that every browser and script you started has ended, and a last line "END: <done> of <planned>".
