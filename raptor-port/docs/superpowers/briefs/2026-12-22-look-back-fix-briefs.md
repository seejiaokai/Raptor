# The three look-back fix jobs: OIL, the published record, accounts and shared inputs (chat 518, 22 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS]. Corrected on his "yes, correct the three old briefs now" (22 Dec 26). These replace
`D:/raptor-work/425/pending-chats-444-446.md` and the prompts "Chat 426", "Chat 427" and "Chat 428" in
`D:/raptor-work/415/chats-to-start.md`; use neither. Nothing here has started. **Each chat starts only on his word.**

The rules are cited, not restated: open each on the general rulings page and in its full row before acting on it. Where
this page and a ruling differ, the ruling wins.

## What changed from the old briefs
| Old | Now |
|---|---|
| Opus 5.5 hosts, Fable plans, Astra builds (D4070) | Opus 5.6 hosts, plans, builds and fixes; Fable only after a failed fix or a design called wrong (D4340) |
| Four readers every time (D4128) | The multi-squadron seats: seven on the first and last read, four on the small fix rounds between (D4341) |
| Astra walks beside Sonnet; Fable designs scenarios (D4001) | A fresh Opus walks in Sonnet's place and a second one beside it, until he says to go back to Sonnet (D4365, D4342); Astra and a fresh Opus design scenarios (D4345) |
| Fable writes the app's words; Astra writes rule lines | Opus drafts app words, a different fresh Opus reviews (D4345); Opus writes rule lines, a fresh Opus that did not write them checks (D4349, 22 Dec 26, on `main`; it replaces D4344) |
| The Model B tally | Ended. The counts of D4122 and D4123 and the running score of D4125 go on |
| Branch from `claude/msq-s1-guard-340`; ask chat 417 or 439 | That branch is behind. The work is on `claude/msq-guard-496` and `claude/msq-faults-486`; ask their holders |
| Round 15's list of reserved files | Out of date. Compare the live branches on the day (below) |
| Rulings D4010 to D4012 reserved; two rulings numbered D4009 | No range is held. The shared-input ruling is D4239; D4009 is the GitHub walks alone |
| The shared-input warning still to be drawn | Drawn and agreed 22 Dec 26 (D4346, D4347) |

## When each may start (as at 22 Dec 26, about 08:45)
| Job | Waits for |
|---|---|
| OIL | chat 515 (`claude/msq-faults-486`) and chat 517 (`claude/msq-guard-496`), or their successors: checked, and joined on one pushed branch |
| Published record | the same, and chat 516's change count (`claude/draft-count-handover-360`, pull request 965) live and brought into that branch |
| Accounts and shared inputs | the same two as OIL; its delete warning also needs [QCARD-BIG-BUTTONS] built, or built with it |

OIL goes first. The other two may run beside it only where the files do not overlap. If a wait drags on, tell him what
could go ahead alone and what it would cost; do not start it unasked.

**Files shared with live branches (chat 569, 23 Dec 26, 23:20; compare again on the day, Part A step 3):**
- **`claude/msq-guard-496`, part A of its holder's fixes (chat 564):** `state/changelines.ts`, `engine/editlog.ts`,
  `engine/lineinput.ts`, `undo/describe.ts`, `state/perms.ts`, `testing/history-rule.ts`, and probably
  `leavewar/state/store.ts` and `leavewar/sync.ts`. Message it before a job here edits `perms.ts`, `store.ts` or
  `sync.ts`.
- **The change count (`claude/draft-count-handover-360`):** `engine/publish.ts` with OIL and the published record; with
  the published record also `engine/canonical.ts`, `engine/restore.ts`, `engine/editlog.ts`, `engine/trafficmarks.ts`,
  `ui/changesmodel.ts`, `ui/board.ts` and `ui/interactions.ts`.
