# N1, the speed trial: the draft design — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

**A DRAFT, on paper, version 2. Not approved, nothing built.** Written by a fresh Opus from the work order `D:/raptor-work/541/n1-brief.md`, for his D4305. Next: Astra reads it blind (back 27 Dec; brief: `D:/raptor-work/541/n1-read-brief.md`, which points at `n1-design.md` beside it, the same text as below); then its two questions go to him, after his first sign-in only.

**The host's notes** (version 2 is the text below)
1. Checked against the code by the host: only C1, C2 and K1 may race; one action at a time a page; the table check takes text, choice and link columns only; `pageRows` is empty; a grouped save is for C3 and U2 only; 409 is read as "duplicate" and 412 as "stale". All as the design says. Its statements about Microsoft's pages are the designer's, not opened again by the host.
2. The marks of 0.1, 0.25 and 1 second are the designer's proposal, no ruling (its question 2). D4162 stands as it is: he is told before any build if saving or opening gets slower.
3. "Take nothing out that is already there" in section 2: the table file must be checked against all 14 tries of round 1 before the tables are made, because they are made once.
4. Hours are guesses of running time only.

---

# N1, the speed trial: design (on paper; nothing built or run)
## 0. The answer first
- **N1 fits on the three practice tables already planned.** No fourth table. They need a few more columns, listed in §2.
- **The number is the risky part, not the speed.** Without a safe number the versions way fails however fast it is, so the number runs first.
- **The database's ready-made number is probably unsafe** (my inference from Microsoft's pages, §4). N1 therefore tries two ways to make a safe one: a **queue row** and a **checked count**.
- **Running time is about 4¾ hours without the practice app and about 6¾ with it.** The least set is about 2½ hours. All are guesses.
- **A signed-in window can prove what the database does. It cannot prove that the app can send such a save.** Until that is shown, the best verdict is *the database can do it; the app not shown*, and the draft count's gate stays shut.
- **Two questions for him** (§11): the direct-save permission, and how much extra wait is too much.

**Words used.**
- *Version*: a row saying how a record stood after one save. *Whole*: it holds the whole record. *Boxes*: it holds only the changed boxes.
- *History row*: the line that says who changed what. Every save writes exactly one here. *Bookmark*: the last save a person's screen had shown.
- *Group*: several writes sent as one, all or nothing. Microsoft calls it a change set. *B, C*: the two ordinary test accounts. *A*: the test admin.
## 1. The question and the pass mark
**Question.** If every save also keeps a version, numbered in the order saves land, does saving or opening a week get slower? Can the old versions be kept and cleared at a real size?

D4162 says he is told before any build if it would slow either. An extra row always costs something, so **he gets the figures whatever they are**. The marks only say which word goes beside them.

| Part | Mark | Reason |
|---|---|---|
| The number | No wrong order in any valid round of §4 | One wrong order hides a change from someone for good |
| Rebuild | Every rebuilt day matches its expected fingerprint, before and after clearing | A wrong rebuild gives a wrong count |
| All or nothing | No group ever half-lands | A change without its version is lost to the count |
| One save | Added wait at most 0.1 s in the middle, and 0.25 s at the slow end | My proposal for "nobody could notice"; question 2 |
| Ten saves in one second | The slowest waits at most 1 s longer than the slowest plain one | One queue for the whole store is where a wait would show |
| Growth | With the tables full, a plain save and the week's showing are each at most 0.1 s slower in the middle than with them empty | Versions must not slow what they do not touch |
| The count after the week shows | At most 1 s later | My reading; no ruling gives a figure |

**How the marks are worked out, fixed now**
- **The clock.** The browser guard's own clock decides. It runs from the first request a save needs to the last byte of its final good reply. For the checked count that takes in reading the count, every refusal and every retry. The page's own timer is noted beside it and decides nothing.
- **The middle.** In each block, take the arm's time less the average of that block's two plain saves. The mark judges the middle one of those differences. Sittings are pooled, but each must first be valid by itself.
- **The slow end.** The time only 1 save in 20 exceeds, for the arm, less the same figure for all the plain saves together.
- **A sitting is void** if its two plain arms differ by more than 0.05 s in the middle. It is run once more and both are reported. Void again: *not shown*.
- **The slow end is *not shown*** if the two plain arms differ there by more than 0.25 s, or if an arm has fewer than 60 saves.
- **Growth** compares full with the average of empty and cleared. If empty and cleared differ by more than 0.1 s, it is *not shown*.

