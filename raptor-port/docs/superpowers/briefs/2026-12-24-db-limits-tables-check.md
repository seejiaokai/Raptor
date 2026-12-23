# The three practice tables against all 14 tries of round 1 — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

By a fresh Opus, high thinking, reading only; nothing was run. The half that names the IT side's kit's own files is private and stays on his PC (`D:/raptor-work/565/tables-check.md`, part B).

**The host's notes**
1. Checked by the host in both codes: our `checkTables` wants a bare list of three tables and refuses the shape the kit reads, so **the kit cannot be run by our wrapper today**. The rest is the reader's, not checked again.
2. **This is a job of its own before the tables are made,** beside the parked commands: the wrapper reads the kit's real format, the comparison after making covers the new kinds, the look call's phrase, C3's linked names, the app's generated files. It is not in any design yet.
3. **The real row count goes to him before the speed trial is built** (D4520): about 20,800 for the full set, 10,700 for the least, unless the seeded saves also carry history rows. That point is settled in the speed trial's design first: a bookmark is a history row's number, so the seed needs them at least where a bookmark points.
4. The auto number: made as plain text by the kit, then changed on Microsoft's page. Or the trial keeps only the checked count, which its design prefers. Decided with the wrapper's design, and told to him.

---

## The answer
**No, not yet.** The planned tables hold what 12 of the 14 tries need. N1 needs 11 more columns, and T1 needs one real date.

- **The kit can make every kind except the auto number.** Microsoft's page can turn a finished text column into one, so that is not a one-chance choice.
- **Today's wrapper cannot run the kit at all.** No single table file passes both our check and the kit's.
- **N1 comes to about 20,800 rows, not 17,000.** It is 29,300 or more if the seeded saves also need history rows, which the design does not say. He should be told first (D4520).

**Basis:** the actual table file and try scripts sit in folders I was barred from. "Has it" means the written plan plus what our code can send: title, contents, day link, owner and row id. Nothing was run.

## 1. The 14 tries

| Try | Needs | Planned? |
|---|---|---|
| N1 | Title, long contents, day link, and 11 event columns (two also on item: kind, day link) | **No.** All but title, contents and link are missing |
| G1, C4 | Item: title, contents, link; user-owned | Yes |
| C1, K1 | Day: title, contents. The database's own version number | Yes |
| C2 | Item, with a row id the app picks. No unique key | Yes |
| C3 | All three, links, title limit exactly 300 (301 is the planned failure) | Columns yes; **our code uses the wrong link name (§5)** |
| P2 | Event: title, contents, link; user-owned | Yes |
| U2 | All three | Yes |
| W1 | All three; ownership as planned | Yes |
| V1 | Item: title, contents, link. It finds weeks by title, not date | Yes |
| M1 | Event: title, link | Yes |
| E1 | No practice column | Yes |
| T1 | A real date-only column | **No.** Its role `Talon none` also cannot read any row, and our code cannot send a date |

**Settings**
- **Ownership:** day by the organisation; item and event by a user.
- **Alternate keys, duplicate rules:** none needed.
- **Change tracking:** none needed in round 1. Leave it off.
- **Auditing:** the plan says the kit switches it on for tables and columns. Microsoft says nothing is logged unless the environment's own switch is on too. Read and record that switch, or "with auditing on" may be false.

## 2. The one list

| Table | Column | Kind, length | Tries |
|---|---|---|---|
| All | `title` | text 300 | all but E1, T1 |
| All | `contents` | long text 1,048,576 | the same |
| Day | `date` (my name for it) | date only | T1 |
| Item, event | `dayid` | link to day | N1, G1, C2, C3, C4, P2, U2, W1, V1, M1 |
| Item, event | `kind` | text 40 | N1 |
| Event | `record` | text 100 | N1 |
| Event | `week` | text 10 | N1 |
| Event | `actor`, `save`, `stamp` | text 40 each | N1 |
| Event | `at` | text 30 | N1 |
| Event | `digest` | text 80 | N1 |
| Event | `pos`, `count` | whole number | N1 |
| Event | `serial` | text 40, then auto number `{SEQNUM:10}` | N1 |

- All carry the `talon_` prefix, and none is marked required.
- Microsoft adds its own name column to each table; leave it empty.
- With the date on the day table, T1 needs only a role that reads days, such as `Talon own`.
- **Drop from the designers' lists:** file, choice, yes/no and date-with-time columns, and the event's link to itself. No round 1 script can use them.

## 3. Can the kit make it?

