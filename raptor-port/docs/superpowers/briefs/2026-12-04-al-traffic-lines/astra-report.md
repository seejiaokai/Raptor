Astra (gpt-6-astra), exported copy of d8d9a3cf8, blind to other readers.

**Part 1 — Red team of the plan**

**Verdict: revise before building.** Five findings: three must be resolved before building, one requires the owner’s decision, and one should be corrected.

I read both briefs, the plan, the governing rulings and relevant existing paths, and inspected all five supplied pictures. These are findings about the plan, not failures observed in a completed build. The proposed implementation and installed dependencies are absent from this copy. No file changed. No other reader’s report was opened.

**F1 — The window needs its own explicit version context. Must fix before building.**

**Failure:** Publish traffic changes in AL1 and AL2, leave another change waiting, then open Traffic while looking back at AL1. The window correctly obtains AL1’s words today. But the proposed marking calculation takes only the day and wave positions and relies on the page’s temporary “version on screen” setting. That setting has already been restored by the time the separate Traffic window renders. It can therefore calculate against the latest issued version or working copy while displaying AL1’s words.

The same omission threatens the distinction between issued and working traffic, and a saved-plan preview on a published day. It also risks identifying a different wave where the displayed and working versions have different orders.

**Cause:** The plan carries the wave’s identity across snapshots, but does not pass the window’s captured version into the calculation. The existing page machinery supplies its version only during the page’s own drawing.

**Exact plan changes:**

1. Make the calculation receive the window’s displayed version and the opened wave’s hidden identity explicitly.
2. Resolve the displayed wave from that version first; never use its position in the working copy as its identity.
3. For a frozen version, replay only Original through that version. Do not append the working copy.
4. For a published working copy, replay through the current issued version, then compare the working traffic as waiting changes.
5. Return no marks for an unpublished day or saved-plan preview. Distinguish **Original, sequence zero**, from “no published version”: working changes after Original still need AL1’s waiting marks.
6. Derive newest/older styling from that explicit displayed version. Keep any remembered result within one read pass and separated by version and wave.
7. Add tests that open the actual window after the page finishes drawing, with different live and displayed wave orders.

Sources: D3278, D3141, D3163, D3172, D2970–D2971.

**F2 — “Filling a removed place” has no defined relationship to Add row. Must resolve before building.**

**Failure:** The approved pictures show the helo removed in AL1, its older dot retained, and a trainer appended beneath it in AL2. Yet the plan says that a later line placed at a removed position replaces it.

The stored traffic list contains only surviving strings. Removing its last line shortens it; Add row appends at that same numerical position. Treating that numerical position as the removed “place” would erase the helo’s dot and contradict the approved picture. Preserving the dot instead leaves the plan without a stated way to refill it: the removed row deliberately has neither a typing box nor a remove button.

**Cause:** The plan does not distinguish a stored-list position from a retained place in the displayed list.

**Exact plan changes:**

1. Write the approved sequence as a concrete example: Original has transport, fighter, tanker, helo; AL1 removes helo; AL2 appends trainer.
2. Require the AL2 display to retain the helo’s dot before trainer, matching the approved pictures.
3. Describe retained places separately from the compact list of editable strings, including their order when several removals share a gap.
4. Define how a retained place follows its surviving neighbours when earlier lines disappear.
5. Name the exact existing gesture and snapshot pattern that means “fill this place.” If no existing gesture can express it, put that narrow reading to the owner with an example; do not silently reinterpret Add row or invent a new control.
6. Test append and refill separately, including first, middle, last and multiple removed places.

**Reading:** Keeping the deleted place is supported. Treating a later string at the same numerical index as its replacement is **not settled** by D3278 and conflicts with the supplied append example.

**F3 — Clearing words leaves an unhandled empty typing box. Must fix before building.**

**Failure:** Publish a nonempty traffic line, select all its words, erase them and leave the box without pressing its remove button. The stored list still contains an empty string. The plan treats that as a changed line and puts colour-and-underline attributes on the input. An empty input has no letters to underline, and the existing short deletion-mark rules do not automatically draw the mark there.

