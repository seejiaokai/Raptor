# N1, the speed trial: the design — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**Version 3, on paper. Both blind reads are done; not approved, nothing built.** Written by a fresh Opus for his D4305; read by a fresh Opus (version 1) and a fresh Fable (version 2), the Fable in Astra's place because Astra's allowance is used up until 27 Dec, so no read is owed (D3464). The reads: `raptor-port/docs/superpowers/briefs/2026-12-23-db-limits-n1-reads.md`. Next: its questions, put to him in two: `raptor-port/docs/superpowers/briefs/2026-12-23-db-limits-speed-trial-questions.md`; then the build order.

**The host's notes**
1. What it says about the code was checked by the host (the first draft's claims, T2 to T4 of the first read). What it says about Microsoft's pages is the designer's and the readers', not opened again by the host.
2. **He answered on 23 Dec 26, "1A, 2A":** straight to the database, several at once, with the safety stop changed for it (D4520); the marks of section 1 as they stand (D4521). He was told about 17,000 rows in all: the real total, timed saves and bursts included, is counted before the build, and he is told first if it is clearly more. Growth is measured on a plain save, so the report also shows him the whole difference between a save today and a save with the record at full size. D4162 stands as it is: he is told before any build if saving or opening gets slower.
3. The practice tables are made once: the table file must be checked against all 14 tries of round 1 first, and whether the kit can make an auto number is found out before the table step.
4. Question 3: answered by D4520.
5. Hours are guesses of running time only.
6. **The seeded saves carry no history row (settled by the host, 24 Dec 26; its next reader checks it).** So the trial is about 20,800 rows for the full set and 10,700 for the least, and he is told that before it is built (D4520). *Why it is enough:* the seed goes in one ordered group at a time, and each seeded save has exactly one numbered row, its version, so that row's number is the save's position and a bookmark can point at it. The rule of section 4 then reads: a save's position is the number of the row it writes last, for a timed save its history row, for a seeded save its version. *What it costs, to be said in the report:* with both shapes in, the event table holds 17,000 rows, as many as one shape with its history would; in the least set it holds 8,500, half of that, so the least set's growth figure is for a table half as long as the real one. If that figure is near a mark, the 8,500 history rows are added and it is measured again; he is told first, as the count then grows.

---

# N1, the speed trial: design (on paper; nothing built or run)
## 0. The answer first
- **N1 fits on the three practice tables already planned.** No fourth table. Only the event table needs many new columns (§2).
- **The number is the risky part, not the speed.** Without a safe number the versions way fails however fast it is, so the number runs first.
- **The database's ready-made number is probably unsafe** (my inference from Microsoft's pages, §4). N1 tries two ways to make a safe one: a **queue row** and a **checked count**.
- **Running time is about 4½ hours without the practice app and about 6½ with it.** The least set is about 2¾ hours. All are guesses.
- **A signed-in window can prove what the database does. It cannot prove that the app can send such a save.** Until that is shown, the draft count's gate stays shut.
- **Three questions for him** (§11): the direct-save permission, how much extra wait is too much, and a change to the safety stop.

**Words used.**
- *Version*: a row saying how a record stood after one save. *Whole*: it holds the whole record. *Boxes*: it holds only the changed boxes.
- *History row*: the line that says who changed what. Every save writes exactly one here. *Bookmark*: the last save a person's screen had shown.
- *Group*: several writes sent as one, all or nothing. Microsoft calls it a change set. *B, C*: the two ordinary test accounts. *A*: the test admin.
## 1. The question and the pass mark
**Question.** If every save also keeps a version, numbered in the order saves land, does saving or opening a week get slower? Can the old versions be kept and cleared at a real size?

D4162 says he is told before any build if it would slow either. An extra row always costs something, so **he gets the figures whatever they are**. The marks only say which word goes beside them. They are set by his answer to question 2 before step 2 runs, and not touched after.

| Part | Mark | Reason |
|---|---|---|
| The number | No wrong order in any valid round of §4 | One wrong order hides a change from someone for good |
| Rebuild | Every rebuilt day matches its expected fingerprint | A wrong rebuild gives a wrong count |
| All or nothing | No group ever half-lands | A change without its version is lost to the count |
| One save | Added wait at most 0.1 s in the middle, and 0.25 s at the slow end | My proposal for "nobody could notice"; question 2 |
| Ten saves in one second | The slowest waits at most 1 s longer than the slowest plain one | One queue for the whole store is where a wait would show |
| Growth | With the tables full, a plain save and the week's showing are each at most 0.1 s slower in the middle than with them empty | Versions must not slow what they do not touch |
| The count after the week shows | At most 1 s later | My reading; no ruling gives a figure |