**The verdicts**
- **Passes:** every mark is met, and the app is shown to send the save all or nothing (§6).
- **The database can do it; the app not shown:** every mark is met from a window only.
- **Slower, tell him:** the number, the rebuild and the groups are right, but neither shape meets every time mark. Both shapes' figures go to him. What happens next is his.
- **Fails:** only on the number, the rebuild or a half-landed group. **Not shown:** the run was void or not finished. Never a pass.

**Whole or boxes.** The draft-count design prefers whole if its save time and growth pass. So: whole if it meets every mark at five weeks' size, else boxes if boxes does.
## 2. The practice tables
D3402 allows three tables at most, so versions go in the event table.

**The kit's table file and the kit were not read** (barred or private). This list is what N1 adds. Take nothing out that is already there. Before the kit runs, check all 14 tries' needs against the file in one pass. T1, for one, wants real date-only columns; N1 does not.
### `talon_day`: organisation-owned (as planned)
| Column | Kind | Used for |
|---|---|---|
| `talon_title` | text, 300 | A practice name. N1's all start "n1 " and the run's number |
| `talon_contents` | long text, 1,048,576 characters | The live day, about 9.2 KB |
| `talon_count` | whole number | The checked count, on one special row only |
| `talon_stamp` | text, 40 | Written with a new value each time, to take the queue |

**One special row, "n1 queue", is the queue and the counter.** It sits here because ordinary accounts may change this table under `Talon basic`.
### `talon_item` and `talon_event`: user-owned, each linked to a day (as planned)
Both get the same columns.

| Column | Kind | Used for |
|---|---|---|
| `talon_title` | text, 300 | A practice name, starting as above |
| `talon_contents` | long text, 1,048,576 | An input, a bookmark row, or a version (whole or boxes) |
| `talon_dayid` | link to a day | Fetching a week by its seven days. Every row has one, bookmarks and fillers too |
| `talon_kind` | text, 40 | input, bookmark, filler, history, version-whole, version-boxes |
| `talon_record` | text, 100 | Which record the version is of |
| `talon_week` | text, 10 | The week's Monday as 2026-09-14, for clearing. Text sorts correctly and avoids date kinds |
| `talon_actor` | text, 40 | The practice person, P01 to P61. A creates every seeded row, so "created by" cannot say it |
| `talon_save` | text, 40 | One id shared by every row of one save |
| `talon_pos` | whole number | The number under the checked count |
| `talon_serial` | the database's auto number: a **text** column, 40, format `{SEQNUM:10}` and nothing else. **Only if the kit can make one** | A second number to judge. Without it N1 still stands |
| `talon_at` | text, 30 | The app's clock time, set wrong on purpose in some rows |
| `talon_digest` | text, 80 | The fingerprint of the record after the save |

**Rules for filling them**
- **The auto number is compared as a number, never as text.** By default it starts at 1000, and N1's rows pass 10,000. Each table runs its own count, so numbers are compared inside one table only.
- **Fingerprints and ids are written in a form that is not hex.** The guard rightly stops any 32 hex characters it does not know (`cleanIds`). Do not loosen it.
- **The app picks the row id of every N1 row before sending.** A repeat is then refused by the database, and every row can be checked by its own id. Microsoft says its own ids perform best, so this small cost is inside every arm.

**Why both tables get the columns.** Microsoft's same-table bulk save rolls back whole, and the app's library may be able to call it (a guess). If so, one save could keep the live record, the queue row and the version all in `talon_item`. The columns must exist now for that to be tried later.

**Three table facts to record, not assume:** whether change tracking came on (it can never be switched off; N1 does not need it, so leave it off); whether auditing is on (plan v3 says the kit switches it on for everything, so every figure is "with auditing on"); whether any index exists (the kit sets no unique keys, and I found no page saying a link column has one).

**Role:** `Talon basic` for B and C. N1 needs: day read, change, link-to; item create, read, change, delete, link; event create, read, delete, link. Results are labelled "under an approximation of the basic role".
## 3. The steps
**Data:** the busy week already sized and read by the draft-count job. It has 61 people, 300 schedule saves and 40 input saves a weekday, five tracked weeks (two back, the loaded one, two ahead). That is about 1,700 versions a week and 8,500 in all, for each shape.

