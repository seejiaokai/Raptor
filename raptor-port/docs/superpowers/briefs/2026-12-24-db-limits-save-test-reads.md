# The small saving test: the reads of its design, and the library check — [DB-LIMITS-TEST] (chat 580, 24 Dec 26)

The design: `../plans/2026-12-24-db-limits-save-test-design.md`. Never to a blind reader. Reports as they came; findings are the readers' words, the design holds what was taken.

## Read 1: a fresh Opus, on version 1

**VERDICT: do not show him this version. Drop the signed-in window half and put the practice page first.** The design has no question at its end: it stops at "Not checked" (file of 16:26). [F] = read, [I] = inferred. I ran nothing.

**Why the window half goes**
- The rule wants a way "Raptor itself could use". By the design's own section 3, the window cannot show that, and the page answers Q1, Q2, Q3 and Q5.
- Dropping it saves about 4¾ build hours, five loosenings of the stop and a wider four-reader change. It costs him nothing: the saves shared the tables' sign-in. No planned try needs it: C2 and C3 are the page's work, and the speed trial's step 0 already has the wrong address, one save and one refusal.
- What is lost: if the page fails, we do not know whether the database or the player refused. Build a window test only then.
- The page is not free. It runs outside the stop, so D4041's "behind the safety stops" needs his yes. All four readers must read it, which the calendar leaves out. The rule's "one wrong destination refused" must be reworded as "buttons stay off for a wrong account or environment", shown by test.

**SERIOUS**
1. **A pass is read too widely (Q1, Q3).** Nested and bulk creates only add rows. Case: an admin accepts a member's request; the day changes and the standing `Input.acc` changes too (`data-model.md` section 9, rule 9). Neither can do that. *Mend:* the word is "works for taps that only add rows". List on paper first which taps change or remove a row. The flow's changeset can add, update and delete [F], so it is needed if any such tap stays, not "only if neither passes".
2. **A refusal for another reason counts as yes.** "Judged by the rows, never by the number": save 5 gets a 400 for a badly formed Wednesday row, nothing lands, and Q2 says yes. Save 8 is the same. *Mend:* yes needs a 412, no rows, **and** the same save with only the taken id made free landing afterwards.
3. **A save that never left can count as "refused".** Power cut after save 5 is filed `sent`, before it leaves. The next `tables make` finds no rows and judges it "as it stands": yes. This contradicts the row above it ("not shown"). *Mend:* no answer on file and no rows is always *not shown*. The page needs this rule too.
4. **Tables removed and made again mid-list.** Cut after save 4, `tables remove`, `tables make`: the saves journal is still open, so save 5 goes into empty tables, "Tuesday version 6" is free, it lands, and Q2 says no. *Mend:* tie the journal to that making of the tables, close it on removal, and check the earlier rows before each save.
5. **The dates contradict themselves.** The accounts sitting is put at 24 to 26 Dec "once its last read is done", yet Astra owes that read from 27 Dec, and D4522 wants all four before he signs in. So 29 Dec for the tables is unlikely; 30 or 31 Dec at best [I]. The speed trial's parts 3 to 6 (5½ hours) are not built either. *Mend:* 3 Jan is gone. His extension is **required**, not "recommended": one only, in the last seven days, 30 days more [F].

**SMALLER**
6. **Save 2 proves little.** `W/"1"` is a made-up version, and its control (3) uses `*`, so a database refusing every exact version would also pass. The library cannot send one anyway [F]. *Mend:* cut 2 and 3; make the refusal "save 1 sent again, same id".
7. **"The report must say whether the app could tell the two apart":** the window cannot. The library hands the app only message, status and request id, never Microsoft's code [F, 1.6.0 `error/util.js`]. *Mend:* record what the page receives.
8. **Page left half done.** It has no journal. *Mend:* on opening it reads the three tables and offers only "Remove" if its rows are there, finding them by id or exact title.
9. **Late surprise.** *Mend:* try a blank page that only says who is signed in before the tables exist; it proves the tool, the browser's leave to reach this PC, and the player.
10. **Flow:** Microsoft says the changeset step is not yet supported in the new flow designer [F]. *Mend:* say so in the steps.

**True as written [F]:** the library's `If-Match: *`; its create sends the body as given; nested create is atomic; bulk on standard tables rolls back; 412 covers both a taken id and an old version; changeset has no loops; 30 idle days deletes a trial. Microsoft's create page also says a row's own id may be chosen, so save 1 is only a control. By reading, nothing beyond the list leaves the stop and no save goes twice; faults 3 and 4 are in the judging.

