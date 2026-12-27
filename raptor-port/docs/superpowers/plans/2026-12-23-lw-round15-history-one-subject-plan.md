# The change history's words and reversals: the cause and the one design (fresh Fable 2, chat 530, 23 Dec 26)

**What is built, decided by the host (chat 530, 23 Dec 26).** This design replaces `2026-12-23-lw-round15-history-words-by-days-plan.md`, whose
build failed both blind reads. Opus builds it (D4340), in the order of section 5:

- **Now:** steps 0, 1, 2, 3, 4a, 5, 6a, 7 and 8; and of 4b the DOCUMENTS of a bid alone, which he ruled and saw drawn (D3247).
- **Waits for his answer and his look:** a bid's remark and "till" tick (question Q2, D1625); the list of words asked of a bid is the documents alone
  until then, and the expectations section 4 A turns over for a remark or a tick stay as they were.
- **Waits for his answer:** step 6b (question Q1). Until then a member's own change stays in the history of the squadron he may write in, the test
  that says so stays, and the promise is the smaller one of section 6.
- **Amended the same day:** a fresh Opus and Astra each challenged this plan, blind to each other. Both kept its shape and proved cases
  outside it. Sections 2 and 5 are the amended ones, whole; section 7 is what they found that is filed, not built. Where section 3, 4 or 6
  still speaks of following a record by its hours, section 2.2 replaces it.
- **Also built, settled by the host:** a bid moved across its man's change of squadron is told in both (section 7 keeps its text).
- Filed: the guard rail for two leaves of set hours refused together, and the bell's own pairing (section 6).


Thinking level: extra, as the order set it. Branch of the trial: `claude/msq-530-fable-hist2`, cut from `295554461e`, nothing
committed, nothing pushed to a working branch (the test sends put their snapshots on the spare `tests/…` branches, as the
order has it). The trial: kept outside the project.

Read: the order; the failed plan; `state/changelines.ts` and `engine/editlog.ts` whole; both blind reads and their tests;
the parts of the war's doors, the keeper, the readers and the write guard the findings pass through; the full rows of D263,
D948, D953, D1341, D2243, D2265, D3037, D3044, D3247, D3461, D3462, D4061, D4098, D4338, D4411. Skipped: the Undo
machinery's own files (`undo/timeline.ts`, most of `state/undo-wire.ts`), the bell (`state/notices.ts`), the save check's
body, and the second reader's 18 breaks (they patch the failed fix's text, which the trial replaces).

Section 1 was written FIRST (04:10), from the branch's code and Astra's read (`held/hist-ha.md`) alone, before the second read
came in and before either earlier design was opened. What those changed is said at its foot.

## 1. The cause

**As first written:**

The rule by days was right, and it was applied to one corner only. The history still has no single statement of what a line is
ABOUT. Three things follow from that one gap, and every finding is one of them.

**Cause A. The day rule was given to three fields through one carrier.** `wordLines` asks "what stood on this half-day, what stands
there now" for the remark, the till tick and the documents, and only starting from a changed INPUT. Everything else still goes by
record: the dates line and every other line of `inputLines` carry one record's whole span and are filed in one squadron by its
first day; `logReversed` adds the whole before-span and after-span of every input the step touched; a BID (a request in
`lw.cell`) is never a starting point at all, though it carries the same three things. So the "one rule for every door" was one
rule for one kind of line from one kind of record.

**Cause B. The picture the rule compares is coarser than the thing that changed.** The key is man | kind | day | half. Two leaves of set
hours in one morning share a key, and the code then guesses between them (`here.find(saysTheSame) ?? here[0]`, then `rivals`). A
guess that hides a false line in one case hides a true one in the next: `rivals` was added so two set-hour leaves would not
borrow each other's remark, and it is exactly what swallows Dentist → Bank. This is the same family as the four earlier returns,
one level down: before, the code paired a record with a record; now it pairs a half-day with a half-day, and the half-day is
still not the thing a person changed.

**Cause C. A line is stored record-shaped, and each reader re-derives its man and its day its own way.** The writer now makes a line
about a man's days that several inputs held (`iids`, `days`), but the row still has ONE `iid`, picked by a rule about records
("the first that is still alive"), and ONE outer span (`date`–`end`). Seven readers each do their own `INPUTS.find(iid)`:
the item's title takes the people of whatever that input holds NOW (so Ranger's line is headed Saber), the jump goes to the
first id's day (Friday's line opens Tuesday), the week lookup uses the outer span (a week between two days "has history"). The
writer changed what a line is and no reader was told, because there is no one place that says how a line is read.

**And one thing that is not a fault of the derivation at all: D. who may file where.** A member's own change is allowed across his
move (the save check lets him change his own input), but the line about it is filed only where HE may write a history today, so
`elogUnitFor` quietly files all of it at home. The plan promised "each squadron its own days" and a test was written to expect
the fallback. That is a permission the owner has not been asked about, not a miss of the rule.

**Why a rule by days still missed them, in one sentence:** the fix changed how three fields are worked out and left the line's own
shape, the other lines, the other carrier and every reader on the old footing, so the next shape was again outside it; and its
tests draw their expected answer from the same half-day picture the code uses (`heldNow` leaves out a bid that was there before
the press, and keys by half), so they cannot see what the picture cannot hold.

Each finding of Astra's read:

