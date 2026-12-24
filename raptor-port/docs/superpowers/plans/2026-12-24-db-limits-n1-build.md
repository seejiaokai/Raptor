# The speed trial N1: the build order — [DB-LIMITS-TEST] (for chat 580, 24 Dec 26)

**On paper; nothing built.** Written by a fresh Opus from `raptor-port/docs/superpowers/plans/2026-12-23-db-limits-n1-design.md` ("the design"), D4520, D4521 and the code of `claude/db-limits-tables-578` at `92d13a1eb1`. High risk: it loosens the safety stop. Next: read by an Astra session and a fresh reader; the owner's questions (section 9); then the build. All four readers, Astra among them and no stand-in, read parts 1 to 8 as one change before any use (D4520, D4310).

---

## 1. The answer
1. **N1 stands on the sealed window** of the first look, the accounts' check and the tables, and on part 4's instruction path. It does not touch the older acting code (`practice`, `expected`, `operate`, `limits-acting.mjs`, `limits-tries.mjs`), which the design's section 9 wanted changed.
2. **The list is made by a pure program before any window, written to a file, and named by its fingerprint in his mark.** The run asks for a batch by number. The stop builds each save itself from the same program and lets it leave only if the page's request is equal to it, whole.
3. **A batch is the unit:** a block of saves, a burst, a pair of overlapping saves, a seeding group, a group of deletes. Several saves of one batch may be on their way at once; two batches never.
4. **After each batch every row it could have written is read by its own id** and compared with the list.
5. **The removal is built and tested before the first save**, works from the journal and the list alone, and deletes only ids of the list.
6. **Three words:** `trial list` (no window), `trial run`, `trial remove`.

**Words.** *Send*: one request that changes something. *Try*: one sending of a save; a save may have up to twenty. *Slot*: a value the list cannot know, filled by the stop. *Sitting*: from the windows opening to their closing. (The design also calls 32 blocks a sitting; here that is a *set*.)

## 2. Before N1 can start: not in this build

