# [DB-LIMITS-TEST] — what the practice-tables test should try (fresh Fable designer, blind, 14 Dec 26)

Read-only; no file changed; nothing under `D:/raptor-work/398-db-limits/` opened.

## 0. The one thing to know first

`data-model.md` §9 rests on four things the code-app client library does not offer, as read: one all-or-nothing save of several rows ("one changeset"), a save that is refused if the row changed since it was read (`If-Match` with the row's version), Dataverse change tracking, and a server-side check. So the centre of this test is finding **what can stand in as the one all-or-nothing step**. My two candidates, both unproven:

- **A create with an id the app chooses.** Microsoft's Web API page says the primary key may be set on create. If the code-app service passes it through, a second create of the same id is refused by the database itself. That gives "only one of two wins" for taking a day, publishing a version, a unique sign-in name and a safe retry, with no plug-in and no unique key.
- **A "deep insert".** One create that carries its related rows, which Microsoft's page calls atomic. If the generated service passes nested rows, one command's rows (change-log row, history lines, bell lines, an issued version and its sign-offs) could land together.

If both fail, most of §9 is "works with workaround: the app narrows the gap and repairs half-saves", and several designs go to the owner with that mark (D3402 (7)).

**Sources I opened today (14 Dec 26):**
- Microsoft Learn, "Connect your code app to Dataverse" (updated 25 Nov 26): create / retrieve / update / delete, filter, sort, top, paging, expand, aggregate, saved views. Not supported: polymorphic lookups, schema changes, FetchXML, alternate keys. Nothing on concurrency or batch. Its note says to leave the primary key out on create.
- Microsoft Learn, "Get context data" (updated 9 Dec 26): the user fields are `fullName`, `objectId`, `systemUserId` (optional, may be empty), `tenantId`, `userPrincipalName`. There is **no email field**. `host.platform` is `web`, `android` or `ios`.
- Microsoft Learn, "Add Power Automate flows to a code app" (25 Nov 26): only solution-aware instant flows with the Power Apps trigger can be called; end users need App Opener or an equivalent role.
- Microsoft Learn, "Add a Dataverse action or function to a code app" (19 Aug 26): `pa app add dataverse-api`, with `WhoAmI` as the example.
- Microsoft Learn, "Functions in Microsoft Dataverse" (page dated 1 May 2025): Power Fx server-side logic, **still marked preview**, up to five tables, runs as the calling user.
- Microsoft Learn, "Restore deleted Dataverse table records" (29 Oct 26): the recycle bin is an environment switch, 1–90 days, deleted rows still count toward storage, about 30 minutes to take effect.
- Microsoft Learn, "Create a table row using the Web API" (30 Oct 26): "Setting the primary key value" is allowed; deep insert is atomic; responses carry `@odata.etag`; any signed-in user can open "API link to table data" in a browser.
- unpkg, `@microsoft/power-apps@latest`, `runtimeDataClient.js` (version not shown in the file): a Dataverse update still hard-codes `If-Match: *`; create, update and delete take no headers from the caller; `Prefer: return=representation` is sent by default; there are batch-related internals (`BatchInfo`, `batchId`, `skipBatch`) but no batch call the app controls; the internal read call accepts caller headers and a method.

Everything below marked **(belief)** I did not check against a source.

## 1. The practice tables, accounts and roles

**Environment:** the hosting trial's Sandbox (Dataverse, managed, code apps on, default content security policy, connector rules of D3387). Publisher short code `talon`. One throwaway code app ("limits harness": a page of buttons and a results log), never Raptor itself. Pin and record the exact library and CLI versions; re-read the update code in the pinned version before S2.

| Table | Columns (few) | Stands in for |
|---|---|---|
| `talon_pday`: the big row one person edits | `talon_name`; `talon_day` (Date only); `talon_unit` (text); `talon_snapshot` (multi-line text, max length set to 1,048,576); `talon_holder`, `talon_leaseid`, `talon_sessionid` (text); `talon_touchedat` (date-time); `talon_appver` (whole number); `talon_issuedver` (whole number) | `ScheduleDay` (the day as one JSON snapshot, with its "who is editing" mark); also a Leave War period row and a Tracker `Layout` |
| `talon_pitem`: many small rows | `talon_name`; `talon_kind` (choice: input, bid, person, user, qualmark); `talon_person` (text id); `talon_day`, `talon_endday` (Date only); `talon_payload` (multi-line text, small JSON); `talon_gone` (yes/no tombstone); `talon_appver`; `talon_signin` (text); `talon_pdayid` (lookup to `talon_pday`, the one lookup in the test); `talon_doc` (file column, for X2 only) | `Input`, `LeaveBid`, `Person`, `User`, `QualMark`: one-record rows, "second is refused, told who" (§9 rule 10) |
| `talon_plog`: append-only rows | `talon_name`; `talon_kind` (choice: batch, logline, amendment, signoff, notice, claim, journal); `talon_ref` (text key); `talon_actor` (text); `talon_to` (text); `talon_items` (multi-line text JSON); `talon_sentence` (text, the finished bell sentence, D2602); `talon_seq` (autonumber); `talon_state` (choice: started, complete); `talon_parent` (self-lookup, for the deep-insert try) | `ChangeBatch`, `EditLog`, `Amendment`, `IssuedSignoff`, `Notice`, and the "claim" rows of my create-with-chosen-id workaround |

Also read, never written: the built-in `systemuser` table (E3, E4).

**Accounts**
- **A — his test admin account (Saber).** Builds tables, roles and flows, so it holds System Administrator. **Nothing about permissions may be judged from A**: that role passes every database check.
- **B — his test member account (Ranger).** An ordinary user; the account every permission and error-shape try runs as.
- **C — a third ordinary licensed user, recommended.** Two ordinary users racing each other (S, K, P) is the real case. If a third licence is refused, A and B race for S/K/P and the report says so.
- A phone: his iPhone, Safari at the play link, and once in the Power Apps mobile app.
- Teams on both accounts, on the phone too (M). Check on day one that the test tenant's plan includes Teams.

**Security roles to make in the test environment** (assigned to B or C, swapped between tries, each swap written in the log)
- **R-basic-like:** a copy of Basic User plus organisation-wide create / read / write / delete on the three `talon_` tables. This is the IT side's "basic access lets them do almost everything" (19 Nov 26). The default role for every try unless stated.
- **R-append:** as R-basic-like, but `talon_plog` create + read only (no write, no delete).
- **R-own:** create, and write / delete at user level (own rows only) on `talon_pitem`; read organisation-wide.
- **R-none:** in the environment's security group, with no role on the `talon_` tables.

## 2. The tries

Marks: **W** = works as today's design; **WW** = works with the named workaround; **NP** = not possible. Hours are rough.

### G — ground

**G1 · The harness and the base timings — must · 8 h**
- Bears on: everything; request allowance (D1570; §9 rule 12).
- Set-up: the three tables added as data sources; the harness page shows every call's `{success, data, error}` whole, the time taken and a running request count.
- Steps: as B in the player (desktop Edge), 20 times each: create a small row, read it by id, update one column, delete it. Repeat on Local Play, and on the iPhone.
- Observe: median and slowest time per call. Does `data` after create and update carry the whole row, `@odata.etag` and `versionnumber`? The exact shape of `error` (is there a status number, a code, a message?).
- Maps to: the base for all speed tries. If no version comes back with a write, "confirm every write by its returned version" (§2, §7 write-verify) becomes WW: read back after every write, doubling requests.
- Needs: B; the iPhone.

### S — two people saving the same thing at once

**S1 · Baseline: the later save wins silently — must · 1 h**
- Bears on: §9 "reject and reload"; research "no concurrency guard".
- Steps: B and C each read the same `talon_pitem` row, each change a different column and the same column, save within a second. Then 50 scripted rounds.
- Observe: both report success? Final row = last writer's columns merged per column, or whole? What `versionnumber` each got back.
- Maps to: confirms the limit; sets what S2–S3 must beat.

**S2 · Any way to make a save refuse when the row changed — must · 5 h**
- Bears on: §9 contract change; §12 q7 ("if a code app's save can carry it — to prove").
- Steps, in order, stop at the first that works:
  - (a) the pinned library's `update`: any new option for a version or headers (read its code first);
  - (b) the app's own check: read `versionnumber`, compare, write, read back. Script B and C to save N ms apart, for N = 0, 50, 200, 500, 1,000, 100 rounds each, and count rounds where both believed they won;
  - (c) a Dataverse function (preview) "save only if version = n" called through `pa app add dataverse-api` (see X3);
  - (d) an instant flow doing compare-then-write. Record time per save and whether two calls at once can still both pass;
  - (e) the library's internal read call with a `PATCH` method and an `If-Match` header: record only whether it works. It is not a supported route; do not build on it.
- Observe: for (b), the width of the gap in ms and the cost (requests per save: 3). For each route, the refusal's error shape.
- Maps to: (a) works → W. Only (b) → WW ("the app checks, a gap of about X ms remains, the loser is told at his next check"), with S3 covering the cases where one-winner matters. (c)/(d) → WW with a dependency the IT side may not allow. Nothing → NP for a true refusal, and reject-and-reload is redesigned as detect-and-tell.

**S3 · A create with a chosen id as the one-winner step — must · 4 h**
- Bears on: taking a day (§9 rule 1); `Amendment` duplicate refused (§9 table); unique sign-in name (§11 `User`); research "caller-chosen GUID… must be proven".
- Steps:
  1. As B, create a `talon_plog` row passing `talon_plogid` = a fixed GUID. Does the service accept it? Does the row hold that id?
  2. Create it again: refused? Record the exact error shape, and whether it can be told apart from "no permission" and "network".
  3. B and C create the same id at the same instant, 100 scripted rounds: exactly one success every round?
  4. Delete the row, create it again with the same id (recycle bin off, then on — U3).
  5. Derive the id from a natural key (e.g. day + version number, hashed to a GUID) and repeat step 3.
- Maps to: W for step 3 at 100/100 → the claim-row design is available: the day mark, a publish and a sign-in name each become "create the row whose id is worked out from what it claims". Step 1 fails → NP; fall back to S2 (b) with its gap. **This shapes the tables** (a claim table, or version-numbered rows instead of updates in place).
- Needs: B and C at once.

**S4 · Quick saves of one row arriving out of order — must · 2 h**
- Bears on: "saved as you go" (§9 rule 4, D356); every autosaved row.
- Steps: as B, fire 20 updates of one row numbered 1–20 without waiting for each reply; repeat 20 times; again on the iPhone on mobile data.
- Observe: is the final value always 20? Do replies come back in order?
- Maps to: always 20 → W. Otherwise WW: the app sends one save per row at a time and holds the newest (the app's sender already keeps "a newer value"; this proves it is required, not optional).

**S5 · One action that writes several rows — all or nothing? — must · 6 h**
- Bears on: §9 rule 3 ("each command is one changeset"); `ChangeBatch` "in the same changeset"; publish = day + `Amendment` + sign-offs + change log; §7 "a real transaction around multi-row operations".
- Steps:
  1. Fire three creates in the same tick where the second must fail (a duplicate id from S3). Do the first and third land? Watch the network tab: one request or three?
  2. The same with await between them, and the browser set offline after the first.
  3. **Deep insert:** one `talon_plog` create whose body carries two child `talon_plog` rows through the `talon_parent` relationship (nested objects), one child invalid. Does the generated service send nested rows at all? Do all land or none?
  4. A deep insert of 1 parent + 30 children (a big command): time, and the reply.
  5. The journal workaround: write a `journal` row (state started, listing the rows to come), write the rows, set it complete. Kill the tab between steps; from another session find the unfinished journal and finish or back out.
- Maps to: step 1 atomic (belief: it is not) → W. Step 3 atomic → WW: "a command's new rows travel as one create; rows that must be *changed* are still separate", and the tables are shaped so a command's commit is a create. Only step 5 → WW: "journal first, repair on next load", with the half-saved window named. A publish that can half-land with no repair → NP as designed.
- Needs: B; a second session.

**S6 · A save whose answer never arrives — should · 3 h**
- Bears on: §7 write-verify; handover "a save your store refuses says so and stops".
- Steps: as B, start an update and cut the network (a) before sending, (b) just after; also a 60-second stall. Then reconnect.
- Observe: what the call returns and after how long; does the library retry by itself (a row written twice? check with a create of no chosen id); did the write land.
- Maps to: WW in any case. Name the rule: creates carry a chosen id so a repeat is harmless (needs S3); the app sets its own time limit; "saved" is shown only after a read-back or a returned version.

**S7 · Seeing other people's changes: the 30-second check — must · 4 h**
- Bears on: §9 rule 12 and "The change log"; D356.
- Set-up: 100,000 `talon_plog` rows of kind batch (seeded by script as A).
- Steps:
  1. As B, the check as designed: rows newer than the last seen, by `createdon`, top 50, three columns. Time it 50 times.
  2. C writes 5 rows inside one second; B's next check must return all 5 exactly once across checks. Record `createdon`'s precision (belief: whole seconds).
  3. Try the cursor on `talon_seq` (autonumber) and on `versionnumber` (`filter` and `orderBy` on it: allowed?).
  4. Confirm no change-tracking call exists in the pinned library.
  5. Leave the check running 30 minutes with the tab hidden, and on a pocketed iPhone: does it pause, and what does the first check after return cost?
- Observe: ms per empty check (target under 500 ms), requests per hour, any row missed or doubled.
- Maps to: W if one small request, nothing missed. WW: "overlap of N seconds and drop ids already seen", or "autonumber as the cursor". NP only if no ordered cursor is dependable; then screens re-read what they show.

**S8 · Re-reading the rows a change names — should · 2 h**
- Bears on: the change log as "a pure invalidation log".
- Steps: one `getAll` for 5, 50 and 200 rows by id: an `or` chain; the `In` query function (belief: exists in the Web API; unknown through the service). Find the length where it fails.
- Maps to: W / WW ("at most N ids a request, else re-read by day or by table").

### K — the "who is editing this day" mark

**K1 · Two people take one free day at the same moment — must · 3 h**
- Bears on: §9 rule 1 ("two people taking one free day cannot both win"); D1751; D2212 (one editor per day).
- Steps: 100 scripted rounds, B and C:
  - (a) the mark as a column on `talon_pday`: update holder + lease, then read back;
  - (b) the mark as a claim row (S3): create the row whose id is worked out from the day.
- Observe: rounds where both believe they hold the day, and for how long (until which check).
- Maps to: (b) at 0 double-holds → WW "the mark is a row of its own, made and deleted, not a column". Only (a) → WW with a named gap ("for up to 30 s two schedulers can both believe they hold the day; the later one is told and his changes kept as his unsaved copy"). This is the design he chose in D1751 ("inadvertently"), so a small gap may be acceptable; it goes to him with the measured figure.

**K2 · Idle after 30 minutes, measured by the server's clock — must · 2 h**
- Bears on: §9 rule 5 (`touchedAt` "stamped by the server check"); D356.
- Steps: with no server code, what can stamp server time? Update the row and read `modifiedon` from the reply (G1). Set B's PC clock 10 minutes wrong and repeat. With (b) of K1: the claim row's `createdon`, plus a "touch" update.
- Observe: is `modifiedon` in the reply? Is it the server's? Does any other write to the row (a take-over ask) move it?
- Maps to: W with `modifiedon` as the idle clock if the mark is a row of its own that nothing else writes; WW if a separate touch row is needed.

**K3 · Releasing a day when the page is closed — should · 2 h**
- Bears on: §9 rule 6 ("closing the page — only a real close").
- Steps: as B hold a day, then (a) close the tab, (b) close the browser, (c) swipe the app away on the iPhone, (d) background it. Each 5 times; check from C whether the release landed.
- Observe: how often a save started while the page closes gets through the player. Belief: unreliable; the app has no network call of its own (`connect-src 'none'`) and speaks to the player by message.
- Maps to: W if 5/5. Else WW: "a closed page frees its day only after the 30 idle minutes, or by an admin's take-over". He should hear this as a change from the drawn behaviour.

**K4 · Take-over: ask, one-minute wait, keep a copy, change holder — should · 3 h**
- Bears on: §9 rule 7; D454; `TakeOverRequest` (designed around server code that is gone).
- Steps: C asks (a row), B's check shows it; B does not answer; after 1 minute C takes: save the copy, change the mark, write the log line — three writes. Kill C's tab after each write in turn.
- Observe: each half-done state, what B and C see next, and whether a repair (S5 step 5) puts it right.
- Maps to: WW ("take-over is three steps with a repair"), or W if S5's deep insert carries it.

**K5 · One person, two tabs — could · 1 h**
- Bears on: §9 rule 2.
- Steps: B in two tabs; "Move editing here"; the old tab's next save.
- Maps to: WW by the lease id in the mark (app-held). Record whether `host.sessionId` differs per tab and could serve as the tab's id.

### P — publishing, and the issued record that must never change

**P1 · Two schedulers publish the same day at once — must · 2 h**
- Bears on: `Amendment` "an insert with a duplicate (`versionId`, `reissue`) is rejected outright" (§9); handover "Published records never change".
- Steps: B and C each create the `amendment` row for day D version 3, 100 rounds: (a) plain creates; (b) with the id worked out from (day, version, reissue) (S3).
- Maps to: (b) one winner → WW (named: "the issued version's id is worked out from its day and number"). Otherwise NP for "rejected outright": two issued versions with one number can exist, and the app must pick and flag.

**P2 · Can the database itself keep an issued row from being changed or deleted — must · 4 h**
- Bears on: §11 `Amendment`, `Signoff` "C R — append-only for everyone"; `ChangeBatch`, `EditLog`; D1752 (nobody erases the history).
- Steps, as B from the harness and from the browser console:
  1. Under R-basic-like: update and delete an `amendment` row. Expected to succeed (this is today's IT position).
  2. Under R-append (create + read only): the same. Record the refusal's shape.
  3. A no-code server rule: a table-scope business rule that shows an error when `talon_state` = complete (belief: runs on API saves; unsure whether it sees the stored value or only the incoming one).
  4. Set the row inactive (`statecode`): can an inactive row still be updated through the service (belief: yes)?
  5. Cheap tamper detection: on an issued row, is `modifiedon` = `createdon` and `versionnumber` unchanged a dependable "never touched" test?
- Maps to: step 2 works → WW **and it depends on the IT side giving one more role setting** (a question for them later, see §3). Only step 5 → WW: "the app never changes an issued row; a change made outside the app is found, not stopped" — the accepted risk of 19 Nov, now with a detector. Nothing → the record is protected only by the audit.

**P3 · The issued snapshot comes back exactly as it went in — should · 2 h**
- Bears on: "the issued version is exactly what the four signed"; `ScheduleDay.snapshot` size (§3).
- Steps: write then read snapshots of 20 KB, 200 KB, 1,000,000 characters, and one over the column's limit. Include "✎", "–", an emoji, line breaks of both kinds, trailing spaces, a callsign with an apostrophe. Compare character for character.
- Observe: any change to line breaks or spaces; the error shape over the limit; time per size.
- Maps to: W; or WW ("the app normalises line breaks before comparing").

**P4 · A publish is checked against inputs filed in the same instant — could · 1 h**
- Bears on: §9 rule 3 "A publish is checked against what the day reads".
- The server check is gone, so the app reads the change log and then publishes. Measure the gap in ms between that read and the publish landing (from G1/S7). The design already accepts a change in that instant reading as pending (D177, D178), so this is a number for the report, no new workaround.

### U — undo

**U1 · Undo one change; refuse and say who if someone changed the same thing since — must · 3 h**
- Bears on: D148; §9 rule 11.
- Steps: B changes a `talon_pitem` field (keep the version returned). (a) Nobody else touches it: B undoes. (b) C changes the same field: B's undo must refuse and name C. (c) C changes a different field of the same row: B's undo must go through.
- Observe: the row's `modifiedby` is one value for the whole row. Does the reply give `_modifiedby_value` and a name (formatted value)? Is it C's real account, not the app's owner? For (c), the row version alone cannot tell "same field" from "another field": compare the field's value as §9 rule 11 says.
- Maps to: W for (a)/(b)/(c) with compare-the-value. "Who" → W if `modifiedby` maps to the person through the `User` row holding `systemUserId`; WW ("who" comes from the app's own change-log row) for a field inside a JSON snapshot. The check-then-write gap is S2 (b)'s.

**U2 · Undo a change that touched several rows — must · 4 h**
- Bears on: the brief's item 2; §9 rule 11 "an Undo is written as one changeset"; the one-rule build (an input change also writes bell lines and history).
- Set-up: B's one action changed two `talon_pitem` rows and one `talon_pday` snapshot and created two `talon_plog` rows (a history line, a bell line).
- Steps: undo it (a) clean; (b) with C changing row 2 between B's check and B's writes; (c) with the tab killed after the first inverse write; (d) with row 2 deleted meanwhile.
- Observe: the states left; whether another session can tell a half-undone action from a finished one.
- Maps to: W only if S5 found an atomic route that covers updates (unlikely). WW: "undo writes a journal row first; a half-done undo is finished at the next load; a row someone else changed is skipped and named". NP if (c) can leave a state the app cannot recognise.

**U3 · Undo of an add, then Redo — should · 2 h**
- Bears on: an Undo that removes a row (a bell line removed "only by its maker's own Undo", §11 `Notice`); the IT side's open recycle-bin question (work-environment look).
- Steps: create a row with a chosen id; delete it; create it again with the same id. Run with **Keep deleted records off**, then **on** (7 days; wait 30 minutes after switching). Also delete a `talon_pday` that a `talon_pitem` points at: refused, or the lookup cleared?
- Observe: with the bin on, is the re-create refused (the id still "exists" as deleted)? Record the error.
- Maps to: W in both states, or WW: "Undo never deletes — it sets the gone mark (as people already do), so the design works whichever way the IT side set the bin". The report should make the design safe under both.

**U4 · Undo and the phone alert — should · 1 h (with M3)**
- Bears on: D2601 (an undone change sends a second alert); [NOTICE-UNDO-RETRACT].
- See M3.

### W — who may see and edit what

**W1 · What a member can do outside the app's screens — must · 3 h**
- Bears on: §11 note ("held by the app's own checks"); the IT side's answer of 19 Nov; [DB-SECURITY-ROLES]; D1971.
- Steps, as B under R-basic-like:
  1. From the browser console inside the player, call the generated service to change a row the app would forbid him (another person's row, an admin-only column).
  2. Open the table's "API link to table data" address in a browser tab: does it list rows?
  3. Open make.powerapps.com → Tables → `talon_pitem` → edit data: can he? (B has no maker role.)
  4. The same as C under R-own, changing someone else's row.
- Observe: which succeed; for each, how hard (seconds, knowledge needed).
- Maps to: this is a finding, not pass/fail. The report states plainly what "app-held roles" leaves open, so each permission design not yet built carries that mark (D3402 (6)). Step 4 refused → "own row only could be real, if the IT side ever grants a narrower role".

**W2 · The app reads the person's current rights before every save — must · 2 h**
- Bears on: handover "A change to someone's access takes effect on his very next request"; §11.
- Steps: B has the app open. A switches B's practice `user` row off (and, separately, demotes him). B saves at once; B saves after his next 30-second check.
- Observe: the cost of "read my own row, then save" in ms and requests, against "trust the last check". The longest B can still save after being switched off, in each.
- Maps to: W at an added cost of X ms a save, or WW "rights are as fresh as the last check — up to 30 s", his choice to make with the two figures.

**W3 · What the app is told when access is gone — must · 2 h**
- Bears on: handover "What happens next" point 2 (a refused save says so and stops; a slow or half load says so).
- Steps: as B with the harness open: (a) A removes B's role; (b) A removes B from the environment's security group; (c) B's sign-in session is ended (sign out in another tab; then leave the page open overnight). Then read and save.
- Observe: for each, the exact `error` of a read and of a write; whether the player shows its own page; how long the change takes to bite (belief: group membership can take hours).
- Maps to: W if the app can tell "not allowed" from "signed out" from "network"; WW if they are one indistinct failure ("the app shows one message and offers reload").

**W4 · Could "own row only" and "admin-only columns" ever be held by the database — should · 3 h**
- Bears on: §11 own-row rules (D149, D218, D1510, D1651); [DB-SECURITY-ROLES] (2), (3).
- Steps: under R-own, B creates a row (is B its owner without the app doing anything?), edits his own, tries another's. A creates a row "for B": can the app set the owner on create (`ownerid` bind) under R-basic-like? Column security on one column (`talon_signin`): B reads or writes it?
- Maps to: knowledge for the later role design; each rule marked "could be database-held with role X" or "app-held only".

**W5 · A person in the group but on no list, and one with no role — should · 1 h**
- Bears on: pending role (D2239: "nobody without access is shown the schedule"); `ChangeBatch` actor rule.
- Steps: C under R-basic-like but with no practice `user` row: from the console, read `talon_pday`. C under R-none: open the harness.
- Observe: the first succeeds (belief); the second's error shape at the very first read (drives the "not on the list" page versus Microsoft's "data access denied").
- Maps to: "a waiting person sees nothing" → WW/limited: true on screen, not true against a direct call; stated to him.

**W6 · The database's own record of who changed what — should · 2 h**
- Bears on: the IT side's reliance on the audit; D1752; `EditLog`.
- Set-up: auditing on for the environment and `talon_pday`.
- Steps: B autosaves a 50 KB snapshot 20 times; B sends an update that repeats unchanged columns; B deletes a row. As A read the audit history.
- Observe: is each save under B's own name; is the whole old and new snapshot kept for every save (size per entry); does the "false update" appear; can B read the audit himself?
- Maps to: finding. If each autosave stores the whole snapshot again in the audit, see V9.

### V — speed with many records

Seed once, as A by script (count the seeding's own requests and time, a finding in itself): `talon_pday` 1,500 rows (about two squadrons × two years) with 30 KB snapshots, ten of them 200 KB; `talon_pitem` 60,000 rows (inputs, bids, people); `talon_plog` 150,000 rows. Each try runs as B in the player, 10 times, reporting the median and the slowest, on desktop and on the iPhone (Wi-Fi and mobile data).

**V1 · Opening the app — must · 2 h**
- Steps: read 200 people and 100 settings (two `getAll`s with `select`), then the week on screen: 7 `talon_pday` rows by filter, the inputs covering that week by date filter, "my" bell lines (top 50).
- Observe: total time and request count. Pass line: about 3 s on desktop, 5 s on the phone (my line; his to set).
- Maps to: W / WW ("load the week first, the rest behind"; "never read snapshots in a list — select them only for the day opened").

**V2 · Date-range reads on a big table — must · 2 h**
- Steps: inputs covering 7 days out of 60,000 rows: `talon_day le X and talon_endday ge Y`. The same for 6 months. With and without `select`.
- Observe: ms; rows; pages. Is there a page limit (the IT side spoke of 2,000 a request; belief: 5,000)? Does `skipToken` paging work to the end?
- Maps to: W; or WW ("each long read is paged and shown as it arrives").

**V3 · The Leave War's grid — must · 2 h**
- Steps: all `bid` rows of one 6-month period for 150 people: 10,000 rows, small payloads.
- Observe: time to the last page; requests.
- Maps to: W under about 5 s; else WW ("read by month as scrolled", or "one row per person per period").

**V4 · The change history and the bell — should · 2 h**
- Steps: newest 2,000 `logline` rows; filter by person and by date; count unread ("seen" as a position on `talon_seq`); `count` on a filter (capped at 5,000?).
- Maps to: W / WW ("the window loads 200 at a time").

**V5 · Saving a big day as you go — must · 2 h**
- Bears on: D356; `ScheduleDay` as one snapshot.
- Steps: update a 30 KB snapshot and a 200 KB one, 30 times each, one after another; then the full "save" as designed (day update + change-log create + history-line create).
- Observe: ms per save and per full action; requests per edit. At 3 requests an edit, how many edits a day fit in 40,000 (about 13,000) and in 6,000 per 5 minutes (about 6 a second).
- Maps to: W under about 1 s per action; WW ("saves are gathered for 300 ms–1 s"; "the day is split into rows sooner than stage 2").

**V6 · The biggest single actions — should · 2 h**
- Bears on: §9 rule 3's counts (create a week 9 rows, publish 7, a Delete "some tens"); bidding opened: one bell line to each of 150 people.
- Steps: 9, 40 and 150 creates: one at a time; five at a time; all at once.
- Observe: total time; any refusals; whether "all at once" trips the 52-at-once limit.
- Maps to: W / WW ("at most N at a time, a progress line past 2 s").

**V7 · Reaching the limit on purpose — should · 2 h**
- Bears on: research "Limits"; §9 "A 'slow down' reply (429) is obeyed".
- Steps: as C (not B, so other tries are not blocked): small reads at 30 a second until refused.
- Observe: the refusal's shape as the app sees it. The library returns no headers: is the wait time anywhere in `error`? Does the library wait and retry by itself? How long until service returns?
- Maps to: W if the app can read "slow down" and the wait; WW ("the app backs off by its own doubling timer").

**V8 · Fast sync — could · 1 h**
- Steps: the S7 check once a second for 20 minutes (1,200 requests) while B edits.
- Observe: any slowing of saves; any refusal.

**V9 · How fast the database's room fills — must · 2 h of work, read over 2–3 days**
- Bears on: nothing in the brief's list — **missing from it.** The room is small (his test Sandbox needed 1 GB spare; a developer environment has 2 GB; the IT side's allowance is unknown).
- Steps: note the environment's database, file and log figures in the admin centre before seeding, after seeding, and after W6's audited autosaves and V5's 60 saves (the page updates about daily — start this first).
- Observe: MB per 1,000 day-saves in the audit log; MB per 10,000 small rows; the size of 150,000 change-log rows.
- Maps to: W, or WW ("change-log rows older than N days are removed by a scheduled flow"; "the snapshot column left out of the audit"; "save less often"). If version-numbered rows (S3) replace updates, this try decides whether that is affordable.

### M — a Teams message sent from a change

**M1 · One bell line → one Teams message on his phone — must · 4 h**
- Bears on: D2602; `Notice`; the connector rules (D3387).
- Set-up: as A, one automated flow in a solution: "when a row is added" on `talon_plog`, filtered to kind notice → Teams "post a message in a chat" to the person in `talon_to` (his sign-in name), text = `talon_sentence`. Confirm the data rules allow saving and running it with only Dataverse + Teams.
- Steps: B's action creates a notice row for A; then A's for B. 20 times.
- Observe: seconds from save to the alert on the iPhone (lock screen, Teams in the background); who the message is from (a bot, or A personally); whether B needed to install or allow anything first; what happens when `talon_to` is not a Teams user.
- Maps to: W if under about a minute with nothing asked of the receiver; WW ("each person allows the bot once"; "alerts arrive within N minutes"); NP if the rules or licences refuse the flow.
- Needs: a flow; Teams on both; the flow owner's licence noted.

**M2 · 150 lines at once — must · 2 h**
- Bears on: bidding opened or closed → everyone on the war (`Notice`, third kind).
- Steps: create 150 notice rows in one go (to A and B alternately, or all to B).
- Observe: how many arrive, in what time, any dropped or refused runs (flow run history); any doubles.
- Maps to: W; WW ("one message a person gathering his lines", or "one channel post for a broadcast line").

**M3 · A line taken back, and no message to yourself — should · 2 h**
- Bears on: D2601; §11 `Notice` ("removed only by its maker's own Undo"; "never one addressed to its own maker").
- Steps: B creates a line then deletes it 2 s later (Undo), and 2 minutes later. Add a second flow or branch on delete.
- Observe: is the first message still sent (belief: yes); can the delete trigger still read who it was for (belief: a deleted row's columns are not available to the flow)?
- Maps to: WW: "an undone line is marked gone, not deleted, so the flow can send 'taken back'" — it joins U3's same workaround.

**M4 · Rows a flow writes — should · 2 h**
- Bears on: the posting pass on its date; "bidding closed" lines "a scheduled flow may write"; §9 "a bulk load must write batches too".
- Steps: a scheduled flow (owned by A) creates one `talon_pitem` change and its change-log row.
- Observe: `modifiedby` (the flow's owner, not a person: so "who" must be a column); does B's open screen see it at the next check; can the flow do S3's chosen-id create.
- Maps to: W / WW.

**M5 · Tapping the message opens the right place — could · 1 h**
- Steps: the message carries the play link with `?day=2026-12-14`; tap on the iPhone.
- Observe: opens in Safari or in the Power Apps app; does `queryParams` hold the day.

**M6 · Without a flow: the app posts to Teams itself — could · 2 h**
- Steps: add the Teams connector to the harness; post as the signed-in person.
- Observe: the consent prompt; works on the phone; the message is from the changer.
- Maps to: a fallback if M1 is NP; cannot cover lines the app writes with nobody online.

### E — matching the signed-in account to an admin's ahead-of-time entry (D3455)

**E1 · What Microsoft hands the app — must · 1 h**
- Steps: show `getContext().user` whole for A, B and C in the player on desktop, in iPhone Safari and in the Power Apps mobile app, and in Local Play.
- Observe: is there an email? (Microsoft's page lists none — only `userPrincipalName`.) Is `systemUserId` filled on the very first sign-in? Letter case of the sign-in name.
- Maps to: sets up E2.

**E2 · When the sign-in name and the mail address differ — must · 2 h**
- Bears on: D3455; §12 q11 ("can the UPN differ from the mail address?"); D165, D204.
- Set-up: in the test tenant give C a mail address different from his sign-in name (a second address made primary, or a different mail nickname). **Without this the test proves nothing**: in a fresh tenant the two are the same.
- Steps: A enters C ahead of time by his **mail** address; C signs in; then by his sign-in name.
- Observe: which value arrives; does a match on mail fail.
- Maps to: W if the unit's defence mail = the sign-in name (unknown — §3); else WW via E3 or E4.

**E3 · Reading the mail address from the database's own user list — must · 2 h**
- Steps: add `systemuser` as a data source; as B under R-basic-like read his own row by `systemUserId`: `internalemailaddress`, `domainname`, `azureactivedirectoryobjectid`.
- Observe: allowed for an ordinary user (belief: yes)? Is the mail C's real mail from E2?
- Maps to: WW: "the app reads the mail from the user list at first sign-in" (one extra read).

**E4 · The other way to join: the admin picks the account from a list — should · 2 h**
- Bears on: D3455's fallback (the agent's statement).
- Steps: as B list `systemuser` rows (name, mail). Is C in the list **before** C has ever opened the app or the environment?
- Observe: who appears and when (belief: only once added to the environment — on joining its security group, or at first use).
- Maps to: W / WW ("a person can be picked only after the IT side adds him to the group") / NP for people not yet in the environment — then the access-request route (he asks, an admin approves) is the join.

**E5 · Two admins enter the same mail; a mail typed in a different case — should · 1 h**
- Bears on: §11 `User` "the sign-in name unique".
- Steps: B and C both create a `user` row for the same mail at once — plain, then with the id worked out from the lower-cased mail (S3).
- Maps to: WW by the chosen id; else two rows and the app must pick.

**E6 · The "Office 365 Users" connector — could · 0.5 h**
- Steps: try to add it. It is not one of the four allowed (D3387); confirm it is refused, so no design leans on it.

### T — time and dates

**T1 · The server's time at sign-in — must · 2 h**
- Bears on: D2264.
- Steps: with no server code and no reply headers, get server time by (a) creating or touching a small row and reading `createdon` / `modifiedon` from the reply; (b) a built-in Dataverse function added by `pa app add dataverse-api` (find one that returns the time; belief: `WhoAmI` does not). Set the PC's clock 3 hours wrong and compare.
- Observe: accuracy against a known clock (within about 2 s after allowing for the round trip); cost (one write per sign-in).
- Maps to: W / WW ("one small write at sign-in gives the time").

**T2 · A day stays the same day everywhere — must · 2 h**
- Bears on: every date in the app; D2264; research ("Date only… inference").
- Steps: write `talon_day` = 14 Dec 2026 from a browser on Singapore time; read it from a browser set to Hawaii time and to UTC, and as a user whose Dataverse personal time zone differs. The same for a date-time column (`talon_touchedat`). Filter `talon_day eq 2026-12-14` from each.
- Observe: the exact strings sent and returned; any shift.
- Maps to: W with "Date only" columns (confirm the right column behaviour setting); WW ("days are stored as text `YYYY-MM-DD`") if any shift appears.

### X — smaller points that shape the tables

- **X1 · Lookups or plain id columns — should · 2 h.** Create with the lookup set, change it, clear it (Microsoft's own pages disagree on how), read through it (`expand`), delete the parent. Maps to: which links in the table list are real lookups and which are plain ids (`Notice.inputId` is already plain on purpose).
- **X2 · A medical document kept in the database — should · 3 h.** File column (preview): upload a 5 MB photo and a 2 MB PDF as B, download as C, show the photo inside the player under the default rules (as a `data:` picture), on the iPhone too. Bears on [CODE-APPS-RESEARCH] (2). SharePoint is not among the four allowed connectors, so the "large files in SharePoint" answer may not be usable from the app at all. Maps to: W for photos / WW or NP for PDFs.
- **X3 · A Dataverse function (preview) as a server step — could · 3 h.** The handover says the IT side allows "Dataverse functions". Write one that changes two rows only if a version matches; call it from the harness. Is it all-or-nothing? Maps to: a possible W for S2/S5 — but preview, and its use on the IT side is a question (§3).
- **X4 · A rising number the database gives — should · 1 h.** `talon_seq` autonumber: returned with the create? strictly rising under B and C creating at once? gaps? Bears on `EditLog.seq` ("yours… please confirm you can assign it").
- **X5 · Changing a table after it holds data — could · 1 h.** Add a column, refresh the data source, publish; a tab still open on the old version saves. Bears on every later feature that adds a column.
- **X6 · Choice columns — could · 1 h.** Do the labels come back with the row; what number does each option get under the `talon` publisher (the kit's "option number" setting, D1753 reading 2).

**Totals:** must ≈ 75 h; should ≈ 36 h; could ≈ 12 h. If time is short: G1, S1–S5, S7, K1, K2, P1, P2, U1, U2, W1–W3, V1–V3, V5, V9, M1, M2, E1–E3, T1, T2.

## 3. What his test account cannot stand in for

| A pass here proves nothing about… | Why | The question it leaves for the IT side |
|---|---|---|
| What the PP CoE's "basic user" role really grants | R-basic-like is my copy of their description ("almost everything") | The role's exact rights on a new custom table; whether an append-only setting (create + read, no change or delete) could be given on the record tables (P2) |
| A second, stricter connector rule set | He could not see it (work-environment look; D3387 reading 2) | Does Raptor's environment allow Dataverse + Teams in one flow, and a flow for every user? |
| Who owns the flow, and its licence | The unit's role-based account does not exist in his tenant; A stands in | Can that account own a Dataverse-triggered flow (a premium trigger); whose daily allowance does it use? |
| Teams behaviour | His test tenant's Teams policies are defaults | May a flow's bot message every member; is anything needed per person; do alerts reach phones under their device rules? |
| Mail address against sign-in name | In his tenant they match unless E2 forces a difference | In the defence tenant, is the mail address the same as the sign-in name for everyone; are there people with a second address? |
| When a person appears in the user list (E4) | Depends on how their environment adds users | Are group members added at once or at first use? |
| Deleted records | He can set the bin either way; theirs is unknown | On or off, and for how many days (already asked) |
| Dataverse functions, file columns | Preview features, his to switch on; theirs may be off | Are they allowed in Raptor's environment? |
| Speed and limits | Another region, another load, their network, proxy and devices; limits are per user but their servers are shared | None to ask — measure again at the database step |
| Database room | His Sandbox's allowance is not theirs | How much database and log room Raptor gets; is the audit's room counted against it? |
| Audit | He sets it; they manage theirs | Which tables and columns are audited, kept how long (already asked) |
| The table-building kit | The practice tables are made by hand or script, not by their kit | Whether the kit sets column lengths (the 1,048,576 snapshot), Date only behaviour and autonumber as the test did |
| Their short code and option numbers | `talon` here | Already asked (D1753) |
| Managed-environment sharing limits, sign-in rules (conditional access, session length) | Tenant policy | How long a session lasts before a forced sign-in (W3 (c) will differ) |

## 4. Left out on purpose

- **Raptor's real tables, the rules engine, any real feature's code** — D3402: practice tables only; the real list waits for the database step.
- **The IT side's table-building kit and `tables.json`** — the database step's (D1749).
- **Hosting behaviour already covered by the hosting trial or the 19 Nov test** — page download and Retry, the document viewer's blocked addresses, browser storage on iPhone, the loading claw, a new version published under an open page. Only the file column (X2) is here, because it is a database limit.
- **The built day-lock screens, take-over words and the 25-minute warning** — look and wording; the test only proves the writes under them (K1–K5).
- **Three or more people at once, and load from a whole squadron** — two accounts cannot show it; limits are per user; left to the database step.
- **Moving between tenants, the prefix change, flow bindings lost on a move (issue #461)** — hand-over matters; nothing of this test is handed over. For that reason I kept app-called flows to one option inside S2 (d).
- **A push notification from Power Apps to a code app** — D2602 calls it unproven and leans to Teams; if M1 fails it is the next thing to try, not before.
- **Email (Outlook) alerts** — allowed by the rules, but no ruling asks for them.
- **A scheduler who is not an admin** — D785: not a case.
- **Splitting data by squadron in the database (business units)** — D2209 and the IT side's answer: by a column and the app's roles. W1 already shows what that leaves open.
- **Problems only in data already stored** — D56.
- **Android** — he and the members' reference device is the iPhone; the research lists open Android faults; left for the database step.
- **Canvas-app or model-driven behaviour, plug-ins, custom APIs written in code, outside connectors** — ruled out by the IT side.

## 5. Notes for whoever combines the lists

- The brief's "locking a published day" covers two different things in Raptor, and I tried both: the "who is editing" mark (K) and the issued record that must never change (P).
- Items not on the brief's list of seven that I think are **must**: S4 (quick saves out of order), S5 (several rows, all or nothing), S7 (the 30-second check's cursor), W3 (what the app is told when access goes), V9 (the database's room, the audit of every autosave included), T1/T2 (server time and dates), and E2's forced mail ≠ sign-in name.
- **One thing to check before the test starts:** the research names 15 Dec 26 as the day Microsoft suspends unmanaged developer environments. The hosting-trial plan says the trial uses a Sandbox, so it should not bite — confirm the environment's type on the day.
- Every permission try must run as B or C, never A.