The read-only empty span can show a mark while the editable empty input shows none.

**Cause:** The plan covers removed rows, but not a surviving row whose words were cleared. Its claim that the existing styles cover inputs is insufficient for this empty state.

**Exact plan changes:**

1. Add an explicit distinction between a removed row and an existing empty input.
2. Determine whether the empty input previously contained issued words. A never-filled blank must not acquire a fictitious deletion mark.
3. Give a genuinely cleared input the existing short-mark treatment: dotted while waiting, solid when newest, then the older dot.
4. Preserve its editable box and caret; the approved “no box, no remove button” rule applies to a removed row.
5. Remove the empty treatment when words return, restoring the appropriate ordinary line mark.
6. Test clear-by-typing, remove-by-button, refill, Undo and Redo on both editing surfaces and the corresponding read-only list.

Sources: D3018, D3278.

**F4 — Snapshot matching cannot always identify which physical line was edited. The owner’s to decide.**

**Failure:** Start with two traffic lines, `A` and `B`.

- History one: edit the first box to `B` and the second box to `A`.
- History two: remove the first line, then append `A`.

Both produce the same final snapshot: `[B, A]`.

An in-order equal-line match can retain either A or B, but not both. Pairing edits only inside the gaps then produces a removal and an addition—even for history one, where neither row was removed. Duplicate lines create similar ambiguity about which occurrence retains an older amendment’s colour.

**Cause:** Traffic snapshots contain strings, not identities for individual lines. The promise says edited lines are never represented as removed plus added, while also requiring attribution solely from existing versions. Those requirements cannot distinguish these two histories.

**Exact plan changes:**

1. Add the two histories above to the plan as an explicit unresolved reading.
2. Add a duplicate example: `[X, A] → [A, A]`, where X already carries an earlier amendment.
3. Explain that a deterministic comparison can provide consistent marks, but cannot recover an action history absent from its inputs.
4. Obtain the owner’s choice about what the marks should mean in these ambiguous cases. My recommendation is to retain the no-new-saved-data rule and approve a clearly defined snapshot-comparison convention.
5. Then specify the matching algorithm precisely: whole-line equality, ordered subsequence versus contiguous run, tie-breaking, substitution pairing and retained-place handling.
6. Pin the chosen outputs in tests. Until settled, the ambiguous walk cases are **RECORD**, never PASS against the builder’s preferred interpretation.

Sources: D3278 readings 1 and 5. The ordinary edited-line requirement is supported; the claim that the proposed matching can always satisfy it is contradicted by the example.

**F5 — The change-and-undo exception describes the wrong baseline. Should fix.**

**Failure:** AL1 changed a traffic line. Before AL2, change it again and then restore exactly AL1’s words. The plan permits a marked Traffic button with plain lines as a “changed and undone” exception. That can erase the line’s legitimate AL1 attribution or excuse a waiting button that should have cleared.

**Cause:** The current app already compares the entire traffic list with the issued list after an edit. Equality removes the waiting mark and restores the previously issued button mark. The plan’s stated exception does not describe that ordinary route.

**Exact plan changes:**

1. Replace the exception with: restoring the issued list removes waiting traffic marks and preserves the issued attribution of surviving lines and retained places.
2. Test this once from Original and once from a version with older traffic marks.
3. Publish an unrelated change afterwards; earlier traffic colours remain, with their lines becoming older as required.
4. Check the Traffic button, line marks and pending list together.
5. If another writer genuinely leaves a button-only mark, identify that writer and reproduce it separately before permitting an exception.

Sources: D98, D2618, D2971; the existing post-edit reconciliation.

**Checks that found no additional plan defect**