| Finding | Cause | A fault? |
|---|---|---|
| H1 Ranger's remark shown under Saber | C (the one `iid` and the reader's own lookup) | Yes. New with this build (before, the line was missing). Same squadron, so worse than the plan's filed limit |
| H2 Dentist → Bank disappears | B (two set-hour leaves under one half-day key; `rivals`) | Yes. There before too |
| H3 a bid's words, tick and files untold, by Save, Approve and Refuse | A (a bid is never a starting point) | The documents: yes, by D3247, not built ([DOC-ONE-BUTTON]). The remark and the tick: no ruling names them; D263 says "every change to an absence" and its own reading says "a member placing his own bid is not a line". The plan left bids out by name. It is a decision, see 2b |
| H4 a member's own change all in his old squadron | D (permission) | Not a miss of the rule: the fallback is deliberate and a test expects it. It breaks the plan's own promise. His question, see 2e |
| H5 dates and words together: the dates line and both reversals reach the other squadron's days | A (the dates line and the reversal go by the record's span) | Yes. There before; the plan claimed it solved for words only |
| M1 Friday's line opens Tuesday | C (`jumpOf` reads the first `iid`) | Yes. New with this build |
| M2 approving Tuesday puts Undo and Redo on unchanged Monday | A (`logReversed` adds every touched record's whole span) | Yes. There before; the plan's "any day neither was told of" allows it, which is the plan's fault |
| L1 the phone's hint in an empty week | C (`elogWeekRows` reads the outer span) | Yes, small. New with this build |

**What a probe added (04:20, my own, run once on GitHub in send 1 and then removed; the turned-over test of section 4 B now holds the fact):** refusing two leaves of set hours
in one morning stores ONE refused morning bid, and it keeps the SECOND leave's remark. With nothing typed the result is a bid
saying "Bank" and "Dentist" is gone from the record; with "Bank" typed the stored result and the command's whole before-and-after
are the same, byte for byte. So H2 and the kept test "two leaves of set hours … neither remark is told as the other's" cannot both
be met from before and after: the kept test is the one that is wrong (a remark the app dropped is a change, and nobody is told).
It decides 2a.

**What the earlier designs changed (read at 04:25, after the above):** nothing in the cause. Both named "a record is compared with
itself; a remark belongs to days" and both gave the half-day rule. Both saw two of today's findings and left them as follow-ups:
the Opus design's risk list has the set-hours case ("the second refusal pushes out the first … not reproduced") and "a tap … goes
to the first piece"; Fable's has "one record a line in the Changes window … a small follow-up if he minds" and left bids out by
D263. Both weighed "each door reports what it did" and rejected it, for the reason this file's own header gives. So the fault
was not in their rule. It was that the rule was treated as a property of one function, and the row and its readers as somebody
else's.

**The second read (`held/hist-ho.md`, read at 04:50) and the speed fault (the host's message):** both fit the same three causes.

| Finding | Cause | A fault? |
|---|---|---|
| HO-1 a shared input, one man moves squadron: the man who stayed loses days 16 and 17 from his own squadron's history | A and C together: the day rule cut the line by squadron, but asked the squadron of the FIRST man only. A line about several men had no statement of whom it is about | Yes, and new with the failed fix (before, 142 was told all three days). The plan's "told in the first man's history alone (as today)" stopped being true the moment days were cut |
| HO-2 Dentist and Private in one morning, refused with "Private" typed: nothing told | B (`rivals`). The same finding as Astra's H2 | Yes. Settled in 2a: it is told, typed or not |
| HO-3 a member's Undo after midnight lands in the wrong squadron | D (permission: an Undo's line is filed where its GIVER may write today) | There before. His question, with H4, see 2e |
| HO-4 an Undo names days its step never told | A (`logReversed` by record spans). The same as M2 | Yes. There before |
| HO's question: an input handed over and re-worded in one save is told under the new man | Not a fault: the input's line follows the input, and the "whose" line beside it names both men. No screen hands an input across squadrons | Left as it is |
| SPEED: a person's Delete over a record to 31 Dec 9999 went from 7 s to 23 s | B again, in its cost: the picture was built by listing every half-day of every changed record. `wordLines` calls `halvesOf(b, man)` for the deleted record; the war cannot read a SANS availability, so `halvesOf` falls back to its whole span, 2,912,249 days, and `wordLines` then loops over the 5.8 million halves, each to find nothing to tell | Yes, new with the failed fix. Timed alone on this PC (`walk-bench.mjs`, the two bodies copied out): the fall-back 6.0 s, the loop 3.8 s. Not `elogStepUnits` or `logReversed`: that test presses no Undo. Two older walks of the same kind are in the file and go with it: `logReversed`'s `addSpan` and `crossLines`' `covered` |

So: **one cause, in three places (A the rule's reach, B the picture's grain and cost, C the row and its readers), and one question of permission (D).**

## 2. The one design (as amended after two blind challenges of the plan, 23 Dec 26)

**The history of an absence has one subject: a man's run of days, and what it says.** Hours are no part of it. Five small
bodies, each the only one of its kind.

### 2.1 One picture

Every changed record, before and after the command, is read as holdings: whose, which kind, which RUN of days (first day,
last day), what it says, and what carries it (an input, or a bid). An input gives one holding a man; a bid one for its day.

### 2.2 One follower, and the relation is DECLARED

Each old holding is asked what stands for it now. Two rules, and no other:

1. **The same record**, where it still holds his days (for him, or for the man an input of one was handed to).
2. **What the body that re-filed it said it became.**

Nothing is followed by hours, by half or by kind. Old words are compared with new words on each piece, on the days the old
holding had.

**The declaration** is one small shared body beside the Move's own note (`leavewar/state/moved.ts`): `noteBecame(from, to)`,
"this record is now (part of) that record", by reference (`i:<iid>` an input, `b:<id>` a bid). It carries no words, no days
and no squadron. It is called where an id is MINTED for something that continues, never at a door:

| Body (the code's own list: every `newRecId()`, `newId('i')` and `delete x.iid`) | Says |
|---|---|
| `sliceInput` when it mints (`leavewar/sync.ts`): every cut, a medical's cut, the Move's landing piece | the record → the piece |
| `ownInputOf` (`engine/inputown.ts`, through `HOOKS.became`: engine code) | the shared input → the man's own input |
| `setCell` (`leavewar/state/store.ts`), just before its write | each live bid it replaces → the new bid |
| `doorDecideApproved` (`leavewar/sync.ts`), AFTER its own write | each leave day → the bid that stands on its half now: its own, or the one the war kept where two leaves of one half were refused together |
| `doorApprove` (`leavewar/sync.ts`) | each bid → the leave that holds its day; a swallowed neighbour → the leave that took it |
| The tail, and the kept pieces, of a split medical entry (`ui/inputedit.tsx`, two places) | the entry → the piece |

A Move keeps its own note of which day went where (`noteLeaveMoved`), as today. The old day is told, of the record that
holds the day it landed on: the piece `sliceInput` declared, or the same record where it moved whole.

**How a note is kept.** By the ids it names, in a bounded list (4,000, oldest dropped). Not with the running command: a
lone `setCell` opens its command only after the bid is made, so a note kept with "the running command" would be lost in
exactly Opus's case. (My first message said "with the running command, as a Move's note is". This is the correction.) It is
safe because ids are never used twice, and the writer believes a note only where its old end is in the command's own
BEFORE and its new end in the command's own AFTER, on days the old record no longer holds. A refused command's note names
a record that never existed, so it can never speak. A successor that never reached the saved state (a bid re-typed and
approved in one press) is followed through to the one that did.

**A place that forgets:** that part is followed nowhere. Its words are not compared. Its decision, deleted and added lines
stand, and they are true. Poorer, never false. The standing check catches it by itself (rule 8), and a static test finds
every minting place from the code (section 5).

**What does not become anything:** a refused bid replaced by new leave (D4098: its one replacement line), a bid an input
is filed over (D3044: starts clean), a bid withdrawn or deleted. Nobody declares a successor, so no words are compared.

**Cost.** One entry in a map for each id minted. No walk, no search.

**Why the two cases, and the next, cannot recur.** Both were the writer deciding a relation it could not see. It now
decides none. A new way of re-filing either declares, and is right, or does not, and is poorer and red in the standing
check. There is no third outcome in which the history states a relation nobody declared.

**What this withdraws from this plan's first form.** "The press carries nothing" was too strong. A DOOR still carries nothing,
and no body carries WORDS: the writer reads them itself. But the few bodies that re-file a record carry the one fact the
saved records cannot hold. The same-morning case is still told, "Dentist → Bank", typed or not: both leaves are declared to
have become the one bid that stands.

### 2.3 One teller, and who a line is about

EVERY line about an absence passes through the teller: an input's own lines (added, deleted, whose, dates, times, type,
filed, OIL, CX and the rest), the three words, and the war's decision and bid lines. It is given runs of days and people,
and it alone cuts them by squadron, at the days a man's squadron changes.

- **The people BEFORE and the people AFTER.** The days a line REACHED (`date`–`end`, `runs`) are cut by the squadrons of
  the people the input holds now. The days it LEFT (`wdate`–`wend`, `wruns`) are cut by the squadrons of the people it held
  before. So an input handed from Ranger to Hunter is told to Ranger's squadron on the days he lost.
- **Each squadron's copy is under a man who is that squadron's on those days:** the line's own man where he is, else the
  first of its people who is. Never the input's first man by default.
- **A line about ONE man put in or taken out names his own days only.** Put in: the days the input holds now. Taken out:
  the days it held before, with the kind it had then.
- A man the roster does not have, or with no squadron on a day: filed as such a line always was (the squadron in view).
  A placeholder's line: its input's own squadron, as today.
- Two squadrons: two lines, the same words, each with its own runs. One squadron: the line exactly as it always was.

### 2.4 One reversal rule

An Undo or Redo is told on the runs its own step's lines named, in each squadron that step was told in, and on nothing
else. Where a step was told is noted only once its line has been taken by the save.

**Named exception, kept on purpose:** a step that told nothing at all (a bid placed) keeps its Undo line on its records'
days, as today.

### 2.5 The readers: what a line was about is SAVED; where a tap goes is ASKED

Two questions, never one:

- **Who and what was this line about?** What it saved: its man (`sub`), its kind (`itype`), its name (`iname`), its runs.
  The heading and the grouping come from these. The live input heads the item only while it still holds the line's man;
  otherwise the line is an item of its own, headed with its own man, as a line whose input is gone always was.
- **Is there somewhere to go now?** `lineInputOn(line, day)`: the input, of those the line names, that holds THAT man on
  THAT day. Asked with a day it answers exactly, or with nothing. No fall-back to the first id that is left, and none to an
  id the lookup rejected. A line with nowhere to go is listed and is not a button.

Two exceptions, both kept from today: a line shown on a day only by the days its input LEFT goes to where that input is
now; and a line about one man put in or taken out is about the input's own row, so it goes to that row even when he is no
longer on it.

Every reader asks these two: the Changes window by person and by item, the jump, an input's own history and its gold
dots, "To go out", the phone's hint, and the person window's leave list (its days from `lineRuns`, never first-to-last by
hand). A line's days are read by one body, `lineRuns` / `rowTouches`.

A line stores in `iid` / `iids` only inputs that hold its man's days AFTER the press, the first day's first. The input
that held them before is named only if it is gone, or still his. `days` / `wdays` (a list) stay readable for lines already
stored. Nothing new writes a list.

### 2.6 Step 6a, one text: an Undo's own line

An Undo's or Redo's own line goes where its step's lines were kept, whoever presses it and whenever (D3461: a change and
its Undo meet in one list). One function, `elogReversalOk`, asked by BOTH places that judge a line (`elogUnitFor`, through
a hook, and `elogWriteProblem`). Yes only when all hold:

