# The accounts and shared-inputs look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B3 of `../briefs/2026-12-22-look-back-fix-briefs.md`. A plan alone: **no fix starts without his word.**
High risk (who may delete another man's input, saved data): FULL check.
**Read against** `claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked). Claims about the code were read there, not run,
unless said. Find each function by name; read it again on the day.

| Item | Verdict |
|---|---|
| R7-1, the shared delete | **Build** D4239, D4346, D4347 and D4490 (his "Go medium", 24 Dec 26: a scheduler's delete tells the others too) |
| R7-2, LATE stays hidden | **Fix** the hidden mark. The "change date" half goes against a standing test: question 1 |
| R7-3, the lost sign-in name; R7-4, three more demo passwords | **Accept** both (D4182) |
| R7-5, the SXO words | **Fix**: Quals outlives the database move |

**Does the joined branch hold the question card's new look? The ruling and the drawing, yes; the build, no.** Only "Discard what you typed?"
has the dark card there, with the old small buttons. So [QCARD-BIG-BUTTONS] (it took in [QCARD-REDESIGN]) is step 1 here: the warning is
the first three-button card, and both write `AskCard.tsx`, its styles and `InputWindow.tsx`.

## 1. The question card, once for every card (D4346)
**Fix.** `LOOKS.final` in `docs/mock/2026-12-22-shared-delete/shoot.mjs` becomes the one style in `ui/scheduler/27-ask-card.css`; the `look`
choice goes. The Input window's own card (`.inped-xask`, "Close it and lose them?") takes the same style and keeps its place under the ✕.
- **A trap:** `AskCard`'s `place()` keeps a card inside any window 316 wide or more, a figure made for the 300 card. At 320 it overhangs a
  window of 316 to 327: take the figure from the card's own width.
- **The Tab fault filed with it looks cured:** `useQuestion` now holds Tab on that card's answers. Prove it with the test; do not fix it twice.
- Twelve names left "you" alone on the last line: balance the lines, his iPhone's engine too.

**It reaches:** the Input window's delete, take-out, open-another and close cards; the Delete key's card in the opened day; "Discard what you
typed?"; the posting's delete cards (`BidPicker.tsx` twice, `SelectSheet.tsx`), whose dashed grey Delete stays (D2732). **The posting's cards
were never drawn: one picture first (D1625).**

**Tests first.** Every card rendered in the one style; Tab and Shift+Tab stay inside "Close it…"; a card stays inside a 330-wide window, and on
the screen from a 320-wide one. In a browser, at 320, 402 and desktop: buttons fill the row, two are equal, none is taller than today. Then the drawing check.

## 2. R7-1: deleting a shared input
**Today.** Ranger files a brief for himself and three. Saber adds Outlaw. The brief is off. Ranger has no Delete and reads "A scheduler has
changed who is in this". Where a man may delete, he sees a number, no names, and no other scheduler hears of it.

### 2a. The lock goes (D4239)
**Cause.** `state/perms.ts filedForOther` asks `allPutBy`: did the filer put in everyone else? Every door, the save check and Undo ask it.
**Fix.** Drop that line, with `allPutBy`, `filedWhole` and the sentence in `sharedRefusal`. `INPUT_FILER_NOTE` and `docs/data-model.md` §11
change together, word for word (D200; a test compares them).
- **The filer who takes himself out stays its filer.** Today `commitInput` hands the filing to whoever added the newest man
  (`byAfterLeaving`). So Ranger pressing "Take only me out" would lose his right because Saber once added Outlaw: what D4239 removed, by
  another door. The agent's reading, told to him. D759 (7) stands: a scheduler who takes the filer out becomes its filer; a deleted man's
  hand-over stays too (`person-delete.ts passBy`). The save check then stops excusing it on a member's own take-out (`ownPart`,
  `inputBreach`, `newFilerUnits`).

**Stays:** the kinds and the members' switch (D654, D655, D658); one man's own input is his in full (D655, D763); a man in it who did not file
it only takes himself out; the lock on where a scheduler moved it (`mayMovePlace`, D1388, D1398); the scheduler's marks.
**Comes back to the filer with it, so the walk presses each:** Save, the people picker, the dates, dragging its bar on the month
(`caldrag.ts`), the OIL question on his bell (`oilSignDay`), Undo and Redo of his own steps.
**One refusal stays.** Where a master admin has put in another squadron's man, a member's delete is still refused by the squadrons' check
(`inputWhoProblem`), today in the bare words "Blocked: nothing was kept". Prove it on the day; if a member can meet it, ask it before the card opens.

### 2b. The warning (D4347, drawn)
**Fix.** One body gives the card its words and buttons, for the window (`InputWindow.tsx del`) and the Delete key (`InputsCal.tsx onLineKey`,
`doDelete`).
- Names A to Z, then ALL AVAIL / ALL, then "you" last. "Take only me out" stands between Delete and Keep only where he is in it. It works at
  once, by the save "Take me out" already makes (`commitInput` with everyone but him). Undo puts him back.
- **What was asked is what is done** (`askedAll`): "Take only me out" never becomes a delete, nor the other way, if his rights change while
  the card is up. If the people change behind it, the card closes, so the names are never old.
- **Unsaved typing in the window:** Delete drops it, as today. "Take only me out" keeps the window open with his words, since closing would
  lose them unasked; with nothing typed it closes. The window already follows a change of people (`followPeople`), but it would say "Changed
  while this window was open: people…" of his own press: it must not.

**Unchanged:** a one-person input goes at once (D792); an upchit's own question (D1022); the Leave War's delete.
**Words, first draft, to be reviewed by a different fresh Opus** (the drawn ones are his, not to be changed): with ALL AVAIL, "Delete this input
for 3 people and ALL AVAIL?" over "Drifter, Hex, ALL AVAIL and you"; one man and ALL AVAIL, "Delete this input for Ranger and ALL AVAIL?" with
no second line, since the question has named them.

### 2c. The bell (D4347, D4490, drawn)
**Fix, in `state/notices.ts noticePass`.** An input that held more than one (people and placeholder counted) is gone, by a person's own command
that is not the Leave War's: each scheduler of the input's own squadron gets one line, never the one who pressed Delete.
- **Who:** `adminLineAudience` of `inputUnitOf`, the audience of every squadron admin line: its admins, a Plan holder, and master admins, for
  whom another squadron's lines are off by default (D2198, D2202).
- **One line a person.** A scheduler in the input, or its filer, gets the scheduler's words and nothing more. The others read "Deleted", as now.
- **Data:** the `del` part gains `who`, the ids it held; the words count them when drawn. A line saved before reads "Deleted".
- **It is a squadron's line, not his own.** Told only as a scheduler, it carries a mark: it leaves with his right or his move (D2218, D2310),
  follows the bell's squadron buttons and hides in the member view, as a posting's line does. A line to a man in the input has no mark.
- **The save check must learn it, or the whole delete is refused:** in `state/perms.ts`, `toldBy` lets a line reach only the people in the input
  and its filer. It gains that audience, read from the accounts as saved, for a delete alone; `filerMarkOk` takes the mark only there; `who`
  must equal the people the input held, so nobody forges a count.

**Never told:** when the card opens; "Take only me out" (those in it and the filer, as today); a person's deletion or a posting, which leave the
input standing for the others; an Undo of its filing. Undo of the delete takes the lines back, as now.
**[SANS-SCHED-BELL]** (D2751, not built) uses the same people and check: whoever builds second reuses the mark, one line a scheduler a delete.

### Tests to write first for R7-1
New files: `leavewar/shareddelete-perms.test.ts`, `ui/shareddelete.test.tsx`, `state/shareddelete-bell.test.ts`.
1. **Who may:** filer, scheduler, a man in it, a man outside, each before and after Saber adds Outlaw; by the window, the Delete key, a drag and
   a hand-made write. The switch off; the filer not in it; an "Other" Saber moved: Ranger deletes it but cannot move it back.
2. Ranger deletes after Saber's add, then Undo, Redo, reload: the record is back exactly, Outlaw's entry still by Saber.
3. Ranger takes only himself out after Saber's add: still its filer, still changes it; Undo.
4. The card for each drawn case, with ALL AVAIL, and with everyone picked: names, order, "you", which buttons, first focus on Keep.
5. "Take only me out" with typing left; after a right is lost or gained; with two in it.
6. The bell: Ranger deletes, Saber and Hunter get one each; Saber deletes, Hunter one and Saber none; Hunter in it, one; a suspended or archived
   admin, none; 149's admins, none unless they hold Plan; hidden in the member view; Undo; reload.
7. The save check refuses a line to an outsider, a false count, a missing or false mark, a second line.

**Tests that will now expect the opposite, by D4239 (D4303: said in the report):** `onerecord-perms.test.ts` OR22, both cases, and OR18's first;
`groupwrite.test.ts` OR22; `audit-e-commit-relink.test.tsx`, the member's edit after a scheduler's add; `inputslist.test.tsx` A8. The look-back's
`R7-1.test.ts` tests the old rule: it is replaced, not mended.

## 3. R7-2: LATE stays hidden after the filer takes someone off
**What happens.** Ranger's late meeting for three shows LATE. Saber hides the mark. Ranger then takes Hex off. The mark stays hidden, though his
change should bring it back (D1620).
**Cause.** `ui/inputedit.tsx commitInput` clears the hidden mark when a field changes or someone is added, never for a removal alone.
**Fix.** In the same command, a member's save from the input's own window that takes someone off clears `lateOff`. Not when he takes only himself
out, not a scheduler's save, not a change on the schedule's row (D742). The save check already allows it: `stampChanged` gives the input a new
change time in that save.
**The other half is not a plain fault.** The report also wants the input's change date moved. But `groupwrite.test.ts` OR27, from the one-rule
build, says "a man taken off after the cut-off marks nobody late", and moving that date makes an on-time meeting read LATE for everyone left. The
look-back's rulings check does not mention that test. So it is his: question 1. The first half is built meanwhile.
**Tests.** `R7-2.test.ts` moves to `ui/latedrop-later.test.ts`; its last line (the date) follows his answer. Add: the same day; one off and one on
in one save; the filer out together with another; only himself out keeps it hidden; a scheduler's save and his row's drag keep it; Undo and Redo;
the board, the week, the opened day and the List agree. **He sees** the mark that exists today: nothing to draw.

## 4. R7-3 and R7-4: accepted under D4182
- **R7-3.** Someone signs out while only a document is saving; the next person's typed name does not survive the reload. The cause is as reported
  (`Login.tsx changeSettling`). It needs this app's own Logout and sign-in card, and the Microsoft build has neither: `App.tsx` shows `Login`
  only outside it, `logout.ts signOut` returns at once. No document is lost; he types his name again.
- **R7-4.** `accounts.ts SEED_PASS` checks five demo passwords where D223 says two. Only `signIn` reads it, whose card goes at the move, and a
  shared store has no demo accounts. The harm: a tester's wrong password is refused.
- **Do:** write both, with the reason, in [ASTRA-LOOK-BACK-FAULTS] and `faults.md`; correct "the two seeded sign-ins" in `docs/engine-rules.md` to
  the five. Their saved tests leave with the reason. No code.

## 5. R7-5: the SXO words on Quals
**What happens.** In Quals → Edit → Edit quals, the SXO heading's explanation and the first press of its ✕ say SXO decides "who is appointed a
scheduler automatically" and name "the VIEW AS filter". Both are untrue (D149, D166, D1651).
**Fix.** One line, `ui/QualsPage.tsx WIRED.sxo`, feeds both. What reads SXO today: the SXO highlight button (`personMatchesCat`) and the Leave War's
SXO group and count. **Draft, to be reviewed by a different fresh Opus:** `the SXO highlight button and the Leave War's SXO count`. It must read well
after both "used by" and "SXO is read by". One picture of both places goes with step 1's.
**Leave alone** `engine/people.ts`'s start-up line that ticks Scheduler for the demo's SXO holders. **Shares `WIRED`** with [QUALS-SANS-ASK] (D4421)
and [ASK-TWICE-AMBER] place 8: one writer; if either is under way, give it this line.
**Tests.** `R7-5.test.ts` moves beside the Quals tests, unweakened. Add: the ✕'s second press still removes the column and Undo brings it back.

## 6. Order of building

| Step | What | Files | May start |
|---|---|---|---|
| 0 | Saved tests on the new base; read again | none | the joined branch checked, and his go |
| 1 | The card | `AskCard`, `DiscardCard`, `InputWindow.tsx`, `27-ask-card`, `25-inputs-calendar`, `bidpicker.css` | after 0; posting picture seen |
| 2 | The lock goes | `state/perms.ts`, `inputedit.tsx`, `docs/data-model.md` | after 0 and the batch's part A |
| 3 | The warning | `InputWindow.tsx`, `InputsCal.tsx`, `inputedit.tsx` | after 1 and 2, words reviewed |
| 4 | The bell | `state/notices.ts`, `state/perms.ts` | after 2 |
| 5 | R7-2, first half | `inputedit.tsx` | after 0; its date after question 1 |
| 6 | R7-5 | `QualsPage.tsx` | words reviewed, picture seen |

Steps 2, 3 and 4 go live together: the right comes back with its warning and its bell line. One reader after step 4 (D4054, D4082); the rest "no".
R7-3 and R7-4 are notes, any time.
**Shared files, compared 24 Dec 26, about 01:15; compare again on the day:**
- `claude/msq-guard-496`: only rule notes pushed since `758755568b`. Its part A, not pushed, writes `state/perms.ts`: **message its holder before
  step 2.** The OIL plan's step 4 writes `perms.ts` too: one after the other.
- `claude/draft-count-handover-360` and `claude/intime-n1-n2`: no app file in common. [UNDO-REFRESH-ANSWERS] touches the account screens.

## 7. The check: FULL
- **Roll-call:** every question card; every door that changes, moves, leaves or deletes a shared input; every place that says who may; every bell
  line about an input; every place LATE is drawn.
- **Walk scenarios,** by Astra and a fresh Opus, each blind. Among them: file for five, Saber adds one, the filer deletes by the window and by the
  Delete key; "Take only me out" with typing left; ALL AVAIL in it; Saber deletes and Hunter's bell rings; Undo, Redo, reload and signing in as
  each person after every one; the switch off; each card opened, tapped off, Escape and Tab; the plain-user round.
- **First estimate:** 40 to 50 steps on each device, about an hour a walker, so to Claude's cloud (D4424); firm size after the roll-call. The
  cards' exact look, his iPhone's engine too, on his PC with the drawing check.
- **Reads:** the multi-squadron seats (D4341): seven first and last, four between. The security Opus reads steps 2 and 4.
- **Contracts:** `ui-contracts.md` (who may change an input; one input for several people; one Escape, one window; LATE), `engine-rules.md` (who may,
  `byAfterLeaving`, the sign-in), `data-model.md` §11, `data-schema.md` (the notice), `notifications-register.md` B1a, `feature-impact.md`,
  `find-your-way.md`.

## 8. Questions for him
**Question 1, before R7-2's date.** Now and then, after the cut-off: Ranger filed Wednesday's brief on time for four. On Monday he takes Hex off. Does
the brief now read LATE?
- **A (recommended): no.** Nobody left in it did anything late, and only a person added late reads LATE, as built. A LATE mark a scheduler had
  hidden still comes back.
- **B: yes,** for everyone left, because Ranger changed it late. *Waits on it: one line of code and one of a test.*

**Question 2, before step 4 closes.** Now and then: Ranger files Friday's sports for ALL AVAIL, naming nobody, then deletes it. Today it goes at once
and nobody is told. Do the schedulers get the bell line?
- **A (recommended): yes,** "Deleted for ALL AVAIL · Ranger", still with no warning first: there are no names to show, and Undo brings it back.
- **B: no,** as today. *Waits on it: one condition in the bell's rule.*

**Told to him, no answer needed:** a filer who takes himself out may still change the input; "Take only me out" keeps his typing on screen.

## 9. Seen on the way, not in this job
- R7's unsettled lead: a man made master admin after his Overseas posting was set may be archived on its date with no master admin's say. Not
  proved, and not found in the backlog: file it to be proved.

## 10. What this plan rests on
- **Run before, not for this plan:** the five saved tests still fail at `758755568b` (run 51366419760). Nothing was built or pressed for it.
- **Not proved:** that the Tab fault is cured; the other-squadron refusal; that the window follows his own take-out with typing in it;
  that no other command removes a shared input whole.
- **Not challenged yet:** Astra (or its stand-in) and a fresh Opus, each blind, read it once before building (D4340).
