# N1, the speed trial: the draft design — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**A DRAFT, on paper. Not read by anyone but its host, not approved, nothing built.** Written by a fresh Opus from the work order `D:/raptor-work/541/n1-brief.md`, for his D4305. Next: two readers, blind to each other, Astra (back 27 Dec) and a fresh Opus; then its two questions go to him, after his first sign-in only.

**The host's notes**
1. Checked against the code by the host: only C1, C2 and K1 may race; one action at a time a page; the table check takes text, choice and link columns only; `pageRows` is empty; a grouped save is for C3 and U2 only; 409 is read as "duplicate" and 412 as "stale". All as the design says. Its statements about Microsoft's pages are the designer's, not opened again by the host.
2. The marks of 0.1, 0.25 and 1 second are the designer's proposal, no ruling (its question 2). D4162 stands as it is: he is told before any build if saving or opening gets slower.
3. "Take nothing out that is already there" in section 2: the table file must be checked against all 14 tries of round 1 before the tables are made, because they are made once.
4. Hours are guesses of running time only.

---

# N1, the speed trial: design (on paper; nothing built or run)

## 0. The answer first

- **N1 can be built on the three practice tables already planned.** No fourth table. Two of them need a few more columns, listed in §2.
- **The number is the risky part, not the speed.** Without a safe number the versions way fails however fast it is, so the number runs first.
- **The database's ready-made number will probably fail** (my inference from Microsoft's pages, §4). N1 therefore tries two ways to make a safe one: a **queue row** and a **checked count**.
- **Running time is about 5 hours without the practice app, about 7 with it.** The least set is about 2½ hours. All are guesses.
- **A signed-in window can prove what the database does. It cannot prove that the app can send such a save.** Until that is shown, N1's best verdict is "the database can do it", and the draft count's gate stays shut.
- **Two questions for him** (§11): the direct-save permission, and how much extra wait is too much.

**Words used.**
- *Version*: a row saying how a record stood after one save.
- *Whole*: the version holds the whole record. *Boxes*: it holds only the changed boxes.
- *Bookmark*: the last save a person's screen had shown.
- *Group*: several writes sent as one, all or nothing. Microsoft calls it a change set.
- *B, C*: the two ordinary test accounts. *A*: the test admin.

## 1. The question and the pass mark

**Question.** If every save also keeps a version, numbered in the order saves land, does saving or opening a week get slower? Can the old versions be kept and cleared at a real size?

D4162 says he is told before any build if it would slow either. An extra row always costs something, so **he gets the figures whatever they are**. The marks below only say which word goes beside them. They are fixed before the first run, so nobody bends them afterwards.

| Part | Passes when | Reason |
|---|---|---|
| The number | Not one wrong order in any valid round of §4, and the test has first caught the way expected to fail | One wrong order hides a change from someone for good |
| One save | Added wait at most 0.1 s in the middle and 0.25 s in the slowest 1 in 20 | My proposal for "nobody could notice"; question 2 |
| Ten saves in one second | The slowest waits at most 1 s longer than the slowest without versions | One queue for the whole store is where a wait would show |
| Opening a week | Nothing added before the week shows, beyond the gap between two identical controls | The draft-count design reads no versions before the week draws |
| The count after the week shows | At most 1 s later | My reading; no ruling gives a figure |
| Exact rebuild | Every rebuilt day matches its expected fingerprint | A wrong rebuild gives a wrong count |
| Growth and clearing | Room per week measured; after clearing, every live bookmark still rebuilds exactly | D4161 rests on one shared record that can be kept |

**Verdicts:** *passes*, *slower, tell him*, *fails*, *not shown*. A noisy or incomplete run is *not shown*, never a pass.

**Whole or boxes.** The draft-count design prefers whole if its save time and growth pass. So: whole if it passes every mark at five weeks' size, else boxes if that passes, else N1 fails.

## 2. The practice tables

D3402 allows three tables at most, so versions go in the event table.

**The kit's table file and the kit were not read** (barred or private). This list is what N1 adds. Take nothing out that is already there. Before the kit runs, check the other 13 tries' needs against the file in the same pass. T1, for one, wants real date-only columns; N1 does not.

### `talon_day`: organisation-owned (as planned)

