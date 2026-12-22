# The change history's words and reversals: the cause and the one design (fresh Fable 2, chat 530, 23 Dec 26)

**What is built, decided by the host (chat 530, 23 Dec 26).** This design replaces `2026-12-23-lw-round15-history-words-by-days-plan.md`, whose
build failed both blind reads. Opus builds it (D4340), in the order of section 5:

- **Now:** steps 0, 1, 2, 3, 4a, 5, 6a, 7 and 8; and of 4b the DOCUMENTS of a bid alone, which he ruled and saw drawn (D3247).
- **Waits for his answer and his look:** a bid's remark and "till" tick (question Q2, D1625); the list of words asked of a bid is the documents alone
  until then, and the expectations section 4 A turns over for a remark or a tick stay as they were.
- **Waits for his answer:** step 6b (question Q1). Until then a member's own change stays in the history of the squadron he may write in, the test
  that says so stays, and the promise is the smaller one of section 6.
- Filed: the guard rail for two leaves of set hours refused together, and the bell's own pairing (section 6).


Thinking level: extra, as the order set it. Branch of the trial: `claude/msq-530-fable-hist2`, cut from `295554461e`, nothing
committed, nothing pushed to a working branch (the test sends put their snapshots on the spare `tests/…` branches, as the
order has it). The trial: `D:/raptor-work/530/fable/history2-trial.diff`.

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

## 2. The one design

**The history of an absence has one subject: a man's hours on a run of days, and what they say.** Everything is made to speak
that, through five small bodies, each the only one of its kind. A finding above is impossible when no code path can speak anything else.

1. **One picture** (`Holding`, in `state/changelines.ts`). Every changed record, before and after the command, is read as
   holdings: whose, which kind, which RUN of days (first day, last day), which HOURS of each day, what it says, and what carries
   it (an input, or a bid). An input gives one holding a man; a bid one for its day. Hours are the war's own
   (`inputWindow`): a leave of set hours is 08:00 to 09:00, never "the morning". Days are runs, never a list.
2. **One follower** (`heirsOf`). Each old holding is asked what stands on its hours now, by run: where a Move took a day
   (the Move's own note, as today); the same record where it still holds these hours; with it, whatever CAME to these hours
   (a leave or a bid that did not hold them before; absences only); else the same record wherever it is now; else nothing.
   A bid: itself by its own id; gone, the leave that came to its hours when the war approved it. Old words against new words
   on each piece, and nothing guessed: where two things stand on the very same hours and one still says the old words,
   nothing changed there. `rivals` is gone.
3. **One teller** (`tellDays`, `homesOf`). EVERY line about an absence passes through it, not only the three words: added,
   deleted, dates, times, type, filed, OIL, CX and the rest. It is given runs of days and the people the line is about, and
   it alone cuts them by the squadron that is each man's on each day (at the days his squadron changes, asked once a change,
   not once a day). Two squadrons: two lines, the same words, each with its own runs.
4. **One reversal rule** (`logReversed`). An Undo or Redo is told on the runs its own step's lines named, in each squadron
   that step was told in, and on nothing else.
5. **One reader's answer** (`engine/lineinput.ts lineInputOn`). "Which input is this line about, on this day?": of the
   inputs the line names, the one that is there, holds the line's man and covers the day. Every reader asks it. And one
   answer to "is this line on this day?", `rowTouches`, which the week lookup now also asks.

**No walk over days, by construction.** A record's days are one run, first day and last. The only things done with runs are
to cross two, take one from another, join them, and ask the roster on which days inside a run a man's squadron changes
(`homeChangesOf`, one call a man). A record's hours are the same on every day it holds, so they are read from the record
once. A line stores one run as `date`–`end` and several as `runs` (a handful: one for each gap or squadron change), never
a day list. So an input that runs to 31 Dec 9999 costs what a three-day one costs, edited, cut, deleted or undone; and the
three walks that were in the file go: the failed fix's half-day picture, `logReversed`'s day-by-day span, and "which days
does an input cover" in the war's cross-lines. The last two were there before the failed fix. By elimination the
cross-lines walk is why the same test already took 7 s then: the test presses no Undo, the trial changed nothing else
on its path, and it now takes 0.3 s.

### The decisions asked for

