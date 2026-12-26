# The last walk of [DRAFT-COUNT-HANDOVER] steps 5a part 1 and 7 (chat 590, 25 Dec 26): the order for walkers A and B

Folded by the host from two blind lists (two fresh Opuses, Astra out). Each walker reads "Both walkers" and its own part only.

## Both walkers

A live walk, not a bug check of its own: write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. You are blind: open no evidence sheet, no `HANDOFF.md`, no other walker's branch or
report, and not the other walker's part below.

1. Your message names a commit: `git fetch origin <commit>`, check it out; print `git rev-parse HEAD` and `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, `npm run build`; print the bundle's name from
   `dist/index.html`.
2. Clock: `timezoneId: 'Etc/GMT-8'`, set with `ctx.clock.install` to Mon 13 July 2026, 09:00 and left RUNNING; print the date the app shows. The demo week is 13 to 19 July.
3. Serve: `npx vite preview --port 4610 --strictPort` in the background. Open '/' (never `?fresh=1`, which keeps nothing). The demo admin (Saber) and member (Ranger) are in `raptor-port/e2e/app.ts`; never print a password. Make Hunter a second
   admin first: Admin → Users, a sign-in for him.
4. Desktop: `executablePath: '/usr/bin/google-chrome'`, 1229 wide. Phone: 402 wide in WebKit; with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`. Start each browser script with
   `node --import=file://<raptor-port>/scripts/pc-browser.mjs`; close every browser from inside it, never `kill -9`.
