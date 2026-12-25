# The small saving test, version 2: one practice page — [DB-LIMITS-TEST] (for chat 580, 24 Dec 26)

**His yes: "A", 24 Dec 26, about 16:56 (D4536); being built since.** On paper when he was asked. Version 1 (`save-test-design.md`) was read by a fresh Opus and a fresh Fable, blind (read 1 in `2026-12-24-db-limits-save-test-reads.md`, read 2 in `2026-12-24-db-limits-save-test-reads.md`); the app library was run on this PC against a made-up host (`lib-report.md`). The host's eight decisions are taken, and every point of a third fresh reader (read 3 in `2026-12-24-db-limits-save-test-reads.md`). [F] = read in a page, in code, or shown by the library check; [I] = my inference. Next: he is asked (section 9); then it is built.

## The answer
1. **The practice page is the whole test.** The signed-in window's half is gone, and with it every loosening of the safety stop. What lands through the page has passed the app library, Microsoft's player and the database, which is the only way Raptor could save.
2. **Ten saves, a fixed list,** in the three practice tables: 15 rows if all is as expected, 36 at the very most. The page removes them.
3. **Saves from an old copy by version number are gone:** the app library cannot name a version; it always sends "whatever is there" [F]. That is already the answer: no. An old copy can only be refused by a taken id.
4. **It is not free of risk:** the page and Microsoft's setup tool run outside the safety stop. Section 2 is what stands in its place. **His yes must cover that, and that the tool's set-up and a blank page come before the practice tables are made** (D4535 says "only after").
5. **His extension of the environment is required** (section 7).

**Words.** *Tap*: one action of a person. *Nested*: one new record sent with others inside it. *Bulk*: several rows of one table in one call. *Worked-out id*: a row id made from what the row is ("Tuesday, version 6"), so that a second one is refused. *Control*: the same save over again, with ids and titles of its own, none of them taken; for 5, 6 and 7 it is save 4.

## 1. What it asks
| | Question | Saves |
|---|---|---|
| Q1 | Does a nested record sent by the app land whole, under the ids we chose? | 1, 4 |
| Q2 | Is the whole refused when one nested row's id is taken, also in a tap that touches two days? | 6 |
| Q2b | And when no row stands in its way beforehand, but its last row bears the id of its own first event? | 7 |
| Q3 | Is a bulk save sent by the app all or nothing? | 8, 9, 10 |
| Q4 | Can the app know its own save again when it is sent twice, as after a lost answer? | 5 |
| Q5 | What is the app told when a save is refused? | 2, 5, 6, 7, 9 |

## 2. The page and its script
**The page:** "Talon saves", one screen, three buttons: **Check**, **Save**, **Remove**. Not Raptor, never published. It runs by Microsoft's "Local Play" (`pa app run`): the page comes from this PC, the player and the database are the real ones [F]. He opens it in his ordinary test browser and presses the buttons himself.

**Its place:** a folder of its own, `D:/raptor-work/580-save-page/`, outside the project, with its own copy of library 1.6.0. Ids, addresses and results stay there; none goes into the project.