- Matching waves by hidden identity is the right approach. I found no reason to replace it with positional matching.
- The plan correctly excludes waiting changes from frozen faces and excludes amendment marks from drafts and saved-plan previews. F1 concerns how that policy reaches the window.
- The existing version list supplies active issued versions; withdrawn versions need not be added to this calculation.
- Whole traffic arrays are available in snapshots. There is no need to split the edit-history text at its separator; literal separators and `<` can remain ordinary text.
- The proposed read-only wording wrapper and ordinary nonempty input can reuse the existing amendment colours and underline styles. The empty-input exception is F3.
- Keeping typing elements in place is appropriate. The implementation must update marks before the existing “list unchanged” early return, remove obsolete attributes, and reconcile retained rows without replacing an actively edited input.
- No new screen-reader work is required; D3071 explicitly excludes it. Keyboard behaviour remains in scope.
- The printed flying report does not render this Traffic window. I found no missing Traffic-window print call site.
- The backlog already records older Traffic-window leads involving keyboard reach, wheel scrolling, no-change Undo, the close target and wrapping beneath a bullet. They should be recorded separately if reproduced, not presented as new findings from this plan.

**Part 2 — The walk’s scenarios**

The eventual build needs **FULL** checking: it interprets published amendments and draws a shared mark. This report supplies scenarios; it does not claim that walk has happened.

Use **P = iPhone-size WebKit, width 402**, and **D = desktop Chromium, width 1536**. Every scenario below runs on both unless stated otherwise. Real iPhone keyboard motion, Safari bounce and real desktop wheel behaviour remain device checks.

Build every fixture through the app’s controls. Publish by completing the app’s required sign-offs and pressing its publish control. Use a fresh browser context with ordinary persistent storage, not a mode that discards saves. A missing setup door is **NOT WALKED**, not permission to inject the state.

For every decisive assertion, save and open a picture. On P, capture the immediate pressed state and the settled state. Inspect the actual text colour, underline and empty-place mark; an attribute’s presence alone is insufficient.

**Coverage map**

| Surface or route | Required visible result | Working gesture |
|---|---|---|
| Edit Schedule, published working copy | Issued attribution plus waiting changes | Type, clear, remove, Add row |
| Working Scheduler Board, phone and desktop layouts | Same result as Edit Schedule | Same editing actions |
| Edit Schedule, older issued version | That version’s words; its own changes newest | Open/read/close only |
| View-only Sched, issued face | Issued words and marks; no waiting changes | Open/read/close only, including admin |
| View-only Sched, working draft | Same marks as Edit Schedule’s working copy | Read only |
| Saved-plan preview, wherever Traffic opens | That plan’s words; no amendment marks | Read only |
| Unpublished working day | No amendment marks | Editing only where permitted |
| Board look-back or saved-plan look | No Traffic-window door; preserve its ruled word treatment | No editing/window gesture |
| Member’s older-version route | D3134 governs it when available | Record whether this export/build offers the separate route; do not fabricate it |

The objects include unchanged, edited, added, cleared and removed lines; duplicate strings; retained places; existing, new, reordered and removed waves. Writers include typing, removal, Add row, Undo/Redo, loading a version, plan switching and whole-day replacement. Readers include the two window forms, the Traffic button/word, pending changes, issued versions and reloads. Overlays include the board, window shade, top bar, save band, keyboard, hover and focus.

**S01 — Older version with a different live wave order. Rank 1. P/D, Edit Schedule look-back.**  
Setup: Give two waves unmistakably different traffic. Publish Original, change wave one in AL1, reorder the waves and change its traffic again in AL2; leave another edit waiting. Action: Look back at AL1 and open its wave one’s Traffic.  
**EXPECTED — D3163, D3141, D2970:** AL1’s correct wave and words, AL1 changes solid, no later words or waiting marks; read only.  
**Disproof:** Wrong wave, AL2 attribution, an older-style AL1 mark, or any editable control.

**S02 — Saved plan distinct from the working plan. Rank 2. P/D, Edit Schedule and View-only Sched.**  
Setup: Before publishing, save Plan A with `PLAN A TRAFFIC`; create/use Plan B with `PLAN B TRAFFIC`. Action: Preview A, open Traffic, return to B, then repeat from View-only Sched.  
**EXPECTED — D3172, D3278:** The preview lists A, read only and unmarked; the working face lists B.  
**Disproof:** B appears under A’s preview, an amendment mark appears, or typing is offered in the preview.