5. Read `raptor-port/docs/walk-scripts.md` §3 to §7. A passing recipe (clock, sign-in, the window's own selectors): `raptor-port/scripts/handpass/changes-view-look.mjs`. Where to click: `raptor-port/docs/find-your-way.md`. Make every change by the
   app's own controls, never by a call into its code. Two people take turns in ONE tab: sign out and in.

**The change.** The changes window opens on a list that has something to say. A day's gold "N new": "New to you". A day's "N pending": "New to you" while its gold dot shows, else "To go out". Edit Schedule's top clock (the week) and History in the
Scheduler Board's bar (that day): "New to you" if anything there is new to the person looking, else "All changes" on "Affects schedule". A day's own clock: always "All changes", on View-only Sched on "Everything". Opening, reading and scrolling mark
nothing; only "✓ Mark all as seen" does, for that person alone. In "All changes" a choice "Affects schedule · Everything" (AS, EV below) filters that list alone.
**Everywhere:** any count, dot or clock number that opens "New to you" shows at least one line there; no door opens on "Nothing new to you".

**Not findings:** the words of the button and of any hover; the member's foot "every change" on AS; a man moved between two items shown under both and counted once; "New to you" counting a document or a note AS does not list; no two-week limit; a
scheduler who is not an admin. A fault that has nothing to do with this change: one line under OLDER.

**Deliver.** Every 5 scenarios, and at the end, push to `claude/cloud-walk-590-last-<a or b>` (or the branch your session was given): a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (no `.log`) and every picture (names:
letters, digits and - only). No pull request, never `main`. The repository is public: before each push look through the report, steps and pictures for tokens, environment values (the `thinking=` line is fine), personal details or place names.
A FAIL is repeated once from a fresh browser before it is reported, with the exact presses. When a step fails, ask why and click further in. After 4 failed tries at one gesture: NOT DONE and say what stopped you.
**Report:** commit, bundle, the app's date, browser versions, the `thinking=` line, start and end times; every scenario PASS, FAIL or NOT DONE with what showed and its picture; oddities; OLDER; page errors, console errors and failed requests; the
number of pictures; your branch; last line "END: <done> of <planned>".

## Walker A: the doors

Desktop and phone unless said. Theirs = made by Hunter; own = made by the person looking, Saber unless said.
1. PLAIN USER ROUND: two admins and a member share an ordinary hour: Hunter changes two starts, a seat and files an input; Saber finds what is new to her, marks it seen, changes a thing of her own, publishes a day; Ranger looks at his week. Every
   control that opens or closes the window pressed. Say what confused you.
2. Friday published, three own changes and two theirs. "5 pending" with its dot: "New to you", 2 lines. Close, reopen: still 2. "Mark all as seen", leave the window open, press the same count: "To go out", 5; the dot gone, the number the same, the
   controls beside it unmoved. On a draft with "2 new": mark, and the clock that takes its place opens "All changes".
3. Desktop. Friday published, two pending. Type a new start on the page and, the caret still in the box, press the count once: one press opens the list, the typed time saved and listed. The same with a draft day's clock.
4. An input as the change. Hunter rewords the remarks of Ranger's Tuesday meeting; Saber then moves it to Thursday. Press Tuesday's and Thursday's heading, then the top clock. Then Ranger files leave Thu to Fri and moves it to Fri to Sat: press each day.
5. Desktop. Saber publishes Friday; Hunter changes a start, publishes AL1, withdraws it: press Friday on Edit Schedule and on the Board. Hunter withdraws the Original too: press again. The dot and the list agree each time; a draft day has no "To go out".
6. Published Friday, three own changes waiting; Hunter only signs a box. Press the count; mark seen; press again.
7. A day with nothing else: Hunter adds a calendar note and an input's document. Press what the heading shows, mark all, then the day's clock, the Board's History and the top clock: "All changes" on AS says no changes affect the schedule and offers "Show
   everything", which lists them.
8. Hunter places a leave bid for Ranger on an untouched day, then presses Undo. Saber presses every door there.
9. The top clock: only own changes, no number: the week, "All changes", AS. One of theirs on Sunday: a number, "New to you". Mark; the number gone; press again.
10. The Board. Theirs on Friday only: History on Friday, "New to you"; on Saturday, "All changes", Saturday's title. A picture of the button in both states: identical. With Friday's window open move the Board to Saturday; press History: it closes; again: Saturday.
11. The Board looking at the Original, then at a saved plan, with something new on the day: press History each time and go back. A count drawn as plain words opens nothing.
12. Window open on Wednesday from Edit Schedule, EV chosen; the Board on Thursday; Thursday's count: Thursday's list, EV kept. History closes it; History again: AS. Scroll a long list to its foot, press another day's count behind the window: that day's
    list with its first line in sight.
13. Undo. Hunter changes a start, then Undoes it: no "new" for Saber. Saber marks Hunter's start seen; Hunter presses Undo, later Redo: heading, top clock and Board agree each time with the list they open. Saber undoes a change of her own.
14. Another week. Hunter changes Wed 22 July and moves a Tuesday meeting into that week. Saber on 13 July presses her doors; goes to 20 July and presses the count, the top clock, the Board's History; comes back.
15. The member. Ranger on View-only Sched, a published Friday with Saber's changes waiting. The issued face: the clock alone, "All changes" on EV. The working draft: "N pending" with its dot, "New to you"; mark; press again: "To go out". Saber's own dots
    are untouched. Then an admin using "see as a member".
16. Reload, then sign out and in, after 2 and 9: the same numbers, the same lists. Hunter makes one more change: only that one is new.
17. Phone, by finger. Open Tuesday's "2 new", Hide. Tap Friday's "N pending" without a dot: the panel returns on Friday, "To go out". Hide, tap the top clock: write down what happens; tap again. A picture 100ms after each tap.

## Walker B: the keys, the Undo and the smallest window (you also try to break what walker A walks)

1. Undo of a change that writes no line. A leave bid placed for Ranger on an untouched day (Auto-approve off): Undo, Redo: both lines EV only. The same with Auto-approve on: leave approved, both in AS and EV. Then as Ranger himself.
2. The Inputs calendar: a note with two people, one dragged onto the other; Undo; Redo: EV only. A whole note dragged above another on the same day: the same.
3. The trap in that fix. Each keeps its Undo and Redo in AS as well as EV: a Ground Programme row moved up or down; approved leave taken back; a start; a plan switched; a wave sorted; a meeting's times; a Quals CAT. And EV only: a balance, a grade, a plan
   created, a document. Then reload and compare the two views line for line. No count, dot or "N pending" moves because of any Undo of 1 or 2.
4. The Board, keys only, desktop. Enter on History, then Tab: the keys enter the changes window and go round it both ways, the ring visible, never on the Board or the page behind. "Affects schedule · Everything" is one stop, the arrows, Home and End switch
   it. Escape closes the window only, the keys back on History; Tab then goes round the Board, last to first and back; the next Escape closes the Board.
5. "✓ Mark all as seen" pressed by Enter, then Tab: still in the window. The same after "Show everything" vanishes, after a fold, after Enter on a line, and with Tab onto a line far down (it comes into sight).
6. The window open, click a time box on the Board, Tab: the next box, as always. Type and Tab. Close the window: the same.
7. Every other window that can lie over the Board (find them: ALL AVAIL, Traffic, day details, the ⋯ menu, the bell's list, an input's window, a question): Tab both ways and Escape in each. ALL AVAIL and the changes window together: Tab stays in the one
   holding the keys, Escape closes the last used.
8. Edit Schedule and View-only Sched, keys only: the same window opened by its clock, Tab, the choice, Escape: nothing worse than before; say where the keys land after each close.
9. The smallest window, desktop. Drag the corner in, slowly and in one flick. Measure one whole line, not cut by the foot, on all three tabs, both views, Item and Who, a day and the week, the empty message; as a member on View-only Sched too. The same at 1536 and
   1024 wide, and on a screen 600 tall: the title, the X and the foot in reach. Drag it low, narrow the browser, close, reopen. The phone's panel: unchanged.
10. Your own: at least six orders that could make a door open on an empty "New to you", a count disagree with its list, a line sit in the wrong view, or the keys be lost: presses in quick succession, two windows, a day deleted from view, several steps
    undone and redone in another order, a reload in between. After each, the last button pressed after a switch.
