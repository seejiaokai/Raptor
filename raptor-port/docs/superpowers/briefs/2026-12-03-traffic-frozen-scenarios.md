# [TRAFFIC-FROZEN] — the walk's scenarios, two designers blind to each other (3 Dec 26, chat 239)

Brief: `2026-12-03-traffic-frozen-scenarios-brief.md` (the same words for both). Astra (gpt-6-astra, high) read an exported copy of commit 4ee5831e1; a fresh Fable read the branch `claude/traffic-frozen-239` before the fix. Both lists are whole below; **the host of the walk combines them** (D2443) into the evidence sheet, every scenario of each kept or set aside with a reason. Both were written before the fix (55f4da75c): the fix carries the version for every frozen face, saved plans included (Fable F1).

## Astra

Read the exported Raptor copy at 4ee5831e1, branch claude/traffic-frozen-239, including the supplied plan.

Scenario design only: no app run, tests run or files changed. The fix needs a FULL check because it affects the published record and what members see.
Devices: **P** = iPhone, 402 wide; **D** = PC, 1536 at 125%. Run each case on both unless stated otherwise; use WebKit for phone touch checks.
Accounts: admin `ad`/`a`; member Ranger `us`/`us`. Make every state through app controls. The host must prove each starting route before dispatching walkers.
Shared fixture: create two ordinary flying waves with distinct traffic. Publish Original with “ORIG ONE” and “ORIG TWO”; change the first to “AL1 ONE” and publish AL1, then “AL2 ONE” and publish AL2. Leave “DRAFT ONE” unpublished. Give another day different traffic. Complete required times and sign-offs through the app.
Use separate fixture branches for destructive cases. Photograph the window, its wave and the version shown behind it. Opening or closing a read-only window must not change traffic, pending changes or sign-offs.
Cases are ranked by consequence. **A/B remain readings for the owner:** record both alternatives; neither is a pass before his answer. “No ✕” means no **row-delete** buttons; the window’s Close button remains.

1. **Issued Original exposes unpublished traffic — member and admin, View-only Sched, P+D.** Stop the fixture at Original; edit, add and remove traffic lines on the working copy without publishing. Choose “Original — as issued” and press the first wave’s Traffic.
   **EXPECTED — D3141, D1647:** exactly Original’s lines, in their issued order; plain text, no typing boxes, row-delete buttons, “Add row” or “Done”. The page behind still shows Original as issued.

2. **Issued amendment reads the wrong generation — member and admin, View-only Sched, P+D.** Complete the AL2 fixture with “DRAFT ONE” waiting; press Traffic on “AL2 — as issued”, then close, choose “Working draft — not issued” and reopen.
   **EXPECTED — D3141, D1647:** issued lists “AL2 ONE”; working draft lists “DRAFT ONE”. Both are read-only. Each window agrees with the version selected behind it; neither shows Original or AL1.

3. **Reading A: an admin’s older-version window — admin, Edit Schedule, P+D.** With AL2 issued and draft traffic different, use the plans selector to look at Original, AL1 and the current issued AL2; press Traffic on each.
   **EXPECTED IF A IS CHOSEN — brief’s reading A:** the selected version’s lines, read-only as on View-only Sched; no row-delete buttons, typing boxes, “Add row” or “Done”. The read-only version remains behind it. Until answered, **RECORD A**, including the current-version look.

4. **Reading B: no older-version window — admin, Edit Schedule, P+D.** Repeat case 3 under option B, including a wave whose Traffic changed and one whose Traffic did not; try tapping the word and reaching it by keyboard.
   **EXPECTED IF B IS CHOSEN — brief’s reading B:** “Traffic” is a plain word, not a button; no window or editing route opens. Changed Traffic keeps its amendment mark. **RECORD B**; whether an unchanged word remains visible must not be guessed from the board’s narrower rendering.

5. **A wave inserted before the issued wave — member and admin, View-only Sched; admin, Edit Schedule look under A; P+D.** Publish two waves, then add a third with “NEW WAVE ONLY” and move it before them without publishing. Press both issued waves’ Traffic.
   **EXPECTED — D3141:** each lists its own issued traffic and issued wave name, although its working-copy position moved. Neither shows “NEW WAVE ONLY”. The issued order behind the window remains unchanged; under B there is no editing-page opener.