- **The In-time branches, with the published record alone:** `claude/intime-n1-n2` has `ui/interactions.ts`;
  `claude/intime-title-560` has that, `engine/canonical.ts`, `engine/restore.ts` and `ui/board.ts`.

## Part A: what all three chats do

1. **Number and place.** List the live chats. Take the next free number (`HANDOFF.md`, live titles, `D:/raptor-work/`)
   and put it in the title. Confirm with `get_session` that you are Opus 5.6, high. Say where you are: branch, status,
   level with `origin` or not. If another chat holds this job, message it and stop.
2. **Check the start.** `git fetch origin`. Confirm on the commits, not on a note, that what the table above waits for
   has landed. If not, tell him and stop.
3. **Overlaps (D3352).** For every live chat's branch, list the files changed since it left the base, uncommitted ones
   in its folder too, and compare them with your job's files. Message each chat you overlap and settle who writes which
   file. Never two writers on one file. If a file is held, wait for it or take the other faults first.
4. **Branch.** In your own folder, off the newest joined branch its holder names:
   `git switch --no-track -c <your branch> origin/<joined branch>`. Install the folder's own packages; never through a
   `node_modules` link to another folder (D4121). If this page, or a ruling or drawing it names, is missing from your
   branch, read it with `git show origin/main:<path>`, or this page from the branch in your opening line; what `main`
   lacks (D4182, [QCARD-REDESIGN], [UNDO-REFRESH-ANSWERS]) is on the joined branch, a finished item perhaps in
   `OUTSTANDING-ARCHIVE.md`.
5. **Read.** `raptor-port/docs/superpowers/briefs/2026-12-13-c389-look-back/`: `faults.md`, your area's read and rule
   check in `reports/`, your tests in `tests/`. Then [ASTRA-LOOK-BACK-FAULTS] and [C389-MSQ-FAULTS], your area's rulings
   pages and the full rows they cite, the contracts, and each screen's look-only rows.
6. **Prove each fault again first.** The tests were last run on 13 Dec 26, on `d4cf3f72b`. Copy yours into
   `raptor-port/src/lookback/` and run them on the new base. One that now passes: find the commit that cured it and
   record it; do not assume. The causes named in the reports are leads, not facts.
7. **Sort out what needs no fix.** A fault that harms only parts of the web build that go at the database move is
   accepted with its reason where it is recorded (D4182). Harm only to data already stored is not a finding (D56).
8. **Plan.** This is high-risk work: Opus writes the design and build plan, and Astra and a fresh Opus, blind to each
   other, challenge it once before building (D4340). Anything new he will see is drawn and shown first (D1625); search
   for the agreed design on every branch before drawing (D4348).
9. **Build.** Opus, each fix with its failing test first. Move the original test to its area's test file, adapted only
   where a ruling has changed. Never weaken a test. When a fix fails once, or a reader calls the design wrong, stop: a
   fresh Fable finds the cause and redesigns, Opus builds.
10. **Check.** FULL. Tell him at once which checks apply, with a first estimate of the walk; the firm size after the
    roll-call (D4059). Roll-call and door check, scenarios by Astra and a fresh Opus. The walk: a fresh Opus with
    Sonnet's brief, alone signing off, and a second fresh Opus with the Opus walker's brief, not signing off (D4365;
    Sonnet again once he says so), phone and desktop, with Undo, Redo and reload. Which walk goes to
    Claude's cloud and which stays on his PC is D4424, its start D4368: read the how-to afresh on the day,
    `git show origin/main:raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`.