**Cut:** the window half, saves 2, 3 and 6 (6 repeats the taken-id refusal), Q4 (already answered: no). **Keep on the page:** 1, 1 again, 4 (4b), 5, 5 with a free id, 7, 8, 8 with a free id, remove. Piece 1 can start now.

**The question, as I would put it**
> **May I test saving with one small practice page on your test account?**
> *In real life:* Ranger publishes Tuesday. The new version, four signatures and the history line must all be saved, or none. If Saber then saves from the old Tuesday, he must be refused. Nobody has yet tried whether a Power Apps page can do this.
> *What happens:* once the practice tables are made, you open the page, sign in as the test admin and press its buttons, about 20 minutes (a guess). It saves about 30 made-up rows at most, some clashing on purpose, then deletes them. If it is cut off, they stay until you press Remove.
> *What is looser:* the page runs in your ordinary test browser, so the safety stop does not watch it. The page itself can send only a fixed list, and its buttons stay off unless it sees the test admin and the test environment. Microsoft's tool sets it up and may leave one app entry, which I will list for removal.
> *Not touched:* your work account, the Raptor app, any other table. Four checkers read it first.
> **A (recommended): yes.** The speed trial then measures a way Raptor can really use.
> **B: no.** The speed trial goes first and may have to be repeated.

**Could not check:** anything live; a nested row's chosen or taken id (no Microsoft page found either); whether `init` registers an app; how parts 4 to 6 join; whether the `.invalid` read trips the stop; library 1.7.0; D4529's full row (not in the copies I searched) and D4535, still a draft; the row cap for my list, which needs a recount.

## Read 2: a fresh Fable, on version 1

Reader: Fable 5.2 (confirmed before starting). Read only: no file changed, no test run, no lock, no writing git command.

**VERDICT: revise before he sees it.** The aim is right (prove the way of saving before timing it), and nested saves with worked-out ids are workable for publishing, amendments and day versions. But the design loosens the stop for the half that decides nothing, leaves the deciding half (the practice page) thin and outside the stop, and its "If yes" column commits Raptor's tables further than the test can show.

**SERIOUS**
1. **The window half decides nothing by a yes, and it carries the whole loosening.** Case: on 29 Dec all saves behave as Microsoft's pages say; the speed trial's list still waits for the page on 30 Dec; the page shows the player drops chosen ids; the window's yes is void. Only a window "no" decides, and the page gives the same "no" a day later. "Database or player refused" does not change what is built. D4535's check asks for "a way Raptor itself could use": only the page answers that. Mend: the page is the saving test. The window saves become the first step of the speed trial's own list, built the way the page showed: one loosening, not two. Strike "unless he says it may go ahead on the window's answer alone".
2. **Saves 2 and 3 (Q4) change nothing and put a change of an existing row through the stop.** Case: refused or not, the app library always overwrites, so the build is the same; the design says so itself. Mend: drop both. The first step's refusal becomes save 1's id sent once more as its own entry with another title. That plain "taken id refused" is what everything leans on and is never tested alone. The stop then passes creates and single-row deletes only.
3. **The practice page is where harm could happen, and it has one paragraph.** Case: the narrow script runs Microsoft's tool while its remembered sign-in or folder is the hosted Raptor app's; `init` or "add table" rewrites that app's settings, or a push replaces it (off limits, D4520). Its saves pass no stop. Mend, before his yes: its own folder outside the project; the script refuses unless the tool names the bound test admin and environment; never push or publish; only the three tables and the one action declared; ids on every save so a second press is refused; a row cap; all four readers read it.
4. **A "no" can be our own typing, and the list runs once.** Case: the link's name for nesting differs from the relationship's name; saves 4 and 4b are both refused as malformed; the report says "no nesting"; Raptor goes to bulk or a flow wrongly. The tables' check finds links by `SchemaName` and only writes down `ReferencedEntityNavigationPropertyName` (`limits-shapes.mjs` 329 to 411). Mend: before save 1, compare that name and the three id columns, read live, with the bodies, else `TABLE_MISMATCH` with nothing sent. "No" only where a control landed; otherwise "not shown", Microsoft's message kept.
5. **"The current day is its newest version row" and "one tap row, everything nested" are table rulings, not test results.** (a) Saved-as-you-go: every drag makes a tap row and a 9.2 KB day. At 5 schedulers and 200 changes a day that is about 10 MB a day (my sum, guessed rates). Clearing them needs a delete right on the table P2 wants add-only, and a link set to "Restrict" stops tap rows being purged, which section 9 expects. (b) A tap that changes existing rows (a Leave War approval: input, absence, history, bell; a member editing his input) cannot be a nested create: versions for every table, or a repair step anyway. (c) The line shared by two squadrons: the later save must stand (D1751, D2212); Q5's rule "never take the next number and send the old contents again" breaks it. Mend: the report says only what the database or app accepted; the table rule goes to him as its own design with (a) to (c); Q5's rule is scoped to days; the speed trial times "open a week by newest version" and growth under saved-as-you-go.

