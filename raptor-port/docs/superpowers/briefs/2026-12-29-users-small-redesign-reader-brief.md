# The read of the redesign: what the second press must find as it was (Admin → Users, 29 Dec 26, chat 644)

Two fresh readers, blind to each other: one Astra, one Opus (medium risk, D4341). Built by `D:/raptor-work/644/users/order3.mjs`.

## A. The brief both get

You are a code reader, fresh and blind: you wrote none of this, another may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the app just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`: `ui/stoodthere.ts` (its check written anew, about 50 lines), one line of `ui/UsersPanel.tsx` (`lostBoxes`), and tests.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. Admin → Users is the list where an admin gives people a sign-in, a role and rights over other squadrons; it also holds "Waiting for access", "+ Add a person" and the Archived list. A press that takes a row, a form or its own button away eats the second half of a quick double press (`eatAnswerTwin`, `ui/AskCard.tsx`, not changed), so that it presses nothing on what came under the finger; but what stood there all along is pressed as ever. On `base` "stood there" asked only whether the place lay in the control's old box, met by points 8 pixels apart. That let through a name that had lain behind the Filter's panel, and an armed "Delete" that slid under the finger as "Save name" went: an archived man deleted for good. The redesign hears the second press only on proof, said in the head of `ui/stoodthere.ts`:
1. its control was met beside the first press and is as it was: on the page, its middle and its own size the same (a button held down draws in by 3% about its middle, `ui/scheduler/02-shell.css` `--press-scale`: it has not moved), saying the same, switched on or off as then;
2. at each of the four sample points round the second press there was, on top, before the first: the control itself, the ground it stands in, or a neighbour that is as it was and is on top there still.
Where the two cannot both be had, eating wins: a press eaten costs one more, a press let through can refuse or delete a person. Known and left: a control showing under 8 pixels, and a place within 8 pixels of something that went, are eaten though they stood. `leavewar/ui/gridguard.ts` keeps the older form: another open branch is rewriting it, and the two are made one later (filed). That branch will also ask `eatAnswerTwin`'s `stood` about a CLICK: the check may read only `target`, `clientX`, `clientY`.
`lostBoxes`: an archived man's name typed back is no loss where it is the callsign the Undo or the Redo restores, no longer where it is the box's offer ("Ranger 2").

Its plan, cleared before this read: `.claude/plan-clearances/V-03e23ada.md`. **Hold the finished work against its sections 1 and 2: what it does that the plan does not say, and what the plan says that it does not do.** The contract: the guard's paragraph in `raptor-port/docs/ui-contracts.md` ("What stood at that very place before the first press").

**The rulings,** whole, in Bash from the copy's top folder: `grep -h '^| D4636 |' .claude/decisions-full/*.md`; also D3413, D2628, D2651, D2652, D322. His design lesson 51: `raptor-port/docs/design-practices.md`.

**Tests:** this PC is shared tonight and each run waits its turn. The change's own: `ui/users-second-press.test.tsx`, `ui/undo-lands-on-man.test.tsx`, `ui/switch-back-note.test.tsx`. Run only what your job needs, three files at most beside your own proof, one at a time.

**What is not a finding:**

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

Nor these:
- What nobody can do today (`raptor-port/docs/cannot-happen-today.md`), and what is ruled there but not built. One line, `NOT TODAY <name>`, no more. If any road to it can be met today, it is a finding.
- A scheduler who is not an admin (D785). A road only through the browser's developer tools (D2955). Words for screen readers (D3162).
- Known and filed: "Delete" and its "Tap again to delete" ([ASK-TWICE-AMBER]); an Undo's fuller words (D2402, not built); the Undo of "Add person and give access" going to Quals; a double press on Admin's own list of pages, the phone's menu, Quals' "Later" or the board's Undo; the "Undid: …" note lying over a man brought to the foot; a third quick press on what came doing nothing (the plan says so); a jump pressed at the very top of the page on a phone, whose row of jumps glides up itself; an ended right given back by an Undo after Archive and Restore (older, its own job).

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-644-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. If you cannot run, give the test's whole text. Where no test can show it, give the exact presses.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven, so a stop loses nothing.

**Your report**, at most 700 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or LIVE TOO (the same on `base`); the exact fix, step by step; the test's name.
2. **Your list**: every place, door, writer or reader your job asked for, each *right*, *not relevant because…* or *finding n*. No blank.
3. **What you looked at and found sound**, plainly.
4. **Every test of today the change altered, loosened or took out**, and whether it still asks as much.
5. **A tidiness note**, three questions of the changed lines, filed not fixed: is anything here twice, in the wrong place, or needing its reader to know a secret?
6. **What you did not reach.**
7. A verdict in one sentence: may this go live once your findings are fixed?
8. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

## B. The seats

### Seat USERS3-ASTRA · what each piece can do elsewhere
**Your own job: can a second press still land on what CAME, and can one that should act be eaten in ordinary use?** For every caller of `eatSecondPress`, work through what stands round the pressed control, what goes, slides, shrinks, is covered, uncovered or drawn again as the same element for another person, and what the second press then meets, phone and desktop. Then what the check measures: a middle and an own size, words, on and off; what could be the same by all four and still be another thing, or differ and be the same (a button held down, a count in its words, a page that glides, a screen at 125% scaling, a box that rounds). Then the four points and the ground: what may lie between them. Then the notes themselves: when taken, when old, when emptied. Then `lostBoxes`.

### Seat USERS3-OPUS · all of it once, and security
**Your own job: the whole change once, plainly.** Each changed line against its comment and the plan; which lines do less than they say. The tests: does each fail without its line, and does its model of the page (places handed to jsdom) match what the stylesheets draw? **Security, its own heading:** can a quick second press now refuse, give access, archive, restore or delete for a person nobody meant (each button beside another in the page, the armed "Delete" first)? Is anything ordinary now slower or lost: a quick press on "Cancel" beside "Add person", a jump beside a jump, a name above a name, on a phone too?
