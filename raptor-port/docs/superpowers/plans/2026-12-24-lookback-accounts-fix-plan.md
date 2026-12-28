# The accounts and shared-inputs look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B3 of `../briefs/2026-12-22-look-back-fix-briefs.md`. A plan alone: **no fix starts without his word.** High risk: FULL check. Read, not run, on
`claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked), unless said. Find each function by name; read it again on the day.

| Item | Verdict |
|---|---|
| R7-1, the shared delete | **Build** D4239, D4346, D4347 and D4490 (a scheduler's delete tells the others too). Questions 1, 2 and 4, each answered A |
| R7-2, LATE stays hidden | **Closed with its reason:** he answered A, a take-off is never a late change (D4494). A line in the guide and a test, no code |
| R7-3, the lost sign-in name; R7-4, three more demo passwords | **Accept** both (D4182) |
| R7-5, the SXO words | **Fix**: Quals outlives the database move |

**His answers, 24 Dec 26, "all as recommended":** question 1 is A (D4492), question 2 A (D4493), question 3 A (D4494), question 4 A (D4495). None is his go to
build: this job still waits for the joined branch and his word. Drawn and agreed on 28 Dec 26 (D4662): the bell line for the scheduler whose person was taken off (D4493), "Outlaw taken off · Ranger" and "Deleted with only Outlaw left in it · Ranger"; the one for an ALL AVAIL input deleted (D4495), "Deleted for ALL AVAIL · Ranger"; and the SXO words on Quals (R7-5), "the Highlight filters, and the SXO group and Manning counters on the Leave War". The red Delete on the posting's cards (D4660) is approved as drawn, 28 Dec 26 (`red-delete.html` in the same folder).

**The question card's new look is ruled and drawn, not built, on the joined branch:** only "Discard what you typed?" has the dark card, with the old small buttons. So
[QCARD-BIG-BUTTONS] is step 1 here: the warning is the first three-button card, and both write `AskCard.tsx`, its styles and `InputWindow.tsx`.

## 1. The question card, once for every card (D4346)
**Fix.** `LOOKS.final` in `docs/mock/2026-12-22-shared-delete/shoot.mjs` becomes the one style in `ui/scheduler/27-ask-card.css`; the `look` choice goes. The Input window's own
card (`.inped-xask`, "Close it and lose them?") takes the same style and keeps its place under the ✕.
- **A trap:** `AskCard`'s `place()` keeps a card inside any window 316 wide or more, a figure made for the 300 card. At 320 it overhangs a window of 316 to 327: take the figure
  from the card's own width.
- **The Tab fault filed with it looks cured** (`useQuestion`): prove it with the test, do not fix it twice. Twelve names left "you" alone on the last line: balance the lines, his
  iPhone's engine too.

**It reaches:** the Input window's delete, take-out, open-another and close cards; the Delete key's card in the opened day; "Discard what you typed?"; the posting's delete cards
(`BidPicker.tsx` twice, `SelectSheet.tsx`), whose Delete becomes red (D4660, 28 Dec 26; it was to stay dashed grey, D2732). **The posting's cards were never drawn: one picture first (D1625).**
**Tests first.** Every card in the one style; Tab and Shift+Tab stay inside "Close it…"; a card stays inside a 330-wide window, and on the screen from a 320-wide one; at 320, 402
and desktop the buttons fill the row, two are equal, none is taller than today. Then the drawing check.

## 2. R7-1: deleting a shared input
**Today.** Ranger files a brief for four, Saber adds Outlaw, the brief is off: Ranger has no Delete. Where a man may delete, he sees a number, no names; no other scheduler hears.

### 2a. The lock goes (D4239)
**Cause.** `state/perms.ts filedForOther` asks `allPutBy`: did the filer put in everyone else? Every door, the save check and Undo ask it.
**Fix.** Drop that line, with `allPutBy`, `filedWhole` and the sentence in `sharedRefusal`. `INPUT_FILER_NOTE` and `docs/data-model.md` §11 change together, word for word (D200).
**Stays:** the kinds and the members' switch (D654, D655, D658); one man's own input is his in full (D655, D763); a man in it who did not file it only takes himself out; the lock
on where a scheduler moved it (`mayMovePlace`, D1388, D1398); the scheduler's marks; a scheduler who takes the filer out becomes its filer (D759 (7)); a deleted man's hand-over.
**Comes back with it, so the walk presses each:** Save, the people picker, the dates, dragging its bar, the OIL question on his bell, Undo and Redo of his own steps.

**Two refusals are left, and he must never get a form he cannot save.** The window opens read only, with a true sentence, "Take me out" still there if he is in it.
- **A man of another squadron is in it:** a master admin put Osprey (149) in, or a man in it moved while it runs. The save check refuses a member there (`inputWhoProblem`), but
  `mayEditInput` does not ask it, so without the lock he would type, press Save and read "Blocked: nothing was kept"; a drag and Delete the same.
- **A kind he may not file for others:** a scheduler changed Meeting to LL. Refused today too, but Ranger reads "Only Ranger — who filed it — or an admin can…".
- **Fix, in one place:** `mayChangeInput`'s last line, the filer's, also asks `inputWhoProblemNow`, as of a change. The window, Delete, the Delete key, a drag and the OIL question
  all ask that rule, so all follow. `sharedRefusal`, which they all speak through, gains the two sentences.
- **The sentences, reviewed by a different fresh Opus;** the verb follows the door (change, move, delete), as `sharedRefusal` already takes it. "Osprey is in 149, so only an admin of
  both 142 and 149 can change this for everyone." Moving part way: "Osprey is 149's from 20 Jul, so only…". Three squadrons: "Osprey is in 149 and Kestrel in 150, so only an admin
  of 142, 149 and 150 can…". All of one squadron after the filer moved away: "This input is 142's, so only an admin of 142 can change it for everyone." The kind: "This is LL, which
  only an admin can file or change for other people."
- **Their order:** the squadron's sentence first, then the kind's, then "Filing for other people is switched off…": where two hold, only the first is true. The others in the input
  get the same sentences, not "Only Ranger — who filed it — or an admin can…".

**If the filer takes himself out, he stays its filer (D4492).** Today `commitInput` hands the filing to whoever added the newest man (`byAfterLeaving`). That hand-over goes for
**every save by a member that takes its filer out, alone, with others, or with someone added**; `by` is left as it was, and the save check excuses no change of it (`ownPart`,
`inputBreach`, `newFilerUnits`). A scheduler who takes the filer out still becomes its filer, and a deleted man's hand-over stays. Left as built (the agent's reading): the one person
left in it who adds someone becomes its filer (`takesOn`), since a one-person input is that person's own (D655, D763).

### 2b. The warning (D4347, drawn)
**Fix.** One body gives the card its words and buttons, for the window (`InputWindow.tsx del`) and the Delete key (`InputsCal.tsx onLineKey`, `doDelete`).
- Names A to Z, then ALL AVAIL / ALL, then "you" last. "Take only me out" stands between Delete and Keep only where he is in it. It works at once, by the save "Take me out" already
  makes (`commitInput` with everyone but him). Undo puts him back.
- **What was asked is what is done** (`askedAll`): "Take only me out" never becomes a delete, nor the other way, if his rights change while the card is up. If the people change
  behind it, the card closes, so the names are never old.
- **Unsaved typing in the window:** Delete drops it, as today. "Take only me out" keeps the window open with his words; with nothing typed it closes. `followPeople` would then say
  "Changed while this window was open: people…" of his own press: it must not.
- **Unchanged:** from the window, a one-person input and one for ALL AVAIL alone go at once (D792); the Delete key's own question for them; an upchit's (D1022).
- **Words not drawn, reviewed the same way:** with ALL AVAIL, "Delete this input for 3 people and ALL AVAIL?" over "Drifter, Hex, ALL AVAIL and you"; one man
  and ALL AVAIL, "Delete this input for Ranger and ALL AVAIL?", or "for you and ALL AVAIL?", no second line. Where
  the presser is not in it: "Drifter, Hex, Ranger and ALL AVAIL". The note after a delete says "you", as the card does.

### 2c. The bell (D4347, D4490, drawn)
**The shape: a squadron's admin line, a kind of its own, as a man's Plan line is (`sqplan`).** It names no input (`iid` empty), carries its squadron (`u`), and one part, `sqinp`,
holding the input's id and the ids of everyone it held; the words count them when drawn. Put in `ADMIN_KINDS` and in `noticeLive`'s member-view line (`state/notices.ts`), it then
leaves with the right or a move (D2218, D2310), follows the bell's squadron buttons (D2198, D2202) and hides in the member view, all by rules already built. `toldBy`, `filerMarkOk`
and today's lines are not touched.
- **One line a person.** Whoever is told today keeps today's line, "Deleted · Ranger": the people in it, and its filer (D4490's reading). So a scheduler who is in it, or who filed
  it, gets that one, and it lives by today's rules (shown in the member view too). Every other scheduler gets "Deleted for all 5 people · Ranger"; whoever pressed Delete gets none.
- **Two squadrons' men in one input:** the schedulers of each (`inputUnitOf`, `inputSquadrons`) are told, once each, stamped with the reader's own squadron where it is one.
- **Who owes it: one body for the writer and the save check,** as `moveTellingsOwed` is: an input that held more than one, a placeholder counted (one for ALL
  AVAIL or ALL alone too, D4495), is gone in a person's own command; its readers are `adminLineAudience` over the rows, accounts and people as saved before it. The pass writes the lines inside
  `tellPass`, so a command that ends twice tells once.
- **The save check** judges the line whole, beside `planLineViolation`, for every actor; the member's and the admin's bell sections skip it. New only; signed by the presser; dated
  now; the input's own name, day and people; one a reader; a missing line refuses the delete.
- **Undo and Redo.** A member's Undo of his delete takes the lines back: the check lets each go only as the verified replay of that very step. Redo puts them back, but
  `undo-wire.ts leaveOut` leaves out a line whose reader is no longer in the audience (suspended, no longer an admin, his Plan ended), as it does for a Plan line; a moved man's
  goes by `noticeLeftBell` already. Without this the whole Redo is refused.
- **A tap** opens nothing, marks it read and says "That input is gone", as today's "Deleted" does, before entering any squadron (`topstate.ts LINE_KINDS`, `lineOpensNothing`).
- **Undone after it was read:** the line goes and nobody is told the input is back, as every input line today. His rule is that a read line is answered (D1693, D2437, D2561):
  [BELL-WORDS-CLEAR] builds that for all of them, and its page must add this kind.
- **Never told:** when the card opens; "Take only me out" beyond those told today; a person's deletion or a posting (the input goes on for the others).
- **The Leave War cannot do it, read in the code:** its delete, un-approve and move find a leave by `warLeaveRow`, one named man's only; `shapeProblem` refuses an approved leave of
  several; sick leave first cuts the man's own part out (`ownInputOf`). The rule names no door, so one that ever could would tell them too.
- **Beside it.** [SANS-SCHED-BELL] (D2751, not built) has the same readers: whoever builds second reuses this kind, one line a scheduler a delete. **The kind has a
  second form (D4493),** drawn first (D1625). It is owed only when a **member who filed it** takes off someone **else** whom a scheduler added, to that scheduler alone, if still a
  scheduler of the squadron; and when the filer deletes an input whose only person left a scheduler had added. None where that scheduler is in the input and gets the "taken off"
  line. It carries the input's id and a tap opens it, or says it is gone. The save check owes and judges it as the first form; the member's Undo takes it back; Redo leaves out a
  reader no longer entitled.

### Tests to write first for R7-1, in `leavewar/shareddelete-perms`, `ui/shareddelete` and `state/shareddelete-bell`
1. **Who may:** filer, scheduler, a man in it, a man outside, each before and after Saber adds Outlaw; by the window, the Delete key, a drag and a hand-made write. The switch off;
  the filer not in it; an "Other" Saber moved: Ranger deletes it but cannot move it back.
2. **The refused filer:** Osprey in it; a man in it who moves half way; the kind changed to LL. Read only and the true sentence at every door.
3. After Saber's add, Ranger deletes, then Undo, Redo, reload: the record is back exactly. He takes only himself out: he may still change and delete it (D4492), and the same where one save takes him and Hex out; Undo; whose bell holds the OIL
  question.
4. **The card:** each drawn case, with ALL AVAIL, "you" with ALL AVAIL, everyone picked: names, order, buttons, first focus on Keep. "Take only me out" with typing left; after a
  right is lost or gained; with two in it.
5. **Who is told:** Ranger deletes, Saber and Hunter one each; Saber deletes, a Plan holder deletes; a scheduler in it, or its filer, one; 149's admins only where a man of theirs
  is in it, a master admin once; suspended or archived, none. **D4493:** Ranger takes Outlaw off: Saber one, Hunter none; Outlaw takes himself out: none; Hunter takes Outlaw off:
  none; Saber in it: one in all; Ranger empties it to Outlaw alone and deletes: Saber one. **D4495:** ALL AVAIL alone deleted by Ranger, and by Saber: every other scheduler one.
6. **The line's life:** its reader made a member, suspended, moved, his Plan ended; the member view; the squadron's button off; a tap; reload.
7. **Undo and Redo by the member and by an admin,** with a reader suspended, moved, or his Plan ended between them: neither is ever refused.
8. The save check refuses a line to an outsider, a false count, name or squadron, a second line, a missing one, a removal outside an Undo.

**Tests that will now expect the opposite (D4503: said in the report).** By D4239: `onerecord-perms.test.ts` OR22, both cases; `groupwrite.test.ts` OR22;
`audit-e-commit-relink.test.tsx`, the member's edit after a scheduler's add; `inputslist.test.tsx` A8. By D4492: `onerecord-perms.test.ts` OR18, its first case. The
look-back's `R7-1.test.ts` tests the old rule: it is replaced, not mended.

## 3. R7-2: LATE stays hidden after the filer takes someone off
**What happens.** Ranger's late meeting for three shows LATE. Saber hides the mark. Ranger then takes Hex off. The mark stays hidden. **Cause.** `ui/inputedit.tsx commitInput`
clears the hidden mark when a field changes or someone is added, never for a removal alone, and a removal does not move the input's change date.
**Seen on screen (24 Dec 26):** the List on the Inputs page shows LATE even when a scheduler has hidden it; only the schedule hides it, the board drawing it dim.
**No ruling settled it until D4494.** D1620: a member's later change takes the hiding off, and "if that new change is itself late, LATE shows again". Is taking someone off such a change?
D742's third reading says a change in the input's own window after the cut-off reads late. Against that, `groupwrite.test.ts` OR27 says "a man taken off after the cut-off marks
nobody late", and `ui-contracts.md` names only a save and an added person.
**He answered A (D4494): no.** No code: `ui-contracts.md` says it in a line, a test holds it and names D4494, `R7-2.test.ts` leaves with the reason. The test: a hidden mark stays hidden after a member
takes someone off, and after he takes himself out; an input filed on time stays on time; one off and one on in the same save is a change, as an add is today; OR27 stands.

## 4. R7-3 and R7-4: accepted under D4182
- **R7-3.** Someone signs out while only a document is saving; the next person's typed name does not survive the reload (`Login.tsx changeSettling`). The Microsoft build has
  neither that sign-in card nor Logout. He types his name again.
- **R7-4.** `accounts.ts SEED_PASS` checks five demo passwords where D223 says two. Its sign-in card goes at the move. The harm: a tester's wrong password is refused.
- **Do:** write both reasons in [ASTRA-LOOK-BACK-FAULTS] and `faults.md`; correct "the two seeded sign-ins" in `docs/engine-rules.md` to five. Their saved tests leave. No code.

## 5. R7-5: the SXO words on Quals
**What happens.** In Quals → Edit → Edit quals, the SXO heading's explanation and the first press of its ✕ say SXO decides "who is appointed a scheduler automatically" and name
"the VIEW AS filter". Both are untrue (D149, D166, D1651). One line, `ui/QualsPage.tsx WIRED.sxo`, feeds both.
**What reads SXO today:** the SXO highlight button and the Inputs calendar's puck picker (`personMatchesCat`); a puck's hover words; the Leave War's SXO group (heading, order,
gold), its "(S)" after a man's CAT, its Manning rows for SXO and its SC DAY and SC NIGHT teams; the lines that say what changed (the change history, the pending list, a published
day's record). The Tracker is handed it and shows nothing by it.
**Words, reviewed by a different fresh Opus with that list:** `the Highlight filters, and the SXO group and Manning counters on the Leave War` (as agreed, D4662). It reads after both "used by …" and
"SXO is read by …. Press REMOVE?…". One picture of both places goes with step 1's.
[QUALS-SANS-ASK] (D4421) and [ASK-TWICE-AMBER] place 8 write `WIRED` too: one writer. The demo's start-up line in `engine/people.ts` stays. **Tests.** `R7-5.test.ts` moves beside the Quals tests, unweakened; the ✕'s second press still
removes the column, Undo brings it back.

## 6. Order of building

| Step | What | Files | May start |
|---|---|---|---|
| 0 | Saved tests on the new base; read again | none | the joined branch checked, and his go |
| 1 | The card | `AskCard`, `DiscardCard`, `InputWindow.tsx`, `27-ask-card`, `25-inputs-calendar`, `bidpicker.css` | after 0; posting picture seen |
| 2 | The lock goes; the refused filer | `state/perms.ts`, `inputedit.tsx`, `InputWindow.tsx`, `docs/data-model.md` | after 1 and the batch's part A; words reviewed (question 1: A, D4492) |
| 3 | The warning | `InputWindow.tsx`, `InputsCal.tsx`, `inputedit.tsx` | after 2; words reviewed |
| 4 | The bell | `state/notices.ts`, `sched-commit.ts`, `perms.ts`, `undo-wire.ts`, `ui/topstate.ts`, `docs/data-model.md`, `data-schema.md` | after 2, and once he has seen the two bell lines drawn (D4493, D4495) |
| 5 | R7-2's line and test, no code (D4494) | `ui-contracts.md`, a test | with step 0, on his go |
| 6 | R7-5 | `QualsPage.tsx` | words reviewed, picture seen |

**Steps 2 and 3 write `commitInput` and its neighbours: one hand, one after another.** Steps 2, 3 and 4 go live together: the right comes back with its warning and its bell
line. One reader after step 4 (D4054, D4082); the rest "no". R7-3 and R7-4 are notes, any time.
**Shared files, compared 24 Dec 26, about 01:15; compare again on the day, with step 4's four new ones:**
- `claude/msq-guard-496`: only rule notes pushed since `758755568b`. Its part A, not pushed, writes `state/perms.ts`, perhaps the store and the Leave War's sync: **message its
  holder before steps 2 and 4.** The OIL plan's step 4 writes `perms.ts` too: one after the other. `claude/draft-count-handover-360` and `claude/intime-n1-n2`: no app file in
  common then.

## 7. The check: FULL
- **Roll-call:** every question card; every door that changes, moves, leaves or deletes a shared input; every place that says who may; every bell line about an input; every reader
  of a line's kind; every place LATE is drawn.
- **Walk scenarios,** by Astra and a fresh Opus, each blind. Among them: file for five, Saber adds one, the filer deletes by the window and by the Delete key; Osprey in it, by
  every door; "Take only me out" with typing left; ALL AVAIL in it; Ranger takes the others off, saves, then deletes his own; Saber deletes and Hunter's bell rings; Undo, Hunter
  suspended, Redo; reload and sign in as each person after every one; the switch off; the plain-user round.
- **First estimate:** 45 to 55 steps on each device, about an hour a walker, so to Claude's cloud (D4424); the cards' exact look on his PC. **Reads:** the multi-squadron seats
  (D4341): seven first and last, four between; the security Opus reads steps 2 and 4.
- **Contracts:** `ui-contracts.md` (who may, shared inputs, the card, LATE), `engine-rules.md` (who may, the sign-in), `data-model.md` §11, `data-schema.md`,
  `notifications-register.md` B1a, B1b and B3a, `feature-impact.md`, `find-your-way.md`, [BELL-WORDS-CLEAR]'s item.

## 8. The questions put to him, each answered A on 24 Dec 26 (D4492, D4493, D4494, D4495, in this order)
**Question 1.** Now and then: Ranger files Saturday's brief for four. Saber adds Outlaw. Ranger can't go and takes himself out. May he still change or delete it?
- **A (recommended): yes.** He arranged it, and today he keeps it anyway unless a scheduler had added someone (his window then says "A scheduler has changed who is in this"). The cost: a man who is not going
  still answers its OIL question, unless one man is left, who answers for himself.
- **B: no, as today:** it passes to Saber, the OIL question with it. The cost: "Take only me out" would quietly take his right away.

**Question 2.** Now and then: Saber puts Outlaw in Ranger's brief because he needs him there. Ranger takes Outlaw off. Outlaw's bell tells him. Is Saber told?
- **A (recommended): yes, Saber alone,** one line. Until now the app stopped Ranger; being told is what takes that lock's place. It also reaches Saber when Ranger empties the brief
  first and then deletes it. The cost: one more bell line, drawn for him first.
- **B: no.** Saber finds out when he next looks at the day, perhaps too late.

**Question 3.** Now and then, after the cut-off: Ranger takes Hex off Wednesday's brief. Does that count as a late change?
- **A (recommended): no.** Taking someone off never touches LATE: a mark Saber hid stays hidden, and a brief filed on time stays on time. LATE marks
  who came into a brief late, and taking someone off brings nobody in. The cost: no LATE mark tells Saber of a late take-off. Nothing to build.
- **B: yes.** A hidden mark comes back, as when someone is added late today; a brief filed on time stays on time. The cost: Saber hides it again each time.

**Question 4.** Now and then: Ranger files Friday's sports for ALL AVAIL, naming nobody, then deletes it. Do the schedulers get the bell line?
- **A (recommended): yes,** "Deleted for ALL AVAIL · Ranger". The whole squadron's sports are off the day. The cost: when Saber deletes one in his ordinary work, every other
  scheduler's bell rings too.
- **B: no,** as today: nobody hears of it.

**Told to him, no answer needed:**
- An input with two squadrons' men in it tells the schedulers of both. The filer is still refused in two cases, and the window says why: a man of another squadron is in it, or its
  kind is one he may not file for others.
- If Ranger undoes his delete after Saber has read the line, it goes and Saber is not told the input is back: he may have planned those men elsewhere. Every input line does this
  until the bell-words job, already ruled, is built.
- An input for ALL AVAIL alone still goes from its window with no warning first: there are no names to show, and Undo brings it back. A scheduler who is in the input, or filed it,
  reads "Deleted", as today, without the count. "Take only me out" keeps his typing on screen.

## 9. What this plan rests on, and one thing seen on the way
- The five saved tests still fail at `758755568b` (run 51366419760, before this plan). Nothing was built for it; its four questions' cases were pressed on today's app, their pictures on
  the question page (`raptor-port/docs/mock/2026-12-24-lookback-questions/`).
- **Challenged once, 24 Dec 26,** by a fresh Opus and a fresh Fable, blind (Astra's allowance is out, D3464). Taken: the bell line's shape, Redo, two squadrons, the refused filer,
  R7-2 held whole, questions 1 and 2, the SXO list. §2 and §3 were read against his answers by one fresh reader, 24 Dec 26 (D4171).
- **Not proved:** that the Tab fault is cured; that the window follows his own take-out with typing in it; that asking the squadrons' check in `mayChangeInput` costs nothing on a
  long Inputs list; that no other command removes a shared input whole (the ones found are named in 2c).
- **Seen, not in this job:** a man made master admin after his Overseas posting was set may be archived on its date with no master admin's say. File it to be proved.
