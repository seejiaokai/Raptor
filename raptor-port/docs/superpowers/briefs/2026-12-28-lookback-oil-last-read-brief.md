# The last code readers: the look-back's OIL job, what changed after the fix round's reads (chat 623, 28 Dec 26)

**For the host.** High risk, and one of its faults had come back twice, so it was redesigned by D4597: two new Astra sessions and a fresh Opus, blind to each other, given only this fix (D4341). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.
- §A whole to all three; **only that reader's own paragraph of §B**. No reader learns who else reads.
- Copies as for the first reads, but tag `base` is the code the fix round's readers read, tag `head` this fix.

---

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 623-OIL-<SEAT>` and the revision you read; end it with `END-MARK 623-OIL-<SEAT>`.

**Read** in `<COPY>`: tag `head` is the fix (`<HEAD>`), tag `base` the same job just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base head -- raptor-port/src`, about 90 lines of app code in 7 files, beside its tests. Everything at `base` was read before: **your subject is the fix, and whatever the fix should have reached and did not.** Judge the code as it stands now.

**What it is.** Raptor plans a flying squadron's week: the schedule, its publishing, leave, and OIL, which is **earned leave, time off banked, never money**. FO is a whole day of it, HO half. Only a published day earns it (D2); an admin may also give it by hand on the Leave War. "OIL Earn" is a mode of the Scheduler Board in which a tap on a person's puck switches whether that person's row earns.

**The four promises of this fix, each to be held against the code.** The rulings, whole, in Bash from the copy's top folder: `grep -h '^| D4491 |' .claude/decisions-full/*.md`.
1. **Two taps on a puck in OIL Earn are no tap at all, always**, whatever was decided before and whatever has moved under the decision since (D24, D45, D103): who earns now, who will earn after any later change, whether anything waits, the four sign-off names. `ui/oilmode.ts toggleOilPerson` treats the decisions on a puck as a pile, each the opposite of the one below, and stores the top one (`people`) and how many lie under it (`oild.kept`, a count). The count credits or refuses nobody and is no change to a day. One tap always switches what the puck shows. A decision made while the shift's own switch was on stays, and waits for the amendment, when the switch goes back.
2. **A press of Give, made twice fast, gives once and takes nothing back; so does a press of that note's Undo** (D4491). The guard is handed to the note's hook by the left-out note alone (`leavewar/ui/OilLeftNote.tsx oncePress`, `apprnote.ts useDecisionNote`); **on the Approvals page two decisions pressed quickly on neighbouring lines both count**, by that page's own guard (`apprmotion.ts`, D4036, D4062), and a double tap there still decides one.
3. **Grant OIL over several days opens as a drag over them does, by either road** (a range picked in the one-day window; "All n days" of an entry filed on the Inputs page: D335, D1565, D1394): an FO for Whole day, an HO for AM or PM, no reason and no giver, whatever the day tapped already holds; the one day alone opens on its own award. Each box is filled again as the days change, until he picks or types in it, and what the app filled is never counted as typed (D3413, D3613).
4. **The same days dragged again carry over what he typed or picked, and nothing the app picked** (`SelectSheet.tsx`, D1394, D3613).

**Known, not findings:** on a phone Give may go below the foot of a window whose calendar is open, and the window scrolls; "earns OIL again" said of a first credit; the shift's own name switching everybody on at the first press; over a leave placed on the war, "All 3 days" with Grant OIL gives the day tapped alone (a question already put to the owner); the desktop's preview of the days past Sunday draws no green OIL edge; on a phone with the calendar open the "Blocked:" line moves Give down by a finger's breadth; other callers of the Leave War's stores that drop a refused save the same way; what the Undo list does after any other refusal; words for screen readers (D3162); a scheduler who is not an admin (D785); a road only through developer tools (D2955); what nobody can do today (`raptor-port/docs/cannot-happen-today.md`: one line, `NOT TODAY <name>`).

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.** If the app would do it again to NEW data, report it.

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/oil.md`, `leave-war.md`, `scheduler.md` (§Publishing); contracts in `raptor-port/docs/`: `ui-contracts.md` (the green edge; one kind of award), `engine-rules.md` (weekend and holiday work), `data-schema.md` (`oild`), `undo-contract.md`.

**How to look:** start from the promise, not the changed line. List every state and every order of actions the promise must hold in, every reader and writer of what it stores, every other user of a function that changed. **Assume every existing line may be correct and the defect may be a MISSING call site.** Then rank concrete failures: setup, press, expected, and what would disprove it.

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-623-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. For two presses a moment apart, give each event the time it was made: a slow redraw between them is not a pause. `src/ui/oiltwotapsall.test.tsx` takes about 100 seconds by itself.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven.

**Your report**, at most 700 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW with the fix, or there before it; the exact fix; the test's name.
2. **Each of the four promises:** *held*, *not held*, or *held but broke something else*, with what you tried.
3. **Every test the change altered**, and whether it still asks as much.
4. **What you did not reach.**
5. A verdict in one sentence: may this go live?
6. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## B. Each reader's own job (its paragraph goes in its prompt only)

### Seat LAST-A1 · what is stored
**Your own job: promise 1, and everything that reads, copies, compares, clears, voids, publishes, parks, loads or undoes a day's OIL decisions.** Write out the whole table for yourself first: the rule's answer, what stands, how many lie under it, what a tap must do. Prove or break the promise with a plain model of your own that never looks at the app's code: at least ten steps of taps, MAIN given and taken away, FLIES, B and R, the line's switch, the day's switch, an answer changed, a request handed on, a person taken off the day and put back, two people on one shift, ALL AVAIL with a named person. Then a published day, a parked plan, an amendment between two taps, a reload, Undo in the middle, a damaged stored count. Does any reader of a day, anywhere (the pending list, the history, the canonical comparison, the tables' notes in the documents), take the count for a change or a decision?

### Seat LAST-A2 · from the button to the record
**Your own job: promises 2, 3 and 4, each by every road a person has.** Read whole `leavewar/ui/apprnote.ts`, `OilLeftNote.tsx`, `apprmotion.ts`, the changed parts of `BidPicker.tsx` with everything that reads `range`, `pick`, `run`, `oilPick`, `oilOther`, `oilNote`, `oilGiven`, `oilAt` or `oilOwn`, and `SelectSheet.tsx` with everything that reads `carry`. Every order of Duration, range, "All" or the day, Grant OIL opened, closed and opened again, a box typed and emptied, an amount picked and picked back, then Give, close or drag again: what is given, on which days, with whose reason; what the count of typed boxes says; what is asked before it is thrown away. On Approvals: every pair of quick presses, on one line, on neighbours, on Undo, after a refused one.

### Seat LAST-O · his rulings, lost work, the design
**Your own job is four questions.** (1) *Rulings*: open the full row of each named above and of D1332, D1392, D1565, D4497, D45, D4036, D4062; does the fix keep each, whole? (2) *Lost work*: can anything he gave, refused, typed or picked now be lost, doubled, carried to a day he did not mean, or changed without a word, in OIL Earn, in the two windows, on the Approvals page? (3) *The design*: is a count of the decisions underneath the right shape, or can you name an order of taps and moves where it brings back what nobody would expect, or cannot be cleared; do the two windows now open Grant OIL by one rule, or by two that can drift apart? (4) *Permissions and squadrons*: does any changed line let somebody change what he may not, or act on the other squadron's day (D1411)? And read the new tests: does each fail when its promise is broken, and does any pass for a wrong reason?
