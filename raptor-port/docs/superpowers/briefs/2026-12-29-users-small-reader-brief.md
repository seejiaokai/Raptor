# The code read of three small faults of Admin → Users (29 Dec 26, chat 644)

Two fresh readers, blind to each other: one Astra, one Opus (medium risk, D4341). Built by `D:/raptor-work/644/users/order.mjs`.

## A. The brief both get

You are a code reader, fresh and blind: you wrote none of this, another may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the app just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 170 lines of the app beside its tests.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. Admin → Users is the list where an admin gives people a sign-in, a role (Member, Admin, Master admin) and rights: None, View or Plan of another squadron. It also holds "Waiting for access", "+ Add a person" and the Archived list. Three small faults there are mended, no word, size, colour or place changed:
1. **The second half of a quick double press lands on nothing.** A press that takes a row, a form or its own button away moves the list, and the second half pressed what came under the finger. The app's one guard for it, `eatAnswerTwin` (`ui/AskCard.tsx`, not changed), now stands behind each such press, a jump among them (`ui/UsersJumps.tsx`).
2. **An Undo or Redo of a change to a person shows him** (his D672: the screen moves to a change only when it is out of view; its reading 6: in view means wholly on screen). `state/undo-wire.ts` (`menOf`, `reqsOf`, `landingOf`, `snapView`), `ui/onscreen.ts` (`bringManOnScreen`, `bringRequestOnScreen`).
3. **"Switch back to the admin view to undo that." goes once he has.** `VIEW_RESET`'s new scope `admin` (`state/view.ts`, `state/store.ts`, `state/undo-wire.ts`, `undo/timeline.ts`).

Its plan, cleared before this read: `.claude/plan-clearances/V-d5eb1671.md`. **Hold the finished work against it: what it does that the plan does not say, and what the plan says that it does not do.** The contract: `raptor-port/docs/ui-contracts.md` and `raptor-port/docs/undo-contract.md` (what the change added to each).

**The rulings,** whole, in Bash from the copy's top folder: `grep -h '^| D672 |' .claude/decisions-full/*.md`; also D4636, D3413, D3167, D3098, D2629, D2635, D2626, D350, D4590.

**Tests:** this PC is shared tonight and each run waits its turn. The change's own: `ui/users-second-press.test.tsx`, `ui/undo-lands-on-man.test.tsx`, `ui/switch-back-note.test.tsx`. Run only what your job needs, three files at most beside your own proof, one at a time.

**What is not a finding:**

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

Nor these:
- What nobody can do today (`raptor-port/docs/cannot-happen-today.md`), and what is ruled there but not built. One line, `NOT TODAY <name>`, no more. If any road to it can be met today, it is a finding.
- A scheduler who is not an admin (D785). A road only through the browser's developer tools (D2955). Words for screen readers (D3162).
- Known and filed: "Delete" and its "Tap again to delete" ([ASK-TWICE-AMBER]); an Undo's fuller words (D2402, not built); the Undo of "Add person and give access" going to Quals; a double press on Admin's own list of pages, the phone's menu, Quals' "Later" or the board's Undo; the "Undid: …" note lying over a man brought to the foot; a third press within the half second; an ended right given back by an Undo after Archive and Restore (older, its own job).

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-644-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. If you cannot run, give the test's whole text. Where no test can show it, give the exact presses.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven, so a stop loses nothing.

**Your report**, at most 900 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or LIVE TOO (the same on `base`); the exact fix, step by step; the test's name.
2. **Your list**: every place, door, writer or reader your job asked for, each *right*, *not relevant because…* or *finding n*. No blank.
3. **What you looked at and found sound**, plainly.
4. **Every test of today the change altered, loosened or took out**, and whether it still asks as much.
5. **A tidiness note**, three questions of the changed lines, filed not fixed: is anything here twice, in the wrong place, or needing its reader to know a secret?
6. **What you did not reach.**
7. A verdict in one sentence: may this go live once your findings are fixed?
8. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

## B. The seats

### Seat USERS-ASTRA · what each piece can do elsewhere
**Your own job: a press that should have acted and is eaten, and a landing at the wrong place.** List every caller of the guard in the change, and for each: does a refused press keep its second press; is a press on something else, a key or a slow press ever lost; is the guard ever left standing when nothing closed? Then every kind of step the Undo can take whose records hold an account, a right, a home squadron, a request or an archived person, by every road (Admin → Users, Squadrons, Quals, sign-in's own request, a posting that ran): where does its Undo land, where its Redo, pressed on Admin, on another page, on the board, on the Leave War, and is it ever a person the step did not change, or a refused step that moves the page? Then the note: every road into the admin view and out of it.

### Seat USERS-OPUS · all of it once, and security
**Your own job: the whole change once, plainly.** Each changed line against its comment and the plan. Break each changed line on purpose, one at a time, and say which test notices; one no test notices is a finding. **Security, its own heading:** can any of it show, name, ring or bring on screen a person or a squadron the signed-in person may not see (D2629, D2635), let a step through that was refused, or change who may do what? Say what you checked for each kind of sign-in: master admin, an admin of one squadron, one who holds Plan or View of another, a member.
