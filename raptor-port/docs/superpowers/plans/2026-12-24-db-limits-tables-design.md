# Making and removing the three practice tables by instruction: the design — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**Version 2, on paper, checked by a fresh Opus and mended by its points (`D:/raptor-work/565/reads/out/tables-check2.md`); section 6 is in its words. HE CHOSE this way on 24 Dec 26 (D4523; `raptor-port/docs/superpowers/briefs/2026-12-24-db-limits-two-questions.md`). Built only after his own yes to section 6 (D4310).** **Owed before section 6 is put to him:** a second list that makes the columns one by one, read in the same round as the first, because nobody knows whether Microsoft takes a table with all its columns in one instruction (section 9; D4523). What it adds to section 6 is said there. Section 6's point 5 carries on if Microsoft refuses the self-numbering column, but D4523 says stop and ask him: section 6 must settle that with his yes. **Its last day moves to 6 Feb 27,** put to him with section 6. By a fresh Fable; version 1 was read by a fresh Opus and a fresh Fable, both blind (the Fable in Astra's seat, D3464): the core safe, every instruction confirmed on Microsoft's own pages, serious gaps in how a run stops, resumes and is judged. The host's 17 decisions (H1 to H17): `D:/raptor-work/565/tables-decisions.md`; the reports: `D:/raptor-work/565/reads/out/tables-opus.md`, `tables-fable.md`. The build order: `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-tables-build.md`.

---

**Practice tables by instruction, version 2. [DB-LIMITS-TEST], chat 565, 24 Dec 26.** On paper; built only if he chooses A of question 2. H1 to H17 are the host's decisions.

## The answer
1. **Eight "make" instructions from one frozen list,** each table whole in one, and five deletes. The stop builds each itself and lets only that through, in order, one at a time, after asking again who is signed in.
2. **One journal is the record.** Each step is not sent, sent, made or refused. Any later window can settle a "sent" step: the journal says its name was read absent just before.
3. **"Absent" means one thing:** a well-formed list, read to its end, without the name. Anything else is "not known", and nothing is sent.
4. **A making is judged only on what matters:** a listed column, a link's delete rule, an ownership. The rest is written down.
5. **`tables make` carries on after any stop. `tables remove` works from the journal alone.**

## 1. The list: `practiceTables`, in `limits-shapes.mjs`
No new file. Addresses are under `/api/data/v9.2/`. Each instruction is a POST with `Content-Type: application/json`; 3 to 8 also carry `MSCRM.SolutionUniqueName: talon_practice`. No `If-None-Match`. Schema names are lower case. Labels are the thing's own name, in English (1033).

1. `publishers`: `uniquename` `talon_publisher`, `friendlyname` `Talon practice publisher`, `customizationprefix` `talon`, `customizationoptionvalueprefix` 72700.
2. `solutions`: `uniquename` `talon_practice`, `friendlyname` `Talon practice`, `version` `1.0.0.0`, `publisherid@odata.bind` `publishers(<the id read>)`.
3. to 5. `EntityDefinitions`: `talon_day` (`OrganizationOwned`), `talon_item` and `talon_event` (`UserOwned`). `IsActivity`, `HasActivities`, `HasNotes` false; the collection label is the name with "s". `Attributes`: `talon_name` (the primary name, text 300, left empty), then the columns of the check's section 2. Text: `FormatName` Text, its length. Long text: `Format` TextArea, 1,048,576. Whole number: `Format` None, full range. Date: `Format` DateOnly **and** `DateTimeBehavior` DateOnly.
6. and 7. `RelationshipDefinitions`, one-to-many: `talon_item_day`, `talon_event_day`. Referenced `talon_day`, `talon_dayid`; lookup `talon_dayid`. Delete `Restrict`, every other action `NoCascade`. Menu as on Microsoft's page: `UseCollectionName`, `Details`, 10000, labelled with the table's name.
8. `EntityDefinitions(LogicalName='talon_event')/Attributes`: `talon_serial`, text 40, `AutoNumberFormat` `{SEQNUM:10}`.

- Every column: `RequiredLevel` None. The change log is asked for on each of the three tables, as `"IsAuditEnabled": {"Value":true,"CanBeChanged":true,"ManagedPropertyLogicalName":"canmodifyauditsettings"}`; not on columns, which a table takes with it. Both are read back and written down. Microsoft's guide for the older versions says it can be set at creating; no page shows it in a making through the Web API. If a table reads back off, he is told before any speed is measured.
- **Publisher and solution: both needed.** The prefix belongs to the publisher of the solution an instruction names (the older plan, 4.7); the Teams flow is later made in this solution.
- **The running number stays,** last (H15). If 8 alone is refused, the run ends `DONE`, noted `serial refused`.
- **No publish instruction:** Microsoft publishes new items itself.