**S03 — Issued versus working traffic, by reader. Rank 3. P/D, View-only Sched.**  
Setup: Publish AL2 with a changed line and retained deletion; then make an AL3 edit without publishing. Action: Open issued Traffic as admin and member; as admin, choose Working draft and reopen. Inspect any offered older-version route separately.  
**EXPECTED — D1647, D3141, D2982:** Issued lists exclude AL3; working-draft marks agree with Edit Schedule; every View-only list remains read only. D3134 governs an available older-version route.  
**Disproof:** Unissued words on the issued face, missing waiting marks on Working draft, or editing controls. An unavailable separately planned older-version door is recorded, not manufactured.

**S04 — The approved append-after-removal example. Rank 4. P/D, editor and issued list.**  
Setup: Original contains transport, fighter, tanker, helo. AL1 edits fighter and removes helo. Action: Add trainer and publish AL2.  
**EXPECTED — D3278 and the approved pictures:** Fighter is older AL1 colour; helo’s older dot remains before trainer; trainer is newest AL2.  
**Disproof:** Trainer consumes the helo mark, the mark moves elsewhere, or an extra deletion appears. This is F2’s principal proof case.

**S05 — Clear by typing. Rank 5. P/D, Edit Schedule and board.**  
Setup: Publish a nonempty traffic line. Action: Erase all its words, leave the box, publish, then publish an unrelated amendment. Refill it and try Undo/Redo.  
**EXPECTED — D3018:** The cleared place has dotted, solid, then older-dot treatment; refilling replaces its empty treatment. Editing and read-only faces agree.  
**Disproof:** An invisible empty input, simultaneous old and new marks, or a mark that survives restoration of the issued words.

**S06 — Crossed edits versus remove-and-append. Rank 6. P/D, both editors.**  
Setup: Two independent days start with `[A, B]`. Action: On one, edit both boxes to `[B, A]`; on the other, remove A and append A. Publish each.  
**EXPECTED — RECORD exactly what it shows.** This is F4’s unresolved reading; save both histories and outputs side by side.  
**Disproof:** There is no approved pass/fail interpretation yet. A report claiming the snapshots prove which physical row was edited would itself be incorrect.

**S07 — Duplicate lines with different earlier attribution. Rank 7. P/D, editor and look-back.**  
Setup: Original `[A, A]`; AL1 changes the first to X. Action: Change X back to A in AL2; separately remove the first and then the second occurrence in fresh copies.  
**EXPECTED — RECORD occurrence-by-occurrence attribution and retained places**, pending F4’s decision. Reopening the same version must reproduce the same result.  
**Disproof:** Different results for the same saved version, or a claimed PASS based on an unapproved tie-breaking rule.

**S08 — Several separated edits in one amendment. Rank 8. P/D, both editors.**  
Setup: Original `[A, B, C, D, E]`. Action: Change B to B2 and D to D2, then publish AL1.  
**EXPECTED — D3278:** Only B2 and D2 receive AL1 marks; A, C and E stay plain; no removed places.  
**Disproof:** C is marked, a false deletion appears, or an unchanged line loses its position. This distinguishes a proper ordered match from an insufficient single common run.

**S09 — First, middle, last and all lines removed. Rank 9. P/D, editor and issued list.**  
Setup: Publish five distinct lines. Action: Remove first, middle and last; publish; publish an unrelated amendment; then remove the survivors.  
**EXPECTED — D3278, D3061:** Every removed place remains in order, ages correctly, and has no input/remove control. An all-removed list still shows its retained marks.  
**Disproof:** A missing, collapsed, reordered or duplicated place, or an empty-state message replacing the deletion evidence.

**S10 — Restore exactly what was issued. Rank 10. P/D, both editors.**  
Setup: First use Original; repeat with an AL1-marked line and an older removed place. Action: Edit and restore the exact words; separately add then remove a new row before publishing.  
**EXPECTED — D98:** No waiting traffic change remains. Prior issued attribution returns; pending changes and the Traffic button agree.  
**Disproof:** A lingering dotted mark, a phantom deletion for the temporary row, lost older colours, or an amendment offered solely for the reverted traffic.

