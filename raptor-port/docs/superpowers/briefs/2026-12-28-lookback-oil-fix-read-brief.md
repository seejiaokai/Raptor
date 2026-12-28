# The fix round's code readers: the look-back's OIL job, what changed after the first three reads (chat 623, 28 Dec 26)

**For the host.** High risk, and a fault that had come back once: two new Astra sessions and a fresh Opus, blind to each other, given only the fix (D4341). Slots: `<HEAD>`, `<COPY>`, `<SEAT>`.
- §A whole to all three; **only that reader's own paragraph of §B**. No reader learns who else reads.
- Copies as for the first reads, but tag `base` is the code the first readers read, tag `head` the fix.

---

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 623-OIL-<SEAT>` and the revision you read; end it with `END-MARK 623-OIL-<SEAT>`.

**Read** in `<COPY>`: tag `head` is the fix (`<HEAD>`), tag `base` the same job just before it. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base head -- raptor-port/src`, about 80 lines of app code in 8 files, beside its tests. Everything at `base` was read before: **your subject is the fix, and whatever the fix should have reached and did not.** Judge the code as it stands now.

**What it is.** Raptor plans a flying squadron's week: the schedule, its publishing, leave, and OIL, which is **earned leave, time off banked, never money**. FO is a whole day of it, HO half. Only a published day earns it (D2); an admin may also give it by hand on the Leave War. "OIL Earn" is a mode of the Scheduler Board in which a tap on a person's puck switches whether that person's row earns.

**The five promises of this fix, each to be held against the code.** The rulings, whole, in Bash from the copy's top folder: `grep -h '^| D4491 |' .claude/decisions-full/*.md`.
1. **Two taps on a puck in OIL Earn put back exactly what stood, always** (D24, D103), a refusal as much as a credit, whatever has moved under the decision since (a MAIN given or taken away, FLIES ticked, the line switched for everyone, a hand-over, a day published in between). One tap on a published day makes it pending and takes the four sign-off names away; the second leaves nothing pending and the names back. `ui/oilmode.ts toggleOilPerson`; what is remembered is `oild.kept`, which must credit or refuse nobody and be no change to a day.
2. **A press of Give, made twice fast, gives once and takes nothing back; so does a press of the note's Undo** (D4491; the app's rule that what comes or goes under a finger is not pressed by the second tap). The guard now sits in the note's own hook, `leavewar/ui/apprnote.ts useDecisionNote`, which **the Approvals page's note uses too**. An Undo pressed on purpose, a moment later or anywhere else, by finger, mouse or key, must work.
3. **Grant OIL over a range picked in the one-day window opens on what a drag over those days opens on**: FO for Whole day, HO for AM or PM (D1394, D335), picked again when the range changes until he picks or types an amount himself; the app's own pick is never counted as something he typed (D3413, D3613: "Discard what you typed?").
4. **"Blocked: …" speaks of the days it was said of**: it goes when the days are changed, and stands above Days in both windows (D4241, D1668).
5. **A save the last check refuses never reads as given**, in either window (`state/store.ts grantOilDays`).

**Known, not findings:** over a leave placed on the war, "All 3 days" with Grant OIL gives the day tapped alone (a question already put to the owner); the desktop's preview of the days past Sunday draws no green OIL edge; on a phone with the calendar open the "Blocked:" line moves Give down by a finger's breadth; other callers of the Leave War's stores that drop a refused save the same way; what the Undo list does after any other refusal; words for screen readers (D3162); a scheduler who is not an admin (D785); a road only through developer tools (D2955); what nobody can do today (`raptor-port/docs/cannot-happen-today.md`: one line, `NOT TODAY <name>`).

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the code is already correct going forward.** If the app would do it again to NEW data, report it.

**The pages that hold the rules**, none of which loads by itself: `.claude/rules/decisions/oil.md`, `leave-war.md`, `scheduler.md` (§Publishing); contracts in `raptor-port/docs/`: `ui-contracts.md` (the green edge; one kind of award), `engine-rules.md` (weekend and holiday work), `data-schema.md` (`oild`), `undo-contract.md`.