## 2. What the stop lets through
- **The eight are not in `rows`** (H10). The list is their only description, each entry naming its Microsoft page. The three delete forms are today's rows, used only through `shape`.
- **The reads,** named inside `readPolicy`, their forms beside the list. Today's: `WhoAmI`, `RetrieveCurrentOrganization`, `systemusers`. New, all lists: `organisation` (language, change-log switch), `publisherList`, `solutionList`, `tableList`; for one table `columnList`, `textColumns` (length, running-number format), `longColumns`, `wholeColumns`, `dateColumns` (format, behaviour) and `linkList` (ends, delete rule, navigation names). The definition reads carry `Consistency: Strong`. `approvedList`, `firstReads` and `vocabulary` stay.
- **An instruction leaves only if** the program asks for step *n* by number; *n* is the next; it was not sent in this window; nothing else is unanswered; `WhoAmI`, asked straight before, names the admin (H9); the address is the bound database's, of the kind "data"; and the request equals, whole, what the stop built. `hostKind` is asked as for a read: its rule against a change under the first list moves into this path, not away (H11).
- **Answers** (H5). 204: accepted. 400, 403, 405, 412, and 404 on steps 1 to 5: refused. Anything else, or nothing in 5 minutes: not known. After a refusal the name is read once: there, and this step was sent before, it is made and its id recorded. After a 204 the name is read every 15 seconds for up to 10 minutes. A delete answered 404 is "not known": the list decides.
- **Absent** (H3): only a well-formed 200 list, read to its last page, without that name or id. Anything else is "not known": stop, nothing sent. A "sent" thing is called absent only 10 minutes after its sending.
- **The id** is the list's, by name. The answer's id, the last in its header in either published form, must be one the list shows.
- **A lost or slow answer** (H4). That one request ends "unanswered, being read", and the same window reads on, every 15 seconds for up to 10 minutes. Any other unanswered request trips the stop as today.
- **If `Consistency: Strong` fails on a list:** refused, step 3 stops with nothing made. Ignored, the 10-minute rule outlasts Microsoft's 30-second cache.

## 3. The run
`tables make`: one more admin sign-in, about 10 minutes of his.
1. The window opens. He signs in as the admin only.
2. Two answers against the binding and his file. It stops for the environment, the organisation or the admin's own row.
3. With no journal yet: the user list, once. A difference from the binding is noted, never a stop (H7). Then `organisation` and the three lists. It stops for a `talon` name or prefix (`EXISTS`) or a language that is not English.
4. The store's lock is taken, and held to the end (H13). The journal is written: eight steps "not sent", the destination, the admin. The hold on journal and ledger starts here.
5. Every "sent" step is settled: what stands under its name is recorded as made (H2).
6. Each step in order. Read. There, and this step was sent at any time: made, its id recorded; a publisher, solution or table also gets its one ledger row, with its id (H1). There, and never sent: `STOPPED EXISTS`, nothing recorded, back to the agent. (`sentAt` is kept when a step goes back to "not sent".) Each run first writes the ledger row any made thing lacks. Absent: "read absent, sent" with its moment, the instruction, the reads. No step begins with under 15 of the window's 45 minutes left.
7. The comparison (H6). It fails only on a listed column missing or wrong (kind, length, date behaviour, running-number format), a link's delete rule, an ownership. Written down: Microsoft's own columns, any unlisted extra, the change-log flags and switch, change tracking, addresses, navigation names. The five deletes are built and matched, unsent.
8. The window closes, the stop is asked a last time, `DONE`.

**"Made" is a standing journal.** While it stands, `bind` and both `signin` answer `ALREADY_MADE`. `tables make` is refused while the accounts' mark stands.

## 4. Every way it can stop

| Stop | On file | At Microsoft | He sees | What next |
|---|---|---|---|---|
| Before the journal: sign-in, the two answers, a read not known | a note | nothing new | `STOPPED`, its code | `tables make` |
| `EXISTS`; language | a note | a stranger's thing | `STOPPED EXISTS`, `ENVIRONMENT` | back to the agent |
| Microsoft refuses step *n* | *n* refused | the steps before | `FAILED ROUTE_NO_SWITCH` | back to the agent; `tables remove`. No word sends *n* again (D4100) |
| An answer not known (401, 429, 5xx, 404 on 6 to 8) | *n* sent | unknown | `STOPPED`, after one read | `tables make` |
| No answer; not there after 10 minutes | *n* sent, its moment | perhaps coming | `FAILED SENT_UNCONFIRMED` | `tables make`; sends *n* again only if absent, 10 minutes on |
| Window closed, stop tripped, power cut, under 15 minutes left | sent, or less | unknown | `STOPPED`, or no line | `tables make` |
| `tables make` typed on a refused step 1 to 7 | as it was | unchanged | `STOPPED ROUTE_NO_SWITCH`, nothing sent | back to the agent; `tables remove` |
| The name stands with another id than the answer's; two things of one name | all recorded | them | `FAILED TARGET` | back to the agent; `tables remove` removes both |
| Another writer of journal or ledger; a second console | as it was | the steps before; perhaps *n* | `STOPPED FIRST_LOOK_CHANGED`, `LOCKED` | close the other; `tables make` |
| A listed instruction refused unsent | *n* sent | nothing of *n* | `FAILED REQUEST` | back to the agent: a fault of ours |
| Sign-in server, approval or private file changed | as it was | the steps before; perhaps *n* | `STOPPED HOSTS_CHANGED`, `NOT_APPROVED`, `BASE_CHANGED` | he restores the file, or back to the agent |
| The comparison fails | all made; the note, in fixed words | all eight | `FAILED TABLE_MISMATCH` | back to the agent, who reads the note: a corrected comparison, read by the four, or `tables remove` |

