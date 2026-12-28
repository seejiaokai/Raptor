# The code readers of the look-back's three OIL fixes: shared brief, and each reader's own job (chat 623, 28 Dec 26)

**For the host.** High risk (OIL, the published record, the save check): two Astra sessions and one fresh Opus, blind to each other (D4341). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.
- Send §A whole to all three, word for word the same, and **only that reader's own paragraph of §B**. No reader learns who else reads.
- Each gets its own exported copy (`raptor-port/docs/codex-guide.md`, §Reading a commit that is not the branch head), its own installed packages, never a link. Left out of it: `HANDOFF.md`'s blocks, `docs/handpass/`, this brief, the scenario brief, the plan's §7 and §8, the backlog, any report.
- After a reader's open read is in, and only then, the list of past misses (§C). High thinking, named at the start (D4486).

---

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 623-OIL-<SEAT>` and the revision you read; end it with `END-MARK 623-OIL-<SEAT>`.

**Read** in `<COPY>`: tag `head` is the change (`<HEAD>`), tag `base` is the live app it is built on. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base head -- raptor-port/src`, about 250 added lines of app code in some 22 files, beside its tests. Judge the code as it stands now, and every place it should have reached and did not.

**What it is.** Raptor plans a flying squadron's week: the schedule, its publishing, leave, and OIL, which is **earned leave, time off banked, never money**. FO is a whole day of it, HO half. Only a published day earns it (D2); an admin may also give it by hand.

**The three promises, each to be held against the code.** The rulings, whole, in Bash from the copy's top folder: `grep -h '^| D4491 |' .claude/decisions-full/*.md`.
1. **A public holiday declared, or taken away, on a day already published waits for the next amendment, both ways, and the day says so** (D2, D142, D45, D103). This job: a day whose only people are the ALL or ALL AVAIL puck now reads pending too, and the four sign-offs fall with it and stand again when the holiday is put back as it was. The crowd stays the one frozen at publication (D43, D44).
2. **MAIN and SPARE of one shift count as one event for one person** (D4497, D1): a SPARE standing by wears the green edge his MAIN earns, OIL Earn shows the same on both, a tap on either switches his OIL for the shift. A cancelled row wears none and a tap on it takes nothing away and says why (D1783). Someone on SPARE alone still earns nothing by default (D24). *The host's reading, a question to you, not a requirement: the same on any flying line where one person sits on two rows.*
3. **OIL given by hand to several people, one of them deleted** (D4491): everyone else gets theirs at once; the deleted one only for picked days before the day of the delete; the window closes; a note names who was left out and for which days; its Undo takes back all the OIL just given. Nothing left to give: nothing is given, the window stays open, saying so. *The host's readings, questions to you:* the days count from the delete, never from an earlier posting out (D321); the save check refuses such an award in either squadron's record, whoever sends it; an Undo or Redo that would bring one back is passed over whole; a correction (a minus) stays allowed.