| Column | Kind | Used for |
|---|---|---|
| `talon_title` | text, 300 | A practice name. The committed code already uses it |
| `talon_contents` | long text, 1,048,576 characters | The live day, about 9.2 KB |
| `talon_count` | whole number | The checked count, on one special row only |
| `talon_stamp` | text, 40 | Written with a new value each time, to take the queue |

**One special row, "n1 queue", is the queue and the counter.** It sits here because ordinary accounts may change this table under `Talon basic`.

### `talon_item` and `talon_event`: user-owned, each linked to a day (as planned)

Both get the same columns.

| Column | Kind | Used for |
|---|---|---|
| `talon_title` | text, 300 | A practice name |
| `talon_contents` | long text, 1,048,576 | An input, a bookmark row, or a version (whole or boxes) |
| `talon_dayid` | link to a day | Fetching a week by its seven days |
| `talon_kind` | text, 40 | input, bookmark, filler, history, version-whole, version-boxes |
| `talon_record` | text, 100 | Which record the version is of |
| `talon_week` | text, 10 | The week's Monday as 2026-09-14. Text sorts correctly and avoids date kinds |
| `talon_actor` | text, 40 | The practice person, P01 to P61. Seeded rows are all created by A, so "created by" cannot say it |
| `talon_save` | text, 40 | One id shared by every row of one save |
| `talon_run` | text, 40 | Which N1 run made the row, for reading and removal |
| `talon_pos` | whole number | The number under the checked count |
| `talon_serial` | the database's own auto number, **only if the kit can make one** | A second number to judge. If the kit cannot, leave it out; N1 still stands |
| `talon_at` | text, 30 | The app's clock time, set wrong on purpose in some rows |
| `talon_digest` | text, 80 | The fingerprint of the record after the save |

**Why both tables get them.** Microsoft's same-table bulk save rolls back whole, and the app's library may be able to call it (a guess). If so, one save could keep the live record, the queue row and the version in `talon_item`. The columns must exist now for that to be tried later.

**The database's own columns used:** row id, version number, created by, created on.

**Three table facts to record, not assume:**
1. Whether change tracking came on. Microsoft says it cannot be switched off again. N1 does not need it, so leave it off.
2. Whether auditing is on. Plan v3 says the kit switches it on for everything, so every figure is "with auditing on".
3. Whether any index exists. The kit sets no unique keys, and I found no page saying a link column is indexed.

**A gap in today's code:** the table check (`limits-live.mjs`, the loop over `d.Attributes`) accepts only text, choice and link columns. Long text and whole numbers would stop as `TABLE_MISMATCH`.

**Role:** `Talon basic` for B and C. N1 needs: day read, change, link-to; item create, read, change, link; event create, read, delete, link. Results are labelled "under an approximation of the basic role".

## 3. The steps

**Data:** the busy week already sized and read by the draft-count job. It has 61 people, 300 schedule saves and 40 input saves a weekday, five tracked weeks. That is about 1,700 versions a week and 8,500 in all. No new week is invented.

**What a save is here.** Every arm uses the same kind of group.

| Arm | What the group holds |
|---|---|
| Plain 1 and Plain 2 (identical controls) | the live record changed + one history row |
| Whole | the same + a whole version |
| Boxes | the same + a boxes version |
| Whole numbered | the same as Whole + the number |
| Boxes numbered | the same as Boxes + the number |

"Numbered" uses the way that did best in step 1.

**Cancelling a slow hour.**
- One block holds all six arms, one after another.
- The order moves on one place each block, so every arm sits in every place equally often.
- Each arm is compared with the plain saves **in its own block**, never with another hour's.
- 30 blocks a sitting, two sittings at different times of day. The first five blocks of each are extra warm-ups and thrown away.
- If the two plain arms differ by more than 0.05 s in the middle, the sitting is void and run again.

**What is timed.** From the moment the save leaves to the moment the whole reply is in. Two timers: one in the page, one in the browser guard, which makes every request itself. The guard adds its own time, so **differences between arms are the result**. The plain totals are not the app's speed. All arms go one at a time, a second apart.