**How the marks are worked out, fixed now**
- **The arm.** The marks judge the **numbered** arm. The unnumbered one is reported, to show what the number adds.
- **The clock.** The browser guard's own clock decides. It adds up the requests of one save, each from leaving the guard to the last byte back. The count's reading, refusals, retries and any wait before a retry are all inside. The guard's own checking time is left out, because the app has none; it is logged and shown beside each arm.
- **The middle.** In each block, take the arm's time less the average of that block's two plain saves. The mark judges the middle one of those differences.
- **The slow end.** The 4th slowest of an arm's 64 saves, less the 7th slowest of the 128 plain ones: the time about 1 save in 20 exceeds. A save that never got a good reply counts as the slowest.
- **A burst.** The slowest save of a numbered burst less the slowest of the plain burst just before it. The mark judges the middle of the ten bursts, and the worst is reported. **A burst counts only if the guard's log shows all its requests left before the first reply came back.**
- **Growth.** Every block of saves or openings starts with one control: a change to a row in the item table, which holds no versions. Growth is (plain less control) full, less (plain less control) empty. The cleared state is reported beside it and judges nothing.
- **Sittings are pooled,** but each must first be valid by itself. A sitting is void if its two plain arms differ by more than 0.05 s in the middle. It is run once more and both are reported. **A missing time** drops its whole block, and one block is added at the end. More than four, and the sitting is void.
- **A mark is *not shown*** if a sitting is void twice, if the plain arms differ at the slow end by more than 0.25 s, if an arm has fewer than 60 saves, or, for growth, if the control itself moved by more than 0.1 s.

**The verdict uses the plan's own words**

| Verdict | When | What follows |
|---|---|---|
| **Works with a named workaround** (the queue row, or the checked count) | Every mark is met. From a window only, add *"in the database; the app not tested"* | It goes to him with that mark before the draft count is built (D3402) |
| **The same, but slower** | The number, the rebuild and the groups are right, but neither shape meets every time mark | Both shapes' figures go to him. What happens next is his |
| **Not possible** | Only for the number (in both ways), the rebuild or a half-landed group | Comparison is not safe to build; he is told |
| **Not tested** | Void, unfinished, or a mark not shown. Named mark by mark | Never read as a pass |

"Works as today" cannot come out: Microsoft promises no landing order, so a workaround is always in it.

**Whole or boxes.** The draft-count design prefers whole if its save time and growth pass. So: whole if it meets every mark at five weeks' size, else boxes if boxes does. From a window alone the word for whole is *"whole, phone not tested"*, because its opening on a phone is still unsettled (§6).
## 2. The practice tables
D3402 allows three tables at most, so versions go in the event table.

**The kit's table file and the kit were not read** (barred or private). This list is what N1 needs. Take nothing out that is already there. Before the kit runs, check all 14 tries' needs against the file in one pass. T1, for one, wants real date-only columns; N1 does not.

| Table | Column | Kind | Used for |
|---|---|---|---|
| All three | `talon_title` | text, 300 | A practice name. N1's all start "n1 " and the run's number |
| All three | `talon_contents` | long text, 1,048,576 characters | The live day (about 9.2 KB), an input, a bookmark, or a version |
| Item, event | `talon_dayid` | link to a day | Fetching a week by its seven days. Every row has one |
| Item, event | `talon_kind` | text, 40 | Item: input, bookmark, filler, control. Event: history, version-whole, version-boxes, queue |
| Event | `talon_record` | text, 100 | Which record the version is of |
| Event | `talon_week` | text, 10 | The week's Monday as 2026-09-14, for clearing. Text sorts correctly and avoids date kinds |
| Event | `talon_actor` | text, 40 | The practice person, P01 to P61. A creates every seeded row, so "created by" cannot say it |
| Event | `talon_save` | text, 40 | One id shared by every row of one save |
| Event | `talon_pos` | whole number | The number under the checked count |
| Event | `talon_serial` | the database's auto number: a **text** column, 40, format `{SEQNUM:10}` and nothing else | The number under the queue row |
| Event | `talon_count` | whole number | The checked count, on the queue row only |
| Event | `talon_stamp` | text, 40 | On the queue row only. Written with a new value each time, to take the queue |
| Event | `talon_at` | text, 30 | The app's clock time, set wrong on purpose in some rows |
| Event | `talon_digest` | text, 80 | The fingerprint of the record after the save |

