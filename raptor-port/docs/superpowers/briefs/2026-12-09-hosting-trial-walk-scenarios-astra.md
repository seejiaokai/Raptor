This report is based on the exported copy of commit **b347c9171**. I did not read the removed hosting-trial handoff block or any separate reader’s report. The required plan’s section 5, the backlog item and source comments still contained summaries of earlier findings; I read those.

This is scenario design, not a completed player walk. I changed no files. One defect affecting newly uploaded documents was reproduced in an isolated check of the actual document-store code.

The host should first confirm that its browser tools can reach the app inside Microsoft’s player. Otherwise, use pictures and screen positions, and mark unavailable measurements **not tested**. Use two persistent browser profiles, one per account; record private-window tests separately. Keep player pictures and account details outside the project.

**The roll-call**

“Show” means under the stated condition. “Record” means the real player decides the result.

| Place | Required sign and working gesture |
|---|---|
| Microsoft’s sign-in and account chooser | **Record** its prompts, account selection and return to TALON. He enters credentials. |
| TALON start-up | **Show** the claw alone while waiting; animation respects reduced motion. |
| TALON password card | **Must not show**, including briefly during reload. |
| “Microsoft hasn’t answered yet” | **Show** Retry; while waiting, “Asking Microsoft…” and no second press. |
| “This account isn’t on the list” | **Show** the approved explanation and Microsoft sign-out instructions; **no** Retry or request-access button. |
| “Your access is suspended” | **Show** existing words and “Signed in as”; **no** Sign out. |
| Request access | **Must not be reached** through this trial’s Microsoft sign-in; its Sign out remains hidden if rendered. |
| Waiting for an admin | **Must not be reached** through this trial’s Microsoft sign-in; its Sign out remains hidden if rendered. |
| Desktop top bar’s Logout | **Must not show.** |
| Phone/narrow-screen drawer’s Logout row | **Must not show**, including over the Scheduler Board. |
| Microsoft header/menu | **Record** actual sign-out, account-switch and close routes; header must remain enabled. |
| Leave War failed-download card | **Show** Retry in the page area; other pages remain reachable. |
| Tracker failed-download card | **Show** its own Retry, with the same protection. |
| Microsoft Retry after a lost TALON session | **Show** recovery; reload only when no save waits. |
| Start-up “could not load its data” | **Show** Retry; pressing it reloads and asks Microsoft again. |
| Start-up “TALON has been updated” | **Show** Reload if encountered; do not manufacture old stored-data cases. |
| Start-up “needs more room to update” | **Show** Retry and the warning against clearing data if encountered; old conversions are excluded. |
| “TALON is not set up yet” | No Retry; outside this browser-storage trial’s normal route. |
| Tracker “couldn’t finish upgrading” | Recovery text, **no app reload button**; old-data-only cases excluded. |
| App logout reload and deferred logout reload | **Must not run** in this build. |
| Tracker import, discard and course/chart changes | Reload the **chart**, not the whole app or Microsoft session. |
| Main top bar: every page | **Show** Saving, failed-save band with Retry, or Not kept without Retry when applicable. |
| Scheduler Board | **Show** its own save band below its bar; underlying copy must not take keyboard focus. |
| OIL tracker grid | **Show** its own save band. |
| OIL tracker settings | **Show** its own save band independently of the grid. |
| Microsoft-answer pages and suspended screen | **Show** the save band across the screen when applicable. |
| Inputs calendar and Medical tab | Use the main top bar’s band; no extra full-screen copy. |
| Ordinary windows, document viewer and drawer | No separate band required; closing exposes the main warning. |
| Tracker save corner | Must not claim saved during failed storage or Not kept; distinguish unsaved chart edits. |
| Document upload failure | **Show** the document-specific warning; ordinary save success is insufficient. |
| Inputs list: card and table document controls | **Show/open** the attached entry in the shared viewer. |
| Inputs calendar’s input control | **Show/open** that input’s documents. |
| Input editor: existing document and newly attached file chips | **Show/open** the selected file; unsaved-file preview remains read-only. |
| Medical cards, episodes and Pending Upchit | **Show/open** the correct document sequence; own/admin actions only. |
| Leave War day list: input and request document chips | **Show/open** the corresponding papers read-only. |
| Leave War bid picker’s existing-input papers | **Show/open** the corresponding input papers. |
| Leave War grid’s input/document control | **Show/open** the correct input’s papers. |
| Leave War person window: input and bid lines | **Show/open** the papers belonging to that line. |
| Leave War Approvals attachment control | **Show/open** that request’s papers read-only. |
| Document viewer | Photos must display; **record** PDFs. Exercise Previous, Next, both Close controls, outside press, Escape, Edit input and Upchit where offered. |
| Tracker File → Export; export window → Export | **Show/work** through a download, preserving the selected backup contents. |
| Tracker File → Import; “No course yet” → Import a file | **Show/work** through the ordinary file chooser, including cancellation and repeat selection. |
| Refusal counter | No visible control. Measure `window.talonRefusals` inside the app frame, alongside browser errors. |

