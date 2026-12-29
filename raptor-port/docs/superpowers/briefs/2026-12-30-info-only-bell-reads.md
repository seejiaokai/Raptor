# The code readers' brief: what the bell says about OIL when an input changes ([INFO-ONLY-BELL], [FILE-OTHERS-LINE], chat 658, 30 Dec 26)

**For the host.** High risk: two separate Astra sessions and one fresh Opus, blind to each other, all on high (D4341, D4486). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.
- §A whole to all three; **only that reader's own paragraph of §B**. No reader learns who else reads.
- One exported copy each (`codex-guide.md` §Reading a commit that is not the branch head): tag `base` is `main` as it stands in this branch, tag `work` the branch. Withheld: every block of `HANDOFF.md`, `raptor-port/docs/handpass/2026-12-29-info-only-bell.md`, this file.
- The plan's cleared slip is `.claude/plan-clearances/V-b3f54d69.md`; the Opus seat holds the finished work against it.

---

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 670-BELL-<SEAT>` and the revision you read; end it with `END-MARK 670-BELL-<SEAT>`.

**Read** in `<COPY>`: tag `work` is the work (`<HEAD>`), tag `base` the app before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base work -- raptor-port/src`, about 170 lines of app code in 7 files, beside its tests.

**What it is.** Raptor plans a flying squadron's week. A person's "input" (a duty, a meeting, a leave, an "Other") is filed by himself or by someone else for him, for one person or several, and may stand on the schedule. For a weekend or holiday the app asks one OIL question, Yes or No, for everyone in it. **OIL is earned leave, time off banked, never money.** On the schedule an admin may mark an input's row "information only" (ⓘ) or cancel it (CX), reject it, put it back ("→ Ground") or file it under Unavailable; in "OIL Earn", a mode of the board, he switches one person, or the whole day, off or on. The bell tells people what changed about their inputs. This work changes no OIL and no permission: **it changes what the bell says, and to whom.**

**The promises, each to be held against the code.** The rulings, whole, in Bash from the copy's top folder: `grep -h '^| D4768 |' .claude/decisions-full/*.md`, the same for D4762, D4763, D4765, D4766, D4767, D4764, D4761.
1. **The info mark** (D4763, D4766): on, "Marked info only, which earns no OIL"; off, "No longer info only, so it earns OIL again"; to each person named whose OWN OIL that ends or brings back, by the answer and OIL Earn's switches, and to whoever filed it where it is anybody's. Nothing where it earns none anyway, or while it is cancelled or off the programme.
2. **It stands again** (D4765, D4768): "Un-cancelled", "Back on the programme" and, for one that was rejected, "Filed under Unavailable" end by how its OIL stands for the reader: earning again, or stopped by the info mark alone; the short line for any other reason, and for everyone it earns nothing.
3. **Its days or its kind change** (D4767, D4768, D4762): a kept Yes that earns again says so on the new date; a Yes that ends is told to everyone named, as before; and one person whose own OIL alone ends reads "which earns no OIL". The filer: by anybody's OIL, and by his own where he is named.
4. **Never a wrong last word, never twice on one line, never to whoever did it.** An answer given in the same save is said as before; both are said where a kept Yes earns again beside it.
5. **The setting's sentence** (D4764): "With this off, only an admin can change an input for several people." is true of the app.
6. **The saved line**: a line saved before reads as it did; every new form passes the save check, survives a reload, goes with its Undo and comes back with its Redo; the count "and 1 more change" never hides the OIL.

Where it lives: `state/notices.ts` (`common`, `earnsFor`, `oilTold`, `infoTold`, `backOnTold`, `backTold`, `lostTold`, `noticePass`, the words), `engine/oilev.ts inputEarns` (the input's own squadron's week, the input as it is handed in) with `HOOKS.oilSentinel` and `leavewar/sync.ts availableFor`, `engine/schema.ts`, `ui/topstate.ts`, `ui/InputsSettings.tsx`.