6. **Reordering and identical wave labels — same people/pages as case 5, P+D.** Give two waves the same selectable label but different traffic; publish, then exchange their order and alter their working traffic. Open each issued wave, then publish the reorder and look back.
   **EXPECTED — D3141:** traffic follows the particular wave in the selected version, never the first matching label or the working position. Original and the later amendment retain their own order and traffic; all frozen windows remain read-only.

7. **Deleted wave, then a replacement with the same name — same people/pages as case 5, P+D.** Publish a wave, delete it from the working copy and open its issued Traffic; then add a replacement with the same label and different traffic, publish, and look back.
   **EXPECTED — D3141:** the older version still lists the deleted wave’s original lines. Its window neither disappears merely because the live wave is gone nor adopts the replacement. The newest version shows only the waves actually issued there.

8. **Empty traffic is a real version — member and admin, View-only Sched; admin, Edit Schedule look under A; P+D.** First publish traffic and delete every working line; then publish that empty list and add new unpublished traffic. Open each available issued version.
   **EXPECTED — D3141, D1647; existing empty-list wording:** the first version retains its lines; the empty issued version says “No traffic booked.” It never substitutes unpublished lines or the editor’s “add a row” instruction. The page behind names the corresponding version.

9. **A frozen opening leaves edit permission behind — admin, Edit Schedule and View-only Sched, P+D.** Open a live editable Traffic window, close it, open an issued/read-only one, close it, then reopen live; repeat in reverse, using the same wave.
   **EXPECTED — D1647 and brief’s A/B:** live editing controls appear only on the authorised live editing pages. Frozen openings never retain the previous editor’s controls or text; returning live restores the correct live list. Merely reading creates no pending change or edit-history entry.

10. **Undo changes the working wave beneath a frozen window — admin, Edit Schedule look under A, P+D.** Make a traffic edit, a wave move and a wave deletion as separate last actions. After each, look at a retained issued version, open Traffic and press top-bar Undo, then Redo.
    **EXPECTED — D3141, D1645:** while that issued version remains selected, its list and read-only status stay fixed despite live changes. If Undo changes the displayed context, the window must not silently become an editor or show another wave. Record any departure from the selected-version promise.

11. **Undo removes the publication itself — admin, Edit Schedule look under A, P+D.** Make publication the last change, look at that newly issued version, open Traffic and press Undo. Repeat for Original and an AL; then press Redo and deliberately reopen Traffic.
    **EXPECTED — plan step 1:** when the version ceases to exist, its window closes without flashing live traffic. The page leaves the invalid look. Redo does not resurrect an old open window; a fresh press reads the restored publication.

12. **Unpublish and publish again — admin, Edit Schedule; member, View-only Sched afterwards; P+D.** Start with Traffic open and use the available screen route to Unpublish AL2, then Original in a separate run. Republish with different traffic, including reuse of the withdrawn AL number.
    **EXPECTED — D101, D3141; plan step 1:** a withdrawn version cannot keep a window that falls through to live data. Reopening follows the surviving issued version or clearly labelled draft; republishing reads the new publication. If the route closes Traffic before Unpublish, record that fact rather than claiming an open-window invalidation was walked.

13. **Another tab changes a still-open window’s world — member on View-only Sched and admin on Edit Schedule under A, P+D.** Open Traffic in tab one; in tab two of the same built site edit traffic, publish a newer AL, then withdraw the selected version in separate runs. Return to tab one before reloading.
    **EXPECTED SAFETY — D3141:** no received change may replace frozen traffic with unpublished or wrong-wave lines. **RECORD delivery:** this copy has no identified live cross-tab update route; absence of an arriving change is not a pass for invalidation. Reload and reopen to check saved results; test any production incoming-update route separately.

14. **New publication while the old version still exists — admin under A; member issued view if an update can arrive, P+D.** Keep Original or AL1 Traffic open while a newer publication reaches the page through a supported route; record the window and background together.
    **EXPECTED / RECORD — plan step 1 and D3141:** the plan holds the opening version, so its traffic must not turn into draft traffic. If the background advances while the window retains older lines without identifying them, record this additional reading for the owner: retain an identified older window, close it, or follow the displayed issued version. Do not silently pass that mismatch.