**S11 — Edit a line already carrying an amendment. Rank 11. P/D, all live faces.**  
Setup: AL1 changed A; AL2 changed B. Action: Edit A for AL3, inspect before publishing, publish, then look back at AL2.  
**EXPECTED — D2618, D3278:** A becomes waiting AL3, then newest AL3; B becomes older after AL3. The AL2 look still shows its own historical result.  
**Disproof:** Stacked incompatible marks, AL1’s colour retained on the new words, or historical views changed by the later edit.

**S12 — Keep the caret and unfinished text. Rank 12. P/D, both editors.**  
Setup: Open a mixed list with older, newest and removed entries. Action: Edit in the middle of a long line; move to the next box and immediately continue typing while the first edit’s update settles. Repeat around Add row and rapid transitions between boxes.  
**EXPECTED — editing and saved/reopened text must agree; D3278 marks follow committed changes:** No lost characters, caret jump or duplicated commit.  
**Disproof:** Replaced active input, truncated text, altered selection, or the wrong line marked. The host should also run an automated unrelated-repaint test while the input remains focused.

**S13 — Remove and edit below retained places. Rank 13. P/D, both editors.**  
Setup: Publish four lines, remove the first and third, then publish. Action: Edit the surviving bottom line, remove it, add another line.  
**EXPECTED — D3278:** Each gesture affects the live line pressed; retained rows are not counted as editable rows.  
**Disproof:** Editing/removing a neighbour, an inert remove button, or a retained mark becoming an editable empty record.

**S14 — Undo/Redo while Traffic stays open. Rank 14. P/D, both editors.**  
Setup: Start from an issued list. Action: Exercise edit→add, add→edit, edit→remove and remove→edit, then Undo and Redo each step through the top bar. Repeat on an unpublished day.  
**EXPECTED — D1645, D98, D3278:** Words, row count and marks follow each actual history step; unpublished traffic stays unmarked.  
**Disproof:** Stale marks with restored words, incorrect row numbering, or a second action affecting another row. Record Add row and typing as separate history steps where the existing app makes them separate.

**S15 — Publish, Undo publication, withdraw and publish again. Rank 15. P/D, both editors and issued view.**  
Setup: Make a traffic edit and removal after Original. Action: Publish AL1; reopen Traffic; Undo publication with it open, Redo, then use Unpublish and correct the traffic before publishing AL1 again. Also withdraw Original on a separate day.  
**EXPECTED — D101, D3278:** Withdrawn AL changes return to waiting; issued faces show the remaining issued version. Reissued AL1 reflects its corrected contents. With Original withdrawn, the draft has no amendment marks.  
**Disproof:** Withdrawn marks treated as issued, a stale result reused for reissued AL1, or deletion rows retained on a wholly unpublished draft.

**S16 — Existing wave reordered around another wave. Rank 16. P/D, board and edit week.**  
Setup: Two waves have distinct traffic and different amendment histories. Action: Reorder them; open the moved wave’s Traffic; Undo/Redo the reorder while the window remains open where permitted.  
**EXPECTED — D3278’s wave-specific promise:** Traffic words and attribution follow the same wave, never its old position.  
**Disproof:** Another wave’s words, marks or title. On P, perform both an ordinary-speed and slow reorder.

**S17 — New wave, removed wave and restored wave. Rank 17. P/D, both editors.**  
Setup: Publish Original; add a new flying wave and type traffic. Action: Publish it, remove the wave, undo that removal, then undo its original addition with Traffic open if reachable.  
**EXPECTED — D3278:** Its new traffic belongs to the amendment that introduced it; restoring the same wave restores its history. A vanished wave cannot leave another wave’s traffic in the window.  
**Disproof:** Borrowed attribution, an open editable window for a missing wave, or marks transferred to a replacement wave.

**S18 — Load an older version onto the working copy. Rank 18. P/D, Edit Schedule.**  
Setup: Original, AL1 and AL2 have different traffic. Action: Load AL1 onto the working copy, inspect Traffic, publish the correction; separately load the current issued version to discard waiting changes.  
**EXPECTED — D98, D3278:** Loading an older version creates the appropriate differences against the current issue; loading the current issue clears waiting changes. Looking back alone changes nothing.  
**Disproof:** Historical colours copied as if the correction were already issued, lost retained places, or pending traffic after restoring the current issued list.