The persistence chain includes schedule edits and published copies; Inputs and their document references; the separate photo/PDF store; Quals; Leave War records and balances; accounts/settings; Tracker charts, ball details, students and marks. The readers include the week, Board, Inputs list/calendar, Medical, Leave War, viewer, print, CSV and Tracker backup. The scenarios below follow those chains.

**Ranked scenarios**

The ranking is by likely failure; run S01 first and the iPhone block last. **P** means pictures can settle the visible claim; **M** means measurements or reopened file contents are also required. For **RECORD** cases, the stated failure observation disproves a claim that the feature works; it does not invent a promised platform capability.

1. **S01 — Separate document storage. Both; PC built-in browser.**  
   Start fresh in the two profiles. Add a recognisable input, photo and two-page PDF. Save; reload; reopen each; fully close and reopen the same profile; inspect again. **Expected/source:** all three survive, plan §2. **Disproof:** Not kept, missing edit/file, changed attachment or unreadable retained bytes. **M:** before/after values and file sizes; pictures alone cannot establish PDF retention.

2. **S02 — Documents refused while ordinary saving works. Ranger; PC.**  
   In a disposable test profile, arrange document-store denial while ordinary storage remains available. Add a new photo, then PDF; save and reload. **Expected/source:** storage limitations recorded under T3; failed documents must not disappear silently, existing document-warning behaviour. **Disproof:** successful-looking attachment with no warning, then disappearance. **M.** This reaches the confirmed defect below.

3. **S03 — PDF inside the nested frame. Both; PC.**  
   Open the retained two-page PDF; scroll to its distinctive second page; turn to a photo and back. **RECORD exactly what it shows**—T3(d). **Disproof of working display:** blank frame, browser refusal, first page only, or wrong document. **P+M:** viewer pictures and refusal/error changes; distinguish display failure from lost bytes.

4. **S04 — Tracker’s complete backup. Saber; PC.**  
   Make a disposable chart with a moved ball, typed details and a student mark. Export every chart plus students; find and read the downloaded file. **Expected/source:** selected contents retained, D464 and T3(c). **Disproof:** success message without a file, missing chart/details/marks, or wrong selections. **M:** actual downloaded contents.

5. **S05 — Both Import doors. Both; PC.**  
   Use S04’s file in a separate disposable world. Import once through File, once through “No course yet”; answer chart and student questions deliberately; reload. **Expected/source:** chosen contents return, chart import preserves marks, as on Vercel today. **Disproof:** dead chooser, different results between doors, unwanted marks or missing restored work. **P+M.**

6. **S06 — Chooser cancellation and repeat import. Ranger; PC.**  
   Open Import and cancel; reopen and choose malformed JSON; then choose a valid file twice, cancelling its replacement question once. **Expected/source:** existing import behaviour; T3(c) changes only the picker route. **Disproof:** frozen controls, silent replacement, lost current chart or inability to select the same file again. **P**, with stored-value comparison.

7. **S07 — Printed published record. Saber; PC.**  
   Publish a disposable day, then change its working copy. Press Export as PDF; save and open the result; repeat, cancelling printing. **RECORD exactly what it shows** for player support, T3. If printed, it must match the published copy as today. **Disproof:** absent dialog, blank/clipped output, working edits printed, or unusable app afterward. **P+M.**

8. **S08 — All CSV download callers. Saber; PC.**  
   Export the schedule, filtered Quals and Holidays. Open each file and compare distinctive dates, names and values with its source. **RECORD exactly what it shows**, T3. **Disproof:** “downloaded” without a usable file, incorrect contents or encoding damage. The schedule must match its issued copy, as today. **M.**

9. **S09 — Real Tracker download failure. Both; PC.**  
   Leave Tracker unopened; publish a version changing its page file; open Tracker. Confirm an actual failed request before pressing Retry. **Expected/source:** recover to Tracker under the same Microsoft identity, D1635, T2(f), T3(a). **Disproof:** wrong landing page/account, password card, reload loop or blocked pre-fetch. **M:** request and reload counts. Retained old assets mean this setup did not reach failure.