**What a save is here.** Every arm uses the same kind of group. "Numbered" uses the way chosen at the end of step 1.

| Arm | What the group holds, in order |
|---|---|
| Plain 1 and Plain 2 (identical controls) | the live record changed + its history row |
| Whole, or Boxes | the live record changed + its version + its history row |
| Whole numbered, or Boxes numbered | the live record changed + the queue row changed + its version + its history row |

**Cancelling a slow hour**
- One block holds each arm once, a second apart, one at a time. An arm is compared only with the plain saves **of its own block**.
- The order inside the blocks is balanced: every arm sits in every place equally often, and follows every other arm equally often.
- A sitting is 32 blocks. Four extra warm-up blocks before it are thrown away. Two sittings make 64 saves an arm. They are at least an hour apart, with other steps between them.
- The guard adds its own time to every request, so **differences between arms are the result**. The plain totals are not the app's speed.
- **Rows are checked after each block, never between timed saves.**

| Step | What is done | How much |
|---|---|---|
| 0. Checks | Tables as listed. One group saved. One refused whole for a too-long title at its end. The real replies kept for a stale count, a repeated row id and a too-long title. Rows counted | 3 of each |
| 1. The number | §4, on nearly empty tables. **The way is chosen here** | §4 |
| 2. Plain saves, empty | The two plain arms: a flying time changed | 1 sitting |
| 3. Plain opening, empty | The week opened as below, plain only | 24 blocks |
| 4. Boxes at size | A seeds five weeks of boxes versions and 61 bookmark rows. Plain 1, Plain 2, Boxes, Boxes numbered. Then the opening: plain, plain again, with the count | 2 sittings; 24 blocks |
| 5. Whole at size | A seeds five weeks of whole versions beside them. The same with Whole | 2 sittings; 24 blocks |
| 6. Rebuild | §5 | 35 days, both shapes |
| 7. Peak at size | Ten saves released in one second, then twenty. Plain against numbered in turn, each save on a different day | 10 bursts each |
| 8. Clearing | §5. Then plain saves and plain openings once more. **Then every N1 row removed and counted at zero** | 1 sitting; 24 blocks |

Steps 4 and 5 also take 16 blocks each of an input moved and of a whole plan switched, which is the worst case for boxes. They are reported, not judged. **Every step ends** with a fresh read after reopening, and its log is written to his PC as it finishes.

**Opening a week**
1. Read the seven days and the week's inputs. **The clock for "the week shows" stops here.**
2. Read my bookmark row. Ask for every version in this week after it, and who made each, **my own included**: a later change of mine settles the box it touched (D4163).
3. Fetch only the contents needed. **The clock for "the count shows" stops here.**
- Two bookmarks are tried, 12 blocks each: marked yesterday (about 340 versions behind) and never marked this week (about 1,700).
- The count's time is reported as **"at least this long"**. The draft-count design already knows it must also ask about changes saved elsewhere, and that part waits for a rethink.
- No page I opened says a list can be filtered by the database's version number. If it is refused, that is a finding, and the other number is used.

**Empty, full, cleared.** The plain arms run in all three states. This is what shows growth: versions that slow everybody slow the plain arms too, and comparing arms inside one block would never see it. Boxes rows are still there in step 5, so growth for whole is "at most this much".
## 4. Does the store number saves in the order they land?
**Why the ready-made number is probably unsafe.** SQL Server's pages say the version number is given at each insert or update. They call it "active" until its save has landed, and warn that a reader who trusts the newest number can miss changes still on their way. The auto-number page says the number is picked when a row is *started*. The conditional-operations page says never to read meaning into which version mark is greater. So the number seems to be given at the row, not at the landing. N1 must show it.

| Way | How | Expected |
|---|---|---|
| **1. As it comes** | Each save writes its rows. The version number, and the auto number if made, are noted | A wrong order |
| **2. Queue row** | Just before its version and history rows, each group changes the one queue row. A second save waits there until the first has landed, so its rows get later numbers | Right. A save waits but is never refused |
| **3. Checked count** | The app reads the count (say 41) and sends "make it 42, only if the queue row is unchanged", with 42 on its rows. If someone landed first, the whole group is refused and the app tries again | Right, on documented behaviour only. May refuse often at the peak |

