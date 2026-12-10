**Astra’s blind code read: changes requested.** I found two implementation gaps and one already-documented wording conflict.

I reviewed the exported copy identified as `2002a7f94`, against `778e7ac0e`. The copy lacks those historical commits, so I obtained only the comparison from the original local repository. All 32 changed files in this copy match the target commit.

I did not open `HANDOFF.md`, `raptor-port/docs/handpass/`, the builder’s brief, or the other scheduled readers’ reports. I also left the step-0 reader’s report closed under your instruction, using the supplied brief, plan and full ruling rows instead. No files were changed. These findings are established by source tracing, not a browser reproduction.

1. **P2 — The OIL question drops the squadron number from the sign-off box it repeats.**

   **Setup and action:** Hunter belongs to 142, carries the Scheduler tick and holds Plan of 149. On a newly prepared Saturday or public holiday in 149, an input still has its OIL question unanswered. From Edit Schedule or the Scheduler Board, choose **Hunter · 142** in PLANNED BY.

   **Expected:** The OIL window repeats that selected box as **Hunter · 142**. Its explanation of what Later does identifies the same signer consistently. D2297 requires the pressed box itself to appear there; D2655 D12 requires the foreign signer’s number.

   **Failure:** The held box reads **Hunter**, and the foot says **“Later: Hunter signs…”**. After Later, the underlying sign-off box reads **Hunter · 142** again.

   **Cause:** [`oilsign.ts:147`](D:/rr/a283/raptor-port/src/ui/oilsign.ts:147), `holdSaid`, still reads the bare callsign directly. [`OilDayList.tsx:67`](D:/rr/a283/raptor-port/src/ui/OilDayList.tsx:67), `HeldSign`, and its Later sentence both consume that value. BL3 updated the ordinary boxes and published labels but missed this second renderer.

   **Exact fix:**

   - Import `signWords` into `oilsign.ts`.
   - In `holdSaid`, replace the bare-callsign expression with `String(signWords(hold.who, hold.di) || hold.who)`.
   - Keep the existing `holdStands(hold, from, unit)` guard before this call. It establishes the correct squadron, date and saved plan, making the shared formatter safe here.
   - Add a regression through the actual sign-off select with an unanswered OIL input. Check the held box and Later sentence, then press Later and check the resulting box. Cover both Edit Schedule and the Board, Save, and a local signer remaining plain.
   - Retain the checks that changing the week, squadron or saved plan beneath the window prevents the held name signing another context.

   **Observation that would disprove this finding:** The ordinary selection opens the OIL window with **Hunter · 142** already in its held box. The current `holdSaid` cannot produce that text.

2. **P2 — Sending a report while Help is already open leaves the master admin’s report alert stuck on.**

   **Setup and action:** A master admin opens Help, types a new report and presses **Send report**. The report appears in his Bug reports list. He presses the lit bell.

   **Expected:** His own look acknowledges the report; another master admin’s alert remains unread. Pressing the bell must let him acknowledge the report it announces.

   **Failure:** His report remains unseen. Repeated bell presses announce the same new report while leaving him on Help. Leaving Help and returning finally clears it.

   **Cause:** [`HelpPage.tsx:75`](D:/rr/a283/raptor-port/src/ui/HelpPage.tsx:75), `HelpPage`, runs its acknowledgement effect only when `[all]` changes. Sending a report changes the records, but `all` remains true. [`topstate.ts:61`](D:/rr/a283/raptor-port/src/ui/topstate.ts:61), `bellTap`, selects Help again; [`Shell.tsx:744`](D:/rr/a283/raptor-port/src/ui/Shell.tsx:744) keeps the same mounted component. Nothing reruns the acknowledgement.

   This affects newly filed data through ordinary controls. The fact that the earlier page also used a mount-based effect does not make it an excluded old-data problem.

   **Exact fix:**

   - Capture the version returned by `useVersion()` in `HelpPage`.
   - Make the visible-list acknowledgement effect depend on that version and the permission to read all reports.
   - When `markReportsSeen()` returns newly acknowledged IDs, merge them into `fresh`, preserving earlier NEW badges for this visit.
   - Call `notify()` only when that returned list is nonempty, preventing a redraw loop.
   - Add a UI regression: enter empty Help as a master admin, type and send, then assert the row appears, his seen record exists and his report alert is off. Verify a second master admin still has an unread report.
   - Cover another report arriving while Help remains mounted and a bell press on that same page.

   **Observation that would disprove this finding:** Sending through the open Help form creates the sender’s seen record and clears his report alert without leaving the page.