10. **S10 — Leave War’s background download. Both; PC.**  
    Repeat S09 for Leave War, verifying whether its desktop background download already occurred. Separately fail that background request, continue on the week, then open Leave War and Retry. **Expected/source:** hidden failure leaves the week usable; recovery reopens Leave War, T3(a). **Disproof:** whole-app failure or false “Retry tested” despite no failed download. **P+M.**

11. **S11 — Retry with work waiting. Saber; PC.**  
    Reach a failed-page card with an ordinary save still failing. Press page Retry; then recover saving and retry. Also leave the failed page before recovery completes. **Expected/source:** no reload over pending saves or a different page/session, T3(a). **Disproof:** reload while work waits, abandoned-page reload, or duplicate restart. **M.**

12. **S12 — Start-up recovery. Both; PC.**  
    Cause a recoverable start-up file failure; restore delivery and press the start-up Retry. **Expected/source:** one restart, Microsoft sign-in and correct identity, plan §2. **Disproof:** permanent claw, password card or lost saved markers. **M.** Record other boot Reload/Retry screens if encountered; do not invent migration cases.

13. **S13 — Slow Microsoft answer. Both; PC.**  
    Delay the actual player answer beyond ten seconds; observe the claw and timeout; release the late answer; press Retry. **Expected/source:** timeout page stays until Retry, then one session, T2(d), D3381. **Disproof:** “not on list,” spontaneous late entry or duplicate sessions. **M:** timings and attempts. If transport cannot be controlled, mark untested.

14. **S14 — Absent or rejected answer. Both; PC.**  
    Prevent the player answering, then restore it and Retry twice, including a quick second press while waiting. **Expected/source:** recoverable no-answer page, no password fallback, T2(d), D3386. **Disproof:** access refusal, permanently disabled Retry or old attempt replacing a newer result. **P+M.** An empty-answer case needs genuine transport control; units alone do not count as walking it.

15. **S15 — Identity and usable permissions. Both; PC.**  
    Sign in separately. Saber edits a schedule; Ranger files an own input and edits an allowed own qualification, then tries another person’s row. **Expected/source:** Saber is master admin; Ranger remains member, D3365 and today’s permissions. **Disproof:** Ranger reaches Admin/Edit Schedule or cannot perform permitted own work. **P+M.**

16. **S16 — Worlds across a publication. Both; PC.**  
    Save different named inputs and Tracker details in each profile. Publish a new version; reopen both. **Expected/source:** each retains only its own changes, T2(g). **Disproof:** worlds mix, reset, or exchange identities. **M.** This does not test shared-data synchronisation.

17. **S17 — Renamed Raptor sign-in. Both; PC.**  
    In a disposable profile, Saber renames Ranger’s Raptor sign-in without changing its person. He then uses Microsoft’s account switch to Ranger. **Expected/source:** still Ranger, identity uses fixed account/person identities, T2(a). **Disproof:** refusal caused solely by the rename or entry as a different person. **P.**

18. **S18 — Disabled or mismatched account. Both; PC.**  
    In that disposable profile only, prepare Ranger suspended, then separately deleted, archived/posted out, and linked to another person using available controls. Switch Microsoft to Ranger after each. **Expected/source:** suspended screen, no usable app, T2(b), D3382. **Disproof:** ghost session or another person’s access. **P.** Restore between variants; unreachable variants remain unit-covered, explicitly unwalked.

19. **S19 — Genuine unlisted identity. Third Microsoft account; PC.**  
    A third account is needed to distinguish a real unexpected identity from no answer. Attempt the play link. **Expected/source:** TALON refusal if Microsoft admits it to the frame, D3365/D3383. **Disproof:** demo access or request-access form. **P+M.** Microsoft denying app access proves only its outer gate; do not silently grant wider sharing to reach TALON.

20. **S20 — Every sign-out surface and replacement. Both; PC.**  
    Inspect wide top bar, narrow drawer, drawer over Board and suspended screen. Use Microsoft’s actual sign-out and reopen. **Expected/source:** all TALON logout controls absent; Microsoft remains the exit, T2(e), T4. **Disproof:** remaining logout, immediate TALON logout/relogin loop or inaccessible replacement. **P**, plus restart/identity observation.