**SMALLER**
6. The likeliest "no" (ids not kept through the app; Microsoft's page says leave them out) has an untested fallback, a unique key on a text column. Add that making now, before the readers and before the tables exist, or tell him a "no" costs a round after 3 Jan.
7. Saves 5 and 6 must be left out unless 4 landed whole under our ids. Case: 4 refused, 6 sent, 7 rows land, Q5 reads "no" wrongly.
8. Tables and saves "as one change" for the four readers: a fault in the save path holds the tables, the page and the rest. Read and use the tables' parts first. He would see `STOPPED` on `tables make` with the tables done: the line should say both.
9. Left behind: a save landing after the removal closes is not in section 6. The speed trial must refuse to start while the saves journal is open (else "three whole lists" reads its 19,000 rows). Save 4 landing late plus 4b gives 33 rows, over the cap of 30.
10. Not covered, to say in the report: the page on a PC is not the iPhone player; a nested row linked to an existing row, and nesting two deep (an amendment and its signatures); more than six nested rows (a Delete writes some tens); all done as admin.

**Safety, found sound on paper:** every create carries a chosen id, so a network double-send is refused; requests are built by the stop, nothing filled in at sending; deletes go by listed id or exact title after a whole read; going on after a refusal is bounded by the fixed list.

**Instead:** piece 1 now; the tables' parts alone to the readers; tables made 29 Dec; the page that day or the next, as the saving test, on one yes; then the speed trial's list rebuilt, its first step being wrong address, save, plain refusal, nested, clash; plan on his extension.

**Could not check:** anything live; the app library (no copy where I may read), so "the form the app would send" and whether the player holds a page to its declared tables; whether nested rows keep chosen ids; Microsoft's tool and Local Play. The stop's code I read only at `step`. `data-model.md` is not in `578/build`; I read section 9 in `580/p4`. Hours and dates are unverified.

## Read 3: a fresh Opus, on version 2 (its points are taken; one narrowed: a row only that save could have made is "No")

**CHECK 1: the direction holds. Mend S1 and S2 in the text before he is asked.** I read the design, both reports, the library report and its output, library 1.6.0's own code and the rulings. Nothing was run live.

**Earlier serious points:** all mended except Reader 1's no. 3 (a save that never left counted as refused), which is only half mended: see S1 and S2.

**SERIOUS**
- **S1. The results file contradicts itself, and a cut-off can mislead.**
  - Section 2 keeps Save off unless a trial line reached the file. It also says that if the player blocks the file, results go in a "Copy all" box. That box could never be used, and without a file nothing blocks a second Save.
  - Each save is filed only after its answer. If the page closes while save 1 or 4 is on its way, nothing says it left. On reopening, Save may open again, or Remove skips its 10-minute wait, says "Done, nothing left", and a late row lands.
  - *Mend:* file "about to send" before each save leaves. The PC's own server gives each run number out once, which also covers two tabs. No file means no Save; drop the box. Remove must not need the file, but with none it always waits 10 minutes.
- **S2. Saves 2 and 5 can be judged wrongly.**
  - Save 5 has the same ids as save 4. If its answer is lost, the tables show it "landed whole", so the report could say "a save that should be refused landed". Save 2's id is also already there.
  - Section 4 has no word for "the app was told saved, but the rows show refused". The library check saw exactly that: `success:true` with no data.
  - *Mend:* for 2, 5, 6 and 9, no answer is always *not shown*. Add a verdict: "the database refused, the app was told saved", which is Q5's most important answer.

**SMALLER**
1. "Pressed twice is refused" holds only if the database keeps our ids, which is what is being tested. Lock Save at the first press.
2. Check compares the address from `getContext`, but the library sends to a different one, from the player's table settings (`runtimeUrl`). *Mend:* also match each table's own Microsoft id, read live, with the one recorded at `tables make`.
3. The library marks that address and the database user id as optional. If blank, Save stays off for good. *Mend:* the blank page shows both; blank goes back to the agent.
4. "If any other row is there, no button works" also blocks removing our own rows. *Mend:* Remove still takes ours and names the other.
5. Not said: what follows a no-answer that landed in part (*mend:* end the run, judge "No"), and that a new run number gives new ids.

**Reach:** on paper, no button reaches past the three tables, and `tables remove` is the last way out. **Rulings:** the blank page runs before the tables exist, and `init` may make an app entry then. D4535 says "only after", so his yes must cover it. The question left it out.

**CHECK 2: not ready as written.** It omits the blank page, that rows stay after a cut-off, that Microsoft's setup tool is also outside the safety stop, and the extension (30 minutes, not 25). A promises a result the test may not give. B is right under D4535. Mine, 169 words:

> **May I test saving with a small practice page on your test account?**
> *Example:* Ranger publishes Tuesday. The day, four signatures and history line must all save, or none. Saber, still on the old Tuesday, saves and must be refused. Nobody knows if Power Apps can do this.
> *What happens:* in a sign-in session (you, signed in as test admin), you open an empty page. Days later you press Check, Save, Remove: up to 36 made-up rows go in, then out. If cut off, they stay until Remove.
> *What is looser:* the safety stop (it blocks anything unlisted) cannot watch this page or its setup tool. Both have their own checks, read first by four checkers. Your work account and Raptor stay untouched.
> *Your cost:* about 30 minutes, one to three sign-ins, perhaps one app entry to delete, and extending the test environment (from about 31 December).
> **A (recommended): yes.** If it works, the speed trial uses it. If not, I ask again.
> **B: no.** The speed trial waits.

## The library check on his PC, no Microsoft

**Library 1.6.0 can send saves 1, 3, 4, 5, 6, 7 and 8. It cannot send save 2 (a change that names the version read).** I ran its own code through its own web bridge to a made-up host in memory. All 54 checks passed, nothing tried to reach an address, and the library's files are unchanged.

| | Sends it? | Public call (`getClient(...)` from `/data`) | What comes out |
|---|---|---|---|
| a. One row, our id | **Yes** | `createRecordAsync('talon_days', row)` | POST `…/api/data/v9.0/talon_days`, body as given |
| b. Nested, two levels, ids on all | **Yes** | the same single call | One POST, all ids kept. Save 4: 7 rows, 9,442 bytes. Save 6 is identical to save 4, headers included |
| c. Bulk | **Yes, with a description** | `executeAsync({dataverseRequest:{action:'customapi',…}})` | POST `…/api/data/v9.2/talon_events/Microsoft.Dynamics.CRM.CreateMultiple` (or `UpdateMultiple`), body `{"Targets":[…]}` |
| d. Change a row | **Yes, but never with a version** | `updateRecordAsync(table, id, changes)` | PATCH `…/v9.0/talon_days(id)`, always `If-Match: *` |
| e. Start a flow | **Yes, with a description** | `executeAsync({connectorOperation:{…'Run'…}})` | POST to the connection address the player gives, input as the body |

- **Headers, a to d:** `Accept`, `Authorization: dynamicauth <token>` and a few Power Apps ones. `Prefer: return=representation,odata.include-annotations=*`, `Content-Type` and `If-Match` sit only inside one header, `BatchInfo`, which the library's comments say is for building a batch. No `OData-Version` is sent. The flow is a plain connector call with no `BatchInfo`.
- **Tries to name a version (d):** put among the changes, it lands in the body and `*` stays. Passed as an extra argument, it is refused or ignored. In a forged action description, it is dropped and the PATCH becomes a POST. The connector door carries an `If-Match`, but to a connector, not this database door. One exported door marked private (`/internal/plugins`) does let a version out; it is unsupported and I do not advise it.
- **Dropped silently:** fields set to `undefined`, and action fields the description does not name. **Refused unsent:** a table or action with no description.
- **412, if the host reports it as a failure:** the app gets `success:false`, status 412, a message and a request id. The database's code is lost unless the host puts it in the message, so a taken id and an old copy look the same.
- **412, if the host passes it on as an ordinary answer:** the library says **`success:true`**. Which of the two the player does is not shown.
- **No answer:** all five calls were still waiting after 20 seconds, each sent once. The library has no time limit or retry. If the host reports a dropped line, the app gets `success:false` with no status.

**Proof**, in `D:/raptor-work/580/lib-scratch/`: `lib-check.mjs`, `lib-check-output.txt` (ends `ALL PASS`), `lib-check-requests.json` (all 53 requests).

**What I imitated:** the player and its answers (the failure shape is the one the library's parser reads), the token, the table descriptions, the two bulk descriptions and the flow's. The save contents are mine, following section 2, because the real list is not built yet. The inner link for "two levels" is invented.
**What a real app needs from Microsoft's tool:** three "add table", `add dataverse-api` for each bulk action, and `add flow`. Its public code (`power-apps-actions` 1.17.0, read through a page-reading helper) writes a bulk description of the shape I used, with the table name filled in at each call, so one should serve all tables. Its generated create types leave the row id out, so call `getClient` directly or cast. The flow's address is my assumption.

**Not shown:** what the player really sends (perhaps a batch), whether it changes a body or id, how it reports a 412, whether the tool accepts these actions live, and anything about the database: chosen nested ids, all or nothing, refusals, rights. 1.7.0 was only read: still `*`, and still no status check on a JSON answer.

**What must change in the design**
1. **Saves 7 and 8:** every row needs `"@odata.type":"Microsoft.Dynamics.CRM.talon_event"`. Microsoft's page says it is required, the design omits it, and the library does not add it.
2. **Addresses:** saves 1 to 6 use `v9.0`, saves 7 and 8 use `v9.2`. State this in the list.
3. **"Each save copies what the library builds"** is true of the address, body and inner headers only. The window's direct request may not be what the player sends, so the practice page is still needed.
4. **Q5's rule:** add the app's own time limit, and never trust `success:true` alone. After every save, read back your own tap's id. The practice page should record the raw result of saves 5 and 6.
5. **Save 2** stays a test of the database only, as the design already says.

## His answer, word for word

24 Dec 26, about 16:56, to chat 580: "A" - to Question 4, "may I build the practice page and, once the four checkers have read it, have you use it on your test account?": A (recommended), yes: if it works, the speed trial times a way of saving Raptor can really use; if not, the agent comes back to him before the trial; B, no, the speed trial waits until another way to test is found. Told first: about 28 or 29 December he signs in as the test admin and opens an almost empty page that only shows who is signed in; a few days later, once the practice tables are made, he opens it again and presses Check, Save, Remove: up to 36 made-up rows go in and come out again, and if it is cut off they stay until he presses Remove. Looser: the safety stop cannot watch this page or the Microsoft tool that sets it up; both have their own checks instead, a fixed list of saves and buttons that stay off for any other account; four checkers read the finished page before he presses anything, Astra among them; Astra skips only the plan, as he chose for the speed trial. His work account and the real Raptor are not touched. His cost: about 25 minutes, one to three sign-ins, perhaps one leftover app entry to delete by hand.

## His word on the first look, 24 Dec 26, word for word

24 Dec 26, 18:37, to chat 580: "If we can build all the way to the first look ahead of the astra reset. can do just proceed? I dont want to wait, we already have our models reading all of it already" - after "Why not tonight?" was answered: making the tables is the first time the test changes anything on his account, so Astra reads that program first; sooner only by letting a second Opus and a second Fable stand in for Astra, as for the account check, which might save two or three days; not recommended, because the account check could only read, while this program makes and deletes things. The first look was described as: the almost empty page, only to see that it opens in the right place, about 5 minutes, one sign-in.

**24 Dec, about 19:30, word for word** (asked: the first look tonight about 21:00, on the page as the four had read it, or tomorrow): "If possible anytime earliest when are ready. But not at the expense of sloppy work." A choice within the rules for this job (D4537), no ruling number.

In the same message: "Will I be also be able to test out the app on the features u tested to feel how it is? Are we also going to test for clashes like 2 edits on the same area. Also test if the function we build in the future on the scheduling day lock feature that we discussed last time but not built yet". Answered: clashes and the day lock are on the list of tries (C1, F2, F4, K1 to K3, P1); Raptor itself is not joined to a database in this test, so a page he can press for those tries will be drawn and put to him first.

## The first look, 24 Dec 26, 19:40: done

The blank page (`0dcf3c6`, as the four had read it), opened by him in a private Chrome window inside Microsoft's player, signed in as the test admin. Check: Yes on all six lines (company, environment, database, person, database user, the page can write its results on this PC); the page's own record on file says the same. What it settles: the player loads a page served from this PC and does not cut it off from its own server; `getContext` hands back the database's address and the database user id, which the library marks as optional, in Local Play. Before it the tool's stored sign-in had been refused by Microsoft ("blocked by security defaults", at the first question, nothing made); a fresh sign-in with his Authenticator settled it. `init` made no app entry, as its code said. Chrome did not ask him to allow it: "It just open straight away" (24 Dec 26, about 19:47). Not settled: every way of saving.