**The script that runs Microsoft's tool** knows six words: `check`, `init`, `table` (one of three fixed names), `action` (`CreateMultiple` only), `run`, `apps`. There is no word for push, share, a flow or a setting. It uses the project's proved checks (`pa-publish-lib.mjs`: the private file, Microsoft's sign-in discovery, the account asked both ways). Each word that sends goes only if, read fresh each time:
- the folder is this one, not inside the project, not the hosted Raptor app's, with no app settings file in any folder above it;
- the tool names the bound test admin, alone, and Microsoft's discovery names the test tenant;
- the settings file is absent (`init`), or names the test environment, "Talon saves" and never the hosted app's id; and holds the three tables under the names the page saves to, and the one action, each value just as the tool writes it, and nothing more;
- before `run`: what answers at the page's address is the page, every file of it byte for byte the one in the page's folder, but for the one that holds the ids; and at this PC's other number for itself nothing answers, or the same. Not checked: whether `dist` was built from the newest `expected.json`; the page's Check shows that.

After it: the account again, the settings file again, and the list of files changed. `pa app list` is read before and after `init`: every other app must stand as it was, and a new entry, if `init` makes one, is written on the list of things to remove. **One thing off: `FAILED`, nothing more is sent, back to the agent.**

**Save is off unless Check says all of this:**
- Microsoft's own answer to the page (`getContext`) names the test tenant, the test environment, the database's address, the admin's directory id and his database user id, all as bound at the accounts' check. *Shown by test, for each of the five wrong in turn, that nothing leaves: this stands in for "one wrong destination refused".*
- **Each table's own Microsoft id, read live, is the one recorded when the tables were made** (the host hands the three over). The library sends to the address in the player's table settings, not to the one `getContext` names [F], so this is what proves where a save would land [I].
- The three tables' set names, their id columns and the two links' names for nesting, **read live**, equal the names the saves use. Else `TABLE_MISMATCH`, nothing sent.
- The three tables, read whole, are empty.
- The page's own small server on this PC has written a trial line to the results file, and has a run number to give. **No file, no Save.** If the player will not let the page reach that server, the blank page shows it, and the agent finds another way before anything is saved.

**Remove** needs the first two of these and the set names, never the file. It is offered whenever rows of ours are there, and after any run that ended early even if none is seen, as one may still be on its way. It takes ours **even when another row is there,** and names that one: its table and title.

**The page can send only** the list of section 3, single-row deletes of its own rows, and reads. The library refuses any table or action the page was not given a description of [F]; it is given the three tables and the one action. **What may leave is judged at one place, the gate, at the moment of the hand-over to Microsoft's player:** it stands on the library's one way out, before the library's first call, and alters nothing. A request goes only to the bound database, under either of its two names. A save or a delete goes only with a permit, for that one request, good once and for 30 seconds; it is given after the player has said that the bound account is still signed in at the bound place, and it ends when the page stops waiting. Not covered: the library fetches its sign-in token after that question; if the account changes while it does, 30 seconds at most, that one save or delete still leaves under the other account, and the next one does not. No save leaves after the run, or once Remove is pressed; nothing at all once Remove has said that none of ours is left. If the gate cannot be put there, Check says so and nothing is sent. **Save locks at the first press.** The server then gives out the run's number, **once: to one tab, one time.** A page opened again, or a second tab, gets none, and its Save stays off. Behind that stands the id we chose on every row: a save sent twice is refused, if the database keeps our ids, which is what is being tested.

**The row cap is 36,** all rows of the list together. Before each save the page counts the rows there and its own; over the cap it stops.

**Its own time limit,** as the library has none and never tries again [F]:
- A save not answered in 60 seconds is called "no answer". The three tables are then read every 15 seconds for up to 5 minutes.
- *A save meant to land (1, 3, 4, 8, 10):* there whole: judged, noted "answer lost", and the run goes on. Nothing there: *not shown*, and the run ends. **There in part: "No", and the run ends.**
- *A save meant to be refused (2, 5, 6, 7, 9):* **always *not shown*,** and the run ends. The rows of 2 and 5 are there already, from 1 and 4, so finding them says nothing. Only a row that nothing but this save could have made turns it into "No".
- After a run has ended only Remove is left.
- The whole run ends after 30 minutes. Closing the page ends it.

**It never says "saved" on the app's word.** If the player hands a 412 on as an ordinary answer, the library reports `success:true` [F]. So after every save the three tables are read whole, by the app library, and the rows decide.

**Raw results, kept on this PC by that server.** **"About to send" is on file before each save leaves;** if the server does not say it is written, the save does not leave and the run ends. Then, before the next save: when it was answered, everything the page was given back (success, status, message, request id, data), and the rows read afterwards. No sign-in mark is ever written.

**First a blank page.** The same page before the tables exist, with Check alone: who is signed in, the database's address and his database user id as `getContext` gives them, and whether the page may reach its server. The library marks those two as optional: **if either is blank or wrong, back to the agent,** as Save could never open. It proves the tool, the browser and the player early. Its sign-in is the one the test needs anyway; it costs another only if the browser forgets him before the test. **It waits for Astra's read of the accounts' code too,** because `init` may make something on his account (D4531). Only `check`, `init` and `run` are used for it; `table` and `action` come once the tables stand.

## 3. The list
Tables: day `talon_days`, item `talon_items`, event `talon_events`. Every title starts "sv " and the run's number, and every id is worked out from that number too, so a new run has new ids. **Every row belongs to one save alone, by its id and by its title,** and the title names the save ("sv 07 save 6: Saber signature"), so a row that lands late is never taken for a row of the next save (25 Dec 26, after a reader showed a late row of 6 taken for one of 7). Three exceptions, on purpose: 5 is 4 sent again, with the same ids and titles; 2, 6 and 9 each name one id that is taken; and 7 names one id of its own twice. People: Ranger and Saber.

| | What is sent | Must happen | Rows | Sent only if |
|---|---|---|---|---|
| 1 | One new day row, "Tuesday as it stands" | lands, under our id | 1 | |
| 2 | A second new day row with **the same id** and another title | refused; the first unchanged | 0 | 1 landed whole |
| 3 | *Control:* 2 over again, with an id and a title of its own | lands | 1 | 2 left no row |
| 4 | **Ranger publishes Tuesday,** nested in one new day row, his tap: "Tuesday version 6" (made-up contents, about 9.2 KB), the history line, four signatures | all 7 land, under our ids, hanging on his tap | 7 | 1 landed whole |
| 5 | 4 again, byte for byte: his phone lost the answer and he retries | refused; his 7 rows once, unchanged; his tap's id is there: "mine, it landed" | 0 | 4 landed whole |
| 6 | **Saber, from the old Tuesday, changes Wednesday and Tuesday,** nested in his tap: a signature, "Wednesday version 3" (free), his history line and, last, "Tuesday version 6" (taken) | refused; **none** of his rows; Ranger's Tuesday unchanged and still hanging on Ranger's tap | 0 | 4 landed whole |
| 7 | 6 over again, with ids and titles of its own, but its last event carries the id of its own first event: no row stands in its way beforehand | refused; **none** of its rows | 0 | 4 landed whole |
| 8 | Bulk, three event rows: "Thursday version 2", a signature, the history line | all three land, under our ids | 3 | 1 landed whole |
| 9 | Bulk: two free rows and, last, Thursday's taken id | refused; neither free row; Thursday unchanged | 0 | 8 landed whole |
| 10 | *Control:* 9 over again, all three rows with ids and titles of their own | all three land | 3 | 9 left no row |

**What a refusal of 2, 5, 6 or 9 proves.** Its control goes in whole, in the same tables and by the same way: 3 for 2 and 10 for 9, the same save over again with ids and titles of its own; 4 for 5 and 6, which is Ranger's own tap, of the same kind but not the same rows. That the taken id stopped the whole save is shown by three things together: (1) the answer says that an id is taken, though not which; (2) only the id meant to be taken stood in the tables, in the very row an earlier save had sent, and none of its titles stood elsewhere: the page checks that before each save, and else does not send it; (3) the control goes in whole, so it is not that way of saving or the rights. If the answer was only the number 412, without any code or words, (1) rests on that number: Microsoft gives it for an old version too, which these saves never name, and for its rules on duplicates, which go by the words of a row: the titles stood nowhere. **For 7 the number is not enough:** its answer must name the taken id by its own code or words.

**What the report may say of 6 and 9:** "The app sent two kinds of save with several rows: one row with others inside it (nested), and rows side by side (bulk). The database kept the IDs we chose. When one ID of a save was already taken, the database refused that save, and none of its other rows was there at any look, up to and after Remove. That is what was seen. It does not show how the database does it: a database that looks for taken IDs first and then writes row by row would look the same, and could leave half a save after a fault of another kind. That a save is taken back whole after any fault is Microsoft's own statement, not this test's."

**And of 7:** "A nested save whose last row repeated the ID of one of its own rows was refused, and none of its rows was there at any look. No row in the tables stood in its way beforehand. So the database either took back what it had written, or checked the whole save before writing; this test cannot tell which. That a save is taken back whole after any other fault is Microsoft's own statement."

**How they leave the app** [F, library check]: 1 to 7 by the ordinary "create", a POST to `…/api/data/v9.0/talon_days`, the body as we give it; 8 to 10 by the door for database actions, a POST to `…/api/data/v9.2/talon_events/Microsoft.Dynamics.CRM.CreateMultiple`. **Every bulk row carries its type mark,** `"@odata.type":"Microsoft.Dynamics.CRM.talon_event"`: Microsoft requires it and the library does not add it. What the player then sends on (perhaps a batch) is not shown.

**The removal:** events, items, days, one row at a time, those of a save that left, found by our id or, if the database gave another, by name, title, kind and contents, word for word. A row that only bears an id or a title of ours is named as "Perhaps ours, and not touched", and stays. Then the three tables are read whole and hold none of ours. **After any run that sent a save, Remove first waits until 10 minutes after the last line that run wrote, whatever its answers were (D4541); without the file, 10 minutes from the press.** A row that is not ours is never touched.

## 4. How it is judged
| Word | Only when |
|---|---|
| **Yes** (a refusal: 2, 5, 6, 7, 9) | the page was told of the expected refusal, as a failure (412, or Microsoft's words for a taken id; for 7 only its own code or words), **and** no look ever showed a row of that save, and the standing rows are unchanged **and** the control landed whole. For 5, 6 and 7, save 4 is the control |
| **The database refused, the app was told "saved"** (2, 5, 6, 7, 9) | an answer came, and it said success; the rows and the control are as for Yes |
| **Yes** (a landing: 1, 4, 8) | every row is there, under our ids, in its place |
| **No** | the rows show it, and the save's control or the save it leans on landed: part of a save landed, answered or not; a save that should be refused landed; rows landed under other ids; Ranger's Tuesday moved to Saber's tap |
| **Not shown** | no answer to 2, 5, 6, 7 or 9 and no row that only it could have made; no answer to another save and none of its rows; a refusal of another kind (Microsoft's message kept); no control landed. **Save 4 or 8 refused outright, whatever the app was told, is *not shown*, never "nesting is impossible":** it may be our own mistake, and the agent looks at the message first |
| **Not tested** | left out by the last column of section 3 |

**What "told saved" would mean for Raptor.** The database keeps its side: all or nothing holds, and the old copy is refused. But Raptor could never believe an answer. **After every save it would read back its own tap's id:** there, it landed; not there, it did not, and the person is told so. It must be an id that belongs to the tap alone, such as the tap's own row or, in a bulk save, its history line: "Tuesday, version 6" may be there because someone else saved it. The library check has seen `success:true` for a 412 [F]; whether the real player does this, only the page can show.

**The report says only what the app and the database accepted,** as the test admin, on this PC, on these small tables. Not covered, and it says so: an iPhone; an ordinary member's rights; two saves in the same instant; more than six nested rows; nesting two deep; a new row linked in the same tap to a row that already stands.

**If the database does not keep our ids:** a fallback is a unique key on a text column. The list of makings he approved (D4526) does not hold one.

## 5. What a yes does not settle
**"The newest version row is the day" is not a result of this test.** Nested and bulk creates only ADD rows. Whether Raptor's tables should be built so needs a design of its own, put to him, which must settle:
1. **Growth when every drag saves:** a tap row, a history line and a 9.2 KB day each time. About 10 MB a day at 5 schedulers and 200 changes each (the Fable reader's guess).
2. **Clearing old rows:** it needs a right to delete in tables meant to be add-only, and a link set to "Restrict" stops an old tap row from going.
3. **Taps that change or remove a standing row** (below).
4. **The line two squadrons share,** where the later save must stand (D1751, D2212): a refusal by id would break it. Q4's rule ("after a refusal, never take the next number and send the old contents again") is for days only.
5. **Reading the newest version of each day fast** when a week opens.

**Today's taps, by the table design as it stands** (`data-model.md`; a first list, by section, not a roll-call of the code)
| Only add rows | Change or remove a standing row |
|---|---|
| Filing a new input, with its people, history line and bell lines | Any edit of a day; taking a day and giving it back |
| A new Leave War bid | **Publishing and amending:** adds the issued copy and four signatures, and changes the day |
| An OIL ledger entry added by hand | **Accepting or taking off a request:** the day and the member's input |
| Asking for access | **A Leave War approval:** the bid, the input, the history, the bell |
| | A member editing or withdrawing his input |
| | Archive, restore, delete, a posting: the person, his account and more |
| | Undo of nearly anything; clearing a week; a planning puck changed or taken away |
| | One row only, nothing to hold together: a Tracker mark, a setting, "seen" marks |

**So a way that changes several standing rows together is needed,** unless each of those tables also keeps versions, or a cut-off save is repaired afterwards. Three are known on paper: a Power Automate flow, whose "changeset" step adds, changes and deletes all or nothing [F]; the bulk "add or change" call, one table only [F]; the repair. None of them is known to refuse an old copy by its version.

**Should a flow be tried here? I recommend no.** It would need a flow made on his account and a connection he approves, which D4100 does not cover; Microsoft's new flow designer does not yet take that step [F]; it allows no loop, so a fixed number of rows [F]; and it would hold up the speed trial, whose timed saves are day changes. It belongs in try C3, **the first try after the speed trial**, on a yes of its own. Until then, no design that needs such a tap is called safe to build.

## 6. Every way it can stop
| How | He sees | At Microsoft | Next |
|---|---|---|---|
| The script finds a wrong account, environment, folder or app | `STOPPED`, or `FAILED` if something was sent | nothing, or the page's set-up | the agent |
| Check fails | which line, in words; Save stays off | nothing | the agent |
| A result he need not judge: refused, landed or in part | "3 of 10 …"; the run goes on as section 3 allows | rows | |
| No answer: nothing there, or it was a save meant to be refused | "Not shown. Press Remove" | perhaps a late row | Remove, which waits |
| No answer, and part of the save is there | "Looks wrong", with what the last look showed. "Press Remove" | those rows | Remove, which waits; then the agent. How he judges is with the owner (section 10) |
| The server stops, or a line is not written | "Stopped: nothing more is sent" | the rows so far | Remove, which waits 10 minutes |
| Page or browser closed, the PC off, too little of the 30 minutes left for one more save | on opening again: only Remove, as the run's number is spent | up to 36 rows, one perhaps still on its way | Remove, which waits |
| Signed out, or Microsoft says "slow down" | its words | as it was | sign in, or wait; then Remove |
| Another account, or another place, before a save or a delete; or three times no word of who is signed in | "The sign-in or the place changed", or "Microsoft did not say who is signed in, or where", and "Nothing more is sent" (or "removed") | the rows so far | the link again as the test admin, Check and Remove; or Remove |
| The page held up for over 5 minutes just before a save leaves, as when the PC slept | "The page was held up for over 5 minutes, perhaps as this PC slept. Nothing more is sent." | the rows so far | Remove, which waits |
| A delete refused | which row stays | that row | Remove again; at last `tables remove` takes the rows with their tables |
| None of ours left, but another row is there | "Ours are gone", and the other row's table and title | that row | the agent |
| All read empty | "Done, nothing left" | the page's app entry, if one was made | the agent asks him to delete that entry, by hand, two or three clicks. The tool has no word for it [F]. It goes before the tables do |

A run that stopped early is not carried on: after Remove, a new run number, with new ids, starts from save 1, on the agent's word.

## 7. The order and the days (all guesses)
**All four readers read the page and its script, with the blank page, before he presses anything; Astra from 27 Dec, no stand-in. Changed 24 Dec, 18:37 (D4537): for the blank page and its set-up a second Opus and a second Fable sit in Astra's seats, so it does not wait; everything that saves still does.**

| When | What |
|---|---|
| 24 to 26 Dec | His yes. The page and script built and rehearsed on stand-ins. His sign-in session for the three accounts: it waits for its last short read, **not for Astra** (D4531) |
| From 27 Dec | Astra reads the accounts' code; until then nothing is made on his account. The four read the tables' parts, then the page. Fixes, and their read |
| Done 24 Dec, 19:40 (D4537; it was 28, 29 Dec) | The tool's set-up and the blank page, before the tables are made |
| 30, 31 Dec | `tables make`; the page the same day or the next. **From about 31 Dec he extends the environment:** once only, 30 days, only in its last seven days [F] |
| 1 to 5 Jan | The speed trial's list rebuilt the way the page showed, its other parts finished, the four readers, his mark |
| After that | The speed trial. **3 Jan is no longer possible; without the extension it cannot run before about 7 Jan** |

**His minutes:** about 30: 20 for the page, 5 for the blank page, 5 for the extension. Remove's wait adds up to 10 to every run, the page left open (D4541). **Sign-ins:** one to the page; perhaps one to Microsoft's tool, if its old sign-in has lapsed; one more if the browser forgets him.

**Hours (reads and waits not in them):** the list and the judging 1; the page 1½; the script 1½; the server, its file, the run numbers and Remove 1; a rehearsal with the real library on a stand-in player, every check taken out in turn, ¾. **About 5¾.** Tests first; among them two tabs, a page closed while a save is on its way, a server that stops, and a 412 handed on as a success. The library check's program (`lib-scratch/lib-check.mjs`) is the stand-in's start.

## 8. What the speed trial changes
- **Its first step** then holds, sent by its own list and its own stop: the wrong address refused, one save, a plain refusal (the same id again), a nested save, a clash. No new loosening: they are listed made-up saves (D4520).
- **Every timed save takes the form the page showed:** one nested create, or one bulk call, instead of a group that changes a live record. Seeding may stay as it is: it only fills the tables. About 2 hours in its parts 1 and 2; its part 4 sends one request where it had a group, so **that part waits.**
- **If the app is told "saved" when the database refused,** every timed save, in every arm, also counts the reading back of its own tap's id.
- **"The save without the record" must be settled again.** If each save already adds a whole new day, there is no plain save to compare with. *I recommend* comparing with what the app does today, a change in place and then its history line, not held together. D4521's limits were agreed on another picture, so this is put to him with the new list.
- **No number for the whole store:** neither form can first change the queue row, so rounds b to f measure something the app cannot do, and go. The "N new" count would need a number per day: **also put to him before the trial runs.**
- **Added:** opening a week by the newest version of each day, and the same with the rows of "every drag saves" piled up.
- **Rows:** 18,608, or 19,638 with every spare, under a cap of 20,000. Only 362 are left and the new saves make more: counted again, and he is told if it is clearly more.
- **If the page shows no way that works,** he is asked before the trial runs (D4535).

**For the host to put right, D4535's readings:** that this test runs only after the tables are made (the tool's set-up and the blank page come before; the saves do not); and that its first step shows a wrong destination, a save and a refusal (here the first is shown by test, saves 1 and 2 show the others). D4041's "behind the safety stops" does not hold for this page: his yes sets it aside for this page and the tool that sets it up (D4536). D4520, D4526 and D4529 are not loosened.

**Not checked:** anything live; whether `init` makes an app entry; whether the tool's old sign-in stands; what the player does to a body, an id, an action or a 412; whether the page may reach its own server; whether the database keeps the id of a nested row; every hour, minute and date. Section 5's list of taps needs a proper roll-call before any design leans on it.

## 9. The question for him
> **May I test saving with a small practice page on your test account?**
>
> *Example:* Ranger publishes Tuesday. The day, four signatures and history line must all save, or none. Saber, still on the old Tuesday, saves and must be refused. Nobody knows if Power Apps can do this.
>
> *What happens:* in a sign-in session (you, signed in as test admin), you open an empty page, before the practice tables are made. Days later you press Check, Save, Remove: up to 36 made-up rows go in, then out. If cut off, they stay until Remove.
>
> *What is looser:* the safety stop (it blocks anything unlisted) cannot watch this page or its setup tool. Both have their own checks, read first by four checkers. Astra skips this plan, as with the speed trial's plan, but reads the finished page before you press anything. Your work account and Raptor stay untouched.
>
> *Your cost:* about 30 minutes, one to three sign-ins, perhaps one app entry to delete. Extending the test environment (from about 31 December) is in that time, and is already needed anyway.
>
> **A (recommended): yes.** If it works, the speed trial uses it. If not, I ask again.
> **B: no.** The speed trial waits.

Asked as Question 4, in plainer words: `../briefs/2026-12-24-db-limits-save-test-reads.md`, the end. Answered A (D4536).

## 10. As mended after the four readers (24 Dec 26, evening) — where it differs from sections 2, 4 and 6, this holds

*Redesigned the same evening: a fresh reader found the first mend's fault still there by another way, so a fresh Fable found the cause (a list of what NOT to trust is never whole) and designed the four points below; a fresh Opus builds them (his D4340). The report, with its table of answers: `D:/raptor-work/580/redesign-report.md`.*
- **An answer says nothing unless it is on the list.** The list: the taken id by name, anywhere in the answer; a failure the library reported with 412 (not if the answer names any other code or the words of the two other 412 refusals); a failure it reported with one of the other numbers Microsoft's page "Compose HTTP requests and handle errors" names (400, 401, 403, 404, 405, 413, 429; read 24 Dec 26, after a reader showed that 499, "the caller hung up", must not count). No number is read from a code, from words, from the data of a "success" or from an error thrown. Anything else, in any form, "does not say": the tables are watched for up to 5 minutes. "The database refused, the app was told 'saved'" is said only if a "success" names the taken id. A name joins the list only when seen in a real answer on file and Microsoft's own page says what it means.
- **Whether late rows can still come is never judged (D4541, 25 Dec 26):** the last reader showed a save called settled by a 401, by rows seen without an answer, and by a "refused" with part of it there. Remove always waits. **Every look at the tables is a fresh one,** with an address of its own. "Nothing was saved" is not said while rows of an earlier run may still be there.
- **The player's raw reply** stands on file beside the library's answer, only to look at: nothing is decided from it.
- **The page never says "No" of a save** (25 Dec 26, designed by a fresh Opus after the last reader). **How the agent judges, from the file and after Remove, is with the owner** (D4551). "No" says that a save stays as a look showed it. That hangs on what is still to come, and no look can show that: each mend asked for more looks, and a slower save still got through. By Microsoft's pages an app's request gets 180 seconds and is tried 4 times more, and one operation of the database 2 minutes [F], so a save may live about 15 minutes [I]; the watch ends after 6.
  - **One rule says what became of a save, from every look since it left, the run's and Remove's, worked out anew each time** (25 Dec 26, after two Astra readers and a design by a fresh Fable). A refusal is "Yes" only if no look ever showed anything of it; a landing only if every look showed it whole from the first that did. What a later save sent, and now stands there, is told of that save alone; what Remove takes is held against none; a row that comes only after Remove began costs its save the "Yes" and no more, as Remove may have freed the ID that stood in its way. So a "Yes" may go again, also while Remove works, and then the page says of which save. This is how D4541's "rows of one save that arrive a few at a time are told, never just 'Yes'" stands now.
  - Rows seen in part, or something seen and then nothing, or looks that did not agree: "Not shown", and which of these it was.
  - All its rows there, each in its place, but not word for word as sent: "Not shown: the last look showed all its rows, but the text of at least one came back changed".
  - **"Looks wrong", in red, when the last look showed something that should not be there, or not so:** part of a save, a row of a save that should be refused, a row under a different ID, or linked to the wrong row or to none. Beside it stands what that look showed: "the last look showed only 3 of its 7 rows. The agent checks it later" (and once Remove takes rows, "the last look before Remove showed ..."); or, in the place of "only 3 of its 7 rows", "at least one new row from this save, or a change to a row already there", "at least one of its rows under a different ID from the one sent" or "at least one of its rows linked to the wrong row, or to none". It is true whatever comes after, also when the run was told to stop. So where sections 2, 4 and 6 say "No", the page says "Looks wrong".
  - **Not to be used: a false "No" is still possible (25 Dec 26). The owner decides how the agent judges.** The rule as it was built, for that decision: the agent says "No" only if three things hold: (1) when Remove's wait was over, the very same rows of that save stood there as at the run's last look, IDs, words, version numbers and times alike; (2) each of them was then deleted, and no look after it showed it; (3) no other row of it ever came. If one does not hold, or anything is missing or damaged in the file: "run again", with a new number. Why that is enough: a row of a save still under way is locked until that save ends, so nobody else can delete it [F: Microsoft's page "Database Transactions"]. A reader found timings at which a save that the database took back whole still gets a "No": a row taken back looks like one deleted, if the delete was wrongly told as done. The small script that was this rule could not read the page's new lines, and is taken out of its folder; the rule stands here.
  - The cost: a sound save that was very slow may look wrong, and then costs him one more run.
  - What a look shows counts only when it is seen twice running, 2 seconds apart, the whole save too, whatever the app was told. Only "nothing there", of a save meant to be refused, counts at once. A row that came or was changed, and not by the save just sent, ends the run at once when it is seen twice running; seen once it costs only the "Yes" of the saves that look speaks against. Rows of earlier saves that are only missing, seen twice running, are watched for the five minutes, as a look may be a little behind; they end the run only if they are missing then. "Slow down" or "signed out", told by a look, ends the run without a second try.
  - After a refusal by number or by the taken id the tables are watched too, unless nothing of the save is there.
  - What a look of which one read failed had seen before counts as well.
- **No save leaves without time for its answer and a whole watch:** none in the last 6 of the 30 minutes. The run then ends with "Stopped. Too little of the 30 minutes is left for one more save. Nothing more is sent." No watch is cut short any more. With very slow reads the last one may go past the 30 minutes; nothing is sent then. So section 2's "The whole run ends after 30 minutes" is now: no save leaves after 24, by the clock at the hand-over itself. Nor later than 5 minutes after "about to send" was written, as the PC may have slept and Remove in another tab waits 10 minutes from there; that is an ending of its own (section 6).
- **What saves 6, 7 and 9 show of "all or nothing", and what not, stands in section 3,** in the words the report may use. The page says "All 7 go in", no longer "together", beside a "Yes".
- **On file, for the agent: every look at the tables,** on a line of its own: when each of the three reads was asked and answered, all the rows it showed, and the player's own reply; one that was read whole, as was the look before it, and shows the same says only that. The run's first look is always there in full. Also when each save was handed on and answered, and what the gate held back and why. The run's last line holds every answer that came after its time limit; one that comes after that line is lost. While a save is watched the page's table says only "Saving…" of it.
- **An answer that does not say, for a save meant to be refused with none of its rows there after the watch:** "Not shown", and the run goes on. For a save meant to land and not there whole after the watch, the run ends, also when the app was told "saved". **"Slow down" and "signed out" end the run** when the library reports 429 or 401 or the answer holds a listed form anywhere in it; the tables are then looked at once, not watched, and what that look showed is told like any other. That list may be wide, as a match only ends the run.
- **Written over itself:** a save meant to be refused whose standing rows moved in version number or in when they were made, no word changed: "Not shown: no word changed, but a row already there was written again".
- **Who is signed in** is asked of Microsoft's player itself, not taken from the library's memory: at every Check, before every save and every delete, and after Remove's last look, as whoever may not see the rows sees none. Another account or place ends it at once. A blank answer, or none, is asked for three times, at Check and Remove too, and so is what the three tables are; then nothing more is sent, or the check does not pass. About 30 questions in a good run and its Remove.
- **Remove puts on file what the agent needs to judge by:** when its wait is over, and before it takes anything, all that stands in the three tables, and what stood there at the press, with the player's own replies (if the page was closed before Remove it knows no verdicts, and says of no save that it changed: the agent then reads that from these lines); and then, of each row, whether its delete was told as done. It judges nothing by it, and does not wait for it: if the small server has stopped, Remove works all the same, and those lines are missing.
- **Remove's 10 minutes** always run, and count from the last line the run wrote (D4541), never longer than 10 minutes from the press, also when the PC's clock was put back meanwhile. A clock put forward by 10 minutes or more makes the wait 0; that is not mended, and the page's README says so. The library is committed with the page and held by its digest at every build.