| Needed | State on 24 Dec |
|---|---|
| The accounts' check read by all four, and his sitting | Built; Astra's two reads owed from 27 Dec |
| The tables' parts 4 to 6 built, read, and `tables make` ended `DONE` | Part 4, and 5 with 6, being built. **This order stands on `seam.md`, not on finished code: section 4 is checked again once part 4 is in** |
| **`Talon basic` made and given to B and C** | **No way on the real store.** The code that makes roles sits behind the parked `round`. "Basic User" gives no right to a new table (from memory), so without it every save of B and C is refused. Question 1 |
| The first milestone: one save, one refusal, one wrong destination refused (D4305's reading) | No way either. Step 0 below holds the save and the refusal; the wrong destination is one listed refusal, tried first and refused unsent. The host says whether that counts as the milestone |
| Each account's daily allowance | Not readable through the stop. The host writes the figure (40,000 or 6,000) into the list's settings before `trial list` |

## 3. The list
**`trial list`** builds it, writes it to his private folder (record `trialList`), and prints its fingerprint and counts: rows by table, sends by account and sitting, bytes, the most if every spare is used. No window, no sign-in, no mark. The readers read that file and the program that made it.

**A batch:** `{n,sitting,step,kind,branch,spareOf,sends,rows,watch}`. **A send:** `{k,account,after,with,tries,group,slots,digest}`.
- `group`: the parts of one all-or-nothing group, in order: table, row id, make, change or delete, and the whole body. The history row is written last. In a numbered save the queue row comes first.
- `with`: the sends that must leave together. `after`: thousandths of a second after another send left (S one second after L). In a block each save waits for the one before it to be answered, then a second.
- `digest`: the fingerprint of the finished request with a fixed word in each slot.
- **Row ids and save ids** come from the run's number and the row's place, so the list, the stop and the removal work out the same ids. Fingerprints, save ids and stamps are written in letters that are not hex (the design). Every title starts "n1 " and the run's number, and no change takes that away.

**Slots, only these.** `count` and `mark` (the queue row's number plus one, and its exact version), both from the stop's own last reading for that very save; never from the page or the run. Two answers are read in step 0 and must be what the list says, or `STOPPED TABLE_MISMATCH` with nothing sent: the address names `talon_days`, `talon_items`, `talon_events`, and the link's name `talon_dayid`.

**What the trial only learns as it runs is declared as branches,** never added later. The journal records the choice once, and the stop then admits that branch only:
- how long L is: 200, 400 or 800 changes, the first that lasts 5 seconds;
- the way: 3, or 2, or neither (then straight to the removal);
- whether the running number exists. If `tables make` ended `serial refused`, way 2 is left out.

**Spares, listed too:** three repeats of each round; one repeat of each set; four blocks a set. A spare leaves only when the journal holds its reason.

**Counts** (my arithmetic from the design's tables; the real ones come from `trial list`):

| | Full | Least |
|---|---|---|
| Rows, as planned | about 20,800 | about 10,700 |
| Rows, every spare used | about 22,400 | about 11,700 |

The first line is what he was told (the handoff of 24 Dec). The host tells him the second before the build, and any clear rise first (D4520).

**Made-up data.** The program makes its own weeks to the busy week's figures (61 people P01 to P61; 300 day saves and 40 input saves a weekday; 60 inputs a week; a day about 9.2 KB; a boxes version about 0.23 KB). It copies no code, name or row of the app, and a test holds the sizes to within a tenth. The expected fingerprints of rebuilt days, and the list of what the calendar clears, come from a second file that shares no working-out with the first.

**Seeding** follows the host's note 6: ordered groups of 100, one at a time, by A, no history rows, a save's position being the row it writes last. A group half there: `FAILED ROW`. Numbers in another order: that seeding is void, no rebuild runs, its step is *not tested*; there is no second seeding in the list.

## 4. What the stop lets through
All in `readPolicy`, for a look of the word `trial` only. **A send leaves only if:**
1. its batch is the next the journal allows, its state is `sending`, and that was written before the batch's first request;
2. the look's letter is the account the list names, and "who is signed in", asked in that window straight before the batch, gave the bound user;
3. the address is the bound database's, of the kind "data";
4. the request is equal, whole, to what the stop built: method, address, headers, body;
5. its turn has come: the order in a block, `after` in a pair, `with` in a burst;
6. it has not been sent, or the rule for another try holds (below), or the list says "sent twice" (round e);
7. the account is under its caps of rows, bytes and requests.

**Several at once: a gate.** The stop reads his approvals from the disk around every request, which takes time, so in a burst the first answer could be back before the tenth request had left, and no burst would ever count. So requests that belong together are each judged and held. When the last has been judged, his approvals are read once more and all leave in the same moment. If one is refused, or one has not come after 10 seconds, none leaves. All three windows run in one program, so one gate serves B and C.

**Another try** (the design's rule, both ways). A save not answered with a plain success is never judged by its code. The stop reads the save's own last row by its id:
- there: it landed, and is not sent again;
- not there, in a whole well-formed list: it goes again with the same ids; in way 3 with the count read afresh; twenty tries at most, then `FAILED SENT_UNCONFIRMED`;
- not known: stop. No other try.
- **Never again** after a 401 or 403, or for a save the list means to be refused.
- "Slow down" (429, or 503 with a wait): nothing new leaves, what is on its way is waited for, the block is void, `STOPPED CAP`.

**An answer that does not come in 5 minutes** ends as part 4's "being read". A listed send gets that ending; any other request left unanswered trips the stop as today.

**Deletes.** The run asks for a group by number. The stop reads which of that group's ids are there, builds a group of exactly those, and sends it. It never takes an id, a title or a filter from the run.

**Reads** (`trialReads`, matched whole, by listed names only): rows by their ids, up to 100; one save's own last row; the queue row; the rows of one batch, for the watcher; the three reads of an opened week; what is left whose title starts "n1 "; and today's `tableList` and `linkList`. A next page only as part 3 allows it.

**Still refused, each with a test:** a save not on the list; any other table, account or app; a request from another tab; a merge, a bulk call, a call of the database's own functions; a change without its condition; a batch out of turn; anything after his mark's end, the removal aside.

## 5. The clock and the measurements
- **One clock, the stop's own** (`io.now`), stamped straight before the stop sends and as soon as it holds the whole answer. All three windows share it, so moments compare across accounts.
- **A save's time** is the sum of its requests: the count's reading, each try, each reading of its own row, and any wait before a further try. The stop's own checking and the gate's wait are logged apart and shown beside each arm.
- **An opening** makes its requests one after another, so the same sum serves. "The week shows" ends after the days and inputs; "the count shows" after the contents.
- **Warm lines.** The first request on a new connection pays for making it. Each account opens as many connections as its largest burst before the warm-up blocks; bursts of plain and numbered saves then stand alike.
- **Nothing is written to disk inside a block or burst,** and nothing is checked there (D4520's check comes after the batch).

**D4521's limits, frozen in the list, so his mark names them.** "Too slow" is *more than* the figure; exactly the figure passes; nothing is rounded first.

| # | Limit | Worked out as |
|---|---|---|
| 1 | A normal save: 0.1 s longer | In each block, the numbered arm less the average of that block's two plain saves; the middle one |
| 2 | The slowest 1 in 20: 0.25 s longer | The 4th slowest of 64 less the 7th slowest of 128 plain. A save without a good end counts as the slowest |
| 3 | Ten in the same second: the last waits 1 s longer | The slowest of a numbered burst less the slowest of the plain burst before it; the middle of ten; the worst reported |
| 4 | A week: 0.1 s longer to open | "The week shows" in the arm with the count, less the average of the block's two plain openings; the middle one |
| 5 | The "new" number: 1 s after the week shows | The middle one for each of the two bookmarks; the worse judges |
| 6, 7 | Five weeks piled up: saving, opening, 0.1 s slower than empty | A plain save or opening less its block's control, full less empty. **The bare difference, control left in, is shown beside it** |

**The words:** *works with a named workaround*, **too slow** (D4521's words, for the design's "the same, but slower"), *not possible*, *not tested*, mark by mark, by the design's own rules for void sets, "not shown" and the choice of way. From these windows always "in the database; the app not tested". The report gives the real figures whatever the word (D4162), with the whole difference between a save today and one with the record at full size, and note 6's warning about the event table's length.

## 6. What is on file after every way it can stop
**Two kinds of record.** The journal, `trial`: `{list,run,destination,accounts,opened,sitting,choices,done,closed}`. One small record for each batch, `trialBatch:<fingerprint>`: `{n,state,startedAt,endedAt,sends,reads,found}`; states `sending`, `answered`, `checked`, `void`; forward only. Of an answer only its number, Microsoft's code in its own form, and moments are kept. **No row goes into the ledger:** 20,000 entries would be rewritten whole each time; the ids follow from the list.

| How it stops | On file | At Microsoft | He sees | What next |
|---|---|---|---|---|
| Before the first batch | the journal at most | nothing | `STOPPED`, its code | `trial run` |
| Sitting done | batches `checked`, the figures | the rows up to there | `DONE` | `trial run` for the next sitting |
| The trial done | journal closed | no N1 row, counted | `DONE` | the report |
| A request refused unsent | batch `sending` | whatever of the batch had left | `FAILED REQUEST` | back to the agent, `trial remove` |
| Twenty tries; a listed answer lost and its row not known | batch `sending`, every try | perhaps the row | `FAILED SENT_UNCONFIRMED` | `trial run` settles it |
| A group half there; a row not as listed | batch, the row's number | that row | `FAILED ROW` | a result ("not possible") or a fault of ours; `trial remove` |
| A late row under a line already shown, seen twice | the reads that show it | the rows | the way fails; the run goes on | the other way, or the removal |
| "Slow down", or a cap | batch `void` once its rows are read | its rows | `STOPPED CAP` | `trial run`, later or next day |
| 401, 403 or a redirect | batch `sending` | perhaps rows | `STOPPED ACCOUNT` and its letter | `trial run`, or the role is looked at |
| A window closed, the stop tripped, a power cut, the sitting's time up | batch `sending`, or less | perhaps rows | `STOPPED`, `FAILED`, or no line | `trial run` or `trial remove` |
| His mark, file, binding, or the tables' journal changed | batch `sending`, or less | perhaps rows | `STOPPED FIRST_LOOK_CHANGED`, `BASE_CHANGED` | he restores it, or back to the agent |
| Another writer of the journal; a second console | as it was | as it was | `STOPPED FIRST_LOOK_CHANGED`, `LOCKED` | close the other |

**A later `trial run`** first settles a batch left `sending`: it waits until 10 minutes after the last sending, then reads every id. All or none of a seeding group: checked, or sent again with the same ids. A timed batch is `void`, never timed; its spare takes its place; no spare left, the set is void.

**`trial remove`** opens A's window only: one sign-in.
- It opens with his mark past its end, a changed list, or a journal that cannot be read right; then the run's number and the list on file are enough.
- Order: events, items, days, because the links refuse to lose a day in use. Each group: read, delete what is there, read again. A refused or unclear group is read first, then goes again by the rule of section 4.
- An id not there counts as gone only 10 minutes after the last sending that could still land.
- At the end each table is read for titles starting "n1 ", to the last page. None: `DONE`, the journal closes. One that is on no list is never deleted: `FAILED ROW`, back to the agent.
- **When a run stops early and its windows are still sound, the same run removes first, then ends.** When the stop has tripped, its windows are closed and nothing more can be sent: he must type `trial remove`. If all else fails, `tables remove` takes the rows with their tables.

## 7. The parts

**Rules.** After the tables' part 6. Tests first; each part goes green by itself. Paths are in `raptor-port/scripts/limits/`. The helper rules of chat 580 hold. New test files: `limits-trial-*.test.mjs`.

### Approved entries

| Part | `limits-guard-live.mjs` | `limits-guard.mjs` |
|---|---|---|
| 1, 2, 6, 7, 8 | none | none |
| 3 | `import ./limits-local.mjs`, `proofHosts` | `mayLook` |
| 4 | **new:** `import ./limits-trial.mjs`; `readPolicy`, `browserSource` | none |
| 5 | **new:** `gates` (the one gate, keyed by the store); `readPolicy`, `browserSource` | in `createGuard`: `route` |

Any other entry changing means stop: above all `structure`, `practice`, `operate`, `act`, `states`, `settle`, `protect`, `attach`, `browserMay`, `leave`, `hostKind`, `approvedList`, `openProfile`, `submit`. A new entry must stand in the approved file at its place in the text: the checker holds the order.

### Part 1: the list, its data, its builder (pure)
- **Touches:** a new file, `limits-trial.mjs`: `trialList(settings)`, `trialSave(n,k,slots)`, `trialRead(name,slots)`, `trialMark(settings)`, `trialReads`, the frozen limits and caps; the reading of a group's answer.
- **Tests, red because the names are absent:**
  - built twice the same; the fingerprint changes with any body, id, order, account, limit, cap or spare;
  - ids: none twice across the whole list, all well formed, the same from the list, the stop's builder and the removal's; no 32 hex characters running in any title, digest, save id or stamp;
  - every group: history last, queue first when numbered, a tracked day never in a timed save, L never on a day S touches but in round g, all groups under Microsoft's 1,000 parts;
  - the arms' order: each arm in every place, and after every other, equally often. A planted order where one arm always follows the biggest save: refused;
  - sizes within a tenth; every column of section 3 is one of `practiceTables`, by name and length;
  - the group's text against a fixture written out by hand from Microsoft's page "Execute batch operations";
  - answers: a whole success; one part refused; an empty code; a torn answer; a success that names fewer parts than were sent: not a success.
- **Traps.** A new file is held to the checker's strictest rules and may not be added to its tables: no indexing with a name or number, no `Object.keys`, `values` or `entries`; use arrays, `Map`, `.at()`, `.find()`, destructuring. No Node module: `digest` from `limits-lib.mjs`. The name may not hold "fixture", "standin" or "rehearsal". Fields called `data`, `player`, `maker`, `page` or `read` are refused in most places.
- **Check:** the text checker; `limits-acting` ("every non-test module"), `limits-approved`.

### Part 2: the judging (pure)
- **Touches:** a new file, `limits-trial-judge.mjs`: rounds, bursts, positions, marks, verdict, rebuild, calendar. It takes logged records and gives fixed words and numbers.
- **Tests,** the design's section 10, on made-up records:
  - its groups 1 to 5: a store that numbers at the start, one that numbers at landing, the planted order missed, a round without overlap, S first in round c, a fourth repeat, one late row among 200, one position twice, a count that starts again after reopening, a bookmark at a save's position;
  - its groups 7 to 10: the retries left out of way 3's time, the checking left in, a slow hour, a burst whose requests had not all left before the first answer, plain arms too far apart, a set void twice, fewer than 60 saves, a "slow down", a missing time, a full table that slows every arm alike, a slow day that slows the control too;
  - its groups 11 and 12: a seed in another order, a rebuild with one box wrong or two changes swapped, one version too many cleared, none cleared, a cleared week that still gives a number;
  - each of D4521's figures at the figure, just over and just under; week and growth judged by separate marks; no path to the words "works as today";
  - the least set can end in every word for boxes and never choose whole.
- **Trap.** It must not import the builder's data or its working-out, or a fault in one hides in the other. A test reads its imports.

### Part 3: the journal, his mark, the words
- **Touches.** `limits-local.mjs`: records `trial`, `trialList`, the folder of `trialBatch`; `trialMove`, `trialMarkOf`, `trialStands`; "practice rows" in `owedKinds` while a trial stands. `proofHosts`: for a trial it holds his mark, the accounts' and the tables' marks, the binding, the base pin and the tables' journal whole; never the trial's own records. `mayLook`: two new cells. The front of `command`: `trial list|run|remove`; until parts 6 and 7 an allowed run or removal ends `AWAITS_DESIGN` before any window.
- **His mark,** `lists.trial`: `{by:'owner',date,until,list,firstLook,relay}`, any other key refuses; `until` at most the end of 6 Feb 27, asked of `run` only.
- **`run` opens** with his mark in date and naming this list, the accounts' mark gone, a binding that fits, the tables' journal standing with all made (the running number aside), no trial journal of another list. **`remove`** with his mark present and a trial journal standing.
- **Tests, red as "no word" or absent:** every move and every refused move; each wrong field of the mark; every cell, and through `command`: no window, nothing written; a journal that cannot be read stands. **For a first look, `bind`, `signin`, `tables make`, `tables remove`:** `proofHosts`' answer, equal to values taken from the code before this part, and every cell, equal.
- **Traps.** `trial` never joins `parked`. Several test files cut `command` out of the source: keep the cuts. `rows`, `made`, `steps`, `item`, `current`, `prior` are never bound again in `limits-live.mjs`.
- **Check:** the whole folder.

### Part 4: the trial's reads, and three windows
- **Touches.** `readPolicy`: the reads of section 4 for the word `trial`, a time for all it reads of one sitting (question 2) instead of 45 minutes. `browserSource`: the door `trialRead(name,slots,letter)`.
- **Tests,** a real browser on stand-in servers, red as `NOT_ON_READ_LIST`: each read in its exact form; one changed character, an id not on the list, a read of another account's: refused unsent; a 404, a 500, a torn list: "not known"; three windows open together, each reading only as itself; every other look asks what it asked before, on its own clock.
- **Traps.** In that file the checker lets the page ask only inside functions named `database` or `submit`, and allows no `.clear`, `.type`, `.bind`, `.call`, `.nth`. The policy has one `pending` read a window today; leave it for all others. A read in a window whose send is still running would end in `readStates` after 10 seconds and trip the stop: the watcher is always another account's window (A in rounds c and d and the bursts).
- **Check:** the window files alone, then the whole folder.

### Part 5: the sends
- **Touches.** `readPolicy`: section 4's seven demands, the gate, the tries, the clock. `route`: one step more, for a trial only: after the check and **before** `event.approved` is set, wait at the gate; a request the gate refuses is refused unsent. Its 5 minutes and its "being read" are part 4 of the tables', used as they are. `browserSource`: the door `trialSend(n)`, which runs one window's share of a batch, drains only when every send of it has ended, and gives back plain records.
- **Tests,** real browser, stand-in store that locks and numbers as the test tells it. Red as `NOT_ON_READ_LIST`:
  - a block, a burst of ten and of twenty over B and C, a pair, a doubled send, a seeding group of 100 whole versions: what arrived is the list, byte for byte;
  - refused unsent, one test each: a changed byte in the last part of a group; the wrong account; an unlisted row; another table; a batch out of turn; a repeat; a twenty-first try; a branch not chosen; a spare without a reason; a send over a cap; a send from another tab; a slot filled by the page; one of a burst wrong: none of the ten leaves;
  - the gate: ten leave before the first answer though each check is made slow. Red with the gate taken out;
  - his mark taken back while the gate waits: none leaves;
  - tries: refused with an empty code; landed but the answer lost; still running when read; each ends as one landing, one position;
  - a save that blocks another; one of 60 seconds; one with no answer in 5 minutes;
  - every other look: still no change leaves but the tables' own, and `route` takes no new wait.
- **Traps.** Two count readings at once from one window look the same to the stop. Give each its own mark in a header Microsoft documents (`Prefer: odata.include-annotations` with the save's number) and prove in step 0 that it changes nothing in the answer; else they are matched in order of arrival. Large bodies: prove that a group of about 1 MB reaches the stop whole; if the browser hands on less, the stop refuses it, and the seeding group must be smaller. Answers stay in memory until a window closes: measure it in the rehearsal.
- **Check:** every window file, twice; then each new demand taken out in turn, and a named test must go red.

### Part 6: `trial remove`
- **Touches:** `limits-live.mjs`: opening the windows a trial needs, one sign-in after another, then the store's lock and the hold on the journal, as `tables make` does; the removal of section 6.
- **Tests,** on journals written by hand, red as `AWAITS_DESIGN`: from every state of section 6's table; a group partly there; a refused group; a row that lands late; a listed row already gone; a day still in use; a row of another try, and an "n1 " row on no list: never deleted; past the mark's end; an unreadable journal; cut at each point, then the word again; `DONE` only when all three tables answer none.

### Part 7: `trial run`, the first sitting
- **Touches:** `limits-live.mjs`: the loop (sent record, batch, check by ids, record), steps 0 and 1, the sizing of L, the choice of way, the settling of a batch left `sending`.
- **Tests,** red as `AWAITS_DESIGN`: whole good runs where the store favours way 3, where it favours way 2, where neither holds (straight to the removal); no running number; every row of section 6's table with what is on file after; killed at each point, then the word again; a refused step 0 sends nothing further; a real reply kept for the stale count, the repeated id and the long title.

### Part 8: `trial run`, the other sittings, and the report
- **Touches:** steps 2 to 8 with their spares; the seeding; the opening; the rebuild; the clearing; the removal at the end; the report in fixed words and numbers.
- **Tests:** the full set and the least set, whole, on a stand-in store with a fast clock; a void set and its spare; the caps reached in mid-seeding, then the next day; a planted slowness of 0.11 s in each place: that mark and no other says "too slow"; the end: no row left, or not `DONE`.
- **Check:** the whole folder, twice clean; one full rehearsal of three sittings in a real browser, its memory and its gaps between saves measured; every new check taken out in turn. The host compares the renewed entries with the table above. Then the four readers.

### Sittings
| | Steps | A guess of running time |
|---|---|---|
| 1 | 0, 1 | 1 hour |
| 2 | 2 to 7 | 3 to 4 hours, the design's hour between two sets included |
| 3, a day later or more | 8, the removal | ¾ hour |

Each sitting starts with a fresh read and one more save: that is the reopening the design never cuts. The PC must stay awake and otherwise quiet.

### Hours
Guesses of a helper's running time, tests included; the day's earlier parts took from about ¼ to 1¼ hours each by their commits, and these are larger.

| Part | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | In all |
|---|---|---|---|---|---|---|---|---|---|
| Hours | 1½ | 1½ | ¾ | 1 | 2 | 1 | 1½ | 2 | about 11 |

Parts 1 and 2 can be built side by side, and now: they need nothing of part 4 of the tables. The four reads, their fixes and the waits for him are not in it.

### What stays as it is
For a first look, `bind`, `signin`, `tables make` and `tables remove`: every line, note, question, clock, limit and refusal. Held by: no standing test edited; part 3's equal answers; part 5's "every other look"; and a run of the whole folder before and after with the same results. `trial` changes nothing in the tables' journal, and while it stands `bind` and `signin` stay shut as they already are.

### Stop and ask when
- an approved entry outside the table changes, or part 4 of the tables left `route` or `states` other than `seam.md` says;
- a standing test goes red, or an expected answer would have to change;
- a good run needs a save, a read, a server or a wait that is not named here;
- the page would have to choose a value of a request;
- a run lands in no row of section 6's table;
- the count from `trial list` is clearly above the figures of section 3;
- another new code seems needed; a fix fails once;
- anything needs his private file, the test's own folder or a real sign-in.

## 8. Where the papers and the code do not agree

| | One says | The other says | Taken here |
|---|---|---|---|
| 1 | Design, section 9: change `practice`, `createGuard`'s one action at a time, `readAll`, `pageData`, `raceRelease`, `limits-tries` | Those serve the older Power Apps window. The sealed window never reaches them | None is touched; the change is in `readPolicy`, `browserSource`, `route` |
| 2 | Design, section 0: ready to run once tables are made; D4520: starts after the accounts' check and the tables | Its own section 3 needs `Talon basic` for B and C and the milestone; no open word makes a role | Question 1 |
| 3 | Design: every step ends with "a fresh read after reopening" | Each reopening costs three sign-ins; nine steps, 27 | Three sittings; a fresh read, uncached, at every step's end |
| 4 | Design: hours of work in one go | The code gives a window 45 minutes at most, and that for the tables only | Question 2 |
| 5 | D4521: a week may not open more than 0.1 s later *with the record* | Design's marks: only growth, plain full against plain empty | Both, as limits 4 and 7 |
| 6 | D4521: "too slow" | Design: "the same, but slower" | "Too slow" |
| 7 | Design: growth is judged after taking the control off | D4521 does not say so, and he was not told | Judged so; the bare difference is shown beside it |
| 8 | Design: an arm under 60 saves is "not shown" | Its own step 2 gives each plain arm 32, so growth could never be shown | For growth the two plain arms count together: 64 |
| 9 | Design: a burst counts only if all left before the first answer | The stop reads files around each request | The gate |
| 10 | Design: deletes by C | Early stop: C's window would cost one more sign-in than A's | C for the calendar clearing, which measures it; A for the removal |
| 11 | D4520: all rows deleted when the trial stops early | A tripped stop closes its windows, and can delete nothing | He types `trial remove`, one sign-in; he is told |
| 12 | Design: read the room twice, and each account's licence | Neither is in this database; both are on Microsoft's admin pages, closed to the stop | Question 3; the host asks for the licences |
| 13 | Design: about 17,000 rows; D4520 the same | Note 6: 20,800 and 10,700; my count agrees; with spares 22,400 and 11,700 | He is told the last |
| 14 | Design, sections 2 and 9: the kit makes the tables | D4526: by instructions; the 14 columns N1 needs are all in `practiceTables` | D4526 |
| 15 | Design: one hour between two sets | Its 4½ hours leave the wait out | Counted in sitting 2; the rebuild goes in between |
| 16 | Design, section 8: an app half, on the PC and an iPhone | D4520 covers saves straight to the database only | Not in this order; it needs its own design and his word |

## 9. Questions only he can answer
1. **May the stop also be changed so that the test can make one practice role, give it to the member and the third account, and take it away at the end?** He agreed to roles by instruction (D4100), but a change to the stop needs its own yes (D4310), and without the role the two accounts cannot save. *Recommended: yes; its design comes first.*
2. **May the three test windows stay open and signed in for up to five hours at a time?** Then he signs in about nine times, over three sittings; with 45 minutes it would be dozens. *Recommended: yes.*
3. **Will he look at Microsoft's storage page twice, a day or more apart, and send a picture?** Else the report gives worked-out sizes only. No limit rests on it. *Recommended: yes, if it is five minutes.*

**To tell, not ask:** the most rows; point 11; that the saves by the real app stay unproved; that the PC must stay awake.

## 10. What was checked, and what was not
**Read in the code today:** `readPolicy`, `browserSource`, `proofHosts`, `states`, `createGuard` (`route`, `protect`, `attach`, `readStates`, `operate`), `practice`, `mayLook`, `structure`, `practiceTables`, `tableSteps`, `journalMove`, the store, `owedKinds`, `visit`, `proveFirst`, `command`, the permission table. Also that Playwright 1.62.1 holds an answer back until its last byte and keeps connections open between requests.

**Not checked:**
- anything run: no test, no probe;
- the tables' parts 4 to 6: not written yet when I read;
- Microsoft's pages: the form of a group and of its refusal, the order inside it, the 1,000 parts, a list filtered by the running number, what a repeated id answers. All from the design, its reads or memory; step 0 finds them out;
- whether ten requests held at once in one tab all reach the stop, and whether a body of 1 MB does: part 5's first tests;
- whether the database keeps a sign-in for five hours;
- how many inputs a week the opening should read: 60, from the draft-count job's table;
- the running times in "Sittings", and every hour given.

**Dates.** Astra is back on 27 Dec; the design's last useful start is about 3 Jan unless he extends the trial, which he can from about 31 Dec. The role, the tables, the milestone, this build and two rounds of four readers do not look likely to fit before 3 Jan. The host should plan on the extension, or on the least set.
