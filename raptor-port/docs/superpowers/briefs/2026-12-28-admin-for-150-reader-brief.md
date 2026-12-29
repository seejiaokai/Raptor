# The code readers of "a squadron's first admin of its own" (D4720): shared brief, and each reader's own job (chat 644, 28 Dec 26)

**For the host.** High risk (permissions): two Astra sessions and one fresh Opus, blind to each other (D4341), all on high thinking (D4486). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.
- Send §A whole to all three, word for word the same, and only that reader's own paragraph of §B. §C goes in the same prompt, marked "only after your open read".
- Each gets its own exported copy with its own packages, never a link. Left out of it: `HANDOFF.md`'s blocks, `docs/handpass/`, this brief, the scenario and walk drafts, the plan's §10 and its reviews, [FIRST-ADMIN-WALK-LEADS].

---

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the live app it is built on. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 700 added lines of app code in some 20 files, beside its tests. Judge the code as it stands now, and every place it should have reached and did not.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. A **master admin** may do everything. A squadron's **own admin** is at home there. An admin of another squadron may hold **Plan** of it: full access, but he makes no admins of it. A new squadron ("150") starts with a Plan holder and no admin of its own.

**The promise, his ruling D4720, to be held against the code** (whole, in Bash from the copy's top folder: `grep -h '^| D4720 |' .claude/decisions-full/*.md`; the words: `raptor-port/docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md`, "Version 2"; the plan: `raptor-port/docs/superpowers/plans/2026-12-28-admin-for-150.md`):
1. **The rule** (`state/lastadmin.ts`): a squadron is protected from the moment it has its first admin of its own, and only its own admins count, never one who only holds Plan of it. Until then no save is refused for leaving it without an admin. A squadron made in this step still needs an admin or a Plan holder.
2. **The note** (`state/planlost.ts`): a save, an Undo or a Redo that leaves nobody but a master admin able to plan 150, where someone else could before, goes through and says so, once, in amber, after its receipt.
3. **The posting sheet** (`state/planahead.ts`, `leavewar/sync.ts postingPlanNote`): a posting set ahead says the same with its date before "Post out" is pressed. It foretells what the app's own posting pass will do, and never dims the button.
4. **The reminder**: on 150's row in Admin → Squadrons for master admins only, with the button "Make an admin on 150 →", and a line at the top of 150's Admin → Users for a master admin or its Plan holder. It is read from what is saved now, at every draw.
5. **"+ New squadron"**: "Give Plan to", its new sentence and refusal. A pick the list no longer offers is let go, and a Redo does not bring it back (D4360).
6. **A second tap of a double tap on that button presses nothing on the page that comes** (`ui/AskCard.tsx eatAnswerTwin`, code the whole app shares): does any other press now behave differently?

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/people-accounts.md`, `leave-war.md`, `design.md`; contracts in `raptor-port/docs/`: `data-model.md` (the last-admin rule, §11), `ui-contracts.md`, `undo-contract.md`, `feature-impact.md`.

**How to look:**

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

**What is not a finding:**

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

Nor these:
- What nobody can do today (`raptor-port/docs/cannot-happen-today.md`; moving a man between squadrons is one), and what is ruled there but not built. One line, `NOT TODAY <name>`, no more. If any road to it can be met today, it is a finding.
- A scheduler who is not an admin (D785). A road only through the browser's developer tools (D2955). Words for screen readers (D3162).
- Known, and told to the owner or with him now: the question "Delete Ranger now?" standing over the posting sheet's amber line; an own admin whose sign-in is suspended ending the reminder; Plan given to somebody already posted out on a later date saying nothing at that press; "Undo post out" not giving Plan back (D2311) and saying no note; two admins of one squadron leaving on one same date named wrongly or not at all; no note where the Plan holder is made a master admin; no bell line.
- A posting that will be held today for the last-admin rule being judged on today's admins alone by the older line (`poHeldReason`, D4280, [LAST-ADMIN-GUARD]).

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-644-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. If you cannot run, give the test's whole text. Where no test can show it, give the exact presses.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven, so a stop loses nothing.

**Your report**, at most 900 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or LIVE TOO (the same on `base`); the exact fix, step by step; the test's name.
2. **Your list**: every place, door, writer, reader or order your job asked for, each *right*, *not relevant because…* or *finding n*. No blank.
3. **What you looked at and found sound**, plainly.
4. **Every test of today the change altered, loosened or took out**, and whether it still asks as much. Those that now expect the opposite do so by D4720: say of each whether that is true.
5. **A tidiness note**, three questions of the changed lines, filed not fixed: is anything here twice, in the wrong place, or needing its reader to know a secret?
6. **What you did not reach.**
7. A verdict in one sentence: may this go live once your findings are fixed?
8. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## B. Each reader's own job (its paragraph goes in its prompt only)

### Seat ASTRA-1 · is what is saved right?
**Your own job: what is stored after every press, after Undo, after Redo, and after a reload.** Read whole: `src/state/lastadmin.ts`, `planlost.ts`, `planahead.ts`, the changed functions of `accounts.ts`, `units.ts`, `units-model.ts`, `undo-wire.ts`, `perms.ts` (`lastAdminViolation`), and `leavewar/sync.ts` where postings are held, run and foretold. For the rule: write out every kind of squadron (made in this step, no own admin, one, two, one suspended, only a master admin at home, a Plan holder beside each) against every step that can lower it (role, Plan, suspend, archive, delete, posting, Undo, Redo, import, restore), today and on a later date; find any the door and the save check answer differently, and any save now let through that leaves a protected squadron with nobody. For the forecast: find any two saved postings whose foretold date is not the day the app's own pass acts. Is the answer the same after a reload, and past midnight with the page open? Run every test file of the areas you touch, one at a time, and name each with its result.

### Seat ASTRA-2 · every action from the button to the record
**Your own job: each action, by every route a person has to it, from the control to the saved record.** Read whole: `src/ui/UsersPanel.tsx` (`afterWrite`, `done` and every door through them), `SquadronsPanel.tsx`, `squadrons-model.ts`, `AdminPage.tsx`, `adminopen.ts`, `src/state/view.ts` and `pick.ts` where they carry the button's landing, `leavewar/ui/BidPicker.tsx`, `SelectSheet.tsx`, `Matrix.tsx` at the posting sheets, and `ui/AskCard.tsx eatAnswerTwin` with all its callers. **List every way to end the last Plan of a squadron** and for each say which note is said, by which door, once or twice, and what it says to a master admin, to another admin and to a master admin in the member view. **List every refusal** about a last admin, by name, and show each still refuses by every route and still lets the good through. For the button: every way it can land (another squadron in view, 150 in view, half-typed work, a save waited for, the Tracker's question, a changed account), and what it leaves on the page. For every note and the line kept on the sheet: what replaces it, ends it, or leaves it standing over the wrong page, person or squadron? Run every test file of the areas you touch, one at a time, and name each with its result.

### Seat OPUS · who may act, his rulings, lost work, the design
**Your own job is six questions.** (1) *Security* (D1411): with the rule narrowed, can anybody now give, take or bring back access he may not, on his own squadron or another: master admin, admin, Plan holder, View holder, member, signed out, by the control, the store's door, the save check, Undo and Redo? Can a protected squadron, or the whole app, be left with no admin who can sign in? Can the new lines, notes or button show a person or a squadron to someone who could not see it before? (2) *His rulings:* take D4720, D2201, D2241, D2246, D2250, D2306, D2308, D2310, D2311, D2336, D2626, D2806, D2816, D2903, D3315, D4280 and D4360 whole and say of each: built as he said, built otherwise, or missing. (3) *The plan:* hold the finished work against every line of its §1 to §8: built, built otherwise, or missing. (4) *Lost work:* in an ordinary order of presses, does anything typed, picked or given go without a word? (5) *Tests:* was any test weakened, and does each new one fail for the right reason? (6) *The design:* is "who plans a squadron" held by one question everything asks, or by several that must each remember? Name the one most likely to be forgotten by the next change. Also say whether any line of the reference notes changed here says more than the code does. Run the test files you need, one at a time, and name each with its result.

---

## C. Only after your open read: what earlier reads and walks of this area missed

A rule asked at the button and not at the save, or the reverse; a reading taken before the press had settled; a note left over the next page or the next squadron; a second press of a button that has already done its work; a form that keeps a pick its list no longer offers; a forecast that names a date on which the app would hold the posting; a page's line that follows the squadron in view when the page lists another; a master admin counted as another squadron's admin; an Undo that is told from an old reading. Look again at each in this change and say *right*, *still broken* or *finding n*.