**Known, not findings:** a date or kind that ends OIL while the input is cancelled, marked or off the programme gives the plain line (D4768's reading 8); "OIL answered: No" read by someone switched on alone (the line tells the input's answer); whoever filed it, named in it and tapped off in OIL Earn, still told "it earns OIL again" where it earns for the others (D4766); someone added again reads "You were added" alone; a tap in OIL Earn, a sign-off or a publish tells nobody; whoever made the change is never told, though his own older line may then be out of date; "→ Unavail" still offered for a duty (D2954, ruled, not built); every change said in words, never a count (D2600, not built); `backTold` does not ask whether another day still waits for its answer: a finding only if you show the presses that reach it; where a Yes ends while one person still earns on another day by his own switch under a No, he and whoever filed it read "which earns no OIL" (D4768's own words; put to the owner); words for screen readers (D3162); a scheduler who is not an admin (D785); a road only through developer tools (D2955); what nobody can do today (`raptor-port/docs/cannot-happen-today.md`: one line, `NOT TODAY <name>`).

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.** If the app would do it again to NEW data, report it.

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/inputs.md`, `scheduler.md`, `oil.md`, `people-accounts.md`; contracts in `raptor-port/docs/`: `notifications-register.md`, `ui-contracts.md` (the bell's list), `data-schema.md` (the bell line), `engine-rules.md` (weekend and holiday work), `undo-contract.md`.

**How to look.** Do not merely review the changed code. Starting from the promise and the rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-670-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? `state/sharedinput-keeps-bell.test.ts` shows how to make each change.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven.

**Your report**, at most 700 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or there before; the exact fix, step by step; the test's name.
2. **Each of the six promises:** *held* or *not held*, with what you tried; and what you checked and found nothing in.
3. **Every older test the change altered**, and whether it still asks as much.
4. **What you did not reach.**
5. A verdict in one sentence: may this go live?
6. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## B. Each reader's own job (its paragraph goes in its prompt only)

### Seat A1 · the saved line, and the truth of its words
**Your own job: promises 4 and 6, and `inputEarns`.** Build a plain model of your own that never looks at the app's code: who earns what from an input, given its kind, days, answers, marks, place and OIL Earn's switches. Then walk long random orders of changes (at least ten steps: mark, cancel, reject, put back, file under Unavailable, move, lengthen, shorten, retype, answer, people on and off, switches of one person and of the day) and hold every person's newest words about OIL against the model, but for the known ones above. The same with Undo and Redo in the middle, a reload, a week not on screen, two days, ALL AVAIL with and without a named person, a filer named, not named and switched off. Does `inputEarns` agree with what the published day then credits? Does every new form pass the save check (`state/perms.ts`), and does every reader of a bell line, anywhere, know it?

### Seat A2 · from the button to the bell, by every door
**Your own job: promises 1, 2 and 3 by every road a person has.** List every door that marks, un-marks, cancels, un-cancels, rejects, puts back, files under Unavailable, takes out, moves, lengthens, retypes or answers an input: the board, Edit Schedule's week, the input's window, the calendar's drag, the day's list, the OIL question's own answers (`ui/reqdoor.ts`, `ui/oilwait.ts`), the Leave War's and the plans' own writes, a version loaded back, the app's own changes on a date. For each: is the bell told once, with the right words, to the right people, and is nobody told where the app and not a person moved it? List every refusal on those roads and show that each still works. Run every test file that names a bell line.

### Seat O · his rulings, who may see what, lost work, the design
**Your own job is five questions.** (1) *Rulings*: open the full row of each named above and of D760, D769, D804, D815, D816, D793, D2223, D2225, D2228, D2521, D4441; does the work keep each, whole, readings included? Hold it against the cleared plan, `.claude/plan-clearances/V-b3f54d69.md`: anything built that it does not say, or said and not built? (2) *Permissions and squadrons* (the security read, D1411): can any line now tell someone something about a person or an input he may not see, on this squadron or another; does whoever filed it, moved to another squadron, read only what D2223, D2225 and D2228 give him; can a member write or change a line's new parts? (3) *Lost work*: can a line, an answer or a switch now be lost, doubled or changed without a word? (4) *The tests*: does each new test fail when its promise is broken, does any pass for a wrong reason, was any older one weakened? (5) *The design*: four small judges and `common` now decide the words; is that the right shape, or can you name a change where two of them disagree? And the tidiness note: three questions of the changed lines, filed, never fixed.