- **Why the next save waits:** Microsoft's page on database transactions says a change locks its row until the whole group lands. Step 1 confirms it.
- The queue row comes near the end of the group, so it is held briefly. Every save takes it last, so two saves should not block each other for ever. In way 2 both the version number and the auto number are judged, from the same saves.
- **A save's position.** In way 3 every row of a save carries the same number. In way 2 each row gets its own, so **the save's position is its history row's number**, which is written last. A bookmark is always a position. Then every row of a save already seen is at or below it, and every row of a later save is above it. Some test saves carry three versions to check this.
- A server-side step could also do this. It is not tried: the tries' plan already marks such routes "works here, not allowed there".

**The rule for an unclear or refused save, in both ways.** Never save again under new ids. First read the save's own history row by its id. There: it landed. Not there: send again with the same ids, in way 3 with the count read afresh. A repeat can never land twice, because its row id is already taken. After twenty tries, stop. This does not lean on the reply's code: Microsoft says the code is often empty, and gives a stale count and a duplicate the same 412.
### The overlapping saves
- **The long save, L:** a group with 200 changes to a filler row of its own, so it takes several seconds. The first trial sets the count so L lasts at least 5 s.
- **The short save, S:** an ordinary save, sent 1 s after L.
- **L's filler, version and history rows hang on a day that S never touches or links to.** Otherwise S could wait for that day and not for the queue.
- L and S come from B and C, and swap accounts every round. In half the rounds L's app time is written 5 minutes fast. The PC's clock is not touched.

| Round | L's order inside its group | What must be seen |
|---|---|---|
| **a.** Way 1, 6 rounds | version and history first, then the 200 changes. The app also writes the order of **sending** in `talon_pos`: 1 on L, 2 on S | S lands first. **The planted sending order must be caught as wrong** |
| **b.** Ways 2 and 3, 6 each | the 200 changes first, then the queue row and its rows | S lands first. *Way 2:* L lands last and holds the higher number. *Way 3:* L is refused whole and never shown; it tries again and lands with a higher number |
| **c.** Ways 2 and 3, 10 each | the queue row and its rows first, then the 200 changes | *Way 2:* S waits, lands second, holds the higher number. *Way 3:* S waits, is refused, tries again, then the same |
| **d.** Ways 2 and 3, 3 each | as c, with a too-long title at the very end | L leaves nothing and no read ever shows it. S still lands |
| **e.** Ways 2 and 3, 2 each | L alone, sent a **second time** with the same ids while the first is still running | Exactly one lands. The second is refused whole. The rule above finds the first by its id |

**What each round is for**
- **a** proves the test can catch a wrong order. The planted order does that whatever the database does. If **b** is then right, the number is given at the row.
- **c, set beside a,** proves the queue. **b does not:** in way 2, L's numbered rows are written last anyway.
- **If way 1's own number is never wrong,** that is a finding to report. It voids nothing. Way 1 is still not chosen, because Microsoft's pages promise no such order.
- **Way 3 in b** also shows a cost to report: a long save can keep losing to short ones.
### What counts as proof
**A landing is proved only by what a reader could see,** never by a send time, a reply time, a clock or the number itself.
1. S's reply is in. **Then** the account that sent S reads every version and history row of this run in one read, small enough for one page.
2. That read shows S and not L. **Then** L's reply comes in, and a new read shows both.
3. So S landed before L. Now compare the positions.

For round c the mirror image is needed: S was sent while L was still running, S took clearly longer than it does alone, and L was shown no later than S. **A round is not valid, and is repeated, if** its evidence is missing. In round c that includes S landing first with the lower number: L had not yet reached the queue, and the order is right. A round that is not valid counts neither way.

**The rule for every read of numbered saves, in every step:** if a row appears later with a number at or below a position already shown to a reader, the way **fails**. That is exactly the hidden change the draft count fears. Once is enough, after it is shown a second time. (Plain and unnumbered saves do not take the queue, so they are left out.)

**A way passes only if all of these hold:**
- the planted order was caught in round a. If not, nothing in step 1 is shown;
- every valid round b, c, d and e is right;
- no late row at or below the line in the bursts, with A reading all the while (reading is not racing);
- no two different saves carry the same position, across all rows read afresh;
- all three windows are closed and opened again, one more save is made, and its position is higher than every earlier one.