**S19 — Whole-day replacement and plan selection. Rank 19. P/D, Edit Schedule and board.**  
Setup: Through the app, create distinct traffic in two plans and a day template. Action: Switch working plans; apply the template where the app permits it; inspect, Undo and Redo. Repeat the reachable routes on a published day.  
**EXPECTED — D3278:** Drafts stay unmarked. Published working traffic is compared with the issued version regardless of which control supplied it; corresponding editing and read-only faces agree.  
**Disproof:** Only direct typing receives marks, stale attribution survives a replacement, or another wave’s marks are reused. Record unavailable routes rather than injecting replacements.

**S20 — Every opener and every way out. Rank 20. P/D, all available window surfaces.**  
Setup: Visit each row in the coverage map, including Traffic over the board. Action: Open and close through the close button, outside press, Escape, and Done where present; use keyboard opening too.  
**EXPECTED — D1647, D3163, D1645:** Editing controls exist only on live editing surfaces; closing the Traffic window leaves the underlying page/board in place; Escape works after using Undo.  
**Disproof:** Wrong underlying surface closes, a window opens behind the board, or read-only traffic becomes editable. Record pre-existing focus-route gaps separately.

**S21 — Change page, week, face or board day with the window open. Rank 21. P/D.**  
Setup: Open Traffic on a distinctively labelled wave. Action: Use another top-bar control; switch issued/working faces; change week or board day through an available route.  
**EXPECTED — D1645 and agreement between page and window:** A window must not remain editable over a different day, wave or version.  
**Disproof:** Old traffic survives under a new face, or a later keystroke changes the day left behind. Record the actual close/refresh behaviour for routes without a separately ruled outcome.

**S22 — Reload and change reader. Rank 22. P/D, issued and working faces.**  
Setup: Create the mixed AL1/AL2/waiting list through controls. Action: Reload; sign out and back in as the other role; reopen the same day.  
**EXPECTED — D3278, D3141, D1647:** Marks reconstruct from the same saved versions; members receive issued traffic, and View-only remains read only.  
**Disproof:** Marks exist only until reload, waiting words leak after sign-in, or opening a list creates a saved edit.

**S23 — Literal punctuation and long words. Rank 23. P/D, every window form.**  
Setup: Type `WEST · EAST`, `<090 inbound`, quotes, ampersands, repeated spaces and a long booking line. Action: Publish, edit one line, remove another, inspect live and frozen lists.  
**EXPECTED — D3278’s free-text lines; editor/read-only agreement:** Each entered line stays one traffic record, with its literal words and correct mark.  
**Disproof:** Splitting at ` · `, swallowed text after `<`, rendered markup, or attribution altered by display escaping.

**S24 — Reproduce every supplied drawing state. Rank 24. P/D.**  
Setup: Create the exact A and B histories through controls. Action: Compare each corresponding build state with the supplied picture; measure bullets, text, inputs, removed rows, window and controls.  
**EXPECTED — D3278, D1494–D1495:** Match the approved treatment, including colour-only older fighter, older helo dot, newest trainer and waiting transport.  
**Disproof:** Unexplained geometry differences, wrong underline style, missing bullet, or an input/remove button on a removed row. The desktop A/read-only states without supplied pictures remain walk checks, not claimed picture matches.

**S25 — Long list, keyboard and overlays. Rank 25. P/D; real-device follow-up.**  
Setup: Add enough mixed rows to exceed the window’s visible height, including removals near its foot. Action: Scroll to both ends, edit the lowest box, open/close the keyboard, resize the desktop window, and repeat over the board and with a save band present.  
**EXPECTED — D3278 and the standing layout rules:** Marks and active controls remain visible and usable; overlays do not conceal the result.  
**Disproof:** Hidden active input, clipped deletion marks, unreachable controls or a window behind another surface. Record the known wheel-scrolling lead separately. Repeat desktop fit in a real 125% window; Safari keyboard/bounce require the owner’s device.