- **The day table is organisation-owned; the other two are user-owned** (as planned, and it cannot change later).
- **Can the kit make an auto number?** The table step must find out first. If not, the queue row has no number to use, and only the checked count is left.
- **The auto number sits on the event table only,** so the other tries' item rows never pay for it. It always has ten digits with zeros in front, so text order and number order agree.
- **One special event row, "n1 queue", is the queue and the counter.** It hangs on a day of its own that nothing else uses. **A later same-table trial needs nothing more.** Microsoft's same-table bulk save rolls back whole, and the app's library may be able to call it (a guess). The event table can hold the live record, the queue row and the versions together, so that trial runs there.
- **Fingerprints and ids are written in a form that is not hex.** The guard rightly stops any 32 hex characters it does not know (`cleanIds`). Do not loosen it.
- **The app picks the row id of every N1 row before sending.** A repeat is then refused by the database, and every row can be checked by its own id. Microsoft says its own ids perform best, so this small cost is inside every arm.

**Three table facts to record, not assume:** whether change tracking came on (it can never be switched off; N1 does not need it, so leave it off); whether auditing is on (plan v3 says the kit switches it on for everything, so every figure is "with auditing on"); whether any index exists (the kit sets no unique keys, and I found no page saying a link column has one).

**Role:** `Talon basic` for B and C. N1 needs: day read, change, link-to; item and event create, read, change, delete, link. Results are labelled "under an approximation of the basic role".
## 3. The steps
**Data:** the busy week already sized and read by the draft-count job. It has 61 people, 300 schedule saves and 40 input saves a weekday, five tracked weeks (two back, the loaded one, two ahead). That is about 1,700 versions a week and 8,500 in all, for each shape.

**Two sets of days.** The **35 tracked days** are seeded once and never changed, so they can be rebuilt. Every timed save uses one of **ten spare days** of equal size, each with an input of its own, in turn.

**What a save is here.** Every arm uses the same kind of group. "Numbered" uses the way chosen at the end of step 1.

| Arm | What the group holds, in order |
|---|---|
| Plain 1 and Plain 2 (identical controls) | the live record changed + its history row |
| Whole, or Boxes | the live record changed + its version + its history row |
| Whole numbered, or Boxes numbered | **the queue row changed** + the live record changed + its version + its history row |

**Cancelling a slow hour**
- One block holds the control, then each arm once, a second apart. An arm is compared only with the plain saves **of its own block**.
- The order of the arms is balanced: each sits in every place equally often, and follows every other arm equally often.
- A sitting is 32 blocks. Four extra warm-up blocks before it are thrown away. Two sittings make 64 saves an arm. They are at least an hour apart, with other steps between them.
- **Rows are checked after each block, never between timed saves.** The plain totals are not the app's speed; only differences count.

| Step | What is done | How much |
|---|---|---|
| 0. Checks | Tables and licences as listed. One group saved. One refused whole for a too-long title at its end. The real replies kept for a stale count, a repeated row id and a too-long title. A list filtered by the auto number. A group of 100 rows timed, for the seeding rate | 3 of each |
| 1. The number | §4, on nearly empty tables. **The way is chosen here** | §4 |
| 2. Plain saves, empty | The two plain arms: a flying time changed | 1 sitting |
| 3. Plain opening, empty | The week opened as below, plain only | 24 blocks |
| 4. Boxes at size | Five weeks of boxes versions seeded. Plain 1, Plain 2, Boxes, Boxes numbered. Then the opening: plain, plain again, with the count | 2 sittings; 24 blocks |
| 5. Whole at size | Five weeks of whole versions seeded beside them. The same with Whole | 2 sittings; 24 blocks |
| 6. Rebuild | §5 | 35 days, both shapes |
| 7. Peak at size | Bursts of ten, then of twenty, as in step 1, for the chosen way. Plain and numbered in turn | 10 each |
| 8. Clearing | §5. Then plain saves and openings once more. **Then every N1 row removed and counted at zero** | 1 sitting; 24 blocks |

**Seeding.** A sends ordered groups of 100 single creates, one group at a time. Never the one-call bulk create: its page promises no order inside the call. Then A reads the numbers back and checks that their order is the seed's order. **A mismatch voids the seeding, never the rebuild.** Only then are the 61 bookmark rows written, a set for each shape. For the checked count, the seed goes on from the count as it stands and leaves it at the last number.

Steps 4 and 5 also take 16 blocks each of an input moved and of a whole plan switched, which is the worst case for boxes. They are reported, not judged. **Every step ends** with a fresh read after reopening, and its log is written to his PC as it finishes. **If N1 stops early for any reason, the removal still runs** before G1, the next try.

**Opening a week**
1. Read the seven days and the week's inputs. **The clock for "the week shows" stops here.**
2. Read my bookmark row. Ask for every version in this week after it, and who made each, **my own included**: a later change of mine settles the box it touched (D4163).
3. Fetch only the contents needed. **The clock for "the count shows" stops here.**
- Two bookmarks are tried, 12 blocks each: marked yesterday (about 340 versions behind) and never marked this week (about 1,700).
- The count's time is reported as **"at least this long"**. The draft-count design already knows it must also ask about changes saved elsewhere, and that part waits for a rethink.