**`tables remove`:**

| Stop | He sees | What next |
|---|---|---|
| A delete refused | `FAILED ROUTE_NO_SWITCH` | `tables remove`: the delete is sent again |
| Still there after 10 minutes | `FAILED REMOVAL_INTERRUPTED` | `tables remove` |
| A read not known, the window closed, a stop, under 15 minutes left | `STOPPED`, its code, or no line | `tables remove` |
| Sign-in server, approval or private file changed | `STOPPED`, its code | he restores the file, or the by-hand procedure |

One gap is left: a making that lands after the removal has closed. The next `tables make` then says `EXISTS`, and it is cleared by hand.

## 5. The removal
Built, tested and read before the first `tables make`.
- **From the journal alone** (H8): never the list, its digest, a comparison, his mark's end or the user list.
- One window: the two answers against the destination and admin the journal holds; `WhoAmI` before each delete.
- It takes the store's lock and the hold as `make` does, and starts no delete with under 15 of the 45 minutes left.
- It looks for the name of every step ever sent, refused ones included, settles them as step 5 does, and calls none absent until 10 minutes after its sending.
- **Order:** item, event, day, solution, publisher (`removalOrder`); every recorded id, both of a doubled name.
- **Each:** its list. Absent: removed. Otherwise one delete, answers as in section 2, then the list for up to 10 minutes.
- **Refused, or still there:** stop. It is sent again only when he types the word again, and he is told so.
- **Never deleted:** a thing whose name the journal never sent.
- When the list shows a thing absent, its ledger row is marked `removed`; only when every one is may the journal close.
- `DONE` closes the journal, refused steps with it; the next `tables make` starts a new one.
- Refused while a role, flow or app of the test exists. A by-hand procedure for each of the five stays on file.
- **What can still shut it:** a changed sign-in server, approval or private file. Then the by-hand procedure.

## 6. For him: what becomes looser (asked only once he has chosen A of question 2)

**May the safety stop let the three practice tables be made, and later removed, by instruction?**

*What happens.* You type one command and sign in once, as the test admin only, in the same closed-off window. It takes about 10 minutes (a guess). Removing the tables later is a second command, with its own sign-in. If a run is cut off, typing the same command again carries on, with one more sign-in. If Microsoft refuses something, it stops and I come back to you.

*What becomes looser*
1. **Making.** Eight "make" instructions may leave the window:
   - a name tag that gives the tables their `talon` prefix
   - a folder for them
   - the three tables with their columns
   - two links between them
   - one column that numbers itself

   Each must match a list fixed beforehand. They go in order, one at a time, and before each one the test asks the database who is signed in. If something else already has one of the names, it stops.
2. **Removing.** Five "delete" instructions may leave it: the three tables, the folder and the name tag. Only things this test made. If a delete is refused, or gets no answer and the thing is still there, it is sent again only when you type the command again.
3. **Slow or lost answers.** The window may stay open 45 minutes, and one answer may take 5. If an answer is lost, the window no longer closes at once: the test looks for up to 10 minutes to see whether the thing arrived. A "make" is sent again only if you type the command again, at least 10 minutes have passed and the thing is not there.
4. **More reading.** It reads the lists of users, tables, folders and name tags, the details of our three tables, the environment's language, and whether its change log is on.
5. **The program decides alone that the tables are right.** It keeps the record in the test's private folder on your PC. No second chat confirms it. These are written down but do not stop it:
   - a change in the list of users
   - extra columns Microsoft adds
   - the change log staying off
   - Microsoft refusing only the self-numbering column

   I tell you if any of them happens.
6. **What it will not notice.** A new role, flow or app. It does not look at the Raptor app on the test account, and nothing on the list can touch an app.
7. **More sign-ins.** The window may open again while things of the test exist, for these two commands only. Each time, your sign-in passes through the extra Microsoft server you approved.
8. **When it ends.** Making ends at the end of 6 Feb 27. Removing has no end date, so you can always clear up.