**The bursts alone prove little.** With no fault in 300 saves, about 1 in 100 could still go wrong. The forced rounds and the reason behind the way carry the proof.
### Choosing the way, at the end of step 1
Ten bursts of ten saves in one second for each way, with ten plain bursts between them. B and C send half each, each save on a different day. Then choose, in this order:
1. **way 3**, if it is right and its burst meets the mark. It rests only on documented behaviour, and its number is an ordinary column;
2. else **way 2 with the auto number**, if it is right;
3. else **way 2 with the version number**, if it is right. Microsoft's warning goes to the draft-count job with it.

The choice is not changed later. If the chosen way misses the burst mark at full size in step 7, the verdict is *slower, tell him*. Trying the other way at full size would then be a new run with its own figures. **Still unproved after a pass:** any save that skips the queue row breaks the order. The app must have one single door for writing versions.
## 5. Growth, rebuild and clearing
**Growth**
- Count rows, and read the room for the table and for the log apart, **twice**: before seeding, and the day after both shapes are in. A third reading, after clearing, only if a day is free.
- Microsoft works out storage about every 24 hours, so each later reading costs a day's wait but no work. Whole and boxes share a table, so they are told apart by the sizes already worked out.
- **Watch the log.** Clearing versions does not clear the audit log. Microsoft says the log cuts a large value to about 5 KB. So whole versions would add about 400 MB a year at most for one squadron, and boxes about 21 MB. The room reading shows the truth.

**Rebuild**
- Rebuild each of the 35 days at a bookmark, for both shapes. Compare with a fingerprint worked out beforehand on the PC by separate code.
- Include a day never marked, one with 300 changes after the bookmark, and one with 1,500.
- **Whole-day copies are needed only if** the 1,500-change rebuild in boxes misses the 1 s mark. Whole versions never need them.

**Clearing, in three parts**
1. **By the calendar (D4198).** The trial pretends today is Monday 5 October 2026 in the made-up weeks. The first three weeks are then past their two weeks, so **their versions go: about 5,100 for each shape**. The versions of an input that reaches into week four stay. The exact list is worked out beforehand on the PC by separate code.
   - In the two weeks still tracked, keep every version after the oldest live bookmark, and **for each record** the one at or just before it. One of the 61 people never marked anything, so nothing there may go. That is the real rule at work, and worth reporting.
   - Check: exactly the listed rows went; every bookmark in weeks four and five still rebuilds exactly; weeks one to three give **no number**, never a wrong one; the next save's position is still the highest.