| Step | What is done | Repeats |
|---|---|---|
| 0. Checks | Tables as listed. One group saved; one group with a too-long title at its end refused whole. Room and row counts read. Nothing goes on if a group can half-land | 3 each |
| 1. The number | §4, on nearly empty tables | §4 |
| 2. Saves, empty | The six arms. Main kind: a flying time changed. Also an input moved, and a whole plan switched (the worst case for boxes) | main kind 60 an arm; the others 18 an arm |
| 3. Opening, empty | See below | 24 blocks |
| 4. Boxes at size | A seeds five weeks of boxes versions and 61 bookmark rows. Steps 2 (main kind) and 3 again | 30 and 24 blocks |
| 5. Whole at size | A seeds one week of whole versions, measures, then the other four weeks. Steps 2 (main kind) and 3 again | as step 4 |
| 6. Rebuild | §5 | 35 days, both shapes |
| 7. Peak | Ten saves released in one second, then twenty; plain against numbered, in turn. B and C send half each | 10 bursts each |
| 8. Clearing | §5, then steps 2 and 3 once more | 30 and 24 blocks |

**Opening a week.** Four arms in turn: plain, plain again, with boxes versions, with whole versions.
1. Read the seven days and the week's inputs. **The clock for "the week shows" stops here.**
2. Read my bookmark row, then ask which versions in this week came after it by someone else, without their contents.
3. Fetch only the contents needed. **The clock for "the count shows" stops here.**

Two bookmarks are tried: marked yesterday (about 340 versions behind) and never marked this week (about 1,700). The pages I read do not say a list can be filtered by the database's version number. If it is refused, that is a finding and `talon_pos` or `talon_serial` is used.

**Empty, full, cleared.** Step 8's figures are set beside step 2's. If cleared looks like empty and full does not, the rows caused it, not the hour.

**Every step ends** with a fresh read after reopening. The log is written to his PC as each step finishes.

## 4. Does the store number saves in the order they land?

**Why the ready-made number probably fails.** SQL Server's page calls a version number "active" while its save has not yet landed. It warns that a reader who trusts the newest number can miss changes still on their way. The auto-number page says the number is picked when a row is *started*. The conditional-operations page says never to read meaning into which version mark is greater. All this points to numbers given at the start. N1 must show it, not assume it.

**The ways**

| Way | How | Expected |
|---|---|---|
| **1. As it comes** | Each save writes its rows. The version number, and the auto number if made, are noted | Fails. **It is also the proof that the test can catch a wrong order** |
| **2. Queue row** | Just before its history and version rows, each group changes the one queue row. A second save must wait there until the first has landed. Its rows are written after that, so their numbers come later | Passes. A save waits but is never refused |
| **3. Checked count** | The app reads the count (say 41) and sends "make it 42, only if the queue row is unchanged", with 42 on its rows. If someone else landed first, the database refuses the whole group and the app tries again | Passes, on documented behaviour only. May refuse often at the peak |

In ways 2 and 3 the queue row comes near the end of the group, so it is held briefly. Every save takes it last, so two saves should not block each other for ever. Both the version number and the auto number are judged in way 2, from the same saves.

A server-side step could also do this. It is not tried: the tries' plan already marks such routes "works here, not allowed there".

### The overlapping saves

- **The long save, L:** a group with 200 changes to a filler row of its own, so it takes several seconds. The first trial sets the count so L lasts at least 5 s.
- **The short save, S:** an ordinary save of another day. It leaves 1 s after L.
- L and S come from B and C, and swap accounts every round.
- L's app clock is set 5 minutes fast in half the rounds, by the value written, not by changing the PC.

| Round | L's order inside its group | What must be seen |
|---|---|---|
| **a.** Way 1, 10 rounds | version row first, then the 200 changes | S lands first although L holds the lower number: **wrong order caught** |
| **b.** Ways 2 and 3, 10 each | the 200 changes first, then the queue row and version | L started first and lands last. L must hold the **higher** number |
| **c.** Ways 2 and 3, 10 each | queue row and version first, then the 200 changes | Way 2: S waits, lands second, holds the higher number. Way 3: S is refused, tries again, then the same |
| **d.** Ways 2 and 3, 5 each | as c, with a too-long title at the very end | L leaves nothing. No read ever showed it. S still lands |

### What counts as proof

**A landing is proved only by what a reader could see**, never by a send time, a reply time, a clock or the number itself.

1. S's reply is in. **Then** the account that sent S reads every version row of this run in one read, small enough for one page.
2. That read shows S and not L. **Then** L's reply comes in, and a new read shows both.
3. So S landed before L. Now compare the numbers.

For round c the mirror image is needed. S must have been sent while L was still running. S must have taken clearly longer than it does alone. No read may ever show S without L.

A round without this evidence is *not valid* and is repeated. It counts neither way.