15. **ALL AVAIL still opens a version-dependent window — member and admin, View-only Sched; admin, Edit Schedule and board looks; P+D.** Through controls place ALL AVAIL on a duty desk and a Ground Programme row with usable times. Publish; then file overlapping leave for someone previously listed, rename the event and change its times without publishing. Press each issued count, then its working-copy counterpart.
    **EXPECTED — D45, D27, D187 and the count-window contract:** issued names, event title, times, count and applicable warning/OIL marks agree with the issued day; the working window agrees with the working day. Repeat on a weekend and an older AL. A frozen count must not offer earning edits.

16. **ALL AVAIL survives structural and version changes safely — same people/pages as case 15, P+D.** Publish two counted rows, then move/delete one on the working copy. Open its older count; exercise Undo of publication and the available Unpublish route with the window open.
    **EXPECTED — count-window contract:** the window describes its selected version’s event and people, not the row now occupying that position. When its version disappears it closes. On the board, closing this window leaves the board on the same day and look.

17. **An input’s own window is not an unguarded frozen door — member and admin, View-only Sched; admin, Edit Schedule and board looks; P+D.** File leave, a Ground Programme input and SANS availability through their controls; publish, then change their remarks/times. Inspect and press each input’s label/card in Original and an AL look.
    **EXPECTED — existing read-only rendering, to confirm in the app:** frozen labels do not open the live input editor; frozen SANS cards are not edit buttons. Return live as admin and prove the ordinary input opener still works. Source tracing found these openers suppressed by the read-only paths, rather than a second confirmed Traffic-shaped leak.

18. **Stores do not expose a live editor from a frozen jet — same people/pages as case 17, P+D.** Configure stores, publish, then change and remove them on the working copy. Inspect and press the issued stores and the place where “C” appears live; repeat in an older look.
    **EXPECTED — existing read-only rendering:** the selected version’s stores remain visible, with no “C”, removable-store action or editable stores text. Live Edit Schedule and the board still open their configuration popup. Source tracing found the frozen paths draw passive stores, not the live popup opener.

19. **The day-details window agrees with Traffic’s version — member and admin, View-only Sched; admin, Edit Schedule and board looks; P+D.** Publish a day, then add a working wave and change a warning-producing assignment. Open the day’s information window beside each available issued version, then open Traffic.
    **EXPECTED — D187 and the day-details contract:** tasking and warnings describe the displayed document, including the ruled live-warning exceptions for the current issue; Traffic describes that same version’s wave. Source tracing found this window already resolves the displayed version; confirm it through its visible opener.

20. **Changed Traffic remains marked everywhere — admin, Edit Schedule and Scheduler Board; member and admin, View-only Sched; P+D.** Change only Traffic after Original, publish AL1, then publish an unrelated AL2 change. Inspect working, issued and older-version views; press Traffic wherever it is a button.
    **EXPECTED — D2976, D3014, D2970, D2971:** waiting Traffic carries the waiting mark; AL1’s change has its newest-amendment line when AL1 is shown and its older appearance under AL2. The board’s look shows marked “Traffic” as a word, never a button. Window contents agree with the marked wave.

21. **Live editing still works on a published day — admin, Edit Schedule and Scheduler Board, P+D.** Open live Traffic over the AL2 fixture; replace a line, add one, delete another and press Done. Reopen from both editing pages, then inspect View-only issued and working views.
    **EXPECTED — D1647, D2976:** both editors show the saved working lines and the waiting Traffic mark; the working view lists those lines read-only. “AL2 — as issued” retains AL2’s lines until the next publication. After publishing, the issued list advances.

22. **Working draft remains deliberately live and read-only — member and admin, View-only Sched, P+D.** Choose “Working draft — not issued” with unpublished traffic, including a newly added wave; open each Traffic window and try typing, keyboard activation and deletion.
    **EXPECTED — D1647; brief’s live-view promise:** the actual working traffic is listed, including the new wave’s, but nothing can be edited there. The background continues to say “Working draft — not issued”; no issued-version restriction hides legitimate draft content.

23. **A never-published day is not mistaken for a frozen one — member and admin, View-only Sched; admin, Edit Schedule and board, P+D.** Create a fresh day with empty Traffic, then add its first line through an editing page. Open it from every permitted page before any publication.
    **EXPECTED — D1647; existing draft behaviour:** editing pages offer the live editor; View-only offers the live read-only list. Empty and populated states work without a publication. The day behind remains a draft, with no invented issued version.