11. **Reads.** These jobs join the multi-squadron batch, so its seats apply (the agent's reading of D4341): seven on
    the first and last read and on any larger round such as a redesign, four on the small fix rounds between, all fresh
    and blind. Astra stopped by its service in a fix read is accepted
    as partial, never replaced or reworded (D2232). Look at Fable's weekly allowance before each read: if it cannot
    cover the seat, tell him; no silent swap.
12. **Heavy checks go to GitHub first.** Chats 515 and 517 use a draft pull request into `main` titled "full checks
    only, not for merging"; do the same. While it clashes with `main`, GitHub runs nothing on it: ask the joined
    branch's holder to bring `main` in, then bring the joined branch into yours; never bring `main` in yourself
    (D3003). On his PC, follow
    `raptor-port/docs/shipping-steps.md` for the lock.
13. **Finish.** Never merge into `main`. Ask the joined branch's holder to bring your checked branch in; it reaches
    `main` with the batch (pull request 826) on his "merge live". Update [ASTRA-LOOK-BACK-FAULTS], write your
    `HANDOFF.md` block, and say in it what landed for the later look-back walks. The closing report carries Status,
    Changes, Checks, Walk, `Not checked:` (D4301), Rulings; and, for any test that now expects the
    opposite, what it expected, what it expects now and which decision of his allowed it (D4503).
14. **Helpers.** Set every helper's thinking level by the job and name it: high for these, never max (D4486). Work
    orders for Astra carry the rules through `raptor-port/scripts/astra-rules.mjs`.

**Parked, his to decide, not yours (D994):** R2-2 and R5-5.

## The order he set, 28 Dec 26 (to chat 615; his order of work, no ruling number, D4229) — over "held until the faster checks" in the handoff block
- **His words:** "Anyway the multi sqn also has alot of outstanding fixes. make sure the multi sqn chat knows what we are fix and hold those things they are fixing once their checks speed job is done".
- **As read and told to chat 618:** it does the notes' trim and the faster checks, then starts none of its multi-squadron fixes (D1, D2, C10, the rest of [MSQ-LATER-LIST] and its neighbours) until he says so.
- **Two released, 28 Dec 26:** "Yes, release both", to "Shall I tell chat 618 it may fix the Tracker pace and the master admin rule after the speed job, and keep the rest held?" So D1 and C10 (D4637) follow the faster checks; D2, D26 and the rest stay held. Chat 618 told, and it has confirmed the hold.
- **D26 meets OIL's last step** (from chat 618): files past the 20th are dropped at Refuse, `leavewar/sync.ts doorDecideApproved` (D4338); held, not ours to fix.
- **The three jobs here** may run side by side, each chat opened by him with a prompt that gives his go for that job: OIL on `claude/lookback-notes-569`, the published record on `claude/lookback-published`, accounts on `claude/lookback-accounts`.
- **Between the three:** OIL's last step and the accounts job both write `BidPicker.tsx`, `SelectSheet.tsx` and `state/perms.ts`: OIL first, accounts after it has landed; accounts begins with its drawings and the SXO words.
- **HANDOFF.md and OUTSTANDING.md:** nobody here edits them until chat 618 says its trim is live.

## Which faults are still there on `main` (chat 615, 28 Dec 26, about 01:45) — this one is current
The 42 saved tests on `main` at `2dc7bd4d8d`, with the multi-squadron build (826) and the pending count (965) in it, on GitHub (runs
52146341432 and 52146341433): 24 fail, 18 pass. Unit tests only: nothing was walked. A failing test was then held against today's code and rulings:

| Job | Cured | Still there |
|---|---|---|
| OIL | R1-5 (its test with the one change below), R1-6, R1-7 | R1-1, R1-3, R1-4 |
| Published record | R2-1's signatures, R2-4, R2-8 (counts 1 now; its old test wants other words), R2-10, R2-11; R2-5 and R2-6 but for the two cases beside | R2-3; R2-5 where another scheduler deletes or rejects a man's own part; R2-5 and R2-6 after an Undo of a day note's delete or drag; R2-7; R2-9 |
| Accounts and shared inputs | none | R7-1 (the build of D4239), R7-5; R7-2 needs a line and a test alone (D4494); R7-3 and R7-4 accepted (D4182) |

- **R2-7 and R2-9 are in no plan yet:** the published plan left them to the count. Plan them before building.
- **R2-1 (b), the words:** cured where run: the saved test's check of the words, and the rejected part re-timed (`tests/R2-5b.test.ts` A).
- **R2-5, still wrong on `main`, met by no saved test (`tests/R2-5b.test.ts` B and E, both fail):** Saber gives Hex his own part of a shared overseas duty, Hunter then deletes
  or rejects it: "To go out" reads "Hex taken out", Saber. By the published plan §2 rule 3 (D99, D119) it is Hunter's. Hunter only re-wording the part is named rightly (F).
- **What cured the rest:** the pending count's work (pull request 965: `ui/pendwho.test.tsx`, `engine/ownparts.test.ts`), read from its tests, not traced commit by commit; do that when each
  test moves home (Part A step 6). Of the plan §2's other cases, a day template, a saved plan and an EOD version were not run.
- **The OIL plan against today's code (read 28 Dec):** its three causes stand. `engine/oilev.ts` and `ui/oilmode.ts` are unchanged since it was written, so steps 1 and 2 stand as they are. Step 4's
  store, sync and permission files changed much; `grantOilDays` still refuses the whole press by a sentence and its two callers still read that: read step 4 again before building it.
- **The Undo half of R2-5 and R2-6:** `D:/raptor-work/592/history-lines/zz-history-lines.test.tsx`, run from `src/ui/` without its two uses of
  `chgDayCounts` (gone with "new"): "delete, then Undo" and "drag, then Undo" fail, the controls pass.
- **The other failing tests are not these jobs':** R4-2 to R4-4 and R1-8 not findings, R2-2 and R5-5 parked for him, R3-5 cured (its old test
  reads a changed list), R5-4 [UNDO-BOXES-FOLLOW], R6-1 and R6-2 with [XFER], R6-3 turned over by D4247.