**a. Should the press carry what it changed? No.** The writer reads the words itself, from the picture. The press carries only
what no picture can hold, and both exist already: where a day WENT (a Move's `noteLeaveMoved`) and WHY (`elogReason`).

- Why not: a door that forgets would write nothing, which is this file's oldest fault (its header: "ONE subscriber … no door
  can forget"). There are about twenty doors and more to come (the new day window, D4411).
- What made it look needed: H2 against the kept test. The probe settles it. Refusing two set-hour leaves of one morning leaves
  ONE bid holding one remark, typed or not. "Dentist" is gone from the record either way, so "Dentist → Bank" is true either
  way and is told either way. Only a press that carried its typed words could tell the two apart, and it would then say
  nothing in the case where the app dropped a remark with no one asking. That is the wrong way round.
- The cost for every door: nothing. A door that forgets a Move's note or a reason still gets true lines (the day told as
  left and as reached; no reason given).
- The second read advises accepting HO-2 as a gap; the first calls it high. Settled: it is told, by the hours picture, with
  no door involved. One kept test turns over (section 4).
- One fault upstream of the history is filed, not fixed here: that refusal drops the first leave's remark without a word
  (probed; whether its files go the same way was not probed, and his D4338 says no file is dropped without a word). The
  history line is now the only word. See section 6.
- His D4411 (a typed remark goes only onto the leave the button changed; not built yet) needs no change here when it is
  built: the writer reads what was stored. The kept tests that expect "all the days dragged" turn over then, by D4411.

**b. Bids: their words are told, all three.** A bid is a holding like any other.

- The documents: his D3247, in terms ("the same History line as a leave's"), filed as [DOC-ONE-BUTTON] and never built.
- The remark and the tick: the agent's reading of D263 with D3247, to be told to him. The reason is one of consistency he
  can see: the drag window types all three in one box, and a remark typed in the press that approves a bid would otherwise
  be told if the bid had been approved a moment earlier and hidden if not.
- A bid that stays a bid (saved alone, or refused) says it in the war's voice, the form D3247 was drawn with:
  **"Leave War · Ranger · LL 20 Jul · remarks"**, Trip → Family. Filed under his Leave War item, no input.
- A bid approved in the same press: the leave's own line, **"Ranger · LL 20 Jul · remarks"**, Trip → Family, beside
  "approved on the Leave War".
- A REFUSED bid: told while it stays (re-worded) and when it is approved. Replaced by new leave it has no heir: D4098's one
  line stands and no words line is written. A bid an input is filed over on the Inputs page likewise (D3044: "starts clean").
- A bid PLACED with words is no line, as today (D263: a new filing; "a member placing his own bid is not a line").
- If he says no to the remark and the tick: one line changes (the list of words asked of a bid becomes the documents alone).
- It adds lines to the Changes window, so he sees a picture before step 4b is built (D1625). Put to him as:

> **Q2. A bid is still waiting. Its remark or its "till" tick is changed. Should Changes list that, as it will list a
> changed file (your answer of 4 Dec)?**
> Example: Ranger (142's member) has a waiting bid for LL on 20 Jul with the remark "Trip". Saber (142's admin) drags the
> day, types "Family" and saves.
> **A (recommended):** Changes shows "Leave War · Ranger · LL 20 Jul · remarks: Trip → Family".
> **B:** Changes shows nothing for a waiting bid's remark or tick; only a changed file is listed.

**c. A line about several inputs stores:** the man (`sub`), the kind (`itype`), its runs of days (`date`–`end` for one run,
`runs` for several; `wruns` for the days it left), and in `iid` / `iids` only inputs that hold that man's days AFTER the
press, the first day's first. The input that held them before is named only if it is gone, or still his. An input he was
taken out of is never named (H1). No reader takes `iid` as "the line's input": it asks `lineInputOn(line, day)`.
`days` / `wdays` (a list) stay readable for lines already stored and for the war's decision lines, whose days are the
cells dragged. Nothing new writes a list.

**d. The dates' line and every Undo and Redo.** The dates' line, and every other line of an input's own, goes through the
teller: each squadron gets the same words on its own runs, reached and left. For an input of several people the teller is
given all of them, so each squadron is told on the days any of its men is in it (HO-1: 142 is told 15, 16 and 17 for Dusk,
149 is told 16 and 17 for Ranger). The plan's filed limit "an input shared by men of two squadrons is told in the first
man's history alone" is closed by this, not kept. An Undo or Redo: its step's own runs, per squadron. **On days no line
named: nothing.** A step that told nothing at all (a bid placed) keeps today's behaviour: the days of its records, in the
squadron in view. That one piece is left as today on purpose, see section 6.

