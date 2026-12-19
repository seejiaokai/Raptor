# Amendment to my plan — the kit is a written guide, not a tool (coordinator's note, 14 Dec 26)

My first report was already delivered when this note arrived, so this amends it. I did not open the kit's files and quote none of it; everything below rests on the coordinator's summary only.

## What is dropped

- **§1.2 "The kit's slot" whole**: the kit card, `checkKitCard`, the per-tool adapter, the hash check, the dry-run and before/after wrap.
- **Tests K1 and K2**, and build step 8.
- **§7 point 3** as written (the kit does not bring `pac` back; v2 §2's "`pac` is not used" stands).
- **Open questions 8 and 9.**

## What replaces it: the practice table list, made through the maker pages

**Built**

| Thing | Where | Why |
|---|---|---|
| The practice table list: three tables (`talon_day`, `talon_item`, `talon_event`), written in the kit's format | `D:/raptor-work/398-db-limits/private/table-list/` until the Opus chat rules otherwise | The format is the kit's, and the kit is confidential. Whether a file in that format may sit in the public project is not mine to assume (question A below). |
| `checkTableList(list)` — a pure check of our own list, with tests on made-up lists | Public project, `raptor-port/scripts/limits/limits-tables.mjs` | It knows only our own rules, in our own words; nothing of the kit's text. |
| `compareTables(list, readBack)` — the list against what the maker pages show after the driver made the tables | Same file | The driver must not be its own witness. |

**`checkTableList` refuses a list when:**
- it has more than three tables, or a table or column whose name does not start `talon_` (D3402, D1753);
- a table has no "who can see and edit" rule for each of the four test roles;
- a text column has no maximum length;
- a choice has a value without a fixed number;
- a link is not marked as one of the three kinds the coordinator named;
- a person is identified by anything but a 36-character directory object id column (an email-shaped column refuses);
- it has a delete rule in place of an active/inactive mark;
- it holds any real value (the sweep runs over it: made-up examples only).

**The driver makes the tables** as the test admin through `mutate` only (§1.1 E unchanged: fence, session details, address and account checks, ledger, his-clicks wall). One extra rule in `mutate`'s target check: a new table, column or choice is allowed only if its name is in the checked list. So the list is the allow-list for what may be made, and the ledger is the list for removal.

**After the making:** the driver reads each table's columns, lengths, choice numbers and link kinds back from the maker pages; `compareTables` must show no difference, and the tables and solutions lists must differ from before by the three tables only. The hosting app must be unchanged.

## Fail-first tests (replace K1, K2)

| # | Test | Planted | Asserts |
|---|---|---|---|
| T1 | list too big or wrong prefix | a fourth table; a column without the prefix | refused |
| T2 | list missing a required part | one fixture each: no role rule, no text length, a choice without a number, an unmarked link, an email column for a person, a delete rule | each refused, named |
| T3 | a real value in the list | a planted id or address in an example | the sweep refuses it |
| T4 | made is not what was listed | read-back with a longer text length, a renumbered choice, a different link kind, an extra column, a fourth table | `compareTables` fails, naming each |
| T5 | the driver makes something off the list | `mutate` asked to create a table or column not in the list | refuses, `fn` never called |

Build order: these slot in as step 8 (in place of the kit card). T5 extends the driver guard of step 5.

## The kit's own security checks, taken up where they fit

The coordinator's summary names two checks the kit expects after hand-over. Both strengthen my §2 and cost little:

1. **The least-privileged user can open the app.** This is my `Talon none` baseline; no change, but name it as the kit's check in the record.
2. **Each table's rule holds through a direct database query too.** Add to §2: every allowed and refused probe is run twice, once through the harness and once as the same account straight at the database's own web address in that account's signed-in profile (reads only for the "allowed to see" rules; a refused write is tried through the harness only). `checkProbe` gets a `door` field, and a rule that holds in the harness but not at the direct door is a finding, never a pass. Add to test R3: "refused in the harness, allowed at the direct door" must fail. This overlaps try W1; the milestone needs it for one table only.

## What this changes in "wrong, missing or unsafe in v2"

- **Replaces point 3:** v2 §8 says the tables are "made with the IT side's own kit". The kit makes no tables; it gives the format. v2 §3.1 and §8, and the tries list's "left out on purpose: the IT side's kit" line, should say: the practice table list is written in the kit's format and the tables are made through the maker pages. D4042's first branch as he ruled it cannot happen as worded, so this is a reading of his ruling and goes to him (the coordinator says his answer is pending).
- **New point:** the kit's real security checks happen after the IT side builds the tables and connects the app. On his test account the agent does that building itself, as an admin. So a pass here shows the rules can hold, not that the IT side's build will hold them. The report should say so beside every permission result.
- **New point:** the test's four roles and the list's "who can see and edit, by role" must be the same four names, or the list and the permission set-up drift apart. `checkTableList` takes the role names from the one place §2 defines them.

## Open questions — changes

Dropped: 8, 9. Added:

- A. May the practice table list, written in the kit's format but with our own made-up tables, go into the public project, or does the format itself count as the kit's and stay on D? (D1530 keeps the kit's own files out.)
- B. Who writes the practice table list? It needs someone who may read the kit's format; I was told not to open it, so my `checkTableList` rules come from the coordinator's summary and need checking against the real format by whoever may read it.
- C. Does the kit's format fix anything the maker pages cannot set by clicking (a link kind, a choice's number)? If so, that is itself a limit to report, not a reason to change the list quietly.
- D. Is running an account's read straight at the database's own web address within D4041 ("runs the test app as his three test accounts")? I assumed yes for reads; it is try W1's method too.