21. **S21 — Failed-save warning through overlays. Saber; PC.**  
    With confirmed failing saves, edit; visit every main page, Board, OIL tracker grid/settings; open and close viewer, drawer and input window. Retry saving. **Expected/source:** the roll-call’s warning remains reachable and does not cover controls, as today. **Disproof:** missing band, misleading saved corner, duplicate keyboard Retry or blocked controls. **P+M.**

22. **S22 — Not kept and test-switch reach. Both; PC.**  
    Try the player-link forms for `savefail`, `nostore`, `fresh`, keyboard and drag diagnostics; verify their actual effects inside the frame. **RECORD exactly what it shows**, plan §2. For real storage refusal, Not kept must show without Retry. **Disproof:** assuming a switch worked from the outer address alone, or silently losing new work. **M.**

23. **S23 — Every document opener. Both; PC.**  
    Use new, distinct files on an input and a bid. Open them from every viewer door in the roll-call, including the editor’s unsaved preview and Approvals. **Expected/source:** selected person/entry/file agree across surfaces; existing read-only and own/admin actions remain, T3(d), Vercel today. **Disproof:** missing opener, wrong papers, covered viewer or inappropriate Edit input/Upchit. **P.**

24. **S24 — Viewer action order. Both; PC.**  
    Open photo → Next PDF → Next photo rapidly; close while loading; reopen another entry. Try Escape with focus inside the PDF, both Close controls and outside press; edit and Undo where allowed. **Expected/source:** current file and live entry stay aligned, as today. **Disproof:** late image replaces current file, stale papers/actions, or background sheet closes first. **P+M.**

25. **S25 — Immediate departure after saving. Both; PC.**  
    Make one new schedule/input edit, qualification change, Leave War change and Tracker mark, using each account’s permitted controls. Immediately refresh or background after each; reopen and compare downstream views. **Expected/source:** committed work survives, plan §2 and existing saving behaviour. **Disproof:** only a slower departure preserves it, or related screens disagree. **M.**

26. **S26 — Unsaved Tracker work and leaving. Both; PC.**  
    Edit a chart without Save changes. Try browser refresh, player close and Microsoft sign-out; choose Stay where offered. Then save and repeat. **RECORD exactly what it shows**, T2(e), T3. **Disproof of a safe exit:** unsaved work lost without warning, Stay loses it, or saved work disappears. **P+M.**

27. **S27 — Drag inside Microsoft’s frame. Saber; PC.**  
    Drag a puck to a seat, an input across calendar days, a Leave War selection and a Tracker ball. Carry each to an edge; release; Undo and reload saved changes. **RECORD exactly what it shows**, T3, compared with today. **Disproof:** offset landing, player intercepts motion, stuck drag or persistence mismatch. **P+M.**

28. **S28 — Player header, sizing and navigation. Both; PC at 125%.**  
    Visit all nine main pages as permitted; resize until navigation folds; open drawer, Board and nested calendars. Use keyboard navigation and browser Back. **RECORD exactly what it shows**, T3/T4. **Disproof of usability:** Microsoft’s header covers controls, inaccessible bottom actions, wrong scrolling or navigation leaves the player unexpectedly. **P.**

29. **S29 — Deep links and reopen notes. Both; PC.**  
    Copy/reopen the supported play link from a fresh tab; try supplied page parameters; repeat after Retry and after a later ordinary restart. **Expected/source:** Retry destination consumed once, D1635. Other deep-link behaviour: **RECORD exactly what it shows**, T3. **Disproof:** stale Retry destination keeps reopening, wrong account, or claimed deep link always lands elsewhere. **M.**

30. **S30 — Refusals on every page. Both; PC.**  
    Record the tally before/after each page and specialised action above, and before reload destroys it. Compare with browser errors from initial navigation onward. **RECORD exactly what it shows**, T3 sweep. **Disproof of complete coverage:** uncounted early refusal, wrong frame measured or blocked operation reported as working. **M.** Zero counted refusals alone is insufficient.

31. **S31 — Overnight desktop session. Both; PC.**  
    Leave one ordinary edit awaiting storage and one Tracker chart edit unsaved overnight. Next morning navigate, attempt saving/export, then reopen. **RECORD exactly what it shows**, plan §2. **Disproof of continuity:** dead session, vanished work, stale identity, or lost sign-in recovery. **P+M:** elapsed time and exact retained work.

32. **S32 — Both iPhone entry routes. Both; his iPhone, Power Apps app and Safari separately.**  
    He signs in, opens TALON, inspects account/permissions and locates Microsoft’s exit. **Expected/source:** same role mapping, no TALON password/logout, D3365/T2. **Disproof:** different identity, inaccessible exit or unusable header. **P.** Record versions and whether Safari handed the link to Power Apps.

