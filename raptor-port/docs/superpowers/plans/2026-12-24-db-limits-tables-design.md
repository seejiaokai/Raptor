# Making and removing the three practice tables by instruction: the design — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**Version 3, on paper (chat 578, 24 Dec 26).** He chose this way on 24 Dec 26 (D4523; `raptor-port/docs/superpowers/briefs/2026-12-24-db-limits-two-questions.md`). **His yes: 24 Dec 26 (D4526),** to a shorter version of section 6. **What that version left out was put to him the same day in plain words, and he said yes ("a"): all of it may be built; the second list runs only after he is asked again. He also said yes to a lost "make" (if absent, 10 minutes on) or a failed delete being sent again when he types the command again (section 6, points 2 and 3).** Versions 1 and 2 were a fresh Fable's: version 1 read by a fresh Opus and a fresh Fable, both blind (the Fable in Astra's seat, D3464), version 2 by a fresh Opus. The host's 17 decisions (H1 to H17): `D:/raptor-work/565/tables-decisions.md`; the reports: `D:/raptor-work/565/reads/out/tables-opus.md`, `tables-fable.md`, `tables-check2.md`. The build order: `raptor-port/docs/superpowers/plans/2026-12-24-db-limits-tables-build.md`.

**New in version 3, by the host; read by a fresh Opus, every point of its report taken (`D:/raptor-work/578/tables-read3.md`):**
- **Section 1b, the second list** (D4523): the columns one by one, kept in reserve.
- **Microsoft's columns page says a table may be sent with its columns in the one instruction** ("Create and update column definitions using the Web API", opened by the host). The one example of a table being made ("Create and update table definitions using the Web API") sends its name column only, and we have never tried it. So the first list is the documented way, the second a spare.
- **"Busy"** (section 2): a refusal that only says another change is running at that moment.
- **The removal** (section 5) no longer looks for columns and links: a refused column could have shut it for good.
- **Section 6** asks him for two exceptions to D4523's "if Microsoft refuses one, stop and ask": the self-numbering column, and "busy". Its last day is 6 Feb 27.

**Changed after the readers of the built program:** what counts as refused (D4538, his yes of 24 Dec 26), and whose a thing is, by counting the sendings (D4542, his yes of 25 Dec 26): sections 2 to 5, the whole of it in section 2b. How both were built: the build order, "Mended after the first two readers" and "What is ours, by counting". Changed again after the three readers of the counting, and after the three of that mend (25 Dec 26): the build order, "Mended after the readers of the counting" and "The last round"; after the last two readers (the same day): "The close"; after Astra's first seat: "Astra's first seat"; and after the reader of that cure: "The reader of that cure". The one board (section 2b) came after that; its tests are in `limits-tables-gone`. (The redesign was made by a fresh Opus on extra thinking, for this once: D4539, used up 25 Dec 26.)

---

**Practice tables by instruction.** H1 to H17 are the host's decisions.

## The answer
1. **Eight "make" instructions from one frozen list,** each table whole in one (26 from the second list, 1b), and five deletes. The stop builds each itself and lets only that through, in order, one at a time, after asking again who is signed in.
2. **One journal is the record.** Each step is not sent, sent, made or refused. Any later window can settle a "sent" step: the journal says its name was read absent just before.
3. **"Absent" means one thing:** a well-formed list, read to its end, without the name. Anything else is "not known", and nothing is sent.
4. **A making is judged only on what matters:** a listed column, a link's delete rule, an ownership, a set name. The rest is written down.
5. **`tables make` carries on after any stop of a making; once a removal has sent a delete it is refused until a removal has ended `DONE` (section 5). `tables remove` works from the journal alone.**

## 1. The list: `practiceTables`, in `limits-shapes.mjs`
No new file. Addresses are under `/api/data/v9.2/`. Each instruction is a POST with `Content-Type: application/json`; 3 to 8 also carry `MSCRM.SolutionUniqueName: talon_practice`. No `If-None-Match`. Schema names are lower case. Labels are the thing's own name, in English (1033).

1. `publishers`: `uniquename` `talon_publisher`, `friendlyname` `Talon practice publisher`, `customizationprefix` `talon`, `customizationoptionvalueprefix` 72700.
2. `solutions`: `uniquename` `talon_practice`, `friendlyname` `Talon practice`, `version` `1.0.0.0`, `publisherid@odata.bind` `publishers(<the id read>)`.
3. to 5. `EntityDefinitions`: `talon_day` (`OrganizationOwned`), `talon_item` and `talon_event` (`UserOwned`). `IsActivity`, `HasActivities`, `HasNotes` false; the collection label is the name with "s". `Attributes`: `talon_name` (the primary name, text 300, left empty), then the columns of the check's section 2. Text: `FormatName` Text, its length. Long text: `Format` TextArea, 1,048,576. Whole number: `Format` None, full range. Date: `Format` DateOnly **and** `DateTimeBehavior` DateOnly.
6. and 7. `RelationshipDefinitions`, one-to-many: `talon_item_day`, `talon_event_day`. Referenced `talon_day`, `talon_dayid`; lookup `talon_dayid`. Delete `Restrict`, every other action `NoCascade`. Menu as on Microsoft's page: `UseCollectionName`, `Details`, 10000, labelled with the table's name.
8. `EntityDefinitions(LogicalName='talon_event')/Attributes`: `talon_serial`, text 40, `AutoNumberFormat` `{SEQNUM:10}`.