24. **Live Undo follows the wave, not its position — admin, Edit Schedule and board, P+D.** Move a wave, open its live Traffic, then Undo/Redo the move. Separately add a wave, open Traffic and Undo its creation; finally Undo a traffic edit and type a replacement.
    **EXPECTED — existing live-window contract, D1645:** a moved surviving wave keeps its own traffic; removing that wave closes its window. After Undo, the next edit changes the correct wave and its history starts from the value now shown, not an earlier opening’s text.

25. **Day, week and hidden-page changes clear stale subjects — admin and member on their permitted pages, P+D.** Open Traffic, navigate through a top-bar page control, change week, wait beyond idle and return. On the board use its day chips. Open the same-position wave on the different day/week.
    **EXPECTED — existing navigation contract, D1645:** leaving the context closes Traffic; it does not reappear on return. The next window names and lists the newly pressed wave. The first frame on return must not briefly show another day’s traffic.

26. **Sign-out and member-view changes cannot retain an editor — admin then member, P+D.** Open editable Traffic, use the account control to switch to member view, and separately sign out and sign in as Ranger. Reopen View-only Traffic; also return to admin live editing.
    **EXPECTED — D1647 and account permissions:** the old editor closes with navigation/account change. Ranger receives the appropriate read-only list, never stale controls or unpublished lines under an issued heading. Admin editing works again only from the permitted live page.

27. **Every way out, from every opener — all permitted people/pages, P+D.** Reopen Traffic separately for its title Close button, outside tap, Escape and live-editor Done. Repeat over the Scheduler Board; press inside the read-only list as a negative control.
    **EXPECTED — D1645, D1557 and window contracts:** one closing action closes Traffic alone; the board underneath stays open, on the same day/version and at the same place. An inside tap does not close it. Escape returns keyboard focus to the correct visible opener; read-only windows have no Done.

28. **The bar above Traffic remains usable — admin, Edit Schedule and board; member and admin, View-only Sched, P+D.** With Traffic open, press Undo/Redo where offered, then reopen for each other available bar control: page/menu, bell, history, board day chip and board Done.
    **EXPECTED — D1645:** Undo/Redo work without unnecessarily closing a valid window; Escape still closes it afterwards. Other bar controls close Traffic first and perform their own action once. View-only does not gain an editing Undo. The grey surround begins below the appropriate bar.

29. **Long and unusual traffic stays readable and reachable — all Traffic-opening pages and roles, P+D.** Enter enough rows to scroll, including `2 X F-15 / <090 inbound / A&B / "NORTH"` and a long final line; publish, then make different live text. Open issued and live windows; scroll to the foot and use keyboard and close controls.
    **EXPECTED — D3141, existing escaped-text/window contracts:** every character appears as text, every row remains present, and the last line can be read without covering the close controls or top bar. Only live editors summon typing controls. Photograph phone taps immediately and settled; real iPhone keyboard/bounce remains an owner-look item.

30. **Plain-user round — admin scheduler, then member Ranger, P+D.** Start from the week, open the board, add/edit/delete Traffic, close it each way, Undo/Redo, publish, read the issued day, alter the working copy and compare issued/draft. Open the changes list on “All changes”, then the related count and day-details windows; close each and return.
    **EXPECTED — D1557, D1647, D169, D3141:** the whole ordinary task completes through visible controls. Editing pages, draft, issued page and change history tell a consistent story; no window strands the person or closes its parent unexpectedly. Ranger reads both permitted versions and history without gaining an edit route.

31. **Future View-only look-back doors — member and admin, View-only Sched, P+D; deferred to the selector build.** Once older versions are reachable through the app, open Original, AL1 and AL2 through both the selector and AL buttons; repeat inserted/deleted-wave and empty-traffic cases.
    **EXPECTED — D3134, D3141:** each selected version’s own traffic, read-only, with matching version information behind it. In this copy those older-version doors are not built; record them as deferred coverage, not a failure of this standalone fix and not a pass obtained by forcing hidden state.