1. The command running is the Undo list's own restore: `restoreVouched(env)`. Never the label `restore` alone.
2. The line's steps include the step that restore reverses (`env.causedBy`).
3. A line of those steps was kept in that squadron (noted only after its save was taken).
4. Every run the line names lies inside the runs those lines named there.
5. Its maker is the signed-in person.
6. It names no person, no input and no schedule place.

It needs no note and no identity. It ends with the restore: outside one, or inside another command, nothing is let in. A
line given late and kept as the app passes through `elogUnitFor`, which asks the same function and finds no restore
running. The two places cannot disagree, because they ask one function. Not built: "once for each expected output".

Tests to name in 6a: a made-up line outside any command; one inside an ordinary command; one inside a real Undo on other
days; one inside a real Undo for another squadron; the true line after midnight; a folded step; Redo; a refused restore.

### 2.7 No walk, and no search from the head

A record's days are one run. Runs are crossed, subtracted and joined; a man's squadron changes are asked once a man. A
line stores one run as `date`–`end` and several as `runs`. The live list is read into a map ONCE a command; the lines being
put together are found by key; a successor is found by its reference. Nothing searches a list from its head for each
changed record.

### 2.8 The two questions for him, and what waits on each

**Bids (was 2b).** A bid's DOCUMENTS are told now: his D3247, "the same History line as a leave's". A bid that stays a bid
says it in the war's voice, the form D3247 was drawn with: "Leave War · Ranger · LL 20 Jul · documents". A bid approved in
the same press: the leave's own line. A bid PLACED with words is no line, as today. Its remark and its till tick wait for
Q2, behind one switch (`BID_TELLS_REMARK_AND_TICK`).