- **Files, compared the same night:** no open chat's branch changes an app file of the three plans. To come: chat 618 (`claude/msq-after-617`), probably
  `leavewar/ui/BidPicker.tsx`, which OIL's step 4 and the accounts plan's step 1 write; whoever starts second waits. OIL's step 4 and the
  accounts plan's steps 2 and 4 both write `state/perms.ts`: one after the other.
- **The base is `main` now,** not a joined branch: Part A's steps 4, 12 and 13 are read so.

## Which faults are still there (chat 569, 23 Dec 26, 23:17, on the joined branch)
The 42 saved tests were run on GitHub on `claude/msq-guard-496` at `758755568b`, which holds `claude/msq-faults-486`'s
work (run 51366419760): 35 fail, 7 pass. Unit tests only: nothing was walked. **The join lost no cure:** the seven that
pass are the seven `claude/msq-faults-486` passed before it (R1-5 with its one change, below).

| Job | Cured | Still there |
|---|---|---|
| OIL | R1-5, R1-6, R1-7 | R1-1, R1-3, R1-4 |
| Published record | none | all ten: R2-1, R2-3 to R2-11 |
| Accounts and shared inputs | none | R7-2 to R7-5; R7-1's old test fails, as it should: it is a build now |

- **Run them again on the day:** the branch was not yet checked, and its holder's part A (what "Changes" and the Undo's
  line say) was still to be built. R2-3 and R2-10 read History, so run those two again after it in any case.
- **Before the join** (chat 518, 23 Dec 26): the same result on `claude/msq-faults-486` at `5e7faedcf2` (run
  51137862020); on `claude/msq-guard-496` at `bf73567bb2` all 42 failed (run 51137862988).
- **R1-5's test needs one change to run on `claude/msq-faults-486`:** `oilGate(draft, null)` becomes
  `oilGate(draft, null, [person])`, for that function now asks who is on the input. Its checks are untouched, and it then
  passes (run 51138775059, with R1-6 and R1-7 again). An input may now run to 3,700 days, not 400.