- Every column: `RequiredLevel` None. The change log is asked for on each of the three tables, as `"IsAuditEnabled": {"Value":true,"CanBeChanged":true,"ManagedPropertyLogicalName":"canmodifyauditsettings"}`; not on columns, which a table takes with it. Both are read back and written down, in our own words only: `on`, `off` or `not known`, of the environment, of each table and of each column whose name is in the form of ours. Microsoft's guide for the older versions says it can be set at creating; no page shows it in a making through the Web API. If the environment, a table or a column reads back `off` or `not known`, he is told before any speed is measured.
- **Publisher and solution: both needed.** The prefix belongs to the publisher of the solution an instruction names (the older plan, 4.7); the Teams flow is later made in this solution.
- **The running number stays,** last (H15). If it alone is refused, the run ends `DONE`, noted `serial refused` (his yes: section 6).
- **No publish instruction:** new and deleted items are published by themselves (Microsoft, "Publish customizations"). The columns page's "must publish" is about updating a column, which nothing here does. A later update, such as switching on the change log, must settle this again.

## 1b. The second list: the columns one by one (D4523)
**When.** Only after he is asked, and only where it can help: Microsoft refused a table sent whole (step 3, 4 or 5) and its code does not point elsewhere, or took it and left listed columns out (`TABLE_MISMATCH`). It cures nothing else: both lists ask for the change log inside steps 3 to 5, so if that may be the cause, the list is corrected and read again first.

**The same facts, cut differently: 26 instructions.**
- 1 and 2: as in the first list.
- 3 to 5: the three tables, each with `talon_name` alone in `Attributes`; every other property as in the first list.
- 6 to 23: the 18 plain columns, each a POST to `EntityDefinitions(LogicalName='<table>')/Attributes`, its body the column's own entry of the first list, unchanged. Day: title, contents, date. Item: title, contents, kind. Event: title, contents, kind, record, week, actor, save, stamp, at, digest, pos, count.
- 24 and 25: the two links. 26: `talon_serial`. As in the first list.
- 3 to 26 carry the solution header. Microsoft's page shows this address, header and answer (204, the id last in `OData-EntityId`) for one column.

**One source.** Both lists are built from `practiceTables`, by `tableSteps(publisherId,form)`, `form` being `whole` or `single`. No fact is written twice.