3. **P3 — Help still names the old recipients. This is a known, documented wording conflict.**

   **Setup and action:** A member reads **“The schedulers see every report”** and sends a problem expecting his squadron’s schedulers to receive it.

   **Expected:** The form describes the actual audience.

   **Failure:** An ordinary scheduler admin receives neither the report nor its alert under D3329. The access restriction is correct; the invitation describes the former audience.

   **Cause:** [`HelpPage.tsx:100`](D:/rr/a283/raptor-port/src/ui/HelpPage.tsx:100) retains the sentence specified by D959 on 17 October. D3329 on 5 December changes its factual premise. The existing Help test still asserts the old sentence.

   This was already identified: [`ui-contracts.md:6880`](D:/rr/a283/raptor-port/docs/ui-contracts.md:6880) explicitly says the words were retained and put to the owner. I did not read the referenced report.

   **Exact correction to carry forward:** Replace only the audience sentence with **“The master admins see every report.”** Update the exact-text test, reconcile the older wording’s rule/specification homes with D3329, and complete the required wording review.

   **Disproving observation:** The form already identifies master admins as the recipients. It currently does not.

The production roll-call below starts with the specialised surfaces. “Present” means the source connects the required behaviour; it does not claim visual or runtime verification.

| Object, renderer or door | Required visible sign and working gesture | Source result |
|---|---|---|
| OIL window’s held sign-off | Same name and number as the selected box; Later/Save complete that choice, close/Escape cancel it | **Missing number: finding 1.** |
| Input window’s lifted return chip | A usable return from member view where the account can administer that squadron | Present through the existing held-view predicate and shared switch door. |
| Amendments panel and publication note | Display the issued signer labels without recalculating their squadrons | Present; consumers display the frozen strings. |
| Board, including Original/AL previews | Live choices on the working copy; frozen Signed line on issued views | Present through `signoffHTML`, `signedLineHTML` and explicit version selection. |
| Edit Schedule week | Native list and closed box show foreign numbers; issued Signed line uses the relevant version | Present through the shared builders. |
| View-only Sched | Frozen signer labels; no live signing controls | Present. |
| Original and AL writers | Freeze local names plain and foreign names with numbers for each issue | Present in `setDayApproved` and `alIssue`, both using `signNames`. |
| Saved plans and loaded working copies | Keep signer identities separate from issued display labels | Present; no parsing of the suffixed labels back into people. |
| Unpublish, retired issues, Undo/Redo, reload and week storage | Preserve each issued label; a later move must not rewrite it | Present; whole issuance records retain their `sign` values. |
| CSV/PDF export controls | Preserve their existing report contents | These exports currently contain no signer line to update. No additional export requirement found. |
| Desktop account badge | Plain “View only” words for account-level View; working switch on own/Plan squadrons | Present through `maySwitchViewHere`. |
| Phone menu | Matching account words; no switch line on an account-level View squadron | Present; same predicates as the badge. |
| Main-bar and Board bells | Same report audience and Help destination; reports bypass Show filtering | Present through the shared bell path. Finding 2 affects their Help destination. |
| Help via tab, phone menu or bell | Master’s combined list and personal acknowledgement | Present on entry; **incomplete while already open: finding 2.** |
| Help filing and own receipts | Category/text form, current squadron stamp, own identity and own receipts | Present. The audience sentence is finding 3. |
| Master report rows | Newest first, category, text, date, filer and grey squadron number | Present; no bell colour is applied. |
| Report and seen writers | Named commands, one global collection, immutable reports, personal seen records | Present in settings registration, ownership classification and the commit gate. |
| File/read followed by Undo | Undo the preceding editable action; retain reports and acknowledgement | Present; both commands are excluded from Undo steps. |
| Failure notices directing people to Help | A reachable report form | Present; the unreadable-week and failed-posting notices still name the existing Help form. |

The role checks cover the following combinations:

| Role and squadron | Report access and bell | Badge/switch |
|---|---|---|
| Member at home | Own receipts; no report alert | Member label, no switch |
| Member viewing another squadron | Own receipts; can file under the viewed squadron | Plain “View only”, no switch |
| Own-squadron admin or foreign Plan holder | Own receipts; no other people’s reports or report alert | Admin switch where the account administers the squadron |
| Admin with View only of the selected squadron | Own receipts; no report alert | Plain “View only”; neither switch direction offered there |
| Master admin in admin view | All reports; unread alert independent of Show | Admin switch |
| Master admin or Plan holder in member view | Own receipts; no report alert | Return retained where the account administers the squadron, following the declared host reading |
| Waiting person or signed-out visitor | No filing or report-list access | No relevant switch |

After reproducing findings 1 and 2, I would rank these remaining failure scenarios in this order:

| Rank | Setup and action | Expected result | Observation disproving correctness |
|---|---|---|---|
| 3 | Publish a new 149 day with Hunter; publish an AL with another signer; move Hunter; reopen both versions and reload | Each version retains its own frozen labels | Either old version adopts Hunter’s later squadron or another issue’s signer |
| 4 | File a 149 report; two master admins open Help in opposite orders | Each clears only his own alert | The first reader clears the second’s alert |
| 5 | Master admin switches 149 off under Show; a 149 member files; master presses the Board bell | Report still alerts; Help opens with the Board left behind | No alert, wrong destination, or Help hidden under the Board |
| 6 | Member files, logs out, then a master admin signs in and reloads | Report survives; reading it survives a further reload | Report or acknowledgement disappears |
| 7 | Make an editable change, file/read a report, then Undo and Redo | Only the editable change reverses; report and seen rows remain | Undo becomes blocked by a report or relights an acknowledged report |
| 8 | Hunter switches to member view, visits a squadron his account only Views, then returns home | No switch on the View-only squadron; return switch available at home | An ineffective switch remains, or the legitimate return is lost |
| 9 | Begin a view switch that waits on saving or the Tracker question; applicable access changes before continuation | Authority is checked again before switching | The earlier permission is used after it ceased to apply |

**Explicit negatives:** I checked Original and AL writers and found no missed freeze call. I checked issued-label consumers and found none treating the suffixed text as a person ID or callsign. I checked stored and retired issuance records and found no new-data loss of the suffix.

I checked signer eligibility and found `signPeople` unchanged. I checked ordinary native lists and closed boxes and found both use the shared formatter; the held OIL box is the exception.

I checked desktop, phone-menu and lifted-window switch routes and found no additional reachable bypass or missing return under the declared reading. The switch rechecks permission after waiting.

I checked report registration, global ownership, rollback handling, logout persistence and Undo exclusion and found no missing connection. I checked production report readers and found none bypassing the narrower list permission.

I checked the filing and seen-record gate for wrong identity, a stored name, unknown category, excessive text, inaccessible/nonexistent squadron, report editing/deletion and another person’s seen record. I found no production gesture permitting those writes.

The brief’s three declared readings remain readings, not findings: the schedule date determines the frozen squadron number; account-level access determines whether a member-view admin retains the switch; and non-master users retain their own receipts. In particular, a transfer effective between the real signing date and the schedule date still needs the owner’s interpretation of “the day he signed”; this review does not settle it.

The changed-lines tidiness note, filed here without changes:

- **Duplicated work:** The new ID function in [`reports.ts:58`](D:/rr/a283/raptor-port/src/state/reports.ts:58) duplicates [`newid.ts:13`](D:/rr/a283/raptor-port/src/engine/newid.ts:13). Reuse `newId('b')`. The new `BUG_TEXT_MAX` should also supply the textarea’s limit instead of leaving a separate literal `1000`.
- **Untrue names or comments:** No additional concrete item found in changed lines. The retained audience sentence is addressed separately above.
- **Uncalled additions:** None found; the new formatter, permission predicates, report commands and record registrations have callers.

Checks: exact comparison and source/test inspection only; all 32 target files matched; working copy unchanged.  
Walk: **NOT DONE — this assignment was the blind code read.** No automated test run or phone/desktop visual pass is claimed.  
Rulings: none this session.