- **The batch's own faults, for its holder (told, 23 Dec 26):** R1-2, R3-1, R6-4 and R6-5 pass. R3-4, R3-6 (= R4-6),
  R5-4, R6-1, R6-2, R6-3, R6-6 and R6-7 still fail. R3-5 fails on the shape of a list it reads before it reaches its
  fault, so it shows nothing until adapted.

## Part B1: OIL
**The plan (chat 569, 24 Dec 26):** `raptor-port/docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md`. Part A's
steps 1 to 7 still come first on the day.

**Branch:** `claude/lookback-oil`. **Six faults, in this order:**
- **R1-1 (High):** declaring or removing a holiday on a published day changes nobody's OIL and leaves no amendment
  waiting. Chat 515 is reworking the holiday questions: read its design page first
  (`raptor-port/docs/superpowers/plans/2026-12-22-msq-faults-486-fix-design-2.md`, on its branch).
- **R1-5 (High):** an input longer than 400 days loses its last OIL days and the leave taken. Cured on
  `claude/msq-faults-486` (above): confirm on the joined branch and keep its test.
- **R1-3:** a grant gives a deleted man awards on and after his deletion date; Undo and Redo too.
- **R1-4:** a cancelled SPARE puck offers a switch that removes the MAIN seat's credit. The report rates it High,
  `faults.md` Medium. It names a second case to test: a SPARE that is not cancelled.
- **R1-6:** "Yes to all" skips a new Saturday another person already had. Cured there too: confirm, keep its test.
- **R1-7:** moving a duty to Sunday and back loses Saturday's Yes. Cured there too, by chat
  515's change to how a day's answer travels: confirm, keep its test.