> **Q2. A bid is still waiting. Its remark or its "till" tick is changed. Should Changes list that, as it lists a changed
> file (your answer of 4 Dec)?**
> Example: Ranger (142's member) has a waiting bid for LL on 20 Jul with the remark "Trip". Saber (142's admin) drags the
> day, types "Family" and saves.
> **A (recommended):** Changes shows "Leave War · Ranger · LL 20 Jul · remarks: Trip → Family".
> **B:** Changes shows nothing for a waiting bid's remark or tick; only a changed file is listed.
> **Either way:** when approved LEAVE is refused back into a bid with a new remark, Changes shows that remark change. It
> started as leave, and a leave's remark is always told.

**A member's own change that reaches days in his next squadron (was 2e; step 6b).** A line may be filed in a squadron its
giver holds no rights in when ALL of these hold, each checked by the save path itself: the line is about one man's
absence; the person who made the change is that man himself; that squadron is his on every day the line names; and the
command now running has itself changed an absence of his covering those days. The last is read from the UNION of his
changed days, so one line about two of his leaves side by side is let in (Astra 12).

> **Q1. When a man changes his own leave that runs past the day he moves squadron, should his new squadron's history show
> it?**
> Example: Ranger (142's member) has leave 15 to 17 Jul. He is 149's from Thu 16 Jul. On the 14th he changes its remark from
> "Trip" to "Private".
> **A (recommended):** 142's history shows the change on the 15th, 149's on the 16th and 17th. The same as when an admin
> makes the change. If he presses Undo, each squadron shows the Undo on the same days.
> **B (as today):** 142's history shows it on all three days. 149's history shows nothing, though the 16th and 17th are 149's.
> Either way he can change only his own leave, and 149 can already see the leave itself on its Inputs page.

If B: 6b is left out whole. 6a alone still files a member's Undo with its change, because the step's lines are all in 142
and so is the Undo. The promise then says: "each squadron its own days, unless the person changing it holds rights in
only one".

## 3. What a person will see differently

Each is one line for him. "Adds" means new lines on a screen: he sees a picture with the build (D1625).

1. **Adds.** A remark, till date or file changed on a bid that is still waiting, or refused, now writes a line in Changes:
   "Leave War · Ranger · LL 20 Jul · remarks: Trip → Family". (Files: his D3247. Remark and till date: to tell him.)
2. **Adds.** Approving a bid with words typed in the same press writes one more line, for the bid's own day: "Ranger · LL
   21 Jul · remarks: — → Private". Before, only the leave beside it was told.
3. One man's part of a shared leave re-worded: the line sits under that man, not under the other man.
4. A tap on a line that names two separate leaves opens the leave of the day he is looking at (Friday's, not Tuesday's).
5. The phone no longer says "History on: tap a gold dot" for a week that has none.
6. Undo and Redo lines show only on the days the change itself was told on. Approving Tuesday beside Monday's leave: the
   Undo is on Tuesday alone.
7. A leave across the day a man changes squadron: its dates line, and its added, deleted, times and other lines, are told in
   each squadron on its own days (two lines where there was one). So are its Undo and Redo.
8. A leave or meeting shared by two men, one of whom changes squadron: the squadron of the man who stays is told on all his
   days again, and the other squadron on the days the mover is its man.
9. Two leaves of set hours in one morning, refused together: Changes now says which remark was lost ("Dentist → Bank"),
   whether or not anything was typed.
10. A remark typed while refusing leave is readable by everyone who reads Changes (his D169, D263; said because the second
    read asked for it to be said).
11. **If he answers A to the question above:** a member's own change across his move shows in both squadrons, and his Undo
    with it.

## 4. The trial

In the worktree, uncommitted; the whole of it is `history2-trial.diff`. Types: `npx tsc -b` clean. The PC was held by other
chats all night, so every test ran on GitHub's machines through `tests-send.mjs`.

**What is in it:** the row's runs and the one reading of a line's days (`engine/editlog.ts`); `engine/lineinput.ts`, asked by
the jump (`ui/changesjump.ts`); the week lookup by `rowTouches`; in `state/changelines.ts` the run helpers, `homesOf`,
`tellDays` (every line of an input's own, and the war's three decision lines), the picture and the follower with bids,
"is a day covered" by spans, and reversals on the step's own runs; the permission of 2e in its trial form
(`engine/hooks.ts`, `engine/editlog.ts`, `state/perms.ts`, `state/store.ts`).

**Results**

| What | Result |
|---|---|
| The first read's ten tests (`zz-scratch-ha/proof.test.ts`) | 10 of 10 pass. On the branch as it stands all 10 fail (send 1) |
| The second read's tests (`zz-scratch-ho/c.test.ts`) | 9 of 9 pass, Q4b with the assertion it lacked (in `zz-scratch-f2/trial.test.ts`) |
| `src/state/changelines-words.test.ts` | 120 of 120 pass, with the turn-overs below |
| `src/leavewar/words-by-days.test.ts` | 31 of 31 pass, with the turn-overs below |
| `src/state/changelines.test.ts`, `src/leavewar/changelines-lw.test.ts` | 23 of 23, 48 of 48 (five turn-overs below) |
| The speed case, `sans-reread3-opus.test.ts` "G1d" | 0.3 s on GitHub's machine (send 7). It was 6.6 to 9.0 s before the failed fix and 23.4 s with it. Limit untouched |
| My own measure (`trial.test.ts`): an input to 31 Dec 9999 re-worded, cut and deleted, each undone and redone | 0.73 s, against 0.83 s for the same presses on a three-day input in the same run. No line stores a list of days |
| Every other test file that reads or writes the history (69 files, found by searching the tests for the history's own names) | All pass, with no change to any of them: 31 files in send 8 (924 tests, with the eight core files) and 38 files in send 9 (1,267 tests) |
| The final state, exactly what the diff holds (send 10): the eight core files and six of the guard's, the Undo's and the jump's own files | Pass: 406 tests in 14 files. It holds the second read's Q4b with its assertion: a member's Undo after midnight goes through and is told with its change, 142's on the 15th, 149's on the 16th and 17th |

The second read's finding 1 test names a second man, `dusk`, whom the test world's roster does not have. It passes because
the teller files a man the roster does not have as such a line always was (the squadron in view). The same case with two
men the roster has (Ranger and Hunter's person) is in `trial.test.ts`, both orders, with its Undo: 142 told 15, 16, 17 and
149 told 16, 17.

**Tests turned over (D4303): what each said, what it says now, the ruling**

A. A bid's own words are told (documents: his D3247; remark and tick: the agent's reading of D263 with D3247, question Q2
in 2b). If he answers B to Q2, the remark and tick halves of these turn back.

| Test | It said | It says now |
|---|---|---|
| `changelines-lw` "remark, till date and documents each keep a line beside the approval" | One remarks line (Trip → Private); 4 lines in the press | Also "— → Private" for Tuesday's bid; 5 lines |
| `changelines-lw` "the leave that was joined keeps its remark and till date lines, once each, through Undo and Redo" | Only Tuesday's lines, 3 in the press, each on 21 Jul alone | Monday's bid tells its own too; 4 lines; Sunday is still never named |
| `changelines-lw` "each leave whose remark changed says its own old words"; "two leaves with the same old words, or the same new file, say the change once" | The two leaves' lines | Those, and "— → Private" for the bid's day |
| `changelines-lw` "a join that changes nobody's words adds no line for them", renamed "a join that changes neither leave's words tells only the bid's own" | Only the approval's line | Also "LL 20 Jul · remarks: — → Trip": the bid had no remark and "Trip" was typed onto it |
| `changelines-words` "the leave that stays tells its old words on its own days … (a1-5)" | 2 lines | 3: the bid's day, 21 Jul |
| `changelines-words` "the same old words on both sides are one line, the gap between named by its absence" | 1 line; its days stored as a list | 2 lines; its days stored as runs (the row's shape, not what it tells) |
| `words-by-days` seven joins ("join the leave before …" and the six after it) | Nothing told of the approved bid's day | "— → Private" on that day; a file or tick changed on both is one line over both days |
| `words-by-days` "words alone over a leave and a bid: the bid's own words are no line", renamed "… each tells its own words" | No line for the bid | "Leave War · Ranger · LL 22 Jul · remarks: Mine → Private" |
| The expected answers both files work out for themselves | A bid was never a starting point | A bid is followed by its own id; gone, to the leave on its hours; a refused bid only when approved (D4098) |

B. Two leaves of set hours in one morning (his D263: every change to an absence is a line).

| Test | It said | It says now |
|---|---|---|
| `changelines-words` "two leaves of set hours in one morning refused together, …: neither remark is told as the other's", renamed "…: the remark the one bid dropped is told, the one it kept is not" | No remarks line | "Dentist → Bank", once |

C. The member's own change (waits for his answer to Q1 in 2e; on B it turns back).

| Test | It said | It says now |
|---|---|---|
| `changelines-words` "changed by one who may write nothing in 149's history, himself the day before he moves: all of it in 142's, one line", renamed "… each squadron still told its own days" | One line in 142's on 15 to 17 Jul; nothing in 149's | 142's: 15 Jul. 149's: 16 to 17 Jul |

No other kept test changed. No test was removed or switched off.

**Untried in the trial, each a step of the plan**

- The other readers still find a line's input themselves: the Changes window's item title, an input's own history and its
  gold dots, "To go out", the person window's deleted leave. H1 passes because the writer no longer names the input he left.
- How the Changes window DRAWS a bid's words line. It has the shape of the war's existing bid lines, with old and new words.
  No screen test, no walk, no picture.
- The standing check of step 7, the tables drawn from the code's types, and the breaks.
- 6a's check by identity. The trial checks an Undo's line by shape and by its maker.
- The war's decision lines across a squadron move (they pass through the teller; no test crosses a move with one).
- The app was not run. No browser test file was sent.

## 5. The build plan (as amended after two blind challenges of the plan. Opus builds; risk HIGH)

Each step: the failing test goes in first and is seen to fail for the reason named. Steps 0 to 5, 4b-1, 6a and 7 need no
word from him. 6a is told to him and gets the security read. 4b-2 needs Q2. 6b needs Q1.

| Step | What | Files | The failing test first |
|---|---|---|---|
| 0 | The tests in, failing, in their homes. The standing check in report-only form | `src/state/changelines-words.test.ts`, `src/leavewar/words-by-days.test.ts`; new `src/state/history-readers.test.ts`, `src/state/history-cost.test.ts`, `src/state/history-relation.test.ts`; from `zz-scratch-ha`, `-ho`, `-f2`, `-po`, `-pa` (the in-scope ones: part B) | All |
| 1 | The row keeps runs; one reading of a line's days (`lineRuns`, `rowTouches`); a step's squadron is noted after its save | `engine/editlog.ts`; `docs/data-schema.md`, `docs/handover-dataverse.md` | A week between two days holds no line; a line with runs read back after a reload |
| 2 | The readers' two questions (2.5): `lineInputOn` exact; the jump; the item's heading from what the line saved; an input's own history and gold dots; "To go out"; the person window's days. The new file is entered on the code's own list of files that reach the inputs (RECORDS) | new `engine/lineinput.ts`; `ui/changesjump.ts`, `ui/changesmodel.ts`, `ui/histbubble.ts`, `ui/pendlist.ts`, `ui/ChangesWindow.tsx`, `leavewar/ui/personleave.ts`; `engine/inputs-readers.test.ts` | A tap from a two-leave line; Astra 7's two (the heading and the tap TOGETHER, after a reload); the kept "a man taken out: the row"; a test that fails if any other file finds an input by a line's `iid` or reads `iids`, `days`, `runs` itself |
| 3 | The teller (2.3): runs, `homesOf`, `tellDays` with the people before and after; each copy under its own man; a man put in or taken out on his own days; the war's decision and bid lines through it; "is a day covered" by spans; the live list by id once a command | `state/changelines.ts` | Dates and words across a move; a shared input with two men the roster has; Opus 2 (hand-over, three kinds, across the year); Astra 6 (four tests); the cost tests |
| 4a | The relation (2.2): `noteBecame` and its seven callers; the picture by runs; `heirsOf` by the same record and by what was declared; lines found by key. The hours picture is never built (`hoursOf`, `cameTo`, the twins rule, `rivals`, `newcomersOf`, the half-day walk) | `leavewar/state/moved.ts`, `engine/hooks.ts`, `engine/inputown.ts`, `leavewar/sync.ts`, `leavewar/state/store.ts`, `ui/inputedit.tsx`, `state/store.ts`, `state/changelines.ts` | Astra 1 (noon: no line) AND the same-morning collapse (Dentist → Bank), each in both orders of entry; one man's part re-worded, eleven kinds; a leave moved and re-worded, whole and as a piece; `sans-reread3-opus.test.ts` G1d under its limit, unraised |
| 4b-1 | A bid's DOCUMENTS as a starting point, re-typed bids included (D3247) | `state/changelines.ts`; the two files' expected-answer makers | Opus 1 (two); Astra 2 (four); "plain bid documents: save, approve with one added, refuse" |
| 5 | Reversals on the step's own runs (2.4) | `state/changelines.ts` (`logReversed`) | An Undo beside a neighbour's day; Undo and Redo across a move; the cost test for Undo and Redo |
| 6a | An Undo's own line (2.6) | `state/perms.ts` (`elogReversalOk`, `elogWriteProblem`), `engine/editlog.ts`, `engine/hooks.ts`, `state/store.ts` | The true line after midnight; Opus's made-up line; the eight tests named in 2.6 |
| 4b-2 | A bid's remark and tick (on Q2 = A; one switch) | `state/changelines.ts` | A bid's remark and tick: save, approve, refuse. The kept expectations listed in section 4 A turn over then, not before |
| 6b | A line rides the change it records (on Q1 = A) | `engine/hooks.ts`, `engine/editlog.ts`, `state/perms.ts`, `state/store.ts`; `docs/data-model.md` §11 | The member across his move; Astra 12 (two); each check alone refuses |
| 7 | The standing check, from report-only to failing | new `src/test-support/history-rule.ts`, the tests' setup file | Below |
| 8 | The records: `docs/engine-rules.md` §The edit log (the subject, runs, the declared relation and its callers, the teller, the reversal rule), `docs/ui-contracts.md` (the readers' two questions), `docs/file-map.md`, the plan file, [DOC-ONE-BUTTON] (the history half of D3247 is built), the items of part C | | |
| 9 | The walk, after the gates: Changes by person and by item on both squadrons across a move; a tap from a two-leave line and from a line with nowhere to go; the phone's hint; a bid's file line; Undo and Redo | | |

**Order:** 0, 1, 2, 3, 4a, 4b-1, 5, 6a, then 4b-2 and 6b as his answers allow, 7, 8, 9. Steps 1 to 3 are safe to land before
4a. Until Q1 and Q2 are answered, the kept expectations stay as on the branch for a bid's remark and tick and for a
member's own change across his move.

**Risks**

1. A minting place nobody listed. The static test below finds them from the code; rule 8 finds a miss at run time.
2. A note kept by ids outlives a refused command. It cannot speak (2.2) and the list is bounded. A reader should still
   attack it: an approval of bid X into leave K refused, then one later command that changes both.
3. Step 3 changes the days of "added" and "taken out" lines when the dates move in the same save, and the man a
   squadron's copy is under. A kept test that expected the old ones turns over and is named (D4303). None did in the trial.
4. Step 2 makes some lines not a button that were one: a line on a day its input no longer covers for its man. That is the
   intended result. `histjump` tests are the check, and its two kept exceptions (2.5).
5. More lines. A change across a move is two lines, one a squadron, and a bid's file change now writes a line. Each
   squadron counts only its own, so the day's count and "New to you" should not double; `draft-count-after-undo` and
   `changesmodel` tests are the check.
6. The row's new fields. Lines already stored keep `days`; both are read. Demo data, so no migration.
7. Step 5 changes every Undo line that used to sit on a record's whole span. A test that expected the wider days turns
   over and is named (D4303). None did in the trial.
8. Steps 6a and 6b are permissions. 6a's condition 2 depends on the restore naming the step it reverses, for Undo AND
   Redo. The trial covers both across midnight. A folded step and a refused restore are untried.
9. Many inputs in one save. Measure 30, 100 and 300 changed inputs at steps 3 and 5, against the figures before the failed
   fix (300 meetings of 12 days: 209 ms a remark, 420 ms remark and dates, 194 ms Undo). The trial holds Astra's count
   (visits to the live list), not these times.

**What the readers should attack**

- The relation: a body that mints and does not declare; a stale note; a record re-filed twice in one press; a bid
  re-typed and approved in one press; a join that swallows two neighbours.
- The teller: a hand-over where the old man has no squadron on a day; the person changing it holds rights in one of two
  squadrons (one line, in his squadron, never two there); a shared input where the first man is in neither squadron.
- Reversal: a step folded into another; a step whose lines were all in the other squadron; Redo after Undo; Undo after
  sign-out; a step that told nothing.
- Step 6: a made-up Undo line inside a real Undo; a line held and kept after its command ended; can anything but the man
  himself, about himself, on his own days, inside his own allowed change, put a line in another squadron.
- The readers: a line with nowhere to go that should have had somewhere; a line whose input is gone; an input's own
  history for the man who was taken out.
- Cost: an open-ended input shared by two men, one of whom moves; 300 inputs in one save.

**The standing check: the rules rewritten so that none is false for a right line**

Where: `src/test-support/history-rule.ts`, a second listener at the one place every command and every restore passes,
switched on for every test file by the tests' setup file. So every door is whatever any test presses, and a new feature's
own tests test its history without knowing it. It reads only the command's own before and after, the notes of 2.2 and the
lines the command kept. It walks no days: it looks at edge days (a changed record's first and last day and the day either
side). Cost: a few map look-ups a command, so it runs in every test.

| Rule | It says | What it no longer trips on |
|---|---|---|
| 1 Nothing false | A words line "X → Y" for a man: before, a record the line names, or one declared to have become it, said X for him; now, a record the line names (on ANY of its days) or the bid it became says Y | A leave moved and re-worded, told on the day it left |
| 2 Nothing lost | Per squadron: on an edge day where what a man's kind says for a field differs before and after, and the command did not also move, add, delete or replace something of his there, a line names that field on that day | A block of two remarks moved a day on; a second leave added beside the first; D4098; D3044; a default that flipped (D953); a bid's remark while Q2 waits |
| 3 Once | No two lines of one command with the same man, field, old and new words, squadron AND the same input (or the same bid) share a day | Two meetings of one man given the same remark in one save |
| 4 Right squadron and man | A line's squadron is, on the first and last day of each run, the squadron of the man it is filed under, and he is one of the line's people. Written so that Q1 = A deletes its one exception: a line whose giver holds no rights there | (Now catches Hunter named in Ranger's squadron) |
| 5 Reversal | An Undo's or Redo's runs in each squadron are its step's lines' runs there. Named exception: a step that kept no line | A bid placed and undone |
| 6 Readers | Asked of the screens' own answers (the jump, the item's heading, the week lookup), and only where an input the line names still covers that day for its man: the jump lands on that day and the heading names that man | A deleted leave's line; a line on a day its input left |
| 7 Cost | No line stores a day list longer than the days of the press that made it. Its runs are maximal (no two touch or overlap), so 33 separate days are 33 runs and a million consecutive days are one. The writer's counted day-steps and visits to the live list stay under a small fixed number a changed record | A right 33-run line |
| 8 Nothing re-filed in silence (new) | A record CREATED, or grown onto new days, in a command for a man who in the same command LOST days of another record on those days carries a note: became, a Move's, or a named clean start (D4098, D3044) | – |
| 9 Nobody unheard (new, Opus) | For each changed input or bid and each man in it before or after: in the squadron that is his on each edge day he held or holds, some line of the command touches that day. Named exceptions: a bid placed; a member's own bid re-typed with no file change; a giver without rights while Q1 waits | – |
| 10 Files by count (new, Opus) | If the files a man's absences hold on a day differ before and after, by their ids and whatever the kind or the record, and he holds an absence there both times, some line names documents, a delete, an add or a move there | – |

Would it have caught this return and both challenges? The false "Bank" (Astra 1): rule 1. The lost file on a re-typed bid
(Opus 1, Astra 2): rules 10 and 8. The squadron never told (Opus 2, and the first return's shared input): rule 9. The
wrong man (Astra 6): rule 4. Undo on the wrong days or in the wrong squadron: rule 5, listening to restores. The readers
(Astra 7, the tap to the wrong leave, the phone's hint): rule 6 on the screens' own answers, with step 2's tests. A
forgotten declaration: rule 8.

**From the code's own lists, not a list someone keeps**

- A static test finds every place that mints an id for a copy (`newRecId()`, `newId('i')`, `delete <x>.iid`) and fails
  unless the same function calls `noteBecame` (or `HOOKS.became`), or is on a short list of true beginnings (`inpId`
  itself; a bid placed on an empty half).
- A table keyed by `LogicalCollection`: each collection says "carries a man's days", "writes its own lines" or "none".
- The lot-drawn worlds take their states from the code's own types: the half-day type, the bid's states, the war's leave
  codes, the writer's exported list of words. A new state does not compile until someone answers for it.

**Astra's independent small worlds: what is worth building now.** The two test files already work out their own expected
answer from the stored leaves and bids, and draw presses by lot. Widen those, nothing heavier: add to the lot the five
shapes that escaped (two leaves either side of noon; a bid re-typed and re-halved; a shared input's own part; a
hand-over; a press across a squadron move), compare which MAN and which SQUADRON each line is under as well as its days,
and compare one reader's answer (the jump) for one line a press. A full second model of the history is a job of its own:
filed.

**The measured tests.** `history-cost.test.ts`: an input from 15 Jul to 31 Dec 9999 is re-worded, cut, deleted, and each
undone and redone; the same presses on a three-day input run first in the same file, and the open-ended one may take no
more than five times that plus a second. Astra's count: 300 changed inputs in one save visit the live list fewer than four
times the list's length. `sans-reread3-opus.test.ts` keeps its 20 s limit.

**At the build's end, the breaks.** Each must turn a test red, or a test is missing: the follower ignores a note; believes
a note whose old end is not in the command; the teller asks the people after for the days left; files every copy under
the first man; reversal by the record's span; the reader falls back to the first id; a bid is no starting point; a
minting body's note removed (one test a body).

## 6. Better filed than built tonight

- **Guard rail, to put to him (D2404):** refusing two leaves of set hours in one morning makes one bid and drops the first
  leave's remark, with nothing typed. His D4338 says no file is dropped without a word; the same press drops a remark the
  same way. The history line now tells it, which is not the same as not losing it. Either the bid keeps both remarks joined,
  or the press says what it will drop. To file, with the turned-over test of section 4 B as its evidence; not part of this job.
- **Step 6b** waits for his answer. Until then the promise is the honest smaller one: each squadron its own days, unless the
  person changing it holds rights in only one.
- **A step that told nothing** keeps its Undo line on its records' days, as today. Changing it is a change to what Undo
  shows for bids placed, and nobody has asked for it.
- **Naming the half** ("LL 20 Jul (AM)") in a line stays unbuilt, as the plan left it.
- **The bell** pairs records its own way (`state/notices.ts`). Not read for this job; file a read of it against the same
  ten cases.
- **Another squadron's stored war** (bids of a man kept in the war of the squadron he left): its records are not in the
  picture. The table of step 7 makes the builder say so in code.
- **The war's decision lines still find their days by half-days** (`halvesOf`), for leaves the war reads, as before the
  failed fix. The war itself reads at most 400 days of any record (`inputDates`), so that walk is bounded. Its whole-span
  fall-back, for a leave the war cannot read at all, is the one unbounded walk left in the file. No leave reaches it
  today; replace it with the record's one run when step 3 is built, and rule 7 of the standing check then holds the file.

## 7. Filed after the challenges, not built tonight

The tests named are the two challengers' own scratch files, which the build does not carry. Each is there on `origin/main` too (by reading) and outside this round's promise. The text to file:

- **[HIST-BID-HALF-LOST]** (Astra 3). An input filed over half of a waiting whole-day bid, or an overnight input whose
  hours run into the next morning, leaves the bid as a half-day bid. Changes says nothing of the bid on that day, and Undo
  and Redo say nothing there. Wanted (D263): one line on the bid's own day, such as "Leave War · Ranger · LL 18 Jul:
  morning taken by an input", and its reversals. Needs: a surviving bid's own half compared before and after; the
  next-day part of an overnight input counted as covering. New words on a screen, so a picture first (D1625). Tests:
  `zz-scratch-pa/edge.test.ts` "a full bid shortened to a half by Inputs" and "full bid loses morning after midnight
  input"; `proof.test.ts` "overnight across year".
- **[HIST-SHARED-ROW-HOURS]** (Astra 4). One man's hours changed on a shared row write "taken out" and "added" and never
  "08:00–09:00 → 08:00–09:30". The remark half is built. Wanted: where a record is declared to have become a man's own
  part, his part's changed fields are told (times, dates, title, kind, filed) and no "taken out" or "added" is written,
  since nobody joined or left. Tests: `proof.test.ts` "one man changes hours of shared leave", and the eleven "row remark
  on shared" cases, which fail now only on those two extra lines.
- **[HIST-CUT-NOT-ADDED]** (Astra 5). A medical filed in the middle of a leave tells "LL added" for the days after it,
  which never went away. Wanted: the piece `sliceInput` declares is not "added"; the leave's own line says the one day it
  lost. Test: `proof.test.ts` "medical cuts the middle".
- **[PW-DELETED-DAY-MISSING]** (Astra 8). A day deleted from the middle of a leave, or a shared leave deleted whole, is
  missing from the person's own leave list (D1480 keeps it struck through). The person window takes a surviving input id
  as proof the leave came back. Wanted: match what came back by man, day and half. Tests: `proof.test.ts` "middle day
  removed still shows as deleted in person window"; `edge.test.ts` "two shared input people: both see whole deletion".
- **[HIST-BID-MOVE-TWO-SQUADRONS]** (Astra 9; only if the builder leaves its one line out). A bid moved across the day its
  man changes squadron is told only in the squadron of the day it reached; the squadron it left hears nothing. Wanted: the
  war's own bid lines through the teller. Test: `edge.test.ts` "move a bid over the change of squadron from the hidden side".
- **[HIST-OIL-ONE-DAY]** (Astra 10). One day's OIL answer changed is told "earns part OIL → earns part OIL" on every day.
  Wanted: the answers compared day by day, equal changes grouped. Test: `edge.test.ts` "Revise OIL on one weekend day
  alone" (it imports a function the app does not export; the test needs that fixed first).
- **[HIST-DATES-YEAR]** (Astra 11). A move by exactly a year reads "17 Jul → 17 Jul". Wanted: D1096's date wording with
  the year shown where the two differ. Test: `edge.test.ts` "same month and day in a different year".
- **[HIST-SECOND-MODEL]**. Astra's full independent model of the history for generated worlds, beyond the widening above.
- **A question he may be put:** a bid placed tells nothing, and its Undo tells "Undo: Ranger's bid". Kept as a named
  exception. If he minds: should a placing that tells nothing have an Undo that tells nothing? Test: `proof.test.ts`
  "press where the bid has no line".
- From section 6, unchanged: the guard rail for a remark dropped when two same-morning leaves are refused
  (D2404; the cause is now known: the war clears the first new refused bid when the second lands on the same half);
  naming the half; the bell; another squadron's stored war.

## 8. As built, where it differs (chat 530, 23 Dec 26)

- **A note also says which command it was said in (2.2).** The plan held that a refused command's note names a record that never
  was. Not so for an approval joined to the leave beside it, which keeps its id: refused, then the same leave changed another way,
  the old note spoke. Test: `state/history-relation.test.ts`, "what a refused command said is read by no other".
- **Steps 4a and 4b's documents are one commit:** one body writes both.
- **The standing check is `src/testing/history-rule.ts`,** beside the two other setup checks, not `src/test-support/`: the Leave War's
  own test setup may not import from there.
- **Its rules, where the plan's wording was false for a right line** (each found by running it under the whole suite):
  rule 4, a line about an input of several is told where ANY of them is, so it asks that somebody it is about is that squadron's on each
  edge day, and that its own man is on one of them; rule 6, asked of one line a command and only of the week on screen, the only one the
  jump answers for, and not of an old filing kept as several records, which is headed by its count (D663); rule 8, two inputs that both
  stood before and stand after changed their own days, one deleted and another added are both said, and two halves each re-filed to a bid
  of its own are both explained; rules 9 and 10, a bid placed is no line, alone or beside what stands, and where nobody is signed in there
  is no one to name. A world in a test that never switched the history, or the Undo's telling, on has none to be held.
- **Not in the check:** how often the writer looks at the list and at the days (rule 7's second half). `state/history-cost.test.ts` counts it.
- **The teller reads an input's days by the one body every list asks** (`inputSpanIso`); it had a reading of its own.
- **His three answers of 23 Dec 26 are built.** D4417 (step 4b-2): the switch is gone, on for good; a bid's remark is read as a bid
  keeps it, its typed date included. D4418 (step 6b): `elogOwnLeaveOk`, for a person's own leave and bids alone, an admin's own too, on
  days still to come. D4419: the half is in the key of a words line and of the war's decision lines, so two half-day leaves refused in
  one press are two lines where the plan had one.
- **Condition 2 of 2.6 asks that EVERY step an Undo's line names is the step's own,** and condition 6 that the line says what an Undo's
  line says, word for word, with no other field: a line could name an earlier change that stands beside the one undone (the security read).
- **A second subject beside the one man: the input as a whole** (four blind reads, then a fresh Fable's design, 23 Dec 26; it
  replaces 2.3's "the people BEFORE and the people AFTER" and "a placeholder's line"). A line about a shared input, or one with ALL
  AVAIL in it, has no one man, and its row could not say so: each body put a man in for itself, and six faults came of it. Now the
  row says `all`, one body says who it is about (`aboutOf`: those in it before AND after the press), only a hand-over has two sides,
  the teller takes no squadron from its caller and never looks at the one on screen, and such a line leads to the input whoever is in
  it. On "Week" a line opens from the first day its input stands on. The standing check works out the same from the records alone
  (rules 2, 4 and 6), and asks older lines too.
- **Waits for his answer:** what a squadron reads when a leave no longer touches it and its remark changes in the same save. As built
  it reads both: that the leave left, and the new remark on the days it had.
- **The war's bid lines ask what a bid became too.** `warLines` still guessed, and told the second of two halves typed over by one whole
  day as deleted. The standing check has two rules more: a line about half a day says which (11), and no bid whose successor stands is told
  as deleted (12).