2. **All other versions go,** then the plain saves and plain openings of steps 2 and 3 are run again. This is the "cleared" state.
3. **Everything else N1 made goes,** and a fresh read counts it at zero. G1, the next try, takes the base times and must not start beside N1's rows.
- **How:** groups of 100 deletes, by C. Microsoft's one-call bulk delete does not work on this kind of table. Its background delete job is not tried.
- **While part 1 runs,** B makes 20 ordinary saves, to see whether they wait.
- **A clash to report:** if the database is to stop ordinary people deleting versions (try P2's idea), an ordinary person's app cannot clear them either. Clearing would then need an admin or a flow.
## 6. What each way of running it leaves unproved
This does not choose. **Practice rows by direct instruction need his yes, not asked yet.**

| | Can answer | Leaves unproved |
|---|---|---|
| **A script on the PC, no sign-in** | Row sizes, the rebuild, the arithmetic, that the checks catch a planted wrong order | Everything about the real database |
| **A signed-in window** | The number, added time per save, opening, growth, clearing, the peak from two accounts | Whether the app can send a group that changes a live record and adds a version. What the app's reply carries. The player's own time. The iPhone |
| **The practice app on the PC** | All of that as the app really does it, **if** its library can send a group. None was found in the installed copy | If it cannot, N1's arms cannot run there at all. We learn that, but not whether the database is good enough. The iPhone |
| **The practice app on an iPhone** | Phone times for a save and an opening | The number and growth: the phone adds nothing to those |

- **No way proves** ten real people at once (two accounts stand in for ten), a full-size environment (Microsoft gives a trial one web server), or his workplace's network.
- **The app half that matters most is C3's question:** can the app make this save all or nothing? For N1 it must be asked with the queue row included. Routes to try there: a group; the same-table bulk save; a flow.
- **The iPhone matters for one open figure.** The app's own test left the whole shape's opening on a phone unsettled. Only a phone closes it.
## 7. The two halves
**Must be known to choose the draft count's design**
1. A safe number exists, by way 2 or way 3.
2. The added wait per save, numbered, for both shapes, with the tables full.
3. The week still shows as fast with the tables full.
4. An exact rebuild at a bookmark.
5. The app can send the save all or nothing (with C3).

If 1 fails in every way, stop N1 there. Comparison is not safe to build, he is told, and the other times no longer decide anything. **Nice to have:** twenty a second; the two other kinds of save; saves during a clearing; the third room reading; the bookmark row's own save time. **Needed before the build, not for the choice:** clearing both shapes at full size.
## 8. Time
**Every figure is a guess of running time only.** Reading, building, the waits between sittings and waiting for him are not in it. The older 4-hour guess was made before the number question was added.

| Step | All, hours | Least set, hours |
|---|---|---|
| 0. Checks | ¼ | ¼ |
| 1. The number, and choosing the way | ¾ | ¾ |
| 2 and 3. Plain saves and opening, empty | ½ | ½ |
| 4. Boxes at five weeks | ¾ | ½ (one sitting) |
| 5. Whole at five weeks | 1¼ | — |
| 6. Rebuild | ¼ | ¼ (six days, boxes) |
| 7. Peak at size | ¼ | — |
| 8. Clearing, measuring again, removing all | ¾ | ¼ (boxes) |
| **In all, without the app** | **4¾** | **2½** |
| App half on the PC | 1½ | |
| iPhone, his hands | ½ | |
| **In all** | **6¾** | |

**What the least set answers.** For boxes: the number, the middle wait for a save, growth, the rebuild, a real clearing, and a burst of ten on nearly empty tables. **Not shown:** the slow end (too few saves), the burst with full tables, and whole versions altogether. So it can choose boxes or tell him boxes is slower. It cannot choose whole.

**Cut in this order:** twenty a second; the input and plan-switch saves; saves during clearing; step 7; the second sittings; step 5. **Never cut:** round a (it proves the test can see), the two plain controls, rounds b and c, the reopening, the plain arms in all three states, the removal at the end.

**The allowance.** 40,000 requests a day for each paid account, and each row in a group counts. Seeding is about 17,000 rows by A. Clearing is about the same by C, on the second day. The long saves come to about 7,000 changes each for B and C. If L needs far more than 200 changes to last 5 s, count again before the run. The other limit is 6,000 requests in five minutes per account. A "slow down" reply stops the step and is recorded; it is never timed as a save.

**The end date.** The environment ends about 7 Jan 27.
- Day one: steps 0 to 7. Then a day's wait for the room figure. Day two: step 8. Day three: spare.
- So the last useful start for N1 is about **3 Jan**. That leaves no time for the other 13 tries, so N1 must start well before it, or he extends the trial. He can do that once, in its last seven days, if it is the standard kind.
## 9. Stops it relies on that are not built yet
**Commands switched off until designed** (`AWAITS_DESIGN`): `signin`, `signin-data`, `before-record`, `bind`, `observe`.

**Missing for N1, by where it goes**
- `limits-perms.mjs`: N1 in `tries`, and its role line in the permission table. `limits-tries.mjs`: N1's script and its place first; the order is taken from that table.
- `limits-acting.mjs`:
  - `pageData` writes only the title, contents, day link and owner, so none of the new columns can be sent. `practiceRecord` refuses a row read without its contents, or whose contents do not repeat the title;
  - every item and event row is hung on the one fixture day (`create`), against §4's rule;
  - `raceRelease` lets only C1, C2 and K1 race, and one page can have only one action under way (`queues`), so a burst or a second sending is impossible;
  - `seed` knows only its three fixed sizes, and only `talon_item`. `practiceCommand` allows the planned failure for C3 only. `practiceReply` reads 412 as "stale" though Microsoft also uses it for a duplicate; N1 decides by reading instead (§4).
- `limits-guard.mjs`: `practice` allows a grouped save for C3 and U2 only, and a chosen row id for C2 only. After a save that creates rows, and before and after each change, the guard reads **the whole table** (`readAll`). With whole versions that is about 70 MB a time, between the timed saves. N1's rows must be checked by their own ids, after each block.
- `limits-shapes.mjs`: `checkCondition` allows only "whatever is there"; way 3 needs one exact version. The `lengths` read covers text columns only; long text needs its own reviewed read.
- `limits-live.mjs`: the table check (the loop over `d.Attributes`) accepts only text, choice and link columns. Long text and whole numbers stop as `TABLE_MISMATCH`. `limits-lib.mjs`: `pageRows` is empty, so no page save can pass yet.

**New stops N1 needs**
1. A cap on rows, bytes and requests for each account, checked before each step: at first 20,000 seeded rows and 120 MB.
2. A declared list for a whole block or burst, so the guard can match every group against it: table, row id, exact version, order inside the group.
3. A stop at the first "slow down" reply.
4. For the window way: a route for practice rows with the same proofs as the two save reviews it would replace, and his yes.

**Before any row:** the first look done, the three tables made and their removal checked, the roles made, and the first milestone (both ordinary accounts, one save, one refusal, one wrong destination refused). Plan v2 wanted G1's measured rate before any seeding. N1 runs first, so step 0 measures the rate on one group of 100.
## 10. Tests that must fail first, and what the readers attack
**Failing tests, on a stand-in store, before any live run**
1. A store that numbers saves at the start: the check says **fail**. One that numbers at landing: way 1 is reported as right, and ways 2 and 3 are still judged. The planted order uncaught: nothing in step 1 is shown.
2. A round where the saves did not overlap, or where S reached the queue first in round c: *not valid*, neither pass nor fail.
3. One late row at or below the line, hidden among 300 good ones: caught. An unnumbered save beside it: no false alarm.
4. Two saves with one position: caught. One save whose rows share a number: not a fault. A counter that restarts after reopening: caught.
5. A bookmark at a save's position: none of that save's rows read as new, and every row of the next one does. An auto number passing from 9999 to 10000: no false wrong order.
6. A group that half-lands: step 0 stops everything.
7. A save sent twice, or refused with an empty code: one landing, never a second under a new number.
8. Way 3's reading and retries left out of its clock: the test fails.
9. A slow hour laid over one stretch of blocks: the added time stays right. An arm that always follows the biggest save: the order check refuses.
10. Plain arms too far apart, a sitting void twice, or fewer than 60 saves for the slow end: *not shown*. A "slow down" reply or a missing time: never counted as a fast save.
11. A full table that slows every arm alike: the growth mark catches it.
12. A rebuild with one box wrong, or two changes swapped: the fingerprint refuses.
13. Clearing one version too many, or none at all: caught. A week already cleared: no number. One of N1's rows left at the end: the removal is not done.
14. A burst or a seed over the cap, a wrong account, a row of another try, or a hex fingerprint: stopped, nothing sent.
15. Long-text, whole-number and auto-number columns: the table check accepts the right kinds and refuses a wrong one.

**Reader 1 attacks the number.** Can a round look valid when L had really landed? Does changing the queue row really make the next save wait, or could the database merge or skip that change? Is a save's position safe with several versions, and with the history row last? Can one read show part of a save? What can save without taking the queue row?

**Reader 2 attacks the times and the safety.** Is a plain save here a fair picture of tomorrow's save without versions? Do the guard's own time, the shared event table, or seeding by A bend any comparison? Can any mark in §1 pass when a person would feel the wait? Could any step write outside the practice rows, go over the allowance, or leave something behind? Does the report claim for the app what only a window showed?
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

Not a question, only a reminder: extending the trial is his own click, from about 31 Dec.
## 12. Pages
**Opened (Microsoft Learn), 23 Dec 26:** Perform conditional operations; Create a table row; Execute batch operations; Execute messages in a single transaction; Use change tracking; Service protection API limits; Requests limits and allocations; Bulk operation messages; Optimize performance for bulk operations; Optimistic concurrency; Database transactions; Autonumbering example; Create autonumber columns; Compose HTTP requests and handle errors; Work with data (request sizes); Cascading behaviour; Manage Dataverse auditing; About trial environments; Capacity-based storage (searched, not read whole); SQL Server's `rowversion` and `MIN_ACTIVE_ROWVERSION`; SQL Server's locking guide (first half, by summary).

**Not opened, from memory or inference:** that a person does not notice a tenth of a second; that the database reads and writes with SQL Server's usual cloud settings, so a read does not wait behind an unfinished save (if it does, round a shows it at once); that a new row's link holds its day until the save lands; that a list can be filtered by version number; that a repeated row id is refused as Microsoft's error page suggests (step 0 shows it); everything about the app's library, taken from the brief.