32. **Saved-plan preview uses the same opening path — admin, Edit Schedule; member/admin where View-only offers saved plans; P+D.** Before publication, save an alternative plan with distinct Traffic, switch to another plan and look at the saved alternative; press its Traffic. Then make that alternative the working plan and reopen.
    **EXPECTED / RECORD — plan step 1’s broader frozen-view reading:** a preview must not open another plan’s live Traffic or edit it by accident; the selected working plan retains live editing on authorised pages. Record the saved-plan expectation as the host’s reading, since D3141’s explicit promise concerns published days.

Other-window inventory was obtained by following the week and board’s read-only drawing paths through their click handlers and window readers: Traffic reads live today; ALL AVAIL and day details already carry/read version context; input-editor and stores openers are suppressed on frozen paths. The walker must confirm this inventory on rendered pages. Change history intentionally reports changes, rather than pretending to be a frozen day’s contents.

Builder’s tests: make the issued-content, wrong-wave, frozen-write and vanished-version cases fail before the fix; exercise real click routing, every traffic write route and normal publication/Undo commands. Assert exact lines, order, wave title, editing controls, unchanged issued records and reset between openings. A direct command test never substitutes for a reachable browser route.

Lesson coverage: 1/23/32 → cases 1–19, 31–32; 3/12/19/28/30 → every opening/closing case; 4 → 10–14, 28; 5/6/9/14/15/23b/24/31 → 28–29; 10 → 25; 25 → 15–18; 27 → 21, 29; 33 → empty/read-only wording. Lessons 2/20/21/26 apply to wave moves and phone scrolling at ordinary and slow speeds; 8 applies if the fix changes an approved drawing; 11/13/16/17/18/29 add no separate case unless it changes visibility calculations, pinch, validation, resizing, print or date-dependent behaviour.

Rulings: none this session. Excluded: stored-data-only problems where new data is already safe, non-admin schedulers, and screen-reader work.

## Fresh Fable

Fresh Fable scenario design, read-only on claude/traffic-frozen-239
[TRAFFIC-FROZEN] (D3141; D1647, D3014, D2976, D1645, D1557). Read: the brief, the plan's §0 and §2, the rulings' rows, html.ts (the button), board.ts:106-197, pops.ts, Modals.tsx AirPop, interactions.ts openers, availopen.ts. Nothing run.
Devices: P = his iPhone, 402 wide (WebKit); D = his PC, 1536 at 125%. Accounts: us/us member, ad/a admin. All states made by the app's own controls (lesson 25); a picture right after each press (lesson 30).
Names used below: Monday has WAVE 1 (traffic lines "ALPHA 1", "ALPHA 2") and WAVE 2 ("BRAVO 1"), typed by the admin on Edit Schedule, then published (Original).

## Rank 1 — a member reads what was never issued, or another wave's
S1. Member, View-only Sched, P and D. Admin (second tab) adds the line "SECRET 9" to WAVE 1 on the working copy, does not publish. Member on "as issued" presses WAVE 1's Traffic.
    EXPECTED: window "Traffic · WAVE 1" lists ALPHA 1, ALPHA 2 only; no SECRET 9; no typing boxes, ✕ rows, Add row or Done; the page behind still reads as issued.
S2. Same, but the admin adds a new wave "EARLY" before WAVE 1 with traffic "EARLY 1" (not published). Member presses issued WAVE 1's Traffic, then WAVE 2's.
    EXPECTED: titles "Traffic · WAVE 1" / "Traffic · WAVE 2", lists ALPHA 1, ALPHA 2 / BRAVO 1. Never "EARLY", never EARLY 1, never WAVE 1's list under WAVE 2's button.
S3. Admin deletes WAVE 1 on the working copy (not published). Member presses issued WAVE 1's Traffic, then WAVE 2's.
    EXPECTED: WAVE 1's window opens with ALPHA 1, ALPHA 2 (today: nothing opens, or WAVE 2's); WAVE 2's lists BRAVO 1.
S4. Admin drags WAVE 2 above WAVE 1 on the working copy, and renames WAVE 1 to "WAVE X" (not published). Member presses each issued button.
    EXPECTED: each window carries the issued name and that wave's issued lines; the title never reads "WAVE X".
S5. Admin empties WAVE 1's traffic on the working copy (✕ on every line). Member presses issued WAVE 1's Traffic.
    EXPECTED: ALPHA 1, ALPHA 2 — not "No traffic booked."