*The worst case.* If Microsoft keeps refusing the deletes, up to five things stay on your test account until you clear them by hand on Microsoft's page. I give you the steps.

*Not certain.* We have never made a table this way. If Microsoft refuses partway, what was made may have to be removed before we try again.

*Still not allowed:* anything not on the list; changing or deleting anything the test did not make; saving a row; roles and the flow; any Power Apps page; any other environment; signing in with any other account, your work account included.

All four checkers read the change before it is used.

- **A (recommended): yes.** The later tests need these tables.
- **B: no, or change something first.** Nothing is made, and the test waits here.

## 7. Entries and tests
**Approved entries that change.** In `limits-guard-live.mjs`: `import ./limits-shapes.mjs`, `import ./limits-local.mjs`, `states`, `settle` (its comment only), `proofHosts`, `readPolicy`, `browserSource`. In `limits-guard.mjs`: `mayLook`; in `createGuard`, `protect` and `route`. Any other means stop.

**H4 against the code.** `protect` drops a time limit when it rebuilds the fetch's options, so it changes with `route`; `states` learns the one new ending. `readStates` and `requestStates` only call `states`; `settle` is called with a new word; `attach` and `browserMay` already allow the "dropped" that follows the stop's own giving up. By reading, their code stays byte for byte; the comment above `settle` names its three words, belongs to its approved text, and gains the fourth.

**In every reader's brief, as loosened or moved shared checks:** the new ending in `states`; the 5 minutes; the change rule moved from `hostKind` into the path; journal and ledger kept out of `proofHosts`' answer.

**Tests first:** in the build order, each with its red reason. **Existing tests that turn:** none is meant to; with the eight out of `rows`, the tests that run over every row stay.

## 8. Proved signed in nowhere, and what nobody can know
**Provable:** every test of the build order, on stand-ins answering in Microsoft's published forms.

**Not knowable before the sitting:** whether the database takes a change sent from the signed-in page at all (instruction 1 finds out, with nothing made); whether a table takes all its columns in one instruction, and arrives whole; whether the change log can be asked for at making; whether `Consistency: Strong` works on a list; how long a making or a delete takes.

## 9. What holds for the kit's way too
The list and its test. The reads, "absent", the comparison. The journal as the one record. The window opening with things made, the two-answer check, the noted user list. `tables remove`, whole. The new ending and the 5 minutes. A write before about 6 January, for the trial's no-activity rule.

**Dropped from the first design, and why.** The separate look run, its proposal, the Opus chat's single-use mark and the 60-second rule: nothing runs unseen. The lists of roles, flows, plug-ins and apps before and after: the stop saw every write. The Windows check, the card, the downloads, the printed words: there is no kit.

## What this rests on
- **Microsoft's pages:** mine of version 1, and the Fable reader's, which confirmed all eight instructions and the five deletes.
- **Reading the code, not run:** `states`, `protect`, `route`, `readStates`, `browserMay`, `openProfile`'s lock, the test over every row.
- **Guesses:** his minutes; 5 and 10 minutes as long enough; that each list comes in one page; that the environment's language is English.
- **Nobody has tried:** section 8's list.

## What the designer could not settle
*Settled since: 1 (the check: on the three tables only), 2 (the comment counts: `settle` is named), 4 and 9 (mended).*
1. **Asking for the change log at making.** I kept it in the list and made its answer "written down" (H6). The Fable reader found it documented only as an update. If Microsoft refuses the property, step 3 ends refused with the publisher and solution made, and the list must change. Leaving it out is the safer list; the host's call.
2. **H4's entries.** By reading, only `states`, `protect` and `route` change. I could not see whether the checker's approved text of `settle` takes in the comment above it, which names its three words; if it does, `settle` is a fourth entry.
3. **`leave` and the `FIRST_LOOK_CHANGED` reason** rest on the accounts' parts 3 and 2, which are not built.
4. **H7 against the accounts' design.** Its head point 1 still calls `bind`'s comparison in this window a hard condition. This design follows H7; the host mends that point, as H7 says.
5. **H2's "two things under one name".** Built as decided. I know of no page saying Microsoft allows two, and none saying it refuses.
6. **Whether a list of definitions ever comes in pages,** and whether `Consistency: Strong` works on a list. Both are found at step 3, before anything is made.
7. **The language stop's code.** I used `ENVIRONMENT` so that no new code is needed.
8. **72700** is the number in Microsoft's own sample; any in its range would do, as no choice column uses it.
9. **The question page** still says "about 26" instructions; it is 8, and 5 deletes.
10. **No probe this round.** Nothing was run and no file written; version 1's probe never ran either.