**Files the reports name:** `engine/oilev.ts`, `engine/publish.ts`, `leavewar/sync.ts`, `leavewar/absences.ts`,
`leavewar/state/store.ts`, `state/person-delete.ts`, `ui/oilmode.ts`, `ui/OilConfirm.tsx`, `ui/InputWindow.tsx`,
`ui/InputsPage.tsx`, `ui/inputedit.tsx`.
**Not yours:** R1-2 (chat 515's); R1-8 (not a finding).
**Done when:** all six are closed, each fixed with its test or shown already cured with the commit named; the figures are
right after publishing, republishing, an amendment, Undo, Redo and reload; the FULL check is on its evidence sheet.

## Part B2: the published record
**The plan (chat 569, 24 Dec 26), challenged once, for six of the ten:** `raptor-port/docs/superpowers/plans/2026-12-24-lookback-published-fix-plan.md`.
R2-1's signature half is on live `main` too and can go alone, first, on his word. R2-10 is cured on the change count's branch (its saved test passes there).

**Branch:** `claude/lookback-published`. **Ten faults, signatures first:**
- **R2-1 (High):** a changed overseas duty remark goes out under the old four signatures. If the wait for chat 516 is
  long, this is the one to offer him on its own, once the holders release its files.
- **What counts as a change:** R2-7 (Stores put back to its published state still asks for an amendment), R2-8 (deleting
  one day note counts as two), R2-9 (a brief-lead setting invents a change on an empty flight line), R2-11 ("1 traffic →
  1 traffic"). Chat 516 is reworking the count: run these four on its finished work before planning. Any may be cured or
  need a different fix.
- **Who is credited, and where he went:** R2-4 (a move out of a shared meeting to SODB), R2-5 (one admin's addition
  credited to another), R2-6 (next week's note edit changes this week's credit).
- **History:** R2-3 (Info only, the red box and a programme reorder leave no line), R2-10 (two actions 900 ms apart shown
  as one invented move).

**Files the reports name:** `engine/inputs.ts`, `engine/publish.ts`, `engine/canonical.ts`, `engine/restore.ts`,
`engine/drafts.ts`, `engine/editlog.ts`, `engine/reorder.ts`, `engine/trafficmarks.ts`, `ui/pendlist.ts`,
`ui/changesmodel.ts`, `ui/board.ts`, `ui/interactions.ts`.
**Read too:** the change count's design (`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/`) and
its rulings, so no fix undoes a count he has settled.
**Done when:** all ten are closed as above; a changed item never keeps old signatures; the count, the pending list,
History and the amendment agree after Undo, Redo, reload and loading an older version; the FULL check is on its sheet.

## Part B3: accounts and shared inputs
**The plan (chat 569, 24 Dec 26), challenged once:** `raptor-port/docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md`.
It holds four questions for him. Part A's steps 1 to 7 still come first on the day.

**Branch:** `claude/lookback-accounts`. **Five items:**
- **The shared-input delete warning (R7-1, now the build of D4239 and D4347).** Agreed 22 Dec 26: build it to the drawing
  of record, `raptor-port/docs/mock/2026-12-22-shared-delete/index.html`, its pictures named phone-final and
  desktop-final, and run the drawing check. Do not draw it again. Do not bring back the
  lock D4239 removed (a scheduler adding someone no longer takes the filer's right away); R7-1's test expects it, so
  write new tests for the two rulings. Keep the one-person rule (D655) and the lock on where a scheduler has moved an
  input (D1388, D1398). Wait to build until the joined branch holds D4346 and D4347. The card's look is D4346, [QCARD-BIG-BUTTONS]: build that first or
  with this, once for every card, joined with the batch's own [QCARD-REDESIGN]. **His answer,
  24 Dec 26 (D4490):** when a scheduler deletes a shared input, every other scheduler in the squadron is told too.
- **R7-2 (Medium):** a member removing another person leaves LATE hidden and the change date stale. Taking only himself
  out, and a scheduler's own change, keep their present treatment.
- **R7-3 (Low):** the next person's name and "Saved" vanish when only a document is still saving. **R7-4 (Low):** three
  extra demo accounts check passwords (D166, D223). Judge both under D4182 first: the sign-in page goes at the database
  move, so they are likely accepted with a note. If any harm would outlast the move, fix it.
- **R7-5 (Low):** the Quals page says SXO decides who is appointed a scheduler and names the old View As filter. The words
  sit in the SXO heading's explanation and the warning before removing it. Opus drafts, a different fresh Opus reviews.

**Files the reports name:** `ui/inputedit.tsx`, `state/view.ts`, `state/perms.ts`, `ui/Login.tsx`, `ui/logout.ts`,
`state/accounts.ts`, `ui/QualsPage.tsx`; for the warning also the question card (`ui/AskCard.tsx`) and the bell's
notices.
**Agree with:** whoever takes [UNDO-REFRESH-ANSWERS]; its Refresh card touches the same account screens.
**Done when:** each item is built or accepted with its reason; who may change or delete a shared input is shown for the
filer, a scheduler, someone else in it and someone outside it; the FULL check covers what was built.

## Opening lines to paste, one chat each, when he decides
**OIL**
```text
You are the OIL fix chat for the Astra look-back's faults. Read raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md (if it is not in this folder: git fetch origin, then git show origin/claude/great-vaughan-580ecd:raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md). Follow Part A, then Part B1. Do steps 1 to 3 first and tell me whether it can start before you change anything.
```
**Published record**
```text
You are the published-record fix chat for the Astra look-back's faults. Read raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md (if it is not in this folder: git fetch origin, then git show origin/claude/great-vaughan-580ecd:raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md). Follow Part A, then Part B2. Do steps 1 to 3 first and tell me whether it can start before you change anything.
```
**Accounts and shared inputs**
```text
You are the accounts and shared-inputs fix chat for the Astra look-back's faults. Read raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md (if it is not in this folder: git fetch origin, then git show origin/claude/great-vaughan-580ecd:raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md). Follow Part A, then Part B3. Do steps 1 to 3 first and tell me whether it can start before you change anything.
```