**e. A member's own change that reaches days in his next squadron.** Today the line is filed only where its giver may write a
history, so all of it goes to his squadron of today. The narrowest safe way, as built in the trial:

- **A line rides the change it records.** A line may be filed in a squadron its giver holds no rights in when ALL of these
  hold, each checked by the save path itself and not taken on trust: the line is about one man's absence; the person who
  made the change is that man himself; that squadron is his on every day the line names; and the command now running has
  itself changed an absence of his covering those days, a change the save check has already let through. Asked in the
  two places that judge a line today (`elogUnitFor`, `elogWriteProblem`), and only where the present rule said no.
  Anyone else who may change a man's days in a squadron holds rights there already (the second read: 142's admin was
  refused the press itself).
- **An Undo's or Redo's line goes where a line of its own step was kept** (this page life's own record of it), whoever
  presses it and whenever (HO-3: after midnight). This half is needed under either answer: his D3461 has a change and its
  Undo meet in one list. It is the agent's reading, told to him, and built as its own step (6a).
- **What it opens, plainly:** Ranger, a member of 142 who is 149's from the 16th, changes his own leave of 15 to 17 Jul. A
  line saying so now appears in 149's history on the 16th and 17th, under his name, though he holds no rights in 149 yet.
  149's readers could already see that leave on their Inputs list (the second read tested it). He cannot write a line there
  about anyone else, about any day he is not 149's, or without a change of his own that was already allowed. The remark
  text in the line is text he was already allowed to type into the leave.
- **If it is not taken:** as today. His change is told in 142 on all three days and 149 hears nothing. The plan's promise
  then has to say so: "each squadron its own days, unless the person changing it holds rights in only one".
- **It needs his word** (it is a rule about who may write where). His question, in plain words:

> **Q. When a man changes his own leave that runs past the day he moves squadron, should his new squadron's history show it?**
> Example: Ranger (142's member) has leave 15 to 17 Jul. He is 149's from Thu 16 Jul. On the 14th he changes its remark from
> "Trip" to "Private".
> **A (recommended):** 142's history shows the change on the 15th, 149's on the 16th and 17th. The same as when an admin
> makes the change. If he presses Undo, each squadron shows the Undo on the same days.
> **B (as today):** 142's history shows it on all three days. 149's history shows nothing, though the 16th and 17th are 149's.
> Either way he can change only his own leave, and 149 can already see the leave itself on its Inputs page.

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
chats all night, so every test ran on GitHub's machines through `tests-send.mjs` (logs `D:/raptor-work/530/send-F2-*.txt`).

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

## 5. The build plan (Opus builds; risk HIGH: saved records, and one step on who may write where)

Each step: the failing test goes in first and is seen to fail for the reason named. Steps 1 to 5 and 7 need no word from
him. Step 4b needs his look at one picture first (D1625) and his answer to Q2. Step 6a is told to him. Step 6b needs his
answer to Q1.

| Step | What | Files | The failing test first |
|---|---|---|---|
| 0 | The tests in, all failing, in their homes. The standing check of step 7 installed in report-only form, so its count falls as the build goes | `src/state/changelines-words.test.ts`, `src/leavewar/words-by-days.test.ts`, new `src/state/history-readers.test.ts`, new `src/state/history-cost.test.ts`; from `zz-scratch-ha/proof.test.ts` (10), `zz-scratch-ho/c.test.ts` (9, with Q4b's assertion) and `zz-scratch-f2/trial.test.ts` (8) | All of them |
| 1 | The row keeps RUNS, and one reading of a line's days. `runs` / `wruns` on the row, its loader and `LineAt`; `lineRuns`; `rowTouches` knows runs; the week lookup asks `rowTouches` | `engine/editlog.ts`; `docs/data-schema.md`, `docs/handover-dataverse.md` (two more fields on a history line) | L1 (a week between two days holds no line); a line with runs read back after a reload |
| 2 | One reader's answer. `lineInputOn`, `lineNames`; every reader through them: the jump, the item's title and man in the Changes window, an input's own history and the gold dots, "To go out", the person window's deleted leave (its days from `lineRuns`, never first-to-last by hand) | new `engine/lineinput.ts`; `ui/changesjump.ts`, `ui/changesmodel.ts`, `ui/histbubble.ts`, `ui/pendlist.ts`, `ui/ChangesWindow.tsx`, `leavewar/ui/personleave.ts` | M1 (Friday's line opens Friday); a test that fails if any file but those two finds an input by a line's `iid` or reads `iids`, `days`, `runs` itself |
| 3 | The teller. Run helpers, `homesOf`, `tellDays`; every line of an input's own and the war's three decision lines through it; "is a day covered" asked of spans, not listed | `state/changelines.ts` | H5 (dates and words across a move); HO-1 with two men the roster has; the cost test for an edit and a cut of an open-ended input |
| 4a | The picture and the follower, for inputs. `Holding` by run and hours, `hoursOf`, `heirsOf`, `compare`, `tell`; `rivals`, `newcomersOf`, `daysOfSpan` and the half-day walk go | `state/changelines.ts` | H1, H2 and HO-2 (Dentist), the cost test for a delete; `sans-reread3-opus.test.ts` G1d back under its limit, unraised |
| 5 | Reversals on the step's own runs | `state/changelines.ts` (`logReversed`) | M2, HO-4, H5's Undo and Redo; the cost test for Undo and Redo |
| 4b | Bids as starting points (after his look at the picture of a bid's line) | `state/changelines.ts`; the oracles of the two test files | H3 (Save, Approve, Refuse); the nine kept expectations turned over in section 4 |
| 6a | An Undo's or Redo's line goes where its step's lines were kept, whoever presses it and whenever. Needed under either answer: his D3461 has the change and its Undo meet in one list, and today a man who has moved since leaves his old squadron's change standing with no Undo (HO-3). The agent's reading; it touches the write guard, so it is told to him and gets the security read | `engine/editlog.ts` (`elogUnitFor`), `state/perms.ts` (`elogWriteProblem`), `state/changelines.ts` (`logReversed` notes its line) | HO-3 (Undo after midnight); a forged Undo line is refused |
| 6b | A line rides the change it records (only on his answer A) | `engine/hooks.ts`, `engine/editlog.ts` (`elogUnitFor`), `state/perms.ts` (`elogRidesChange`, `elogWriteProblem`), `state/store.ts`; `docs/data-model.md` §11 | H4 (the member); a test that each check alone refuses: another man's line, a day he is not that squadron's, no change of his in the command, a line whose maker is not him |
| 7 | The standing check, from report-only to failing | new `src/test-support/history-rule.ts`, the tests' setup file; a table in `state/changelines.ts` | See "the next shape" below |
| 8 | The records: `docs/engine-rules.md` §The edit log (the subject, runs, the teller, the reversal rule, what a press may carry), `docs/ui-contracts.md` (readers ask `lineInputOn`), `docs/file-map.md`, the plan file (its "one rule for three fields" and its filed limits corrected), [DOC-ONE-BUTTON] (the history half of D3247 is built) | | |
| 9 | The walk, after the gates: Changes by person and by item on both squadrons across a move; a tap from a two-leave line; the phone's hint; a bid's line; Undo and Redo | | |

**Order:** 0, 1, 2, 3, 4a, 5, 6a, then 4b and 6b as his answers allow, 7, 8, 9. Steps 1 to 3 are safe to land before 4a:
each passes the kept tests as they stand.

**Risks**

1. More lines. A change across a move is two lines (one a squadron), and bids now write lines. Each squadron counts only its
   own, so the day's count and "New to you" should not double; `draft-count-after-undo` and `changesmodel` tests are the check.
2. The row's new fields. Lines already stored keep `days`; both are read. A branch built before this reads a `runs` line by
   its outer edge (a wider week, nothing lost). Demo data, so no migration.
3. Step 5 changes every Undo line that used to sit on a record's whole span. Any test that expected the wider days turns
   over; each must be named (D4303). In the trial none of the 77 test files run did.
4. `heirsOf` follows a record that came to the hours only for absences. A meeting is followed by its own record alone.
   If a door ever re-files a meeting under a new id, its words line is lost and the delete and add lines tell it. The
   standing check's rule 2 would say so.
5. Many inputs in one save. The teller asks each man's squadron changes once a line, and the follower looks through the
   lines written so far. The second read's measure, 300 meetings of 12 days in one save: 255 ms on the failed fix against
   209 ms before it (remark only), 643 against 420 (remark and dates), 377 against 194 (Undo). Not measured on the trial.
   Measure the same save at steps 3 and 5; nothing walks the 12 days now, so it should fall back toward the older figures.
6. Steps 6a and 6b are permissions. The trial's form of 6a checks an Undo's line by its shape (it names a step kept in
   that squadron), and a person at the browser's console could write a made-up "Undo" line that passes. The build should
   check it by identity: `logReversed` notes the exact line it is about to write, once, and the guard lets in only that
   line; and both lets require the line to name the signed-in person as its maker. This is untried.

**What the readers should attack**

- The hours: a leave across noon that counts as a half (D2968) against a bid's half; a medical's typed hours; a record
  that runs past midnight; two set-hours leaves made to overlap by an edit; a bid of one kind over a leave of another.
- A record re-filed under a new id without a Move's note (a shared leave's own part, the war's sync, an import).
- The teller where the person changing it has rights in one of two squadrons: one line, in his squadron, never two there.
- Reversal: a step folded into another, a step whose lines were all in the other squadron, Redo after Undo, Undo after
  sign-out, and a step that told nothing.
- Step 6: can anything but the man himself, about himself, on his own days, inside his own allowed change, put a line in
  another squadron; a line held and kept after its command ended; a forged Undo line.
- The readers: a line whose input is gone; a line of two inputs opened from the day of neither; an input's own history
  for the man who was taken out.
- Cost: an open-ended input shared by two men, one of whom moves; 300 inputs in one save.

**How the tests catch the next shape by themselves**

The four earlier returns and this one were each a door, or a state of the record, that nobody had listed. So no list:

- **Every door is whatever any test presses.** `history-rule.ts` is a second listener at the one place every command passes,
  switched on for every test file by the tests' setup file (as a missing day already throws in tests and never in the live
  app). After each command it checks the lines that command kept, from the command's own before and after. A new feature's
  own tests then test its history without knowing it.
- **What it checks, each a rule that needs no pairing of records, so it cannot share the writer's mistake:**
  1. Nothing false: a words line "X → Y" for a man and kind: on the first and last day of each of its runs, something of
     his said X before and something says Y now.
  2. Nothing lost: on each edge day of each changed record (its first and last day, and the day either side: a handful, never
     a walk), if what a man's kind says there differs before and after, and he holds the day both times, a line of this
     command names that field on that day.
  3. Once: no two lines of one command with the same man, field, old and new words and squadron share a day.
  4. The right squadron: a line's squadron is its man's, or one of its input's men's, on the first and last day of each run.
  5. Reversal: an Undo's or Redo's runs in each squadron are its step's lines' runs there.
  6. Readers: `lineInputOn(line, day)` holds the line's man and covers the day, for the first day of each run.
  7. Cost: no line stores more than 32 days or runs; and the writer's count of day-steps for a command stays under a fixed
     small number for each changed record (counted in tests only). This is the measured test that does not depend on a
     machine's speed.
- **Every state of the record comes from the code's own types.** The lot-drawn worlds of the two test files take their
  states from tables the compiler checks whole: a table keyed by the half-day type, one by the bid's states, the war's own
  list of leave codes, the writer's exported list of words, and the record collections (`LogicalCollection`): for each
  collection the writer must say "carries a man's days", "writes its own lines" or "none". A new state, a new word or a new
  kind of record does not compile until someone answers for it.
- **The speed test asked for:** in `history-cost.test.ts`, an input from 15 Jul to 31 Dec 9999 is re-worded, cut, deleted,
  and each undone and redone; the same presses on a three-day input run first in the same file, and the open-ended one may
  take no more than five times that plus a second. Rule 7 above holds it by count as well. `sans-reread3-opus.test.ts` keeps
  its 20 s limit, unraised.
- **At the build's end, the second read's breaks**, pointed at the new bodies (the follower ignores hours; ignores the
  Move's note; the teller asks the first day only; the first man only; reversal by the record's span; the reader takes the
  first input; a bid is no starting point): each must turn a test red, or a test is missing.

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
