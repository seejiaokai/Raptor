# The read of the last fix: the Filter's panel closed (Admin → Users, 29 Dec 26, chat 644)

Two fresh readers, blind to each other: one Astra, one Opus (medium risk, D4341). Built by `D:/raptor-work/644/users/order4.mjs`.

## A. The brief both get

You are a code reader, fresh and blind: you wrote none of this, another may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the app just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 20 lines of `ui/UsersFilter.tsx` and three tests.

**What it is.** Raptor plans a flying squadron's week. Admin → Users is the list where an admin gives people a sign-in, a role and rights; it also holds "Waiting for access" and "+ Add a person", with a Filter whose panel hangs over the list. A press on this page that takes something away eats the second half of a quick double press through one helper, `ui/stoodthere.ts eatSecondPress` (not changed here, read before; it is asked through `ui/AskCard.tsx eatAnswerTwin`): what came under the finger is not pressed, what stood at that very place unchanged is, and `same` spares the thing pressed first. Closing the Filter's panel was not guarded: the panel uncovers names and requests, and the second half opened another person's row or refused a waiting request. Now: the panel's own button, as it closes it, and a press beside it (which closes it as it goes down, so the guard is set at that press's own click, before what was pressed answers it and may set its own). With no other row open a name's own press sets no guard, on purpose: nothing moves there.

Its plan: `raptor-port/docs/superpowers/plans/2026-12-29-users-small-faults.md`, section 1. **Hold the work against it: what it does that the plan does not say, and what the plan says that it does not do.**

**The rulings,** whole, in Bash from the copy's top folder: `grep -h '^| D4636 |' .claude/decisions-full/*.md`; also D3413, D2628, D2651, D2652, D322. His design lesson 51: `raptor-port/docs/design-practices.md`.

**Tests:** this PC is shared tonight and each run waits its turn. The change's own: `ui/users-second-press.test.tsx`, `ui/undo-lands-on-man.test.tsx`, `ui/switch-back-note.test.tsx`. Run only what your job needs, three files at most beside your own proof, one at a time.

**What is not a finding:**

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

Nor these:
- What nobody can do today (`raptor-port/docs/cannot-happen-today.md`), and what is ruled there but not built. One line, `NOT TODAY <name>`, no more. If any road to it can be met today, it is a finding.
- A scheduler who is not an admin (D785). A road only through the browser's developer tools (D2955). Words for screen readers (D3162).
- Known and filed: "Delete" and its "Tap again to delete" ([ASK-TWICE-AMBER]); an Undo's fuller words (D2402, not built); the Undo of "Add person and give access" going to Quals; a double press on Admin's own list of pages, the phone's menu, Quals' "Later" or the board's Undo; the "Undid: …" note lying over a man brought to the foot; a third quick press on what came doing nothing (the plan says so); a jump pressed at the very top of the page on a phone, whose row of jumps glides up itself; an ended right given back by an Undo after Archive and Restore (older, its own job).

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-644-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. If you cannot run, give the test's whole text. Where no test can show it, give the exact presses.

**Your report is wanted by 11:15 (`date`); say then what you did not reach.**

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven, so a stop loses nothing.

**Your report**, at most 450 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or LIVE TOO (the same on `base`); the exact fix, step by step; the test's name.
2. **Your list**: every place, door, writer or reader your job asked for, each *right*, *not relevant because…* or *finding n*. No blank.
3. **What you looked at and found sound**, plainly.
4. **Every test of today the change altered, loosened or took out**, and whether it still asks as much.
5. **A tidiness note**, three questions of the changed lines, filed not fixed: is anything here twice, in the wrong place, or needing its reader to know a secret?
6. **What you did not reach.**
7. A verdict in one sentence: may this go live once your findings are fixed?
8. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

## B. The seats

### Seat USERS4-ASTRA · what it can do elsewhere
**Your own job: every way that panel closes and what the next press meets.** Its button; a press on a name with a row open and with none; on a heading, a jump, "+ Add a person", "Refuse", a box, a tick box or list, bare ground, the top bar, another page's button; a press that slides or scrolls; two fingers; Escape; the page left with the panel open. For each: is the guard set once, by the right press, with the right thing spared; is it replaced by the press's own; can the two listeners on the window outlive the press or fire for another; is an ordinary press ever lost by it?

### Seat USERS4-OPUS · all of it once
**Your own job: the whole change once, plainly.** Each changed line against its comment and the plan; break each on purpose and say which test notices. Does closing the panel still do all it did (every target, the keys' focus, Escape)? Can a quick second press now refuse, give access, archive or delete for a person nobody meant, after the panel closes?