**Empty, full, cleared.** The plain arms run in all three states. Versions that slow everybody slow the plain arms too, and comparing arms inside one block would never see it. Boxes rows are still there in step 5, so growth for whole is "at most this much".
## 4. Does the store number saves in the order they land?
**Why the ready-made number is probably unsafe.** SQL Server's pages say the version number is given at each insert or update. They call it "active" until its save has landed, and warn that a reader who trusts the newest number can miss changes still on their way. The auto-number page says the number is picked when a row is *started*. So both seem to be given at the row, not at the landing. N1 must show it.

| Way | How | Expected |
|---|---|---|
| **1. As it comes** | Each save writes its rows. The version number and the auto number are noted | A wrong order |
| **2. Queue row** | Each group **first** changes the one queue row. A second save waits there until the first has landed, so its rows get later auto numbers | Right. A save waits; step 1 shows whether one is ever refused |
| **3. Checked count** | The app reads the count (say 41). Each group **first** makes it 42, "only if the queue row is unchanged", and writes 42 on its rows. If someone landed first, the whole group is refused and the app tries again | Right. May refuse often at the peak |

**Why the next save waits.** Microsoft's page on database transactions says a change locks its row until the whole group lands. For way 3, no page says that the check and the change are one step. Round c and the bursts show both.

**Why the queue row comes first**
- *If it came later, two saves could block each other for ever.* X changes Tuesday, then waits for the queue. Y holds the queue, then adds a version that hangs on Tuesday, and waits for X. The database would have to refuse one.
- *Coming first, nothing is held before it,* so two numbered saves cannot do that. The order holds too: every numbered row is written after the queue row, in either place.
- *The price:* the queue is held for the whole group, so all numbered saves in the store go one after another. Every numbered time includes this.
- That a new row's link waits for its day is my memory of SQL Server; the pages I opened do not say it. **Round g shows it live.** If no block appears, queue-first still stands. "The queue row could come later, to hold it shorter" then goes to the draft-count job as an untimed idea.

**A save's position.** In way 3 every row of a save carries the same number. In way 2 each row gets its own, so **the save's position is its history row's number**, which is written last. A bookmark is always a position. Then every row of a save already seen is at or below it, and every row of a later save is above it. Some test saves carry three versions to check this.

**Why the version number is never chosen,** though it is noted. Microsoft says to read no meaning into which one is greater. And any later touch gives a row a new, higher number. If an old version were re-owned, it would jump above every bookmark and read as new to everyone.

**The rule for an unclear or refused save, in both ways.** Never save again under new ids. First read the save's own history row by its id. There: it landed. Not there: send again with the same ids, in way 3 with the count read afresh. A repeat can never land twice, because its row id is already taken. After twenty tries, stop. This does not lean on the reply's code: Microsoft says the code is often empty, and gives a stale count and a duplicate the same 412. **The count is read before each way-3 save.** Remembering it from one's own last save would rarely help: with several people saving, someone else has usually saved since, and a stale count costs a refusal, a reading and a second sending. The reading and each refusal are also shown apart, so the draft-count job can reckon another habit.
### The overlapping saves
- **The long save, L:** a group with 200 changes to a filler row of its own, so it takes several seconds. The first trial sets the count so L lasts at least 5 s.
- **The short save, S:** an ordinary save, sent 1 s after L.
- **Except in round g, L's rows hang on a day that S never touches or links to.** Otherwise S could wait for that day and not for the queue.
- L and S come from B and C, and swap accounts every round. In half the rounds L's app time is written 5 minutes fast. The PC's clock is not touched.

| Round | L's order inside its group | What must be seen |
|---|---|---|
| **a.** Way 1, 4 rounds | its rows first, then the 200 changes. The app also writes the order of **sending** in `talon_pos`: 1 on L, 2 on S | S lands first. **The planted sending order must be caught as wrong** |
| **b.** Ways 2 and 3, 4 each | the 200 changes, then the queue row and its rows. The filler stands for a save that is slow to reach the queue | S lands first. *Way 2:* L lands last and holds the higher number. *Way 3:* L is refused whole and never shown; it tries again and lands with a higher number |
| **c.** Ways 2 and 3, 8 each | the real order: queue row, its rows, then the 200 changes | *Way 2:* S waits, lands second, holds the higher number. *Way 3:* S waits, is refused, tries again, then the same |
| **d.** Ways 2 and 3, 2 each | as c, with a too-long title at the very end | L leaves nothing and no read ever shows it. S still lands |
| **e.** Ways 2 and 3, 2 each | L alone, sent a **second time** with the same ids while the first is still running | Exactly one lands. The second is refused whole |
| **f.** Ways 2 and 3, 2 each | S alone. It lands, and the script throws the reply away. In way 3, also once with a refusal thrown away | The rule finds it by its id, or sends it again. One landing, one position, the next save above it |
| **g.** Way 2's queue row, 2 each way | L changes a day, then runs its 200 changes. S moves an input on **that same day**, with 200 changes of its own after its queue row. Once with L's queue row after its 200 changes, once with it first | *Later:* a block, one save refused, its real reply kept. *First:* both land |