S6. The other way: WAVE 2 published with no traffic; admin then adds "NEW 1" to it, unpublished. Member, issued.
    EXPECTED: "No traffic booked." — never NEW 1.
S7. Admin signed in on View-only Sched (D1647), state of S1, P and D.
    EXPECTED: same as the member in S1: issued lines, plain list, nothing to type in.
S8. Member, the last wave of the issued day when the working copy has FEWER waves (admin deleted two). Press each issued button, including the last.
    EXPECTED: every issued button opens its own issued list; none does nothing.

## Rank 2 — an admin changes the working copy from a frozen face (Edit Schedule's look) — reading A and B, mark both for him (lesson 32)
S9. Admin, Edit Schedule, D and P. Monday at AL1 (AL1 changed WAVE 1 to "ALPHA 1 REV"), working copy holds unpublished "SECRET 9". Plans selector → look at the Original. Press WAVE 1's Traffic.
    EXPECTED A: window lists ALPHA 1, ALPHA 2 (the Original's), plain read-only list — no typing boxes, no ✕ on rows, no Add row, no Done; only the head's ✕ closes. EXPECTED B: the plain word "Traffic", not a button; a press, Enter or Space on it opens nothing.
S10. Same look. If A: try to type — click a line, press keys, paste; Tab through the window.
    EXPECTED: nothing is typed anywhere. After "← Back to live copy": WAVE 1 still reads ALPHA 1 REV + SECRET 9; "N pending" unchanged; the changes clock shows no new line; Undo not newly lit; the Traffic word's mark unchanged.
S11. Look at AL1 (the newest issued) while SECRET 9 waits.
    EXPECTED A: lists ALPHA 1 REV, ALPHA 2; no SECRET 9; read only. B: the word.
S12. Waves differ by version: Original [WAVE 1, WAVE 2]; AL1 adds "EARLY" first; working copy deletes WAVE 2. Look at the Original, press each; look at AL1, press each.
    EXPECTED A: every button opens the looked-at version's own wave and lines (Original has no EARLY; AL1's EARLY lists its AL1 lines; WAVE 2 opens in both though deleted live).
S13. Back from the look ("← Back to live copy"), press WAVE 1's Traffic.
    EXPECTED: the editing window again — typing boxes, ✕, Add row, Done — listing the working copy (ALPHA 1 REV, ALPHA 2, SECRET 9). Type a line, blur: saved, "Traffic" marked as waiting, pending count up by one, one Undo takes it back. (The read-only state must not stick.)
