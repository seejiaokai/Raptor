# The last code read of the small faults of Admin → Users: the fixes alone (29 Dec 26, chat 644)

Two fresh readers, blind to each other: one Astra, one Opus (medium risk, D4341). Built by `D:/raptor-work/644/users/order2.mjs`.

## A. The brief both get

You are a code reader, fresh and blind: you wrote none of this, another may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the app just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 60 lines of the app beside its tests: `ui/stoodthere.ts` (new), `ui/UsersPanel.tsx`, `ui/UsersJumps.tsx`, `ui/UserAccess.tsx`.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. Admin → Users is the list where an admin gives people a sign-in, a role and rights over other squadrons; it also holds "Waiting for access", "+ Add a person" and the Archived list. On `base` a press that takes a row, a form or its own button away already eats the second half of a quick double press (`eatAnswerTwin`, `ui/AskCard.tsx`, not changed), so that it presses nothing on what came under the finger. An earlier read found faults in that, and these are the fixes:
1. **What stood within reach of the second press before the first, and stands there still, is pressed as ever:** the jump beside a jump, "Cancel" beside "Add person" after an add with no sign-in, the name above a row folded by its own name. Every guard on the page now goes through one helper, `ui/stoodthere.ts eatSecondPress`, which notes the controls beside each press. `leavewar/ui/gridguard.ts` holds the same rule for the Leave War (`look`, `stoodThere`, `eatSecondTap`); the two differences are on purpose and said in the new file's head. That there are two is known: another open branch is rewriting `gridguard.ts`, and they are made one when both are live. That branch will also ask `eatAnswerTwin`'s `stood` about a CLICK: the check may read only `target`, `clientX`, `clientY`.
2. **An archived man's callsign typed back to what the Undo, or the Redo, brings is no longer told "was lost"** (`lostBoxes`, his D4636); any other name typed still is, a post-in date picked still is, two boxes still ask first.
3. The tests: the unsteady one steadied, and new ones for lines nothing noticed.

Its plan, cleared before this read: `.claude/plan-clearances/V-e3c0cefe.md`. **Hold the finished work against its sections 1 and 2: what it does that the plan does not say, and what the plan says that it does not do.** The contract: the guard's paragraph in `raptor-port/docs/ui-contracts.md` ("What stood there before the first press").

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

### Seat USERS2-ASTRA · what each piece can do elsewhere
**Your own job: can a press now get through that lands on what CAME, or one still be eaten that should act?** For every caller of `eatSecondPress`, work through what stands beside the pressed control within reach, what moves, what is drawn again as the same element with another meaning (a row or button reused for another person), and what a second press then meets: phone and desktop, a list near its foot, a waiting request going, the add form folding, a heading folding. Then the listener: when it hears, when it does not (Users hidden behind another part of Admin, a phone's list of cards, a question up, a key or a mouse after a finger, a page left and come back to), and whether an old note of what stood there can ever be asked. Then `lostBoxes`: every way an archived row's typing meets an Undo or a Redo.

### Seat USERS2-OPUS · all of it once, and security
**Your own job: the whole change once, plainly.** Each changed line against its comment and the plan. Break each changed line of the app on purpose, one at a time, and say which test notices; one no test notices is a finding. The altered tests: do they still ask as much, and is the steadied one steady (three runs of its file)? **Security, its own heading:** can a quick second press now refuse, give access, archive, restore or delete for a person nobody meant (each button beside another in the page, worked through)? Say what you checked for a master admin, an admin of one squadron, and one who holds Plan or View of another.