**The rule applied to every read of the whole step, bursts included:** if a row appears later with a number at or below one already shown to a reader, the way **fails**. That is exactly the hidden change the draft count fears. Once is enough, after it is shown a second time.

**A way passes only if all of these hold:**
- way 1 was caught at least once. If never, the test may be blind, and ways 2 and 3 are "not shown";
- every valid round b, c and d is right;
- no late row below the line in the step 7 bursts, with A reading all the while (reading is not racing);
- no number is given twice, across all rows read afresh;
- all three windows are closed and opened again, one more save is made, and its number is higher than every earlier one.

**The bursts alone prove little.** With no fault in 300 saves, up to about 1 in 100 could still go wrong. The forced rounds and the reason behind the way carry the proof.

**The cost** is "numbered" minus "not numbered" in steps 2, 4 and 5, the burst waits, way 3's number of retries, and the extra time to open.

**Which way to take:** way 3 if its burst passes, because it rests only on documented behaviour and its number is an ordinary column. Else way 2 with the auto number. Else way 2 with the version number, and Microsoft's warning goes to the draft-count job with it.

**Still unproved after a pass:** any save that skips the queue row breaks the order. The app must have one single door for writing versions.

## 5. Growth, rebuild and clearing

**Growth**
- Count rows, and read the room for the table and for the log apart. Read before seeding, after boxes, after whole, after clearing.
- Microsoft says it works out storage about every 24 hours. So these readings come the next day and need no agent's hours. If a day is missing, only the calculated size is given, and labelled so.
- **Watch the log.** If auditing copies each whole version, clearing versions will not shrink it. By the known figures that is about 720 MB a year for one squadron (13.9 MB × 52), against about 21 MB for boxes. Whether it copies them is not known; this step shows it.

**Rebuild**
- Rebuild each of the 35 days at a bookmark, for both shapes. Compare with a fingerprint worked out beforehand on the PC by separate code.
- Include a day never marked, a day with 300 changes after the bookmark, and one with 1,500.
- **Whole-day copies are needed only if** the 1,500-change rebuild in boxes misses the 1 s mark. Whole versions never need them.