S14. From the look press "Load onto working copy" (Original) and confirm. Press WAVE 1's Traffic.
    EXPECTED: editing window, lists ALPHA 1, ALPHA 2 (now the working copy's); editable.
S15. Look at one day (Monday) while Tuesday is live in the same week. Press Tuesday's Traffic.
    EXPECTED: Tuesday's window is the editing one, on Tuesday's working copy — the look on Monday does not freeze it.
S16. Two looks at once: Monday looking at the Original, Tuesday at its AL1. Press a Traffic on each in turn.
    EXPECTED: each lists its own day's looked-at version; neither the other's nor live.

## Rank 3 — the pages that stay live, pinned before the fix is built (bug-check §8 point 7)
S17. Member, View-only, published Monday, selector → "Working draft — not issued" (state of S1/S2).
    EXPECTED: WAVE 1's window lists ALPHA 1, ALPHA 2, SECRET 9; EARLY's lists EARLY 1; plain read-only list. Back to "as issued": S1's result again, without reload.
S18. Member and admin, View-only, a never-published day (DRAFT).
    EXPECTED: the window lists the day as it stands now, read only (as today).
S19. Admin, Edit Schedule working copy, published day and draft day, D and P: add, change, delete a line; Done; ✕; Escape mid-line.
    EXPECTED: as today — each saved to the working copy, marked on the Traffic word (dotted while waiting), one history line each, Undo/Redo from the bar with the window open re-reads the list (D1645).
S20. Admin, Scheduler Board, live published day: press Traffic.
    EXPECTED: editing window on the working copy, the board's own bar pressable above it, as today.
S21. Admin, Scheduler Board, its look at an older version (state of S9, plus a wave whose Traffic did not change).
    EXPECTED: no Traffic button anywhere; the plain word "Traffic", marked in its amendment's colour, only on the wave whose Traffic that version changed; nothing on the unchanged wave; click / Enter on the word opens no window (D3014). Leave the look: the buttons return and edit live.
S22. Board in its OIL view on a weekend day: no Traffic drawn (D3019) — unchanged.
S23. The Traffic word's mark on the issued face (D3014): Monday at AL1 that changed WAVE 1's traffic, plus an unpublished change to WAVE 2's.
    EXPECTED: issued face — WAVE 1's "Traffic" in AL1's colour, solid; WAVE 2's unmarked (its change is not out). Working draft — WAVE 2's dotted. The window's lists agree with each face.

## Rank 4 — the version changes under an open window
S24. Member on issued Monday (Original) with WAVE 1's window open; admin in another tab publishes AL1 (ALPHA 1 REV).
    EXPECTED: when the page behind turns to AL1, the window either lists AL1's lines for the same wave or has closed — say which; never the Original's list over an AL1 page, never unpublished lines, never another wave. (Not ruled which — put to him if it stays open with stale lines.)
S25. Same, but AL1 deleted WAVE 1.
    EXPECTED: the window closes; it never shows another wave's traffic under "WAVE 1".
S26. Member's window open on the issued face; admin in another tab unpublishes the day.
    EXPECTED: page turns to DRAFT; the window follows the page (the day as it stands) or closes — never a list that matches no page on screen.
S27. Member's window open on the issued face; admin types more unpublished traffic in another tab, and adds a wave in front.
    EXPECTED: the open window does not change by one letter and does not jump to another wave.
S28. Admin, Edit Schedule look (reading A), window open; press the top bar's Undo, then Redo (D1645) — the Undo steps back a working-copy traffic edit, then a wave add.
    EXPECTED: the window keeps the looked-at version's list and wave; it stays read only; the working copy alone changed (seen after going back to live). If Undo is unlit during a look, say so with its picture.
S29. Admin, Edit Schedule live, window open with a line half typed; press the plans selector to pick a look at the Original.
    EXPECTED: the first press closes the window and saves the half-typed line to the working copy (not lost, never written into the Original); then the look opens and S9 holds.
S30. Admin publishes AL2 on Edit Schedule right after typing traffic; member reloads / other tab already open on issued.
    EXPECTED: the member's issued window now lists the new lines — the fix must not pin the first version seen.
S31. Any frozen window open; change week (arrows, Jump to a date) and page (a tab in the top bar).
    EXPECTED: the window closes first; on the new week no window; pressing a Traffic there opens that week's own.

## Rank 5 — the window's ways out, the bar, the keys (lessons 3, 4, 12, 19)
S32. On each frozen face that opens it (issued P and D; Edit Schedule's look if A): close by the head's ✕, by a press on the grey, by Escape (D), by a top-bar control (bell, menu, a page tab).
    EXPECTED: each closes only the window; the page behind is as left — same day in view, same scroll, the selector still reading the same version; on D the keys return to the Traffic button that opened it; a bar control then does its own job.
S33. Issued face, D: Tab to a Traffic button, Enter; Tab inside the window.
    EXPECTED: opens; Tab stops only on ✕; no hidden typing box takes the keys.
S34. P, issued face: the grey starts at the foot of the top bar; the bar is pressable; the window sits inside the screen with 12 lines of traffic (scrolls inside itself, the page behind does not scroll); long line "<090 inbound / FL250" shows whole, the "<" kept.
S35. Open issued WAVE 1's window, close, open WAVE 2's, close, switch to Working draft, open WAVE 1's, switch back, open WAVE 1's — four windows in a row.
    EXPECTED: each lists its own face's lines; no list left over from the one before.

## Rank 6 — Original vs ALn, and odd days
S36. A day at the Original only, nothing waiting: issued window = working-draft window = Edit Schedule's, line for line.
S37. A day at AL3 where AL1, AL2, AL3 each changed WAVE 1's traffic. Edit Schedule look at Original, AL1, AL2 in turn (A): each its own lines. View-only issued: AL3's.
S38. Published, then unpublished, traffic changed, published again as a new Original: issued window lists the new Original's lines.
S39. A standalone line (no Traffic button) added before WAVE 1 in the working copy only; and a wave turned into a ground day in the working copy (all waves deleted) while the issued day still has two.
    EXPECTED: issued buttons still open their own issued lists; no button appears on a standalone line on any face.
S40. A week kept as "saved copy could not be read" / an issued day with no readable issued copy: the notice shows, no Traffic button to press. (Look only.)
S41. The same published day reached from the next-week peek and from the print/PDF: say whether either shows traffic; if it does, it is the issued one. (I found no Traffic in ui/peek.ts; the print was not read.)

## The plain-user round (D1557) — one pass each, pictures
U1. Member on P, Monday morning: opens the app, View-only Sched, taps each wave's Traffic down the day, closes each by ✕ and by a tap on the grey, switches to Working draft and back, taps a warning, taps ⓘ, taps the ALL AVAIL count — each opens and closes, and each agrees with the version the day's head names.
U2. Admin on D: Edit Schedule, types traffic for two waves, publishes, changes one line, checks View-only (issued: old line; working draft: new line), publishes AL1, checks again (new line, word marked), looks back at the Original from Edit Schedule and from the board, returns, opens the bell and the changes clock — each line there matches what was done, nothing extra from the looks.
U3. Admin on P, 402: the same look-back, the window fits, ✕ is reachable by thumb, no keyboard rises on a frozen window.

## Tests for the builder (red first; written the way the app writes)
T1. Issued face: working copy gains a line → window's list equals the issued snapshot's (S1). T2. A wave inserted before / deleted / moved in the working copy → the window's title and list are the issued wave's, found by the wave's own hidden id, not its place (S2–S4, S8). T3. Edit Schedule look: no `[data-airi]`, no row ✕, no Add row, no Done; every write route (typing, ✕, Add row, blur) leaves the working copy, the edit log and the pending marks byte for byte (S9, S10) — or, under B, no button and no window. T4. Leaving the look restores the editing window (S13). T5. Working draft on View-only and Edit Schedule live still read the working copy (S17, S19). T6. Window open while the issued version is replaced / the wave is gone → follows or closes, never another wave (S24, S25). T7. A break test per opener: the same press with the frozen flag removed fails T1.

## Other windows a frozen face opens — what I found, and how
Found by reading every press route in ui/interactions.ts and what each frozen face draws (dayPreviewHTML draws with editing off; board.ts `stoRO = pv || …`). Not run.
F1. SAME FAULT, outside D3141's words — a look at a saved PLAN (not a published version). The plan look is drawn frozen like an older version, with the same Traffic button, and the window reads the live day by place. On Edit Schedule (never-published day, plans selector → look at "Plan B") the window is the editing one: a line typed lands on the plan in use, not the plan on screen, at whatever wave sits at that place. On View-only Sched a never-published day's look at a saved plan lists the plan in use. Scenario: admin, draft day, two plans with different waves and traffic; look at the other plan; press each Traffic; EXPECTED (by D3141's reason, his to confirm): the looked-at plan's lines, read only. Walk it on Edit Schedule P and D and on View-only.
F2. ALL AVAIL / OIL count window — NOT the fault: its chip carries the version it was drawn in and the window opens on that (availopen.ts). Walk once to confirm: issued face with an unpublished ALL AVAIL change → the window lists the issued names.
F3. ⓘ day-details — NOT the fault by reading: it asks which version the face shows (issued face and Edit Schedule's look). Walk once on each frozen face with a pending change: its lines match the face.
F4. An input's own window — its opener (the input's label / SANS card as a button) is drawn only where editing is on; a frozen face draws plain words. Walk: on the issued face, Edit Schedule's look and the board's look, press an input's label and a SANS card — EXPECTED nothing opens. If one opens, it is the live input with Delete in it: Rank 1.
F5. Stores popup (the "C" opener) and the stores chips — handler asks only "on Edit Schedule?", which is true during a look; safe only if the frozen face draws no opener. Walk on Edit Schedule's look and the board's look: press where C and each stores chip sit — EXPECTED no popup, no chip removed, working copy unchanged after going back. Same press for "+ In-time", a wave's grip, a seat (an armed fill), a warning's ✕.
F6. A warning tapped on the issued face / in a look: reads the displayed version's warnings (state/view.ts displayedBundle) — not the fault; covered by U1.