**What each round is for**
- **a** proves the test can catch a wrong order. The planted order does that whatever the database does. If a's own number is wrong **and** b is right, the number is given at the row.
- **c, set beside a,** proves the queue. **b does not:** in way 2, L's numbered rows are written last anyway.
- **If way 1's own number is never wrong,** that is a finding to report. It voids nothing. Way 1 is still not chosen, because Microsoft's pages promise no such order. **Way 3 in b** also shows a cost to report: a long save can keep losing to short ones.
### What counts as proof
**A landing is proved only by what a reader could see,** never by a send time, a clock or the number itself.
1. S's reply is in. **Then** the account that sent S reads every version and history row of this run in one read, small enough for one page.
2. That read shows S and not L. **Then** L's reply comes in. The same account sends the same read again, and it shows both.
3. So S landed before L. Now compare the positions.

For rounds c and d, S must have been sent before L's reply, and answered after it. One read while L runs must show nothing of L. In c, no read may show S without L.

**A round is not valid if** its evidence is missing. In round c that includes S landing first with the lower number: L had not yet reached the queue, and the order is right. It counts neither way and is repeated, **three times at most**. If S cannot land while L runs even in round a, where there is no queue, step 1 ends *not tested: the store made S wait by itself*, and that is reported.

**The rule for every read of numbered saves, in every step:** if a row appears later with a number at or below a position already shown to a reader, the way **fails**. That is exactly the hidden change the draft count fears. Once is enough, after it is shown a second time. (Plain and unnumbered saves do not take the queue, so they are left out.)

**A way passes only if all of these hold:**
- the planted order was caught in round a. If not, nothing in step 1 is shown;
- every valid round b to f is right, and in g the queue-first saves both land;
- no late row at or below the line in the bursts, with A reading all the while (reading is not racing);
- no two different saves carry the same position, across all rows read afresh;
- all three windows are closed and opened again, one more save is made, and its position is higher than every earlier one.
### The bursts, and choosing the way
**A burst of ten** uses five spare days. On each, one account changes the day while the other moves an input on that same day. So the ordinary mix of saves that could block each other is in every burst. Ten bursts for each way, and ten plain ones, in turn. Any save the database refuses is counted and its reply kept.

Then choose, in this order:
1. **way 3**, if it is right and its burst meets the mark. Its number is an ordinary column of the app's own;
2. else **way 2 with the auto number**, if it is right.

If only way 3 is right and its burst misses the mark, it is still used for the later steps, and the verdict can only be *slower*. The choice is not changed later. If the chosen way misses the burst mark at full size in step 7, the verdict is *slower* too.

**The bursts alone prove little.** With no fault in 200 saves, about 1 in 70 could still go wrong. The forced rounds and the reason behind the way carry the proof. **Still unproved after a pass:** any save that skips the queue row breaks the order. The app must have one single door for writing versions.
## 5. Growth, rebuild and clearing
**Growth in room**
- Count rows, and read the room for the table and for the log apart, **twice**: before seeding, and the day after both shapes are in. A third reading, after clearing, only if a day is free. Microsoft works out storage about every 24 hours, so each later reading costs a day's wait but no work. Whole and boxes share a table, so they are told apart by the sizes already worked out.
- **Watch the log.** Clearing versions does not clear the audit log. Microsoft says the log cuts a large value to about 5 KB. So whole versions would add about 400 MB a year at most for one squadron, and boxes about 21 MB. The queue row adds one small log entry a save on top. The room reading shows the truth.

**Rebuild**
- Rebuild each of the 35 tracked days at a bookmark, for both shapes. Compare with a fingerprint worked out beforehand on the PC by separate code. Include a day never marked, one with 300 changes after the bookmark, and one with 1,500.
- **Whole-day copies are needed only if** the 1,500-change rebuild in boxes misses the 1 s mark. Whole versions never need them.