| Kind | Answer |
|---|---|
| Long text, 1,048,576 | Yes, if the length is written; otherwise it is made shorter |
| Whole number | Yes |
| Real date-only | Yes |
| Link to another table | Yes; a day with linked rows cannot be deleted |
| Ownership, either kind | Yes |
| Auto number | **No** |

Places are in part B. The kit's makers say this part has not been run live.

**Smallest way round for the auto number**
1. The kit makes `serial` as text 40.
2. The agent opens it on Microsoft's page and changes its type to Autonumber, custom format.
3. Do this after the kit's own check and before the first event row.

I read this as inside D4041 and D4042 (clicking on his test account). It mixes both routes, so tell him. Our stops have no such click yet.

**These need a new yes:** sending the change as an instruction (D4100 and D4520 do not cover it), or altering the kit's program (D4043, D4051).

**If neither happens:** N1 loses way 2 (the queue row) and keeps way 3 (the checked count), which the design prefers anyway.

## 4. Right the first time
- **Never changeable (Microsoft):** ownership; column names; a column's kind, except text to auto number; the date-only behaviour; the prefix. Table names too, as far as I know.
- **One-way:** change tracking can be switched on, never off.
- **Changeable later:** text lengths (raising is safe), auditing, "required", the number format, adding columns.

A missed column can therefore be added. A wrong kind means a new column under a new name.

## 5. Our own code's gaps
1. **File shape:** `checkTables` and the names check in `limits-kit.mjs` want a different file from the kit's. This blocks everything.
2. **Refused as `TABLE_MISMATCH` after making** (`readTables`, `limits-live.mjs` line 527 on): long text, whole number, date.
3. **Auto number:** refused by name before making. Afterwards it reads as plain text, so nothing proves the format. The read must ask for it.
4. **Extra columns:** Microsoft's name column will appear and is not on our list. The row's own id and the link's hidden name column probably will too. The comparison also depends on column order.
5. **Not read at all:** long-text length, date behaviour, whether auditing or tracking is on.
6. **Sending:** `pageData` can send none of the 12 new columns. `practiceRecord` refuses a row without contents that repeat its title.
7. **C3's deep insert** names the linked rows `talon_items` and `talon_events`. Microsoft names that list after the link itself unless told otherwise, so I expect a refusal that would look like "not possible". Read the real name after making.
8. **The app's generated files** are matched exactly, with title and contents only. Any new column stops publishing.
9. **Table address:** `/talon_days` is assumed. Microsoft says to read it, not guess it.

## 6. N1's real rows

| Part | Full | Least |
|---|---|---|
| Seeded versions | 17,000 | 8,500 |
| Bookmarks (61 a shape) | 122 | 61 |
| Live rows: 48 days, 310 inputs, 4 others | 362 | 362 |
| Step 0 (100-row group three times) | 309 | 309 |
| Rounds a to g, first trial, reopening | 172 | 172 |
| Step 1 bursts | 500 | 500 |
| Step 2 plain saves | 72 | 72 |
| Steps 4 and 5 timed saves | 864 | 432 |
| The two worst cases, 16 blocks each, in steps 4 and 5 | 384 | 0 (cut; 192 if kept) |
| Step 7 bursts (ten; then twenty) | 900 | 300 |
| Step 8 saves | 114 | 0 |
| **Total** | **about 20,800** | **about 10,700** |

- **How counted:** warm-up blocks are in. A plain save adds one row, a save with a version two. The 300 tracked inputs come from the draft-count job's 60 a week.
- **On top, if things go wrong:** up to 216 for each sitting run again, and a few dozen for repeated rounds.
- **The open point:** the design says every save writes a history row, and under way 2 a bookmark is that row's number. Yet it seeds versions only. One seeded history row a save adds 8,500 (**about 29,300**); a set for each shape adds 17,000 (**about 37,800**). The least set becomes about 19,200. Settle this before telling him.
- **Not rows, but requests:** the long saves make about 10,400 changes, each also a log entry if auditing is on.

## Not settled
- The actual table file and try scripts.
- Whether Microsoft marks the row id and the link's name column as custom.
- The real list name and table address.
- Whether the environment's auditing switch is on.
- Whether N1 seeds history rows: *settled the same night, it does not* (note 6 at the head of its design), so the totals above stand.

**Microsoft pages opened:** autonumber columns (two), column editing, column and table definitions, creating columns, date behaviour, change tracking, auditing, navigation properties, relationships, long-text maximum, the flow trigger.