**S26 — Newest amendment changed no traffic; later colour reuse. Rank 26. P/D, all marked faces.**  
Setup: Change traffic in AL1, then publish AL2 using only an unrelated schedule change. Continue through AL7, AL8 and AL9 with distinguishable traffic changes.  
**EXPECTED — D2971, D2982:** AL1 loses its underline when AL2 becomes newest, despite no newer traffic mark. AL7+ share pink, but only the displayed version’s own changes are newest; waiting remains dotted.  
**Disproof:** “Newest” chosen from the visible traffic marks, colour mistaken for sequence, or wrong styling in an AL7/AL8 look-back.

**S27 — Hidden page, different day and return. Rank 27. P/D, particularly WebKit.**  
Setup: Give two days different traffic histories but similar line positions. Action: Leave the schedule, wait beyond idle, return by each normal route; change weeks and back; reopen both days without scrolling first. Where another page supplies a real schedule-changing action, use it while the schedule is hidden.  
**EXPECTED — D3278; agreement with freshly reopened versions:** Correct day, wave, words and marks appear on the first visible frame, with no stale waiting state.  
**Disproof:** Another day’s attribution, missing initial drawing, marks corrected only by scrolling, or stale results after return.

**Lesson-by-lesson coverage**

| Lesson | Coverage or reason it does not apply |
|---|---|
| 1 — Every state and reading | Coverage map; S01–S19, S26 |
| 2 — Ordinary and slow gestures | S16; S25 scrolling |
| 3 — Feedback and unseen content | All action pictures; S09, S13–S15, S25 |
| 4 — Page behind an open window | S14, S20–S21 |
| 5 — Brought into view beneath overlays | S25 |
| 6 — What only the phone draws | S25 device follow-up |
| 7 — Modelling native motion | No new motion mechanism proposed; S25 must not claim simulated keyboard proof |
| 8 — Approved drawing | S04, S24; repeat after every fix |
| 9 — Measure every row kind | S24–S25, including removed and empty rows |
| 10 — Hidden page and return | S27 |
| 11 — Meaning dependent on visible extent | Not applicable to attribution: version and content determine it, not viewport extent |
| 12 — Every opener | S01–S03, S20 and coverage map |
| 13 — Mid-list pinch | No Traffic pinch feature; include underlying board desktop-layout zoom in S25 |
| 14 — Every typing box | S05, S12–S13, S25; first/middle/last inputs on both editors |
| 15 — Pinned bars and spill | S25 |
| 16 — Retyping after refusal | No new refusal proposed; if a real route refuses, repeat the same value in S19/S25 and record it |
| 17 — Show/hide/resize both ways | S20–S21, S25 |
| 18 — Print/download result | No Traffic-window print/download route changed |
| 19 — Window over another window | S20 over the Scheduler Board |
| 20 — Real gesture variations | S16, S25; no new gesture introduced |
| 21 — Test touch versus real phone | S16/S25 limitations explicitly retained |
| 22 — Painted pixels | Required for every mark assertion, especially S05, S09, S24 |
| 23 — Ruled opener, not build assumption | S01–S03, S20 |
| 23b — Standing layout checks | S24–S25 and all inspected pictures |
| 24 — Top-bar movement and resize | S25; real Safari follow-up |
| 25 — Create through every real route | S13, S16–S19 |
| 26 — Visible result of gesture | S16, S25; measure the actual wave/window position |
| 27 — Neighbouring controls move | S13, S24–S25; distinguish approved removed-row spacing |
| 28 — Opened thing visible before pressing | S20, S25; no script auto-scroll before proving visibility |
| 29 — Midnight | Attribution does not read “today”; no midnight-specific scenario needed for this change |
| 30 — Immediate pressed frame | Required throughout P; particularly S13–S16, S20 |
| 31 — Real 125% window and wheel | S25 |
| 32 — Unsettled readings | F2/F4; S04, S06–S07; unresolved cases are RECORD |
| 33 — Words read for their audience | S03, S20, S25; inspect title, empty-state text and any surfaced instruction |

**Walk: NOT RUN — pre-build plan review; scenarios supplied for the host.**  
**Rulings: none this session. Files changed: none.**