**How to look:** start from the promise, not the changed line. List every state and every order of actions the promise must hold in, every reader and writer of what it stores, every other user of a function that changed. **Assume every existing line may be correct and the defect may be a MISSING call site.** Then rank concrete failures: setup, press, expected, and what would disprove it.

**Proof.** A claim is a failing test before it is a finding. Write yours in `raptor-port/src/zz-623-<SEAT>/`, run one file at a time (`npx vitest run <file>`, from `raptor-port/`), and check the test itself: does it fail for the reason you give, would it pass on right code, can a person get there by pressing? A state set by hand that no press reaches proves nothing. For two presses a moment apart, give each event the time it was made: a slow redraw between them is not a pause.

**Rules.** Change no source file; if you break a line to see whether a test notices, put it back and show `git status` clean but for your own folder. No commit, no push, no helper, no browser, no full test run, no build. No encoded or inline Node loader: put a script in a file. One wait in a step, 4 minutes at most, then a quick look. State each finding in your output as soon as it is proven.

**Your report**, at most 700 words beside the tests:
1. **Findings**, the worst first: who, page, every press; how often a squadron would meet it; what is seen or saved; what should be, with the ruling; the cause, file and function; NEW with the fix, or there before it; the exact fix; the test's name.
2. **Each of the five promises:** *held*, *not held*, or *held but broke something else*, with what you tried.
3. **Every test the change altered**, and whether it still asks as much.
4. **What you did not reach.**
5. A verdict in one sentence: may this go live?
6. For each finding `FIND <n> | TODAY | <who> ; <screen> ; <presses> | D<n>: breaks it`, or `NOT TODAY <name>`, or `NO PRESSES KNOWN`, or `NOT THE APP | <test, script or document>`. With none: `FINDS: none`.

---

## B. Each reader's own job (its paragraph goes in its prompt only)

### Seat FIX-A1 · what is stored
**Your own job: promise 1, and everything that reads, copies, compares, clears, voids, publishes, parks, loads or undoes a day's OIL decisions.** Write out the whole table: the rule's answer (on, off), the decision that stands (none, credit, refusal), what is remembered (nothing, something), and what a tap must do in each; then every move that changes the rule's answer between two taps, up to six steps deep, against a plain model of your own that never looks at the app's code. Then the same on a published day, on a day with a saved plan, across a reload, an Undo in the middle, a request handed to someone else, a person taken off the day and put back, and the line's own switch. Then promise 5 at the store.

### Seat FIX-A2 · from the button to the record
**Your own job: promises 2, 3, 4 and 5, each by every road a person has.** Read whole `leavewar/ui/apprnote.ts`, `OilLeftNote.tsx`, `OilAmount.tsx`, `gridguard.ts`, the changed parts of `BidPicker.tsx` with everything that reads `range`, `oilPick`, `oilOther` or `oilAt`, `SelectSheet.tsx giveOil`, and `ui/AskCard.tsx eatAnswerTwin` with all its callers. The two guards now stand one after the other (the window's as it goes, the note's as it comes): in which order do they arm, which one is standing at each moment, and can either eat a press it should not, on the grid, on the note, on Approvals, after a key, after a slow redraw, with a second finger? Every order of Duration, range, Grant OIL, amount and Give.

### Seat FIX-O · his rulings, lost work, the design
**Your own job is four questions.** (1) *Rulings*: open the full row of each named above and of D1332, D1392, D1565, D4497, D45; does the fix keep each, whole? (2) *Lost work*: can anything he gave, refused, typed or picked now be lost, doubled or changed without a word, in OIL Earn, in the two windows, on the Approvals page? (3) *The design*: is one remembered step (`oild.kept`) the right shape, or can you name an order of taps and moves where it is one too few or one too many; does the note's guard belong where it is now? (4) *Permissions and squadrons*: does any changed line let somebody change what he may not, or act on the other squadron's day (D1411)? And read the new tests: does each fail when its promise is broken, and does any pass for a wrong reason?