**Clearing, in three parts**
1. **By the calendar (D4198).** The trial pretends today is Monday 5 October 2026 in the made-up weeks, whose Mondays run from 31 August to 28 September. The first three weeks are then past their two weeks, so **their versions go: about 5,100 for each shape**. The versions of an input that reaches into week four stay. The exact list is worked out beforehand on the PC by separate code.
   - In the two weeks still tracked, keep every version after the oldest live bookmark, and **for each record** the one at or just before it. One of the 61 people never marked anything, so nothing there may go. That is the real rule at work, and worth reporting.
   - Check: exactly the listed rows went; every bookmark in weeks four and five still rebuilds exactly; weeks one to three give **no number**, never a wrong one; the next save's position is still the highest.
2. **All other versions go,** then the plain saves and openings of steps 2 and 3 are run again. This is the "cleared" state.
3. **Everything else N1 made goes,** and a fresh read counts it at zero. G1 takes the base times and must not start beside N1's rows.
- **How:** groups of 100 deletes, by C. Microsoft's one-call bulk delete does not work on this kind of table. Its background delete job is not tried. While part 1 runs, B makes 20 ordinary saves, to see whether they wait.
- **A clash to report:** if the database is to stop ordinary people changing or deleting versions (try P2's idea), an ordinary person's app cannot clear them, and the queue row could not sit in that table. Clearing would need an admin or a flow, and the queue row another table.
## 6. What each way of running it leaves unproved
This does not choose. **Practice rows by direct instruction need his yes, not asked yet.**

| | Can answer | Leaves unproved |
|---|---|---|
| **A script on the PC, no sign-in** | Row sizes, the rebuild, the arithmetic, that the checks catch a planted wrong order | Everything about the real database |
| **A signed-in window** | The number, added time per save, opening, growth, clearing, the peak from two accounts | Whether the app can send a group that changes a live record and adds a version. What the app's reply carries. The player's own time. The iPhone |
| **The practice app on the PC** | All of that as the app really does it, **if** its library can send a group. None was found in the installed copy | If it cannot, N1's arms cannot run there at all. We learn that, but not whether the database is good enough. The iPhone |
| **The practice app on an iPhone** | Phone times for a save and an opening | The number and growth: the phone adds nothing to those |

- **No way proves** ten real people at once (two accounts stand in for ten), the auto number across several web servers (Microsoft gives a trial only one), or his workplace's network.
- **The app half that matters most is C3's question:** can the app make this save all or nothing? For N1 it must be asked with the queue row included. Routes to try there: a group; the same-table bulk save; a flow.
- **The iPhone matters for one open figure.** The app's own test left the whole shape's opening on a phone unsettled. Only a phone closes it.
## 7. The two halves
**Must be known to choose the draft count's design**
1. A safe number exists, by way 2 or way 3.
2. The added wait per save, numbered, with the tables full.
3. The week still shows as fast with the tables full.
4. An exact rebuild at a bookmark.
5. The app can send the save all or nothing (with C3).

If 1 fails in both ways, N1 goes straight to its removal. He is told, and the other times no longer decide anything. **Nice to have:** twenty a second; the two other kinds of save; the cleared state's times; saves during a clearing; the third room reading. **Needed before the build, not for the choice:** clearing by the calendar.
## 8. Time
**Every figure is a guess of running time only.** Reading, building, the waits between sittings and waiting for him are not in it. The older 4-hour guess was made before the number question was added.

| Step | All, hours | Least set, hours |
|---|---|---|
| 0. Checks | ¼ | ¼ |
| 1. The number, and choosing the way | ¾ | ¾ |
| 2 and 3. Plain saves and opening, empty | ¼ | ¼ |
| 4. Boxes at five weeks, both sittings | ¾ | ¾ |
| 5. Whole at five weeks, both sittings | 1¼ | — |
| 6. Rebuild | ¼ | ¼ (six days, boxes) |
| 7. Peak at size | ¼ | ¼ (bursts of ten) |
| 8. Clearing, measuring again, removing all | ¾ | ¼ (removing only) |
| **In all, without the app** | **4½** | **2¾** |
| App half on the PC | 1½ | |
| iPhone, his hands | ½ | |
| **In all** | **6½** | |

**What the least set can earn.** It judges every mark for **boxes**, so it can end in any verdict of §1 for boxes. **Not tested in it:** whole versions, and clearing. So it can choose boxes, but never whole.

**Cut in this order:** twenty a second; the input and plan-switch saves; saves during clearing; the cleared state's times; step 5; clearing by the calendar. **Never cut:** the planted order in round a, the two plain arms and the control, rounds b, c and g, the reopening, both sittings of the shape being judged, the removal at the end.

**The allowance**
- Each row in a group counts. Microsoft's page gives 40,000 requests a day for a paid Power Apps licence for one person, 6,000 for a Microsoft 365 one, and no figure for a trial licence. **So step 0 records each account's licence first, and the days are planned on it.** Seeding is about 17,000 rows by A, half of it for the least set. Clearing is about the same by C, on another day. The long saves come to about 6,000 changes each for B and C.
- At 6,000 a day, seeding boxes alone takes two days, whole two more, and step 1 is split over two days. If L needs far more than 200 changes to last 5 s, count again before the run.
- Three more limits hold for each account in any five minutes: 6,000 requests, 20 minutes of the server's working time, and 52 requests at once. A "slow down" reply for any of them stops the step and is recorded. It is never timed as a save.

**The end date.** The environment ends about 7 Jan 27, or about 6 Feb 27 once he has extended it. Day one: steps 0 to 7. Then a day's wait for the room figure. Day two: step 8. Day three: spare.
- So the last useful start for N1 is about **3 Jan**, at 40,000 a day. That leaves no time for the other 13 tries, so N1 must start well before it, or he extends the trial. He can do that once, in its last seven days, if it is the standard kind.
## 9. Stops it relies on that are not built yet
**Commands switched off until designed** (`AWAITS_DESIGN`): `signin`, `signin-data`, `before-record`, `bind`, `observe`.

**Changes to the safety stop itself. These need his yes first (question 3), and all four readers read them before any use** (D4310). All are in `limits-guard.mjs`:
- `practice` lets a grouped save through for C3 and U2 only, and an app-picked row id for C2 only;
- `createGuard` allows one action at a time, so a burst or a second sending is impossible;
- after a save that creates rows, and before and after each change, it reads **the whole table** (`readAll`). With whole versions that is about 70 MB a time, between the timed saves. N1's rows must be checked by their own ids, after each block.

**Other code missing for N1**
- `limits-perms.mjs`: N1 in `tries`, and its role line in the permission table. `limits-tries.mjs`: N1's script and its place first; the order is taken from that table.
- `limits-acting.mjs`:
  - `pageData` writes only the title, contents, day link and owner, so none of the new columns can be sent. `practiceRecord` refuses a row read without its contents, or whose contents do not repeat the title;
  - every item and event row is hung on the one fixture day (`create`), against §4's rule;
  - `raceRelease` lets only C1, C2 and K1 race, and each page queues its actions one by one (`queues`);
  - `seed` knows only its three fixed sizes, and only `talon_item`. `practiceCommand` allows the planned failure for C3 only. `practiceReply` reads 412 as "stale" though Microsoft also uses it for a duplicate; N1 decides by reading instead (§4).
- `limits-shapes.mjs`: `checkCondition` allows only "whatever is there"; way 3 needs one exact version. The `lengths` read covers text columns only; long text needs its own reviewed read.
- `limits-live.mjs`: the table check (the loop over `d.Attributes`) accepts only text, choice and link columns. Long text and whole numbers stop as `TABLE_MISMATCH`. `limits-lib.mjs`: `pageRows` is empty, so no page save can pass yet.

**New stops N1 needs**
1. A cap on rows, bytes and requests for each account, checked before each step: at first 20,000 seeded rows and 120 MB.
2. A declared list for a whole block or burst. The guard matches every group against it: account, table, row id, exact version, order inside the group. Anything not on the list is refused unsent. A "slow down" reply stops the step.
3. For the window way: a route for practice rows with the same proofs as the two save reviews it would replace, and his yes (question 1).

**Before any row:** the small saving test done (D4535), the first look done, the three tables made and their removal checked, the roles made, and the first milestone (both ordinary accounts, one save, one refusal, one wrong destination refused). Plan v2 wanted G1's measured rate before any seeding; N1 runs first, so step 0 measures it.
## 10. Tests that must fail first, and what the readers attack
**Failing tests, on a stand-in store, before any live run**
1. A store that numbers saves at the start: the check says **fail**. One that numbers at landing: way 1 is reported as right, and ways 2 and 3 are still judged. The planted order uncaught: nothing in step 1 is shown.
2. A round where the saves did not overlap, or where S reached the queue first in round c: *not valid*. A fourth repeat: refused, and step 1 ends with its reason.
3. One late row at or below the line, hidden among 200 good ones: caught. An unnumbered save beside it: no false alarm.
4. Two saves with one position: caught. One save whose rows share a number: not a fault. A counter that restarts after reopening: caught. A bookmark at a save's position: none of that save's rows read as new, and every row of the next one does.
5. A store that blocks two saves on one day: with the queue row later, one is refused and sent again; with it first, neither is.
6. A group that half-lands: step 0 stops everything. A save sent twice, a reply thrown away, or a refusal with an empty code: one landing, never a second under a new number.
7. Way 3's reading and retries left out of its clock, or the guard's own checking left in: the test fails.
8. A slow hour laid over one stretch of blocks: the added time stays right. An arm that always follows the biggest save: the order check refuses.
9. A burst whose requests did not all leave before the first reply: it does not count. Plain arms too far apart, a sitting void twice, or fewer than 60 saves: *not shown*. A "slow down" reply or a missing time: never counted as a fast save.
10. A full table that slows every arm alike: the growth mark catches it. A slow day that slows the control as well: it does not.
11. A seed whose numbers come back in another order: the seeding is void, and no rebuild runs. A rebuild with one box wrong, or two changes swapped: the fingerprint refuses. A timed save on a tracked day: refused.
12. Clearing one version too many, or none at all: caught. A week already cleared: no number. One of N1's rows left at the end, or an early stop with no removal: not done.
13. A burst or a seed over the cap, a wrong account, a row not on the list, a row of another try, or a hex fingerprint: stopped, nothing sent.
14. Long-text, whole-number and auto-number columns: the table check accepts the right kinds and refuses a wrong one.

**Reader 1 attacks the number.** Can a round look valid when L had really landed? Does changing the queue row really make the next save wait, or could the database merge or skip that change? Is a save's position safe with several versions, and with the history row last? Can anything still block for ever with the queue row first? What can save without taking the queue row?

**Reader 2 attacks the times and the safety.** Is a plain save here a fair picture of tomorrow's save without versions? Do the shared event table, the app-picked ids or seeding by A bend any comparison? Can any mark in §1 pass when a person would feel the wait? Could any step write outside the practice rows, go over the allowance, or leave something behind? Does the report claim for the app what only a window showed?
## 11. Questions only he can answer
**Question 1. May the agent save, change and delete made-up practice rows by sending instructions straight to the database, from his signed-in test windows, on his test account only?**
- *When:* after the first look is done, not before.
- *Example:* the agent saves a made-up Tuesday with a 07:40 take-off, changes it to 07:50, then deletes it. No practice app is involved.
- *Yes* lets the database half run without waiting for the practice app. *No* means N1 waits for the app, and may end "not tested" if time runs out.
- **Recommendation: yes.** His earlier yes covers only the roles, the Teams flow and the removal.

**Question 2. How much extra wait is too much for "new"?**
- *When it happens in real life:* a scheduler changes one take-off time, perhaps 300 times a day between all of them. Or he opens next week's schedule.
- *Example:* today the change is safely saved in, say, 0.4 of a second. With "new" it becomes 0.5.
- **Recommendation, all four together:**
  - each change: up to a tenth of a second more;
  - about 1 change in 20: up to a quarter of a second more;
  - ten people saving in the same second: the last one waits up to one second more;
  - opening a week: it shows at most a tenth of a second later, and the "new" number may follow up to a second after.
- Above any of these the trial says "slower", and he decides whether to keep "new". He sees the real figures either way.

**Question 3. May the safety stop be changed so that this trial can send a listed set of practice saves together?**
- *When:* after the first look is done, and before any made-up row is saved for this trial.
- *Example:* the trial sends ten made-up saves in the same second, as ten busy schedulers might. Today the stop lets through one practice save at a time, and saves made of several parts only for two other tries. It would hold these back.
- *What changes:* the stop is given a written list of made-up saves beforehand. It lets through exactly those, several at once, and checks each saved row afterwards.
- *What stays forbidden:* anything not on the list, any other account, any table but the three practice ones, the hosting trial's app, and his work account. *Who checks it first:* all four readers read the change before it is used.
- *No* means the trial cannot show what happens when people save at the same time, so the "new" count could not be cleared for building.
- **Recommendation: yes.** His earlier yes to changing the stop was for one earlier job and is used up.

Not a question, only a reminder: extending the trial is his own click, from about 31 Dec.
## 12. Pages
**Opened (Microsoft Learn), 23 Dec 26:** Perform conditional operations; Create a table row; Execute batch operations; Execute messages in a single transaction; Use change tracking; Service protection API limits; Requests limits and allocations; Bulk operation messages; Optimize performance for bulk operations; Optimistic concurrency; Database transactions; Concurrency issues; Autonumbering example; Create autonumber columns; Compose HTTP requests and handle errors; Work with data (request sizes); Cascading behaviour; Manage Dataverse auditing; About trial environments; Capacity-based storage (searched, not read whole); SQL Server's `rowversion` and `MIN_ACTIVE_ROWVERSION`; SQL Server's locking guide (first half, by summary).

**Not opened, from memory or inference:** that a person does not notice a tenth of a second; that the database reads and writes with SQL Server's usual cloud settings, so a read does not wait behind an unfinished save (if it does, round a shows it at once); that a new row's link waits for its day until the other save lands (round g); that a repeated row id is refused as Microsoft's error page suggests, and that a list can be filtered by the auto number (step 0); everything about the app's library, taken from the brief.