**Clearing**
- **Keep** every version after the oldest live bookmark, and the one at or just before it. Everything of a week more than two weeks past goes (D4198).
- **How:** groups of 100 deletes, by C. Microsoft's one-call bulk delete does not work on this kind of table. Its background bulk-delete job is not tried.
- **Check:** the right rows went and no others; all 61 bookmarks still rebuild exactly; a bookmark older than what was cleared gives **no number**, never a wrong one; the next save's number is still higher than all before.
- **While clearing runs,** B makes 20 ordinary saves, to see whether they wait.
- **A clash to report:** if the database is to stop ordinary people deleting versions (try P2's idea), an ordinary person's app cannot clear them either. Clearing would then need an admin or a flow.

## 6. What each way of running it leaves unproved

This does not choose. **Practice rows by direct instruction need his yes, not asked yet.**

| | Can answer | Leaves unproved |
|---|---|---|
| **A script on the PC, no sign-in** | Row sizes, the rebuild, the arithmetic, that the checks catch a planted wrong order | Everything about the real database |
| **A signed-in window** | The number, added time per save, opening, growth, clearing, the peak from two accounts | Whether the app can send a group that changes a live record and adds a version. What the app's reply carries. The player's own time. The iPhone |
| **The practice app on the PC** | All of that as the app really does it, **if** its library can send a group. None was found in the installed copy | If it cannot, N1's arms cannot run there at all, and we learn that but not whether the database is good enough. The iPhone |
| **The practice app on an iPhone** | Phone times for a save and an opening | The number and growth: the phone adds nothing to those |

- **Neither way proves** ten real people at once (two accounts stand in for ten), a full-size environment (Microsoft gives a trial one web server), or his workplace's network.
- **The app half that matters most is C3's question:** can the app make this save all or nothing? For N1 it must be asked with the queue row included. Routes to try there: a group; the same-table bulk save; a flow.
- **The iPhone matters for one open figure.** The app's own test left the whole shape's opening on a phone unsettled. Only a phone closes it.

## 7. The two halves

**Must be known to choose the draft count's design**
1. A safe number exists, by way 2 or way 3.
2. The added wait per save, numbered, for both shapes.
3. Nothing is added before a week shows, with the tables full.
4. An exact rebuild at a bookmark.
5. The app can send the save all or nothing (with C3).

If 1 fails in every way, stop N1 there. Comparison is not safe to build, he is told, and the other times no longer decide anything.

**Nice to have:** twenty a second; the two other kinds of save; saves during a clearing; growth of the log to the last megabyte; the second time of day; the bookmark row's own save time.

**Needed before the build, not for the choice:** clearing at full size.

## 8. Time

**Every figure is a guess of running time only.** Reading, building and waiting for him are not in it.

| Step | Hours |
|---|---|
| 0. Checks | ¼ |
| 1. The number | 1 |
| 2 and 3. Saves and opening, empty (two sittings) | ¾ |
| 4. Boxes at five weeks | ¾ |
| 5. Whole at one, then five weeks | 1 |
| 6. Rebuild | ¼ |
| 7. Peak | ½ |
| 8. Clearing and measuring again | ½ |
| **In all, without the app** | **5** |
| App half on the PC | 1½ |
| iPhone, his hands | ½ |
| **In all** | **7** |

The older 4-hour guess was made before the number question was added.

**The allowance.** 40,000 requests a day for each paid account, and each row in a group counts. Seeding is about 17,000 rows by A. B and C stay well under it. The other limit is 6,000 requests in five minutes per account. A "slow down" reply stops the step and is recorded; it is never timed as a save.

**Cut in this order:**
1. twenty a second;
2. the input and plan-switch saves;
3. the second sitting;
4. saves during clearing, then clearing at full size (keep 100 rows);
5. weeks two to five of whole versions. The whole shape can then not be chosen, only boxes or "not shown".

**Never cut:** way 1's rounds (they prove the test can see), the two plain controls, rounds b and c, the reopening.

**The least set, about 2½ hours:** steps 0 and 1; step 2's main save in one sitting; step 3; step 4; one week of step 5; six rebuilt days; the burst of ten. It answers §1 for boxes. For whole it gives only an early sign.

**The end date.** The environment ends about 7 Jan 27. Two days must stay free: one for the room figures, one for removal. So the last useful start is about 4 Jan unless he extends the trial, which he can do once in its last seven days if it is the standard kind.

## 9. Stops it relies on that are not built yet

**Commands switched off until designed** (`AWAITS_DESIGN`): `signin`, `signin-data`, `before-record`, `bind`, `observe`.

**Missing for N1, by where it goes**
- `limits-perms.mjs`: N1 in `tries`, and its role line in the permission table.
- `limits-tries.mjs`: N1's script and its place first. The order is taken from the permission table.
- `limits-acting.mjs`:
  - `raceRelease` lets only C1, C2 and K1 race;
  - one page can have only one action under way (`queues`), so a burst is impossible today;
  - `seed` knows only its three fixed sizes, and only `talon_item`;
  - `practiceCommand` allows the planned failure for C3 only;
  - `practiceReply` reads 412 as "stale", though Microsoft also uses 412 for a duplicate. Way 3 rests on this, so it must read the error's own code.
- `limits-shapes.mjs`: `checkCondition` allows only "whatever is there". Way 3 needs one exact version.
- `limits-guard.mjs`: `practice` allows a grouped save for C3 and U2 only.
- `limits-live.mjs`: the table check, as §2 says.
- `limits-lib.mjs`: `pageRows` is empty, so no page save can pass yet.

**New stops N1 needs**
1. A cap on rows, bytes and requests for each account, checked before each step.
2. A declared list for a whole block or burst, so the guard can match every group against it: table, row, exact version, order inside the group.
3. A stop at the first "slow down" reply.
4. For the window way: a route for practice rows with the same proofs as the two save reviews it would replace, and his yes.

**Before any row:** the first look done, the three tables made and their removal checked, the roles made, and the first milestone (both ordinary accounts, one save, one refusal, one wrong destination refused).

## 10. Tests that must fail first, and what the readers attack

**Failing tests, on a stand-in store, before any live run**
1. A store that numbers saves at the start: the check says **fail**.
2. A store that numbers them at landing: the check says **pass**.
3. A round where the saves did not overlap: *not valid*, not a pass.
4. Way 1 never caught: ways 2 and 3 read *not shown*.
5. One late row below the line, hidden among 300 good ones: caught.
6. The same number given twice: caught. A counter that restarts after reopening: caught.
7. A group that half-lands: step 0 stops everything.
8. A refusal for a duplicate, sent as 412: not counted as way 3's "someone landed first".
9. Way 3 after a lost reply: it reads first and never saves twice.
10. A slow hour laid over one stretch of blocks: the added time stays right. With all of one arm run first, it goes wrong.
11. The two plain arms far apart: the sitting is void.
12. A "slow down" reply or a missing time: never counted as a fast save.
13. A rebuild with one box wrong, or two changes swapped: the fingerprint refuses.
14. Clearing one version too many: caught by the oldest bookmark. A bookmark older than the clearing: no number.
15. A burst or a seed over the cap, a wrong account, or a row of another try: stopped, nothing sent.
16. A long-text and a whole-number column: the table check accepts the right kinds and refuses a wrong one.

**Reader 1 attacks the number.**
- Can a round look valid when L had really landed?
- Does changing the queue row really make the next save wait, or could the database merge or skip that change?
- Is the version number given when the row is written inside the group, or at some other moment?
- Can one read show part of a save?
- What can save without taking the queue row?

**Reader 2 attacks the times and the safety.**
- Is a plain save here a fair picture of tomorrow's save without versions?
- Do the guard's own time, the shared event table, or seeding by A bend any comparison?
- Are the marks in §1 kept whatever the result?
- Could any step write outside the practice rows, go over the allowance, or leave something the removal misses?
- Does the report claim for the app what only a window showed?

## 11. Questions only he can answer

**Question 1. May the agent save, change and delete made-up practice rows by sending instructions straight to the database, from his signed-in test windows, on his test account only?**
- *When:* after the first look is done, not before.
- *Example:* the agent saves a made-up Tuesday with a 07:40 take-off, changes it to 07:50, then deletes it. No practice app is involved.
- *Yes* lets the database half run without waiting for the practice app. *No* means N1 waits for the app, and may end "not tested" if time runs out.
- **Recommendation: yes.** His earlier yes covers only the roles, the Teams flow and the removal.

**Question 2. How much extra wait is too much?**
- *When it happens in real life:* a scheduler changes one take-off time, perhaps 300 times a day between all of them.
- *Example:* today the change is safely saved in, say, 0.4 of a second. With "new" it becomes 0.5.
- **Recommendation: up to a tenth of a second more for each change, and nothing more before a week appears.** Above that, the trial says "slower", and he decides whether to keep "new". He sees the real figures either way.

Not a question, only a reminder: extending the trial is his own click, from about 31 Dec.

## Pages

**Opened (Microsoft Learn), 23 Dec 26:** Perform conditional operations; Execute batch operations; Use change tracking; Service protection API limits; Requests limits and allocations; Bulk operation messages; Optimize performance for bulk operations; Optimistic concurrency; Database transactions; Autonumbering example; Create autonumber columns; Compose HTTP requests and handle errors; Execute messages in a single transaction; Work with data (request sizes); Cascading behaviour; About trial environments; Capacity-based storage (searched, not read whole); SQL Server's `rowversion` and `MIN_ACTIVE_ROWVERSION`; SQL Server's locking guide (first half, by summary).

**Not opened, from memory or inference:** that a person does not notice a tenth of a second; that the database reads and writes with SQL Server's usual cloud settings; that a list can be filtered by version number; everything about the app's library, taken from the brief.

---

# Apart: not settled, and not read

1. **Not settled:** whether the kit can make long-text, whole-number and auto-number columns. The first two are needed; the third is optional.
2. **Not settled:** whether changing the queue row makes the next save wait. It follows from Microsoft's locking pages; only step 1 shows it.
3. **Not settled:** whether the app can send a save all or nothing. This could close the versions way even if N1 passes.
4. **Not settled:** the trial's storage room, whether auditing copies long text, and whether any index exists.
5. **My own readings:** the 0.1, 0.25 and 1 second marks, the repeat counts and every hour. None is a ruling.
6. **D4161, D4162 and D4163** are not in the test branch's rulings files. I read their full rows on the draft-count branch.
7. **Not read:** the barred folders, the private part of plan v3, the kit, the practice table file, the installed app library.
8. **Read in part:** plan v3 (the sections you named, plus §4.4 and §5), the three code files, the draft-count design (§0 to part of §2, §3.2, §5) and its build plan (step 0, the gate).
9. **Done:** nothing changed, no test run, no sign-in, no helper started. One slow read-only search of mine was stopped.
