# [DRAFT-COUNT-HANDOVER]: the walk of the seven fixes (chat 595, 25 Dec 26)

Two fresh Opuses, neither a builder, blind to each other. What he chose: `2026-12-25-draft-count-release-answers.md` (this folder); his two rulings, D4571 and D4572: `grep -h '^| D4571 |' .claude/decisions-full/*.md` in the shell. Read no HANDOFF.md, no sheet in `raptor-port/docs/handpass/`, no build order, no reader's report.

**Two stages, to save time.** Stage 1, now: write the scripts and run them on the OLD build, `D:/raptor-work/595/build-385f09b`, where most checks must FAIL as he saw them; that shows each script can see the fault. Then hand back. Stage 2, when the chat names the NEW build: the same scripts on it, every failure repeated once from a fresh browser, then what the scripts did not think of, by hand.

**Stage 2 goes to Claude's cloud (he asked, 25 Dec about 20:00; D4424), split five ways, all at once, as soon as the fixes are pushed and built:** cloud 1: walker 1's step 1; cloud 2: its steps 2 and 4; cloud 3: its step 3; cloud 4: walker 2's steps 1, 2 and 5; cloud 5: its step 6. Each follows `raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`, reads the scripts of Stage 1 from the branch the chat names, builds the commit it is given, and is a fresh Opus. A start the app refuses is not sent again: that part is walked on the PC. On the PC stay only walker 2's steps 3 and 4 (the wheel, the heights: a browser started at 125%, exact looks). GitHub runs the whole test set on the same push.

**How:** `raptor-port/docs/walk-scripts.md` §3 to §7; `raptor-port/docs/find-your-way.md` for where to click, not for walker 2's plain look; browsers through the repo's shared launcher, which books places on this PC, ports 4600 to 4649. Take the build's folder from an environment variable. Clock Mon 13 July 2026 09:00, Etc/GMT-8. Saber is the demo admin (`ad`/`a`), Hunter the second (`ad2`/`a2`), Ranger a member (`us`/`us`). Every state by the app's own controls. Desktop 1229 and phone 402 in WebKit. Independent scripts run side by side, two browsers at most a walker. A picture at every check, opened and looked at. Problems that live only in the demo's own stored data are not findings (D56). Close no browser you did not open; never touch ports 3580 and 3581. The checkout is read only: builders are at work in it. One wait a step, at most 4 minutes.

## Walker 1: the count, D:/raptor-work/595/walks/2026-12-25-fixes-1/

At every step read the same number in six places: the day's heading on Edit Schedule, View-only Sched and the Board, ⓘ, the top clock's share, and the "New to you" tab with its lines and the day dots.
1. Hunter adds PLANNING with name, start, end, remarks; Saber, unmarked, changes its end; puts a man on it; cancels it; restores it: 1 each time. The same with a new flying line and with a whole new wave. Then Hunter deletes it: say what shows. Marked first, her own edits: nothing; Hunter's next change: 1.
2. Hunter changes a time and puts it back, by hand and by Undo, unseen: no number anywhere, "New to you" empty, both lines under "All changes". Saber changes the time Hunter changed: the same. One item with five entries: 1, five lines listed. With the day published and changes waiting: "N pending", its gold dot, "New to you" with the full number.
3. A balance, a grade, a leave bid refused, OIL given by hand, NVG, a plan just made, each alone and undone: nothing new, the line under "Everything". A CAT, a leave approved, a plan switched: still 1.
4. Mark all as seen clears every place, always; no count opens an empty list; no NEW stands beside a day with no number.

## Walker 2: the rest, and the breaker, D:/raptor-work/595/walks/2026-12-25-fixes-2/

1. Auto sort in each of the five sections, out of order first: one line, "‹list› · Auto sorted", 1 for Hunter, nothing for Saber who pressed it; Undo, Redo; pressed again with nothing to move: no line; Sort all: its one line only. On a published day: what "N pending" says beside the live app, https://seejiaokai.github.io/Raptor/ , after the same presses.
2. A line, one jet of two, a duty, a sim, a ground and a programme item cancelled, then restored: its own name, the reason, a press lands on the row; again after the row was moved, after it was deleted, after a week change and a reload; one filed from an input as before.
3. "To go out" with 18 waiting: the wheel over a line, the edge, the heading, on the week and the Board, a browser started at 125%, heights 420 to 1000; on the phone by finger; the page behind still.
4. View-only Sched and the Board, every state of a day beside each other: one height, no part moving, nothing cut; Edit Schedule unchanged (69.8, 97).
5. A calendar note moved by drag and by its window: "Mon 13 Jul → Wed 15 Jul".
6. The breaker: two tabs, a reload between every press, a role signed out in the middle, very long names, the last button pressed after switching day, week, plan and page; what was saved, read after a reload, not only the screen.

## Settled before Stage 2 (the chat's answers to Walker 1)

- A NEW item with five entries is 1. An item already there with five boxes changed counts each box, 5 in every place: right for the simple count.
- A time that lives in the demo as "0745" and is typed back as "07:45" reads "1 new": demo data, not a finding (D56). Use a time first typed in the app.
- Hunter deletes the new item Saber has edited but not marked: "1 new" is right (she knew it, D3954); "New to you" must say 1 as well.
- On a published day View-only Sched's issued face has the clock alone, and ⓘ names what is unpublished: right. A member's ⓘ without a "new" number is recorded, not judged.
- Not reached in Stage 1, wanted in Stage 2: the grades' list, the Undo of a CAT and of an approval, the main cases on the phone, a wave marked first.

- A note on the Inputs calendar moves by a drag alone; its window has no date. Two tabs never sync, the last save winning: recorded, not judged.
- Auto sort, wanted in Stage 2: a second wave, a second duty block, both kinds of sim, and once by finger; after an Undo or a Redo of it, "New to you" and the heading say the same. A deleted row's cancelled line keeps the name it had.

## Report, at most 450 words

Stage 1: which checks fail on the old build and which cannot. Stage 2: PASS or FAIL a step, each FAIL with exact presses, its picture, ORDINARY or RARE; what was not reached. The last line: END, n of m.