**Four smaller changes made with them, each to be judged as hard as the three:**
4. **Two taps on a puck in OIL Earn put back exactly what stood** (D24, D103): somebody credited by hand on SPARE alone, then put on MAIN too, tapped off and on, keeps that credit once off MAIN. The refusal remembers the credit it was tapped over (`oild.kept`, `ui/oilmode.ts toggleOilPerson`), a stored memory that credits nobody and is no change to a day. *A question to you: every reader, copy, comparison, clear-out and save of a day's OIL decisions.*
5. **Grant OIL over a range picked in the Leave War's one-day window gives every day of it** (D1394, D82; `BidPicker.tsx grantOil`). *The host's reading of D335, a question to you:* a picked range widens this press too, as a drag does. Over a leave placed on the war, "All 3 days" with Grant OIL still gives the day tapped alone: known, a question already put to the owner, not a finding.
6. **A day pressed of somebody deleted leaves no window waiting, and the note's Undo eats the second tap of a double tap** (`Matrix.tsx`, `OilLeftNote.tsx`).
7. **The Undo list goes on past an OIL award that can never come back** (`undo/timeline.ts inTheWay`, `state/person-delete.ts onlyHisAwardBack`): the step beneath it is said once and passed over. This is code the whole app shares: does any OTHER refusal now behave differently? What follows a refusal everywhere else is a job of its own, held by the owner ([UNDO-LIST-MOVES-ON]): not a finding.

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/oil.md`, `leave-war.md`, `scheduler.md` (§Publishing), `people-accounts.md` (on deleting); contracts in `raptor-port/docs/`: `engine-rules.md` (weekend and holiday work), `ui-contracts.md` (the green edge; one kind of award), `data-model.md` §11, `feature-impact.md` (Flow I), `undo-contract.md`.

**How to look:**

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

**What is not a finding:**

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.

Nor these:
- What nobody can do today (`raptor-port/docs/cannot-happen-today.md`), and what is ruled there but not built. One line, `NOT TODAY <name>`, no more. If any road to it can be met today, it is a finding.
- A scheduler who is not an admin (D785). A road only through the browser's developer tools (D2955). Words for screen readers (D3162).
- The pending line naming only who joined or left where a holiday and the crowd changed together; OIL given to an archived, not deleted, person; an OIL step passed over whole by Undo, so that others in it do not come back either; the line's own switch reading "Part of this row earns" with one person alone on MAIN and SPARE; a Delete posting set ahead and not yet run stopping nothing.
- The holiday forms' own green warning words: another job's work.

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-623-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. If you cannot run, give the test's whole text. Where no test can show it, give the exact presses.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven, so a stop loses nothing.

**Your report**, at most 900 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW, or LIVE TOO (the same on `base`); the exact fix, step by step; the test's name.
2. **Your list**: every place, door, writer, reader or order your job asked for, each *right*, *not relevant because…* or *finding n*. No blank.
3. **What you looked at and found sound**, plainly.
4. **Every test of today the change altered, loosened or took out**, and whether it still asks as much.
5. **A tidiness note**, three questions of the changed lines, filed not fixed: is anything here twice, in the wrong place, or needing its reader to know a secret?
6. **What you did not reach.**
7. A verdict in one sentence: may this go live once your findings are fixed?
8. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## B. Each reader's own job (its paragraph goes in its prompt only)

### Seat ASTRA-1 · is what is saved right?
**Your own job: what is stored after every press, after Undo, after Redo, and after a reload.** Read whole: the changed functions of `src/engine/oilev.ts`, `src/leavewar/state/store.ts`, `src/leavewar/sync.ts`, `src/state/perms.ts`, `src/state/person-delete.ts`, `src/state/plan.ts`, `src/engine/people.ts`, and every reader of the day's OIL key in `src/engine/publish.ts`. For the day's key: write out every kind of day (earning or not, crowd or none, switches, inputs, an old published block without a crowd) and both sides of the compare, and find any two different days that still read the same, or two same days that now read different. For an award: list **every** writer of the OIL ledger in both squadrons' records, an import, a restore, a posting, a move of squadron, a Redo and the app's own writes among them, and show each is asked the question or need not be. Does a refused or part-given save leave half of anything? Is the answer the same after a reload, on a squadron never saved to before, and on the day of the delete itself? Run every test file of the areas you touch, one at a time, and name each with its result.

### Seat ASTRA-2 · every action from the button to the record
**Your own job: each action, by every route a person has to it, from the control to the saved record.** Read whole: `src/leavewar/ui/SelectSheet.tsx` (`giveOil`, `press`), `src/leavewar/ui/BidPicker.tsx` (`grantOil`), `src/leavewar/ui/OilAmount.tsx`, `OilLeftNote.tsx`, `oilleftsay.ts`, `apprnote.ts`, `src/leavewar/engine/oilleft.ts`, `src/leavewar/ui/Matrix.tsx` where it opens these windows, `src/ui/oilmode.ts`, `src/ui/html.ts` where it draws the green edge, and the holiday's doors (Inputs → Holidays, the Leave War's event window, the holidays file, Undo of each). **List every way to give, change, move or take back OIL by hand** (the drag window, the one-day window, the day's list, the OIL tracker's form and editor, a correction, Undo, Redo, the note's Undo) and **every refusal**, by name, and show each still refuses by every route and still lets the good through. For the note: what replaces it, ends it, or leaves it standing over the wrong page, person or squadron; can its Undo ever take a step it does not name? For the green edge and the switch: every place that draws a flying puck, the issued face and an older version among them. Now that `OilAmount`'s error line is drawn by a shared note, does every other message that window shows still look and stand as it did? Run every test file of the areas you touch, one at a time, and name each with its result.

### Seat OPUS · who may act, his rulings, lost work, the design
**Your own job is five questions.** (1) *Security* (D1411): can anybody give, change or bring back OIL who may not, or for a person or day he may not, on his own squadron or the other: master admin, admin, member, view-only, signed out, by the control, the store's door, the save check, Undo and Redo? Does the new check in `src/state/perms.ts` read the delete mark from where a forged or combined change could not fool it, does it ever refuse something right (a removal, a correction, a day before the delete, the app's own midnight work), and can a deleted person's name, date or row now be read by someone who could not before? (2) *His rulings:* take D2, D24, D43, D44, D45, D82, D103, D142, D299, D321, D1668, D1783, D4491 and D4497 whole and say of each: built as he said, built otherwise, or missing. Two "not built" marks were taken off `.claude/rules/decisions/oil.md` in this change: is each now true? (3) *Lost work:* in an ordinary order of presses, does anything typed, signed, published or given go without a word? (4) *Tests:* was any test weakened, and does each new one fail for the right reason? (5) *The design:* is "no OIL from the day of the delete" held by one question everything asks, or by many places that must each remember? Name them, and the one most likely to be forgotten by the next change. Also say whether any line of the reference notes changed here says more than the code does. Run the test files you need, one at a time, and name each with its result.

---

## C. After the open read only: what earlier reads and walks of this area missed

A copy of a record compared without the one fact that moved; a window that takes a sentence as "did nothing"; a second press of a button that has already done its work; an Undo that brings back what a delete took; a mark drawn in two places by two functions; a note left over the next page; a squadron's record written under the other's name; a rule asked at the button and not at the save. Look again at each in these three fixes and say *fixed*, *still broken* or *fixed but broke something else*.