**Which list runs.** His mark's `list` holds the fingerprint of one form's finished instructions (built with a fixed stand-in for the publisher's id), so a changed address, header or order shows too; the journal keeps the one it was opened with. No new word, no new key in the mark. **Never mixed:** `tables make` on a journal of the other form is `STOPPED NOT_APPROVED`, nothing sent; `tables remove` comes first. So going over costs a removal and a new making, each with its sign-in.

**What stays the same.** Every rule of sections 2 to 5, read by place: a 404 is a refusal on steps 1 to 5 and "not known" from 6 on; "the last step" is the running number, 8 or 26. A column's name is looked for in its own table's `columnList`. The comparison is the same one, at the end. Five ledger rows, five deletes: columns and links go with their table. The removal waits as section 5 says.

**Longer.** Each step is a question, up to three reads, an instruction and a read, so 26 may take 15 to 25 minutes (a guess). The 15-minute rule may then end a run early: the same word carries on, with one more sign-in.

## 2. What the stop lets through
- **The list is not in `rows`** (H10). The list is their only description, each entry naming its Microsoft page. The three delete forms are today's rows, used only through `shape`.
- **The reads,** named inside `readPolicy`, their forms beside the list. Today's: `WhoAmI`, `RetrieveCurrentOrganization`, `systemusers`. New, all lists: `organisation` (language, change-log switch), `publisherList`, `solutionList`, `tableList`; for one table `columnList`, `textColumns` (length, running-number format), `longColumns`, `wholeColumns`, `dateColumns` (format, behaviour) and `linkList` (ends, delete rule, navigation names). The definition reads carry `Consistency: Strong`. `approvedList`, `firstReads` and `vocabulary` stay.
- **An instruction leaves only if** the program asks for step *n* by number; *n* is the next; it was not sent in this window; nothing else is unanswered; `WhoAmI`, asked straight before, names the admin (H9); the address is the bound database's, of the kind "data"; and the request equals, whole, what the stop built. `hostKind` is asked as for a read: its rule against a change under the first list moves into this path, not away (H11).
- **Answers** (H5). 204: accepted. 400, 403, 405, 412, and 404 on steps 1 to 5: refused, for a making only if the answer carries Microsoft's own code (D4538); without it, not known. Anything else, or nothing in 5 minutes: not known. **Busy:** a refusal whose body carries one of Microsoft's codes for "another change is running at this moment" (`0x8004F061`, `0x8004F062`, `0x8004F063`, `0x8004F064`, `0x8004F067`, `0x80090412`; its page of error codes) is not known, noted `busy`: nothing was started, so nothing was made, and the same word carries on, 10 minutes on. So are seven more, which do not say that nothing was started; the 10 minutes and the read cover it: `0x80071154` and `0x80071151` (another operation, or another solution's installation or removal, at the same time), `0x8004F077` and `0x80090447` (another metadata process, or operation, in progress), `0x80090446` (another generation of the database's own cascade procedures already running), `0x80048563` and `0x80048543` (cut off, or out of time: "this may be because" of a schema customization, or a solution's import). With any other code of Microsoft's it is a refusal. **What this list cannot know:** it is Microsoft's page as it stood on 25 Dec 26, searched by keyword (4,478 rows), not read row by row. A code that the search missed, one that came later, or one for a lost connection or a time-out that names no other change, counts as a refusal: the step is never sent again and all is removed and made anew; if that request had made something all the same, it is called another's, left, and told. The status and Microsoft's code are kept in the step's `answer`. After a refusal the name is read once. With an earlier sending of the step still open that one may have landed, so until that read the step stays "sent", with its answer (section 2b). After a 204 the name is read every 15 seconds for up to 10 minutes. A delete answered 404 is "not known": the list decides.
- **Absent** (H3): only a well-formed 200 list, read to its last page, without that name or id. Anything else is "not known": stop, nothing sent. Anything of ours is absent only by the rule of section 2b. A "sent" thing is called absent only 10 minutes after its sending.
- **The id** is the one the answer names, the last in its header in either published form, kept as the answer comes. The list must then show it. If the answer names none, or none came, the list's id is taken by its name, as section 2b allows.
- **A lost or slow answer** (H4). That one request ends "unanswered, being read", and the same window reads on, every 15 seconds for up to 10 minutes. Any other unanswered request trips the stop as today. Nothing leaves once his sign-in tab is closed, even if the reads' own tab still answers.
- **If `Consistency: Strong` fails on a list:** refused, step 3 stops with nothing made. Ignored, the 10-minute rule outlasts Microsoft's 30-second cache.

## 2b. Whose a thing is: count the sendings (D4542)
> A sending makes one thing at most. It is **closed** when Microsoft's answer names the thing, or says that nothing was made. Until then it is **open**.
> 1. What an answer named is ours.
> 2. What no answer named can be ours only while a sending is open, and never more of them than are open. It is then ours **by its name alone**, and a removal tells him before it deletes anything.
> 3. Everything else is another's: never built on, never deleted, always told.

The journal holds of each step `open` (how many sendings are open), `ids` (on record), `byName` (those of them that no answer named), `told` (he was told of these: saved as the command's last act, only when the run has stopped with that line) and `moments` (the moment of every sending). Which sending made which thing is never asked. The ledger's row of a thing says `shown` once a list read for a name shows it, in a making or a removal; `removed` once a removal's list does not show it, shown before or not. A list that shows it again takes `removed` off. All this only in the rows of what the open journal has on record, never in that of an earlier journal's thing.

**There, absent, not settled: one board for both runs.** A reading of a list speaks of everything of ours that the list can show: each id on record, and each name under which a sending still open may yet bring a thing. Of each of these the run keeps one fact: since when every reading of its list has lacked it. The reading itself writes that down, for all of them at once, whichever step asked for the list.
- **There:** the last reading of its list showed it.
- **Absent:** every reading of its list for 15 seconds or more has lacked it, so two in a row at least. One alone may be a slip.
- **Not settled:** anything else. The list is read again 15 seconds on, and then it is there or absent. Nothing is decided on a thing that is not settled: no "gone", no row marked `removed`, no step called "not sent" or "refused", nothing sent again, no `DONE`. If that next reading is not known: `STOPPED FORM`; after a refused or busy delete, that ending instead (section 5).

**How a making knows its things: by their ids, on every list, not only on their own turn** (Astra, 25 Dec 26). Every thing on record that belongs on a list the making reads must stand there under its name by its own id, alone; else the run ends and builds nothing on it.
- Another's beside it or in its place, or two of ours: as rows 7 and 9 to 13, at once.
- Not there: a list may be a little behind, so it is read again until 10 minutes after that thing's sending. Then "gone", `FAILED TABLE_MISMATCH`, if it is absent; at once, if the list shows it under another name.
- **An instruction leaves only after the lists of what it names were read, since the last one left:** the folder (steps 3 and on), and the tables (a column or a link). The publisher is named by its id.
- The comparison reads by the same rule and judges only what is on record: a column under the refused running number is left out of it, whatever it is like.
- Not under it: what is not on record. So a stranger's column under the refused running number is told and left, as below. Whose a thing is, a removal judges by rows 2 to 13.

| End of a sending | It is | On file |
|---|---|---|
| Accepted, naming an id | closed | that id at once, "made" |
| Accepted, naming none | open | "sent" |
| Refused with Microsoft's own code (400, 403, 405, 412; 404 on steps 1 to 5) | closed | "refused"; with an earlier one open, "sent" until its name is read |
| Refused without a code | open | "sent" |
| Busy, the six codes "Cannot start the requested operation" | closed | "sent" |
| Busy, the seven other codes (section 2) | open | "sent" |
| Any other number (401, 429, 5xx; 404 from step 6 on) | open | "sent" |
| No answer in 5 minutes; the window closed; cut before the answer was written; held back by the stop after "sent" was written | open: it is counted as "sent" is written, before it leaves | "sent" |

**Every case, steps 1 to 5.** M is a making, R a removal; "goes on" ends `DONE` if nothing else stops it. The words in quotes are the note's.

| # | On file | There | Whose | A making | A removal |
|---|---|---|---|---|---|
| 1 | never sent | nothing | – | sends it | nothing to do |
| 2 | never sent | something | another's | "there and never sent", `STOPPED EXISTS` | "there, and not ours", leaves it, goes on ¹ |
| 3 | none open, none on record (refused, or busy) | nothing | – | Refused: "refused", `FAILED ROUTE_NO_SWITCH`; every later word "refused before", `STOPPED ROUTE_NO_SWITCH`; never sent again. Busy: "busy", `STOPPED SENT_UNCONFIRMED`, sent again 10 minutes on; "busy twice", `STOPPED ROUTE_NO_SWITCH` | goes on, does not wait |
| 4 | the same | something, at once or days later | another's | at once "refused, and there" or "busy, and there", ended as 3; later "there, and not ours", `STOPPED EXISTS` (refused: "refused before", not read) | "there, and not ours", leaves it, goes on ¹ |
| 5 | an id its answer named | that one | ours | builds on it. With an earlier sending still open also "sent without a clear answer" | deletes it, without asking. With an earlier sending still open also "sent without a clear answer" |
| 6 | the same | nothing | ours, not listed yet, or gone | waits to 10 minutes after its sending, never sends it again: "not there after 10 minutes", `FAILED SENT_UNCONFIRMED`; later "gone", `FAILED TABLE_MISMATCH` | waits as long, "on record, and not there", marks its row, goes on. If no list ever showed it (no `shown` in its row), every later removal names it again, the one that ends `DONE` too; otherwise one run says it |
| 7 | the same, none open | another, beside it or in its place | the other is another's | "there, and not ours", `FAILED TARGET` | deletes ours, leaves the other, "there, and not ours", goes on ¹ |
| 8 | open, none on record | nothing | perhaps still coming | waits to 10 minutes, "not there after 10 minutes", `FAILED SENT_UNCONFIRMED`; the word again sends it once more. After a number: one read, "not known" or "busy", `STOPPED SENT_UNCONFIRMED`; "busy twice" running, `STOPPED ROUTE_NO_SWITCH` | waits as long, until it is absent; "sent without a clear answer", goes on |
| 9 | open | as many as are open, or fewer | **ours by the name alone** | takes them, "sent without a clear answer"; one: goes on; two: "two things", `FAILED TARGET` | "by its name alone", `STOPPED SENT_UNCONFIRMED` before any delete; the word again deletes them, "sent without a clear answer" |
| 10 | open, and an id that a later answer named | that one and another | the first ours, the other as 9 | as 9, two | as 9 |
| 11 | open | more than are open | one may be ours, **nobody can say which** | takes none, "there, and more than was sent", `FAILED TARGET` | deletes nothing, the same |
| 12 | taken by its name | nothing: cleared by hand | gone | "gone", `FAILED TABLE_MISMATCH` | "on record, and not there", marks its row, goes on, "sent without a clear answer" |
| 13 | taken by its name, now gone | another one | as 11: one sending cannot have made both | as 11 | as 11 |
| 14 | anything | the list is not whole when a name is looked for (not the one read after a numbered answer: that ending is the answer's own; but a refusal with an earlier sending open ends `STOPPED FORM`) | nothing is said | `STOPPED FORM`, sends nothing | the same |
| 15 | the removal has ended, or read its list for the last time; or the last two readings of that list both slipped | it lands after that, or stood there all along | ours, or perhaps ours | `STOPPED EXISTS` | that `DONE` had said "sent without a clear answer" or "on record, and not there"; cleared by hand |

¹ If the other's thing holds ours: the other's solution on our publisher: Microsoft refuses that delete (its page of the solution table: `publisher_solution`, Delete `Restrict`), "delete refused", `FAILED ROUTE_NO_SWITCH`, until its maker takes it away. The other's table linked to one of ours: the next point.

- **Another's table with a link to any of our three tables: by Microsoft's pages our delete may change it. Not tried.** Deleting a table also deletes its relationships with other tables ("Dependency tracking for solution components"), and deleting a one-to-many relationship deletes the lookup column on the related table ("Create and edit One-to-many or Many-to-one table relationships"). So the other's table would lose that column and what stood in it. If that link is a parental one, the other's rows that hang on rows of ours are deleted too ("Create and edit tables"); the speed trial's made-up rows will have stood there (D4520). Microsoft refuses the delete while something else needs that column, such as a form that shows it. The link's own delete rule, `Restrict`, is about rows, not about the table. The program cannot see such a link: its one question about links asks for those that start at our own tables, and a new question would change the safety stop. **So it is looked for by hand before every removal while any of our three tables may still stand** (the build order, "By hand"; the agent's rule): if another's stands there, nothing is deleted and he is told. Section 6 promises that nothing the test did not make is changed: whether this may stay so **is his to decide, before the first `tables make`**.

- **Steps 6 and on** (columns, links) are counted the same way and never deleted singly, so he is told of none. At the comparison too a list that is not whole and well formed is "not known", never "missing": `STOPPED FORM`. Nor is "not known" ever a difference. An answer may leave out a table's ownership or set name, a column's kind, or a link's tables, column or delete rule; or one of the four lists that say a column's length, format, range or behaviour may hold a row without a name, or not say it, once, of a column of ours: `STOPPED FORM` too, and the run's note says each of them once, in one fixed word of ours ("format not known"). A true difference met in the same run is not said; it shows once the check is corrected. The running number refused at its only sending, and a column of its name there: `DONE`, "there, and not ours". Refused with an earlier sending still open, it is looked at once more at the comparison: there, it is taken by its name, "sent without a clear answer", and compared like any other; more than are open, `FAILED TARGET`. One that lands after that comparison stands there unsaid until `tables make` is typed again, and goes with its table.
- **When he is told:** the removal first settles every name that may hold something of ours and names all he must be told of in one go. **He was told only when the run has stopped with that line:** the mark is saved for all of them at once, after the window has closed, and only if that refusal leads the line. After a cut, a failed save or another line he is told again, but for a cut between that save and the printing of the line. Something that turns up later, during the deleting too, stops the run before that thing goes; what went before stays deleted. That is never more often than sendings are open, but it may cost more than the one extra sign-in he was told of (the agent's reading). The look, the word again and what is cleared by hand: the build order, "What is ours, by counting".
- **Where it cannot know:** row 9 falls on "ours", but only after he was told; rows 11 and 13 on "touch none"; rows 8 and 15 on `DONE`, with a true word left in the note. Row 4 rests on Microsoft's word that nothing was made.
- **After a look that says "another's", no tables word is typed until its maker has taken it away (the agent's rule).** He counts as told, so the next `tables remove` would delete it, and a `tables make` would build on it. While it stays, the journal stays open and `bind` and `signin` stay shut. No maker found, or the maker will not: the agent stops and puts it to him. He has no command that tells the program a thing is not ours.
- **The agent's readings, not asked of him** (D4538 or D4542 marks the first, the second and the last so): nothing is deleted while more stands there than was sent; a thing that is not ours is left, and the removal goes on; the six codes that say nothing was started close a sending; the seven other codes count as his "busy" exception (D4526), though Microsoft words two of them "may be"; a removal may end `DONE` with a sending still open; nobody, he included, makes anything under these names while the journal is open.
- **Two of one name:** by Microsoft's page of error codes it refuses a second table, solution, link or column of a name; no page says so of a publisher. So rows 10 and 11 can happen to step 1 only, if at all.

## 3. The run
`tables make`: one more admin sign-in, about 10 minutes of his.
1. The window opens. He signs in as the admin only.
2. Two answers against the binding and his file. It stops for the environment, the organisation or the admin's own row.
3. With no journal yet: the user list, once. A difference from the binding is noted, never a stop (H7). Then `organisation` and the three lists. It stops for a `talon` name or prefix (`EXISTS`) or a language that is not English. A publisher whose prefix the answer leaves out, or gives as no text, is "not known": `STOPPED FORM`, the note saying "publisher prefix not known". One given as empty has none, and is in nobody's way (perhaps Microsoft's own; not known).
4. The store's lock is taken, and held to the end (H13). The journal is written: every step of its list "not sent", the destination, the admin. The hold on journal and ledger starts here.
5. Every "sent" step is settled: what stands under its name is recorded as made, as far as section 2b takes it for ours (H2). Absent, but under 10 minutes since its sending: the window waits, reading, then goes on. A column or a link whose table is gone is not looked for: "gone", `FAILED TABLE_MISMATCH`, and the removal is the way on.
6. Each step in order. The folder and the tables that it names are read, then its own name (section 2b). There, and ours by section 2b: made, its id recorded; a publisher, solution or table also gets its one ledger row, with its id (H1). There, and never sent, or every sending of it closed with nothing on record: `STOPPED EXISTS`, nothing recorded, back to the agent. (`sentAt` is kept when a step goes back to "not sent".) Each run first writes the ledger row any made thing lacks. Absent: "read absent, sent" with its moment, the instruction, the reads. No step begins with under 15 of the window's 45 minutes left.
7. The comparison (H6). It fails only on a listed column missing (the running number aside, when its step is refused) or wrong (kind, length, date behaviour, running-number format), a link's delete rule, an ownership, a table's set name. Written down: Microsoft's own columns, any unlisted extra, the change-log flags and switch, change tracking, navigation names, the set names too. The five deletes are built and matched, unsent.
8. The window closes, the stop is asked a last time, `DONE`. A run that stops only then ends its own note with "not done", because the window's note has said `OK`, also if the stop trips just as that note is written; the line says why.
   **The last word** is the reading after the window has closed: the stop once more, then his approvals and his file, then the journal and the ledger; what changes after it, or at Microsoft after its last list, does no harm, because nothing can leave a closed window, all that was sent is on record, and the next word reads all of it anew before it sends anything.

**"Made" is a standing journal.** While it stands, `bind` and both `signin` answer `ALREADY_MADE`. `tables make` is refused while the accounts' mark stands, and asks that again with its last question before the window.

## 4. Every way it can stop

| Stop | On file | At Microsoft | He sees | What next |
|---|---|---|---|---|
| Before the journal: sign-in, the two answers, a read not known | a note | nothing new | `STOPPED`, its code | `tables make`; `FORM` once more: back to the agent, who corrects the check (section 8) |
| `EXISTS`; language | a note | another's thing, or one of ours that landed after a removal (2b, row 15) | `STOPPED EXISTS`, `ENVIRONMENT` | back to the agent |
| Microsoft refuses step *n* | *n* refused | the steps before | `FAILED ROUTE_NO_SWITCH` | back to the agent; `tables remove`. No word sends *n* again (D4100). Step 3, 4 or 5 of the first list, and the code does not point elsewhere: he is asked about the second list (1b) |
| An answer not known (401, 429, 5xx, busy, 404 from 6 on, a refusal without Microsoft's code) | *n* sent | unknown | `STOPPED`, after one read | `tables make`; busy twice running on one step: back to the agent |
| A list not known once the journal stands, the comparison's too | as it was | all that was sent | `STOPPED FORM`. The note says what an answer left out; no such word: a list did not come whole, or a row of it has no id or name | `tables make` once more; the same again: back to the agent, who corrects the check (section 8). Nothing is removed for it |
| No answer; not there after 10 minutes | *n* sent, its moment | perhaps coming | `FAILED SENT_UNCONFIRMED` | `tables make`; sends *n* again only if absent, 10 minutes on. If its answer had named an id, *n* is "made" and never sent again: the next run says "gone", `FAILED TABLE_MISMATCH` |
| Window closed, stop tripped, power cut, under 15 minutes left | sent, or less | unknown | `STOPPED`, or no line | `tables make` |
| `tables make` typed on a refused step, the last one aside | as it was | unchanged | `STOPPED ROUTE_NO_SWITCH`, nothing sent | back to the agent; `tables remove` |
| The name stands with another id than the answer's or than the one on record; two things of one name; more than were sent | what is ours by section 2b, rows 7, 9 to 11 and 13 | them | `FAILED TARGET`, the note naming the step | back to the agent; then `tables remove`. More than were sent: one is cleared by hand first |
| Something stands under a name whose every sending was closed, with nothing on record | as it was | another's thing | `STOPPED EXISTS`, "there, and not ours" | back to the agent; `tables remove` leaves it |
| A thing on record is not there; a column on its way, and its table gone | as it was | the rest | `FAILED TABLE_MISMATCH`, "gone" | back to the agent; `tables remove` |
| A step with an earlier sending open is refused, and the one read of its name is not known | *n* sent, with that answer | the earlier sending may have landed | `STOPPED FORM` | `tables make`: there, made; absent, refused, and not sent again |
| His approval or private file changed while the window closes | all as the run left it | as the run left it | `STOPPED FIRST_LOOK_CHANGED` | he restores it; the same word again, which sends nothing twice |
| `tables make` typed once a removal has sent a delete, and none has ended `DONE` since | as it was, and a note, "removal begun" | perhaps a delete of ours still under way | `STOPPED REMOVAL_INTERRUPTED`; no window opens, no sign-in is spent | `tables remove`, until it ends `DONE`; then `tables make` |
| Another writer of journal or ledger; a second console | as it was | the steps before; perhaps *n* | `STOPPED FIRST_LOOK_CHANGED`, `LOCKED` | close the other; `tables make` |
| A listed instruction refused unsent | *n* sent | nothing of *n* | `FAILED REQUEST` | back to the agent: a fault of ours |
| Sign-in server, approval or private file changed | as it was | the steps before; perhaps *n* | `STOPPED HOSTS_CHANGED`, `NOT_APPROVED`, `BASE_CHANGED` | he restores the file, or back to the agent |
| The comparison fails | all made; the note, in fixed words | all of them | `FAILED TABLE_MISMATCH` | back to the agent, who reads the note: a corrected comparison, read by the four, or `tables remove`; listed columns left out: he is asked about the second list (1b) |
| `tables make` on a journal of the other list | as it was | unchanged | `STOPPED NOT_APPROVED`, nothing sent, the note saying "other list" | `tables remove`, then `tables make` |

**`tables remove`:** **Wherever this section says `tables remove`, the look for links comes first (the build order, "By hand", second case).**

| Stop | He sees | What next |
|---|---|---|
| Something is ours by its name alone, and he was not told yet | `STOPPED SENT_UNCONFIRMED`, the note naming each step: before anything is deleted; or in mid-deleting, if a list shows it only then. What went before stays deleted | the agent looks with him at what Microsoft shows of it (the build order, "By hand": no page is known that shows who made a table). Ours: `tables remove` again, which deletes it. Another's: its maker takes it away first. **Until it is gone, no tables word is typed for any reason: he counts as told, so the next `tables remove` deletes it** (the agent's rule) |
| More stands under a name than was sent | `FAILED TARGET`, nothing deleted (the agent's reading; if it turns up during the deleting, nothing more) | the extra one is cleared by hand. `tables remove` then stops once more, "by its name alone", for the one left, unless he was told of it before; the word again deletes it. If the one cleared was the one on record (2b, row 13), the one left is cleared by hand too, if the look says it is ours; if another's, its maker takes it away: the build order, "By hand" |
| A delete refused, and its list still shows the thing (if one reading lacks it, the next one) or cannot be read | `FAILED ROUTE_NO_SWITCH` | `tables remove`: the delete is sent again |
| Busy, the same | `STOPPED REMOVAL_INTERRUPTED` | `tables remove`, 10 minutes on |
| A delete refused unsent | `FAILED REQUEST` | back to the agent: a fault of ours. That delete did not leave, but `tables make` stays shut until a removal ends `DONE`; if the program cannot be mended, the by-hand steps |
| Still there after 10 minutes | `FAILED REMOVAL_INTERRUPTED` | `tables remove` |
| A read not known, the window closed, a stop, under 15 minutes left | `STOPPED`, its code, or no line | `tables remove`. After no line at all, first the build order, "By hand", first case |
| Sign-in server, approval or private file changed, while the window closes too | `STOPPED`, its code | he restores the file, or the by-hand steps |
| Something under one of our names is not ours (section 2b) | `DONE`, the note naming the step; if it holds our publisher or table, `FAILED ROUTE_NO_SWITCH` | the agent looks at it with him |

One gap is left: section 2b, row 15. The note had said so. The next `tables make` then says `EXISTS`, and it is cleared by hand.

## 5. The removal
Built, tested and read before the first `tables make`.
- **From the journal alone** (H8): never the list, its digest, a comparison, his mark's end or the user list.
- One window: the two answers against the destination and admin the journal holds; `WhoAmI` before each delete.
- It takes the store's lock and the hold as `make` does, and starts no delete with under 15 of the 45 minutes left.
- **Ours** (D4542): what section 2b says. An id that an answer named goes without a question. What is ours by its name alone goes only after a run has stopped with the line that tells him, and he has typed the same word again.
- It reads the names of steps 1 to 5 only. Those with an id on record or a sending open it settles first, all of them, as step 5 of the run does, and calls none absent until 10 minutes after its sending. Columns and links go with their table: for those it only waits until 10 minutes after their last sending. (Looked for after their table is gone, they would answer 404, "not known", and shut the removal for good.)
- **Order:** item, event, day, solution, publisher (`removalOrder`); every id on record, both where a name has two on record.
- **Each:** its list. Absent: removed. Otherwise one delete, answers as in section 2, then the list for up to 10 minutes, and once more before the next thing. Absent takes two readings (section 2b): some 16 seconds more for each of the five, about a minute and a half in all, and 15 seconds for each name with a sending still open.
- **Whose turn:** asked after every reading, before anything leaves. It is the first in the order that has had no turn, or has a thing on record whose row is not marked `removed`, or a name with a sending open that is not absent. So what lands late has its turn before the next one. `DONE` is that question with nobody left.
- **Refused, busy, or still there:** after a refusal or "busy" its list is read once; absent all the same (so read twice), it goes on. Otherwise stop. It is sent again only when he types the word again, and he is told so.
- **Never deleted:** a thing that is not ours, a name never sent among them. It stays, and the run's note says "there, and not ours" with its step. Nor is anything under a name that shows more than was sent, until one is cleared by hand.
- **Before every removal while any of our three tables may still stand** the agent has the links to them looked at by hand (section 2b, after note ¹).
- **Once a removal has sent a delete, nothing is made until a `tables remove` has ended `DONE` (the agent's rule, and the program holds it).** Microsoft may still be deleting long after the window has closed, so a making could end `DONE` on a table about to vanish. Just before each delete leaves, its moment is saved in the journal (`removing`). While that journal is open and holds it, `tables make` is refused: before a window opens, and once more by the run itself, before it asks anything. Whatever became of the delete changes nothing, a clear refusal included; nor does a run cut between that saving and the delete. `DONE` closes the journal; the next making opens its own, which has no such mark.
- When a thing is absent, the run's note says so first ("on record, and not there"), unless this run deleted it, or its row already says both `removed` and `shown`; then its ledger row is marked `removed` (section 2b, row 6). Only when every one is may the journal close.
- `DONE` closes the journal, refused steps with it; the next `tables make` starts a new one.
- Refused while a role, flow or app of the test exists. The by-hand steps: the build order, "By hand".
- **What can still shut it:** a changed sign-in server, approval or private file. Then the by-hand steps.

## 6. For him: what becomes looser

**May the safety stop let the three practice tables be made, and later removed, by instruction?**

*When.* Once, after your sitting that checks the three test accounts. Nothing is built for it before your yes.

*What happens.* You type one command and sign in once, as the test admin only, in the same closed-off window. It takes about 10 minutes (a guess). Removing the tables later is a second command, with its own sign-in. If a run is cut off, the same command carries on, with one more sign-in.

*What becomes looser*
1. **Making.** Eight "make" instructions may leave the window:
   - a name tag that gives the tables their `talon` prefix
   - a folder for them
   - the three tables with their columns, each asked to keep a change log
   - two links between them
   - one column that numbers itself

   Each must match a list fixed beforehand. They go in order, one at a time, and before each one the test asks the database who is signed in. If something else already has one of the names, it stops.
2. **Removing.** Five "delete" instructions may leave it: the three tables, the folder and the name tag. Only things this test made. If a delete is refused, or gets no answer and the thing is still there, it is sent again only when you type the command again.
3. **Slow or lost answers.** The window may stay open 45 minutes, and one answer may take 5. If an answer is lost, the window no longer closes at once: the test looks for up to 10 minutes to see whether the thing arrived. A "make" is sent again only if you type the command again, at least 10 minutes have passed and the thing is not there.
4. **More reading.** It reads the lists of users, tables, folders and name tags, the details of our three tables, the environment's language, and whether its change log is on.
5. **The program decides alone that the tables are right.** It keeps the record in the test's private folder on your PC. No second chat confirms it. A change in the list of users, extra columns Microsoft adds, or the change log staying off does not stop it. I tell you if any of them happens.
6. **What it will not notice.** A new role, flow or app. It does not look at the Raptor app on the test account, and nothing on the list can touch an app.
7. **More sign-ins.** The window may open again while things of the test exist, for these two commands only. Each time, your sign-in passes through the extra Microsoft server you approved.
8. **When it ends.** Making ends at the end of 6 Feb 27. Removing has no end date, so you can always clear up.

*If Microsoft refuses a "make",* the run stops and I come back to you, as you ruled. What was made may have to be removed before we try again. I ask for two exceptions, where I would not ask you first:
- **Only the column that numbers itself is refused.** It is the last instruction. The tables then count as finished without it, and I tell you. *What it costs:* the speed trial has two ways to number the saves, and the second needs this column. We would have only the first. If that one fails, the trial has no safe way left.
- **Microsoft says another change is running just then.** The run stops. You type the same command again, at least 10 minutes later. *What it costs:* one more sign-in. If it happens twice running on the same instruction, I come back to you.

*A second list, kept in reserve.* Microsoft's page says a table can be made with all its columns in one go, but we have never tried it. If the columns are what fails, a second list makes them one by one: 26 "make" instructions, the same five deletes. Your yes lets me build both lists, but only the first may run. **I would ask you again before using the second.** It would cost you at least two more sign-ins: one to clear what was made, one to start again, which may take 25 minutes (a guess).

*The worst case.* If Microsoft keeps refusing the deletes, up to five things stay on your test account until you clear them by hand on Microsoft's page. I give you the steps.

*Still not allowed:* anything not on the list; changing or deleting anything the test did not make; saving a row; roles and the flow; any Power Apps page; any other environment; signing in with any other account, your work account included.

All four checkers read the finished change, both lists included, before it is used.

- **A (recommended): yes, with the two exceptions.** The later tests need these tables.
- **B: no, or change something first.** Nothing is made, and the test waits here.

**Added 25 Dec 26 (D4542), his yes.** After a lost or unclear answer a removal may know a thing as ours by its name alone. It then stops before it deletes anything, and names it. You look together, and you type the command again only if it is ours. It costs one more sign-in and a few minutes. The text above stays as he was told it.

**Not told to him yet (25 Dec 26). He is asked the first point, and `tables make` waits for his answer. The rest he is told.** All of it in plain words: the build order, "What he is asked and told before the first `tables make`".
- **An exception to "nothing the test did not make is changed", his to decide before the first `tables make`:** by Microsoft's pages, deleting any of our three tables may take a column off another's table that links to it, and rows with it (section 2b). The look by hand before each removal makes it unlikely; it costs him a sign-in on Microsoft's page and a few minutes each time (a guess). May we delete our tables all the same? A (recommended): yes, with the look by hand before each removal; a link made after the look, or misread, could still be harmed. B: no; the program must look for links itself, which changes the safety stop and needs its own yes (D4310).
- No page of Microsoft's is known that shows who made a table; he was told that the look shows it. The look uses addresses that he types in the same window; they only read, and they are not tried (the build order, "The steps", 3 and 4).
- Something that turns up during the deleting stops the run only then: what went before stays deleted, and it may cost one more sign-in.
- After a look that says "another's", everything waits, `bind` and `signin` too, until its maker has taken it away.

## 7. Entries and tests
**Approved entries that change.** In `limits-guard-live.mjs`: `import ./limits-shapes.mjs`, `import ./limits-local.mjs`, `states`, `settle` (its comment only), `proofHosts`, `readPolicy`, `browserSource`. In `limits-guard.mjs`: `mayLook`; in `createGuard`, `protect` and `route`. Any other means stop.

**H4 against the code.** `protect` drops a time limit when it rebuilds the fetch's options, so it changes with `route`; `states` learns the one new ending. `readStates` and `requestStates` only call `states`; `settle` is called with a new word; `attach` and `browserMay` already allow the "dropped" that follows the stop's own giving up. By reading, their code stays byte for byte; the comment above `settle` names its three words, belongs to its approved text, and gains the fourth.

**In every reader's brief, as loosened or moved shared checks:** the new ending in `states`; the 5 minutes; the change rule moved from `hostKind` into the path; journal and ledger kept out of `proofHosts`' answer.

**Tests first:** in the build order, each with its red reason. **Existing tests that turn:** none is meant to; with the list out of `rows`, the tests that run over every row stay.

## 8. Proved signed in nowhere, and what nobody can know
**Provable:** every test of the build order, on stand-ins answering in Microsoft's published forms.

**Not knowable before the sitting:** whether the database takes a change sent from the signed-in page at all (instruction 1 finds out, with nothing made); whether a table sent with all its columns arrives whole (Microsoft's page says it may be sent so; its example shows one column); whether a "busy" refusal carries its code; whether a list leaves out a field that has no value (a publisher's prefix, a text column's number format): the run would then stop with `FORM`, its note saying which, and the check is corrected (a look by hand before the first `tables make` asks both beforehand: the build order, "By hand"); whether the change log can be asked for at making; whether `Consistency: Strong` works on a list; how long a making or a delete takes.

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
3. **`leave` and the `FIRST_LOOK_CHANGED` reason** rest on the accounts' parts 3 and 2 (built 24 Dec, not yet read by the four).
4. **H7 against the accounts' design.** Its head point 1 still calls `bind`'s comparison in this window a hard condition. This design follows H7; the host mends that point, as H7 says.
5. **H2's "two things under one name".** Built as decided. I know of no page saying Microsoft allows two, and none saying it refuses.
6. **Whether a list of definitions ever comes in pages,** and whether `Consistency: Strong` works on a list. Both are found at step 3, before anything is made.
7. **The language stop's code.** I used `ENVIRONMENT` so that no new code is needed.
8. **72700** is the number in Microsoft's own sample; any in its range would do, as no choice column uses it.
9. **The question page** still says "about 26" instructions; it is 8, and 5 deletes.
10. **No probe this round.** Nothing was run and no file written; version 1's probe never ran either.