33. **S33 — iPhone storage survival. Both; iPhone, each app separately.**  
    Repeat S01 with newly marked edit/photo/PDF; reload where available, fully close/reopen, and compare. **Expected/source:** persistence check required by §2; platform limitations recorded. **Disproof:** any missing new work or false saved indication. **P+M:** visible comparisons; unreadable PDFs need separate retention evidence.

34. **S34 — Keyboard, zoom and rotation. Both; iPhone, each app separately.**  
    Type in bottom input and Tracker date boxes; open a calendar; rotate with keyboard up. Pinch Leave War, OIL, Quals, Board and Tracker; pinch outside them. **Expected/source:** app-page zoom stays off, grids retain their behaviour, D1567/T3(b). **Disproof:** trapped zoom, hidden caret/buttons, misaligned headings or lost text. **P/video.**

35. **S35 — iPhone files, printing and real Retry. Both; iPhone, each app separately.**  
    Repeat document viewing, Tracker export/import, a CSV opened in Files, and printing. Force a verified failed lazy-page download across publication; press Retry. **Expected/source:** recovery destination D1635; other platform outcomes **RECORD exactly what it shows**, T3. **Disproof:** missing files, blank PDF/print, or frame reload never recovers. **P+M.**

36. **S36 — Overnight iPhone suspension. Both; iPhone, each app separately.**  
    Leave saved markers plus an unsent edit; lock overnight, resume, tap and attempt recovery, then close/reopen. **RECORD exactly what it shows**, §2. **Disproof of continuity:** silent loss, obsolete session accepted, frozen controls or Microsoft recovery discarding retained work. **P/video**, with exact before/after text and elapsed time.

**Platform questions for the move**

- Can the walking tools inspect and measure the actual app frame? Preflight, S30.
- Do ordinary records and documents persist independently, including across publication? S01–02, S16, S33.
- Can PDFs render inside the player on each device? S03, S35.
- Do downloads, upload choosers and printing actually complete? S04–08, S35.
- Does frame-only Retry obtain a usable new version? S09–12, S35.
- Which Microsoft account-switch and sign-out routes really exist? S17–20, S32.
- Which deep-link and diagnostic parameters reach TALON? S22, S29.
- Does the player honour departure warnings, keyboard/zoom behaviour and overnight continuity? S26–28, S31–36.

**Explicit negatives and limits**

- Identity normalisation and digest comparison need no additional real-player permutations beyond genuine account mapping; retain their unit tests.
- Wrong-account/environment publishing guards remain controlled script tests; never test them by sending to the work environment.
- T0 privacy and T1 byte-for-byte normal-build parity require file/hash and sentinel checks, not screenshots. They remain required gates outside this walk.
- D3385 concerns a document-size allowance, not app behaviour.
- Old stored-data conversions, old-format imports and migration-only faults are excluded.
- Shared approvals, simultaneous schedulers, cross-device updates, database locks and Teams delivery are not proven here; D3402’s separate test owns them.
- Unreachable boot/access states and uncontrolled Microsoft-answer variants must be listed as unwalked, not passed by implication.

**Confirmed code defect and exact repair**

A failed document-store opening silently turns later uploads into session-only files. Ordinary records can still save normally.

In [the document store](/D:/raptor-work/327/scen-copy/raptor-port/src/state/docs.ts:53), a permanent load failure sets the durable store to null. New uploads then skip both writing and the existing error callback. My isolated check accepted a new file, displayed it from memory, attempted no durable write and raised no warning; clearing session memory and reopening left no file. This affects **new data**, so D56 does not exclude it. Whether the real player triggers that failure remains S02’s question.

Repair steps:

1. Add an explicit “durable document storage failed” state. Reset it at each document-store boot; distinguish intentional memory-only operation from a requested store that failed.
2. Set that state on both immediate permanent load failure and eventual rejection after a slow opening. Preserve the existing slow-but-successful opening path.
3. When a new upload arrives in that failed state, invoke the existing document-error callback once for that upload. Reuse its existing warning; do not claim ordinary save Retry can save the document.
4. Add regression tests for immediate failure, late failure followed by a new upload, successful slow opening, and intentional memory-only operation. Assert the warning as well as retention behaviour.
5. Re-run S02 with both photo and PDF, then S01 with healthy storage.

Walk: not run; scenario design and one isolated code reproduction only.  
Rulings: none this session.