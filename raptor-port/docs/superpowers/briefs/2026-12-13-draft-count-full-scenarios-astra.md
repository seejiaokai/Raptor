# Scenario design — GPT-6.3 Astra (Codex, reasoning high, read-only), chat 378, 13 Dec 26, on the reading copy of commit b13ce9734 (D:/raptor-work/378/copy-scen, the branch's handoff block taken out); its -o file, word for word; the run's log D:/raptor-work/378/astra-scenarios.log

# Full bug-check scenario design — Draft count and handover

**Chat 378 · Independent design · Exported reading copy `b13ce9734` · PR 965**

**Walk status — designed only.** I read the brief, rulings, design, drawing instructions, implementation and tests. I did not run the app, change files or consult the other designer. No excluded branch handoff block was supplied to me.

**My first walk would be the deletion of a newly written day note.** There is a credible route by which the note disappears but its words still count as something new. The next two would be changing a cancellation reason and moving an input between non-consecutive days before Undo. All three test whether the history remembers *what* changed, independently of whether the heading draws the right number.

The findings below are suspicions to prove or dismiss in the built app. None is being reported as a reproduced browser failure.

---

# 1. What must be covered

A **★** marks something absent from the host's list, including a distinct route hidden inside a surface the host named.

## 1.1 The visible places and their working doors

| Place | What should be visible | What the walker must actually press |
|---|---|---|
| Edit Schedule, phone | Day and date with tags, count or clock at the left of the selector line, Templates and Unpublish left, Publish right | Count or clock, selector, ⓘ, Templates, Unpublish and Publish independently |
| Edit Schedule, desktop | Selector and ⓘ on the first line. Count or clock on the buttons line after Templates and any Unpublish | Each control, including the clock when there is no Publish button |
| View-only Sched, unpublished | Count or clock, no editing buttons, no duplicate Working draft chip | Count or clock as Ranger and as an admin |
| View-only Sched, published, working copy | Count or clock and the selector identifying the working copy | Change to Working draft, then press the day's own door |
| ★ View-only Sched, desktop, pending | The pending button is on the amendment line after the working-copy status | Press the actual amendment-line button. Check the hidden copy cannot receive a click or keyboard focus |
| View-only Sched, issued | Clock alone at the left of the second phone line or before the desktop version tag. No pending or new number | Press it without first choosing Working draft |
| Board, live | One count or clock in the day section. No repeated day-name line | Press the day-section count or clock |
| ★ Board, separate History control | The Board's own History control remains a second way into the window | Press to open on the Board's day, press again to close |
| Edit top bar | Admin's clock with the week's personal number, no number at zero | Open and close on Week, New to you |
| ★ Phone's compact top bar | Small clock number at the icon's upper right, without covering adjacent controls | Tap the clock and its number, then Undo and Redo separately |
| Phone day bar and weekday strip | Correct selected day and navigation. No second competing count | Change days, return to the original day, open the Board |
| ★ Board phone alternatives | This day, Templates and OIL controls, plus the Board's desktop presentation where offered | Use the alternatives and verify the same selected date and count |
| Day details ⓘ | New count, or the appropriate unpublished-edits wording, otherwise no count or reserved gap | Open ⓘ on each page. Press the displayed text to establish that it is information, not another History door |
| ★ Day name and date alternatives | The same correct details wherever day details can also be opened from the day heading | On View-only press the day name/date. On Edit check the separate crew and Board destinations still work |
| ★ Older issued version on Edit | Looking-back presentation, correct historical version and signed record | Select an older version, inspect it, return to live |
| ★ Older issued version on Board | Separately drawn day section, historical record and a way back | Select the same version there, use the Board History control, return to live |
| ★ Saved-plan look | The selected plan's document without a live OG tag or a false personal count | Create an alternative, look at the parked plan, return, then actually switch plans |
| Next-week peek | The next week's own dates, correct issued or working presentation, no borrowed count or OG | Open the peek and enter that week through its own date |
| ★ Amendments and sign-off areas | Correct version, Signed record, amendment key, waiting amendment and status | Open Amendments, inspect what waits, sign, change the day, publish and withdraw |
| ★ Plans and discard confirmations | Differences from the issued document and any edits that will actually be discarded | Open the plans menu, choose an issued version to load, inspect the warning before confirming in a disposable world |

**The three live day doors have different destinations.**

- **N pending** opens that day’s **To go out**, identifying the right next amendment.
- **N new** opens that day’s **New to you**.
- **The grey clock** opens that day’s **All changes**.

A day without any history has no day door under the build's reading of D3501. A day whose history has returned to its starting point has the clock.

## 1.2 The changes window and everything that consumes its answer

| Reader or consumer | Visible sign and gesture |
|---|---|
| Day picker | A gold dot only on a date with a standing difference new to that reader. Press every dotted and undotted day |
| ★ Week choice | The week's personal total counts a change spanning dates once where appropriate. Press Week, then each affected day |
| New to you | Its own number of unseen entries, including superseded entries. Open, fold groups and mark seen |
| All changes | Every retained entry, including changes put back, Undo, Redo, publication and withdrawal |
| ★ To go out | The actual items awaiting publication. On Week, press each published day to reach its own list |
| ★ Group by Item | Newest item first, separate same-named rows, renamed rows kept together, a move represented at both ends where appropriate |
| ★ Group by Who | Correct author, sitting, time, entry number and NEW indication. A move appears once |
| ★ Individual entry dots and group NEW tags | Unseen lines can stay identifiable even when their net effect is zero |
| Mark all as seen | Operates on the selected day or week, including folded entries. Disabled when there is nothing to mark |
| ★ Week title, group totals and phone collapsed bar | Say entry/entries where counting history, with correct singular and plural |
| ★ Phone Hide, Show and close | Hide leaves the slim bar at the bottom. Show restores its position. Close ends History mode |
| ★ Floating window grip, resize and Escape | Move on both sizes, resize on desktop, Escape closes the last active window |
| ★ Changes and ALL AVAIL together | Last pressed comes forward. Both remain behind the relevant bubble, drawer, modal or protected bar |
| ★ Entry jumps | Press a real history entry to find its current place. An entry with nowhere to land is not a working button |
| ★ Input jumps | Open a folded Personal Inputs section when needed, or land on the current programme or Unavailable row |
| ★ Member's issued-view jump | A jump that needs the working copy switches to it and explains why, without granting editing rights |
| OG on a filled draft place | Hollow dotted OG follows the person’s changed place through redraw and reorder |
| ★ OG beside counters and warnings | Remains legible beside ALL AVAIL, OIL counters, warning rings, other puck marks and overflow |
| ★ Puck information and drawer | Inspect the same changed person from the schedule and the opened puck. No stale personal indication after an overwrite |
| History dots | Appear on changed details while History is open, including details whose changes have been marked seen |
| ★ History bubbles | Desktop hover and phone tap show the relevant history. A long bubble remains usable |
| ★ Signed record and live sign-off boxes | The former describes the issued document. The latter governs the current working copy |
| ★ Pending summaries | Heading, Day details, publication summary, amendment list, sign-off completion message and plans menu use the appropriate pending calculation |
| ★ Frozen documents | An issued document, earlier version and parked plan do not inherit the live working copy’s personal marks |

The personal count, the number of unseen history entries, the pending count and the number of marked details must be checked independently. They can legitimately differ.

## 1.3 Every family of change that can feed the answer

The host's list names change and Undo in general. **★ All the individual writer families below need their own coverage.**

| Writer | Qualifying objects and actual controls |
|---|---|
| Ordinary schedule cells | Flying seats, sim seats, duty holder, duty extras, programme crowds, ground names, reserve or standby places, unfilled and overflow places. Add from roster, replace directly, drag, swap, remove |
| Ordinary written details | Names, times, titles, mission, callsign, remarks, counters, area and timing details, day notes and their public visibility. Type, leave the box, edit back |
| Structural edits | Wave, standalone line, formation and aircraft, duty block and desk, AMT/OFT block or row, programme row, ground row and day note. Add, edit, remove, remove parent |
| Cancels | Ordinary flying, programme, duty, sim and ground rows. Cancel, change reason, restore. Repeat on an input-backed row |
| Other row controls | Red box, information only, MAIN/SPARE, Flies on standby, mission role, hidden warnings, restoration of hidden warnings |
| Sorting and moving | Drag a row, nudge, sectional sort, Sort all, move between sections |
| Input creation | Inputs list, calendar, Board's Personal Inputs, Unavailable and SANS availability, and the member's own filing door |
| Input changes | Type, title, date range, times, person or people, remarks, till-date choice, destination, filing, OIL answer, documents, CX and reason, red box, information only, late mark, Fly/OFT/AMT offers |
| Input consequences | Re-landing on the schedule, shared-person edits, removal of oneself, deletion for everyone, leave, medical overlap and split, return from medical restrictions, a cross-week run |
| Leave War | Bid decisions, approved leave and withdrawal, related adjustments and recorded actions |
| People | Quals changes, callsign changes, postings and roster changes |
| OIL | Day, item, person and ALL AVAIL earning switches, OIL decisions involved in signing |
| Sign-off | Each of the four named boxes, individual clear, all clear, an edit invalidating signatures, re-signing |
| Publication | ORIG, AL1 onward, Unpublish, reissue, Undo or Redo where offered, loading an issued document onto the working copy |
| Templates and plans | Save, apply, create alternative, park, look, switch, overwrite the working copy |
| History maintenance | New personal access, marking seen, sign-out, reload, change of week and squadron, retained history limit and the administrative history sweep |

For each writer, check whether the same real-world change also has a second route. An ordinary row and a row created from an input are particularly important because they take different routes into history.

## 1.4 Readers, identity and saved state

- **Saber** as the first admin and reader, then as the author.
- **Hex** as the other admin and author, then as the reader.
- **Ranger** as a member reading the same schedule and changing his own inputs.
- **★ An admin using View-only Sched**, who should see the member's schedule presentation there.
- **★ A seeded person who has never marked anything**, compared with someone newly granted access after the changes.
- **★ A different squadron**, using an account permitted to enter it.
- **★ Someone waiting for access or without a linked person**, where obtainable through the normal account controls.

The history is shared within the browser's stored world. The seen position belongs to one person and one squadron. A history line's saved place and before/after values must survive reload. The count itself should be reconstructed from the history.

## 1.5 Orders which must be distinguished

1. Change, then return unseen.
2. Change, mark, then return.
3. Change, mark, Undo, mark, Redo.
4. Change, mark, Undo and Redo both unseen.
5. Someone else changes, reader overwrites.
6. Reader changes, someone else removes or changes further.
7. Several people alternate on the same place and on different places.
8. Change before publication, publish, change after publication.
9. Publish, withdraw, reissue with the same amendment name.
10. Mark one date of a spanning input, then inspect the other dates.
11. Change, move the row, delete its parent, Undo and Redo.
12. Change, change identity or squadron, return.
13. Change, reload before marking, reload after marking.
14. Open a window, change the underlying day while it stays open, reopen or retarget the window.
15. Look at a document, return to live, then actually load that document.

---

# 2. Common setup for the ranked walk

These instructions apply to every numbered case. They are part of the setup, so the individual cases can stay readable.

### Browser and world

- **P** means WebKit at 402 wide.
- **D** means Chromium at 1536 wide and 125% as specified in the brief.
- Use the built app and ordinary app controls. Use a separate disposable demo world for each independent variation.
- Use the same browser profile and address for people who must share changes. Do not use a reset address between author and reader.
- Wait for each edit to save and the day to redraw. Take the immediate and settled pictures where they differ.
- Make all changes during this walk. Do not rely on a historic change, an imported history line or a previously broken record.

### People

1. Sign in as Saber with `ad` / `a`.
2. Open Admin → Users. Find Hex, whose sign-in is `hex`. Set his role to Admin and save.
3. Sign out. Sign in as Hex with `hex` / `x`. Verify that Edit Schedule and the Board are available.
4. Ranger signs in with `us` / `us`. Verify that he can open View-only Sched and his own inputs.
5. Keep all three in the same squadron, 142, except for the explicit squadron test.

### Dates and baseline

Use the calendar to open **13–19 July 2026**. Start with Friday 17 July for the ordinary draft tests. Use its SODB, SQN PT and MASS DEBRIEF + BEER CALL rows. Tuesday 14 July supplies SODB and MASS BRIEF.

Where a new row, name, input or issued day is required, make it through the app first. Use Tally, Blade, Reaper and Ranger where the appropriate picker offers them. If an assignment requires a qualified person, choose the first offered qualified person and record the name.

**Prepare and clear** means finish the preparation, sign in as each intended reader, open the day's changes window → New to you → Mark all as seen → close. Confirm there is no remaining personal difference before the experiment. Keep the counters from unrelated days out of the result by taking a week baseline too.

**Mark** always means that explicit New to you action. Merely opening the day, opening history or jumping to a line is a separate experiment.

### Two tabs and Undo

For a sequence needing Hex's Undo after Saber has marked something, keep Hex's author tab open. Open the second tab after the change has saved, sign in there as the intended reader, mark the relevant entries and leave that tab. Verify the identity shown in each tab before the next action. Do not sign Hex out or reload his tab while relying on his Undo stack.

Reload the reader's tab to pick up a saved change if necessary. Record what updates without a reload separately. Do not mistake the absence of live cross-tab refresh for an incorrect saved count.

### Publication

To make an issued day, finish any missing times first. Use the four sign-off boxes in order. Select Ranger for CUR CK if offered and an eligible scheduler offered by each of SKED CK, PLANNED BY and APPROVED BY. If the OIL question appears, use Later where available. Verify all four signatures are valid, then press Publish day and complete its confirmation. Repeat with a change and Publish AL1 for an amendment.

Record any refusal and its reason. Never count a refused action as a completed edit.

### Standard observations

At each important stop collect the heading, ⓘ, the day picker, the appropriate window tabs, the Edit clock where available and the affected puck or row. Check again after switching away and back, then after a normal reload where specified.

When I say **zero**, I mean no personal number, no personal day dot and no personal OG for that change. A touched day keeps its grey History clock and all its history. An independently pending change can still display pending.

For the open readings, retain paired pictures labelled **“the reading's case - shown to him”**. That is the label for the proposed evidence, not a claim that these browser results have already been shown.

---

# 3. Ranked scenarios

The order starts with the least shared routes. The early cases have the greatest chance of finding a missed writer, a missed reader or a false count that a normal heading demonstration would never expose.

## Highest priority — changes that may lose their identity

### 01. Add a day note, type in it, then remove it

**Setup** — Hex, Board, D then P. Friday draft, no overall note in use. Saber has cleared the day.

**Action**

1. Open Overall notes and press + Note.
2. Type `F17 HOLD`, leave the box and let it save.
3. Remove that note with its ×.
4. Saber opens Friday, then All changes. Reload.
5. Repeat with a blank note. Repeat again with Saber marking after the typing and before deletion.
6. Create two notes, remove the first and inspect the surviving second note. Also put a note in the corresponding position on Friday 24 July and repeat the deletion on 17 July.

**EXPECTED** — An unseen add, type and delete leaves zero. A known note subsequently removed is one change. The surviving note and the following week's note keep their own history. D3466, D3462 and the changes-window contract on removed rows.

**Disproof** — `1 new` survives solely for `F17 HOLD`, its history jumps to the surviving note, or the other Friday's history becomes detached.

### 02. Change an existing cancellation reason

**Setup** — Hex, Board, D/P. Ordinary Friday programme row. Repeat on flying, duty, sim, ground and an input-backed programme row.

**Action**

1. Press CX. Cancel with reason `WX`.
2. Saber marks it.
3. Hex opens CX again, changes the reason to `TECH` and saves the reason while leaving the row cancelled.
4. Saber checks the count and the reason recorded in history.
5. Repeat replacing `TECH` with `WX` before Saber marks. Repeat with Undo of the reason change.
6. Separately cancel and Un-cancel without a mark, then with a mark between them.

**EXPECTED** — The cancel/restore pair gives zero unseen and one when the cancel was known. A genuinely changed visible reason should be represented as a changed detail under D263 and D3466. For the exact wording of the ordinary-row reason count, **RECORD exactly what it says**.

**Disproof** — The current reason differs from the known reason but the day remains quiet, Undo treats the previously cancelled row as uncancelled, or equivalent ordinary and input-backed changes disagree without explanation.

### 03. Undo a move of one input between separated dates

**Setup** — Hex, Inputs and Edit Schedule, D, two tabs. A separate, known Tuesday 14 July appointment for Ranger, 09:00–10:00. No appointment on Wednesday through Friday.

**Action**

1. Edit its date from Tuesday to Friday 17 July and save.
2. Saber opens Week → New to you, checks both affected dates and marks the week.
3. Hex presses Undo.
4. Saber inspects Tuesday, Wednesday, Thursday, Friday and Week separately.
5. Mark Friday alone. Inspect Tuesday again.
6. Repeat marking Tuesday first. Repeat with Redo after both Undo entries have been marked.
7. Repeat moving Tuesday → Thursday → Friday before the first mark.

**EXPECTED** — A real departure and arrival are visible on the dates affected. Quiet intervening dates do not acquire a standing difference merely because the dates enclose them. The week counts one changed input. No affected date should have an unexplained personal dot or an unmarkable difference. D3956, D338, D3466 and the changes-window input contract.

**Disproof** — Only the first date of an Undo or Redo is new, a day shows a dot with no relevant unseen entry, a mark clears an unrelated change, or Thursday remains new solely because the appointment passed through it.

### 04. A red box or information-only switch on an ordinary row

**Setup** — Hex, Board, P/D. One ordinary programme row and one otherwise comparable row created by accepting an input. Saber has marked both.

**Action**

1. Press the red-box control on the ordinary row. Save, return to the week and reopen the Board.
2. Check All changes as Saber.
3. Repeat on the input-backed row.
4. Repeat with information only on ordinary programme and ground rows, then the input-backed equivalent.
5. Repeat the red-box action on a flying line, duty desk, sim and ground row.
6. For each successful change, turn it off again, first unseen, then after a mark.

**EXPECTED** — A saved visible scheduling change should have history identifying who made it. D263, D170. The input-backed marks have explicit history writers. For ordinary marks and their precise counting treatment, **RECORD exactly what it says**.

**Disproof** — The red box or information-only state survives a reload, or produces pending on an issued day, while its history has no corresponding action and no way to tell the next scheduler about it.

### 05. Two independent flying switches sharing the remarks area

**Setup** — Hex, Board, D/P. Add a wave and a line with the MAIN/SPARE and Flies on standby controls available. Start MAIN, Flies on standby off, remarks blank. Saber marks.

**Action**

1. Change MAIN to SPARE.
2. Turn on Flies on standby.
3. Return SPARE to MAIN without changing Flies on standby.
4. Inspect as Saber before and after reload.
5. Reverse the order. Repeat with `CHECK 17` entered in Remarks between the two switch changes.

**EXPECTED** — The surviving difference remains visible. The two switches and the typed remarks must not wipe out one another's history. D3466 and the contract's comparison of known details. **RECORD exactly what it says** for the exact grouping of those switches.

**Disproof** — The day reports zero while Flies on standby remains changed, or the last switch falsely cancels the typed remark.

### 06. A new formation with a mission role, then removal

**Setup** — Hex, Board, D. Enable the available Logic setting to track Blue and Red sorties. Prepare a wave without the test line.

**Action**

1. Press + Line and enter a mission offering a role, such as `DS`.
2. Choose Blue or Red when asked. Let it save.
3. Remove the line with ×.
4. Repeat with Later or no role.
5. On a retained formation, change Blue → Red → Blue.
6. Repeat removing the entire containing wave.

**EXPECTED** — An unseen added formation which is gone takes its changed details with it. Restoring a known role to its original value gives zero. D3466 and the removed-row contract.

**Disproof** — The version with a selected role leaves `1 new` when the otherwise identical no-role version leaves zero, or a removed line's role transfers to another formation.

### 07. A shared input passes through a one-person handover

**Setup** — Hex, Inputs, D/P. A known single-person Event for Blade on Friday, 10:00–11:00.

**Action**

1. Edit the only person from Blade to Tally and save.
2. Edit again, adding Blade while keeping Tally. Save.
3. Edit again, removing Tally, leaving only Blade. Save.
4. Saber inspects the final input and history.
5. Repeat the simple direct change Blade → Tally → Blade.
6. Run the reverse path from a known shared input down to one person and back.

**EXPECTED** — The final unchanged membership and details give zero when everything happened unseen. D3466, D3956 and D736.

**Disproof** — The direct return clears, but passing through the shared input leaves a standing `whose` or person-in/person-out difference.

### 08. A crowd replacement compared with a seat replacement

**Setup** — Hex, Board, D/P. A known single occupied flying or sim seat and a known SODB crowd containing only Blade. Saber has marked both.

**Action**

1. Drag Tally directly from the roster onto Blade's individual seat.
2. In a separate run, drag Tally directly onto Blade in the SODB crowd, ensuring Blade actually leaves.
3. Repeat by taking Blade out and adding Tally separately.
4. Repeat with a duty holder and the duty extras.
5. Compare the same actions on a newly issued day, inspecting To go out.

**EXPECTED** — An individual replacement is one. On a crowd, the departure and addition are separate unless they genuinely form a move of the same person. D113, D109 and D170.

**Disproof** — The same-seat replacement reports two, a crowd's two different people collapse into one merely because the same displayed position was reused, or the draft and published calculations disagree on this ruled distinction.

### 09. A removed parent containing several changed children

**Setup** — Hex, Board, P/D. Empty test wave or block and a second similar row beneath it.

**Action**

1. Add a formation and its first aircraft through + Line.
2. Add another aircraft, assign people and change the mission and time.
3. Delete the parent formation. Repeat deleting the wave.
4. Repeat on a duty block with desks, AMT/OFT block, programme row and ground row.
5. In each family compare an untouched new row removed immediately, a populated new row removed unseen and a previously marked row removed.
6. Undo the deletion in the author's tab, then Redo.

**EXPECTED** — One structural action representing several rows counts once. Removing an entirely unseen new structure leaves zero and keeps the history. A known removal remains visible. D3466 and the changes-window contract.

**Disproof** — A child, deleted seat, time or cancellation continues to contribute a personal number, or the next surviving row inherits its OG.

### 10. Hidden and restored warnings with matching words

**Setup** — Hex, Board, D/P. Make two independently identifiable conflicts producing the same warning wording, using different rows or people. Saber marks the preparation.

**Action**

1. Hide the first warning with its ×.
2. Restore it using the restore control.
3. Repeat with a mark in between.
4. Hide both, restore only one, and inspect.
5. Repeat after changing the underlying row time and after moving the row.

**EXPECTED** — Returning the same warning unseen gives zero, restoring a known hidden warning gives one, and the second warning remains distinguishable. D3466 and the design's saved warning place.

**Disproof** — Restoring one identical-looking warning clears both, changing its text prevents a genuine restoration from clearing, or an unseen hide/restore survives reload as two new actions.

---

## High priority — the meaning of “new to you”

### 11. The original handover defect, with both kinds of return

**Setup** — Hex, Friday draft Board, P/D. Put Tally in SODB, leave SQN PT empty and prepare and clear.

**Action**

1. Hex drags Tally from SODB to SQN PT.
2. Saber checks the count and the destination OG.
3. Run four independent endings. Hex presses Undo unseen, Hex drags back unseen, Saber marks then Hex presses Undo, Saber marks then Hex drags back.
4. Repeat both return routes with Saber making the return himself where applicable.

**EXPECTED** — The outward move is one. Both unseen returns are zero. Both returns after marking are one. Saber's own return is zero. Every action remains in history. D118, D3461, D3462, D3466.

**Disproof** — Undo and a manual return give different personal answers, a move counts two, or a returned person's puck still carries an OG.

### 12. A reader overwrites another person's destination

**Setup** — Hex and Saber, Tuesday draft, Board and Edit, P/D. Tally in SODB. MASS BRIEF empty. Baseline marked.

**Action**

1. Hex moves Tally to MASS BRIEF.
2. Before marking anything, Saber drags Blade from the roster directly onto Tally's destination.
3. Verify the actual final occupants.
4. Inspect the heading, affected places, opened puck and drawer, day dots and history.
5. Repeat with Saber first placing Blade and Hex replacing him with Tally.
6. Repeat with Hex adding Tally into an initially empty place and Saber replacing him, with no departure elsewhere.

**EXPECTED** — Saber's own destination has no personal tag. The untouched place Tally left still contributes one. In the reverse order Tally is new to Saber and carries the tag. The final variation leaves zero. D3955, D3954, D172.

**Disproof** — The destination stays marked as new to the person who set it, or clearing that destination also erases the first departure.

### 13. Undo and Redo across separate acknowledgements

**Setup** — Hex, Tuesday draft Board, D/P. MASS BRIEF empty. Two tabs.

**Action**

1. Hex adds Blade. Saber marks.
2. Hex presses Undo. Saber checks and marks the Undo.
3. Hex presses Redo. Saber checks again.
4. In a separate run, Saber marks the first addition, then Hex performs Undo and Redo before Saber marks again.
5. Run a third time without Saber marking any stage.
6. Add three independent people to three separate places and Undo only the last addition.

**EXPECTED** — Seen addition → Undo is one. Seen Undo → Redo is one. Unseen Undo and Redo after a seen addition give zero. Completely unseen addition, Undo, Redo leaves one. Three changes with one undone leave two. D3466, D3461.

**Disproof** — The count follows the number of Undo lines, or a Redo of a known Undo is invisible.

### 14. Alternating authors and their different baselines

**Setup** — Saber and Hex, Friday draft, Board, D. Three empty places in the three named programme rows.

**Action**

1. Saber adds Blade to the first.
2. Hex adds Tally to the second.
3. Saber adds Reaper to the third.
4. Hex changes the first place, for example by taking Blade out.
5. Inspect separately as Saber and Hex.
6. Saber marks, then Hex Undoes his last change.
7. Repeat changing the first occupant further rather than putting the first place back to empty.

**EXPECTED** — Saber sees two differences and Hex sees one before marking. Saber sees zero immediately after marking and one after Hex's Undo. A change Saber made himself and another person puts back is new to Saber. D3954, D3466 and design §4.

**Disproof** — Both readers share a number by accident, the first author never sees the later change, or one person's mark clears the other's view.

The changed-further variation is **the reading's case - shown to him**. D3954 expressly settles a put-back. The build also treats a further change as new.

### 15. A long move, a slow move, a swap and a different day

**Setup** — Hex, Friday draft, Board, P/D. Tally in SODB, the other two places empty. Saber marks.

**Action**

1. Move Tally from SODB to SQN PT and then to MASS DEBRIEF + BEER CALL.
2. Repeat by removing him, waiting more than two seconds, then adding him to the destination.
3. Repeat with an unrelated edit between departure and arrival.
4. Exchange two people between occupied places.
5. Move the person off Friday and add him to Tuesday.
6. Compare Item and Who in the window after each variation.

**EXPECTED** — A same-day move remains one, however many intermediate places it passed through. A swap is two. Different dates each have their own change. The line presentation can remain separate for a slow removal and addition. D109, D118, D170 and the changes-window move contract.

**Disproof** — The heading relies on how quickly the person was moved, a swap becomes one, or the weekly total pairs an unrelated departure and arrival on different days.

### 16. One edited input with a schedule row

**Setup** — Ranger, Inputs, then Saber, Board and Edit, P/D. File a Tuesday appointment at 09:00–10:00 and have it appear on the schedule. Prepare and clear.

**Action**

1. Ranger changes it to 10:00–11:00.
2. Saber checks its scheduled row, heading and history.
3. Repeat also changing its title, remarks and finish time in the same save.
4. Return every changed detail to its starting value before Saber marks.
5. Repeat with a mark between the edit and return.
6. Repeat on an issued day, and with a request filed onto the programme or Unavailable.
7. Check Ranger's own personal count.

**EXPECTED** — The appointment and its resulting schedule-row change count one. Returning it unseen leaves zero. Returning it after a mark is one. Ranger's own change is never new to him. D3956, D3466, D114, D178.

**Disproof** — The edited input and re-landed row become two, or the member receives his own news.

The multi-detail and request-and-filing comparisons are **the reading's case - shown to him**.

### 17. New shared input versus known shared input

**Setup** — Hex, Inputs, D/P. Friday draft. Use an Event with four eligible people.

**Action**

1. File it once with Blade, Tally, Reaper and Ranger.
2. Before Saber marks, change its time and people. Inspect.
3. In a separate run, have Saber mark the original filing first.
4. Remove Blade, add another eligible person and change the time and remarks.
5. Inspect before and after removing the newly added person again.
6. Delete the entire input. Repeat deleting it before the original filing was ever marked.

**EXPECTED** — D3956 and the build's widened reading give one for the unseen new filing with its people. Once known, one person out, one in and changed details give three. Deleting a wholly unseen new input leaves zero. D736 governs the individual people.

**Disproof** — A newly filed four-person input immediately counts four or five, known membership changes disappear beneath a single input count, or the deleted input leaves its old details behind.

**Both variations — the reading's case - shown to him.**

### 18. Move a person into or between inputs

**Setup** — Hex, Board and Inputs, P/D. Known Friday schedule seat containing Blade and two known shared inputs with room to add him.

**Action**

1. Take Blade off the seat and add him to the first existing input.
2. Repeat removing him from the first input and adding him to the second.
3. Repeat while also changing the destination input's time.
4. Repeat using a newly filed destination input.
5. Repeat making the second action on another day.
6. Compare each with a simple same-day seat-to-seat move.

**EXPECTED** — Under the build's reading of D109, the two existing same-day places pair as one move. A separate changed input detail adds another difference. A change on another day must not be paired across dates. For the new filing variation, **RECORD exactly what it says**.

**Disproof** — One direction pairs and the reverse does not, two unrelated people pair, or changing dates has no effect on the pairing.

**Both sides — the reading's case - shown to him.**

### 19. A new row and the words entered on it

**Setup** — Hex, Board, D/P. Empty Friday test area. Repeat on an issued day.

**Action**

1. Add a blank programme row. Inspect.
2. Type `HANDOVER TEST` and save. Inspect.
3. Enter start and finish times separately, then add Blade.
4. Compare with one structural + Line creating its formation and aircraft.
5. Compare the issued day's pending list after the same changes.
6. Remove the whole new row before Saber marks.

**EXPECTED** — Under the build's reading, the structural addition is one and independently typed cells count separately. One structural sentence creating several rows is still one. The unseen removed structure clears. D170, D3466 and the changes-window contract. For exact parity with pending, **RECORD exactly what it says**.

**Disproof** — A single structural addition counts its internal children separately, the newly entered cells cannot be explained from history, or deleting the row leaves a difference behind.

**Blank versus populated and draft versus pending — the reading's case - shown to him.**

### 20. Other input writers that may never reach the count

**Setup** — Ranger and Hex, Inputs list, calendar and Board, D/P. Individual new records on separate dates, prepared and marked before each edit.

**Action**

1. Change a time from 08:00 to 09:00 and back.
2. Change an all-day input's title, type, remarks, date range and till-date choice one at a time.
3. Change an Attach destination and a SANS Fly/OFT/AMT offer.
4. Replace a test medical attachment with a different harmless test document of the same count.
5. Change an OIL answer and the late mark.
6. Make a shared input, remove just the member's own part, then test deletion for everyone by the authorised filer.
7. Use the medical-overlap or return workflow where offered to split or shorten a record.
8. Repeat a filing from the calendar and the Board's + Add rather than the Inputs list.

**EXPECTED** — Each genuine changed input is represented, unchanged resaves add nothing, and a complete unseen restoration clears. Separate resulting inputs retain their own identities. D3956, D263, D736 and the Edit log contract.

**Disproof** — A saved change produces no history, selection of a different document is invisible because the number of documents stayed equal, or a resulting record is counted repeatedly through its own schedule row.

---

## Publication, signing and records

### 21. An unseen publication and what “looked at” means

**Setup** — Hex, prepared Friday draft, D/P. Have Saber mark the content and the valid sign-offs before publication. Ranger remains a separate reader.

**Action**

1. Hex publishes ORIG without further content edits.
2. Saber opens the week, leaves it and returns.
3. Open Friday's ⓘ, the issued document, All changes and New to you. Close without marking. Reload.
4. Explicitly mark Friday. Reload.
5. Repeat with one additional unseen assignment before publication.
6. Repeat with an amendment.

**EXPECTED** — Publication alone gives one to Saber. The build keeps it until Mark all as seen. With one other unseen standing change, the build gives two. Ranger's issued face still carries only the clock. D3957, D170, D3959 and the design's publication rule.

**Disproof** — Publication is invisible in the working view, opening a window silently marks it, or publishing erases a still-unseen content difference.

**Opening versus marking, and publication alone versus publication with preceding news — the reading's case - shown to him.**

### 22. Pending wins, with and without the gold dot

**Setup** — Newly issued Friday containing Blade. Saber marks ORIG. Hex, Board, P/D.

**Action**

1. Hex removes Blade.
2. Saber inspects Edit, Board, the View-only working copy and each ⓘ panel.
3. Press pending and inspect the proposed AL1.
4. Mark Friday via New to you. Inspect again while the removal still waits.
5. Hex restores Blade.
6. Repeat the removal and restoration unseen.
7. Repeat with two waiting edits and with Saber himself making the waiting change.

**EXPECTED** — `1 pending` with the personal dot before marking, without it afterwards. Pending stays one until the content is restored. Restoration after marking gives `1 new` and no pending. An unseen restoration gives zero. Day details says `1 unpublished edit` or the plural, with no separate gold dot under the build's reading. D338, D3501, D3466, D3960.

**Disproof** — Both pending and new appear together, marking changes the published comparison, a dot survives a complete unseen restoration, or Day details still says plain changes.

**Pending with and without news in Day details — the reading's case - shown to him.**

### 23. Sign, clear, invalidate and restore

**Setup** — Hex, Friday draft, Board and Edit, P/D. Empty valid sign-off boxes. Two tabs.

**Action**

1. Select Ranger for CUR CK. Saber marks. Hex clears the box.
2. Repeat signing and clearing unseen.
3. Sign all four. Observe the fourth signature and the status.
4. Have Saber mark. Change one actual schedule detail that invalidates the signatures.
5. Inspect the sign-off boxes, heading status and count. Undo the content edit and inspect again.
6. Where offered, clear all sign-offs together.
7. Try signing with a missing end time. Close the OIL question without proceeding, then repeat choosing Later.

**EXPECTED** — A known cleared sign-off is one. An unseen sign and clear is zero. A content edit invalidating a sign-off counts the content change, without an additional invented clear. Four valid signatures mean To publish, any invalid or missing signature means To sign while an amendment waits. Refused or abandoned actions add no signed line. D3466, D3495, D3497, D2294 and design §4.

**Disproof** — An invalid fourth signature leaves To publish, a refused signature creates history, or the content edit produces five new differences simply because four signatures became invalid.

### 24. Rename between two signatures

**Setup** — Hex selects Ranger for CUR CK on Friday. Saber marks it. D, then P.

**Action**

1. Using the authorised people/Quals controls, change Ranger's callsign to `RANGERX` on a separate preparation date where possible.
2. Before touching Friday, inspect its signature and history.
3. Hex clears that box and selects the same person under the new callsign.
4. Inspect Friday as Saber.
5. Repeat clearing and selecting the same person without any rename.
6. Repeat with a different person, then restore the original name.
7. Separately rename the author of an already marked change and check whether the author's personal seen position survives.

**EXPECTED** — The build compares the displayed signing callsign. Clearing and re-selecting without renaming returns to zero. With renaming it can give one. The person's own seen position must remain personal. For rename alone and the exact historical display, **RECORD exactly what it says**. D3466, D170 and the item's recorded reading.

**Disproof** — The no-rename control becomes new, a different person is silently treated as the same signer, or renaming resets personal history.

**Same person with and without a rename — the reading's case - shown to him.**

### 25. Withdrawal, reissue and loading an issued document

**Setup** — Hex, Friday, D/P. Prepare ORIG, then an AL1 with one change. Use the two-tab arrangement.

**Action**

1. Publish and Unpublish ORIG before Saber marks either. Repeat marking ORIG before withdrawal.
2. Repeat for AL1, verifying which version is now issued and which changes remain waiting.
3. Reissue the same AL number. Repeat with different content before reissue.
4. Where offered, Undo and Redo publication.
5. Separately start from a known ORIG. Change one assignment, then choose the original under the plans selector and confirm Discard edits & load.
6. Repeat with a member's independently edited input which should be retained.

**EXPECTED** — The issued version and pending comparison follow the actual surviving document. Publication consumes the working signatures. A known withdrawal differs from the known issued state. Protected member records survive the schedule load. D3957, D98, D863, D3466 and the publication contract. For an unseen publish/withdraw pair, same-name reissue and the personal effect of loading a whole version, **RECORD exactly what it says**.

**Disproof** — The amended record points at the wrong version, withdrawn content disappears, a loaded-back seat retains a stale personal tag, or publication replay resurrects four working signatures.

### 26. The actions deliberately left without a matching place

**Setup** — Hex, D/P. Separate disposable runs. Saber clears the starting state in each.

**Action**

1. Turn an OIL earning switch off and on again. Test day, individual item, person and ALL AVAIL where available.
2. Sort a changed-out-of-order day with Sort all. Compare a sectional sort and a manual nudge back.
3. Apply a saved day template, then apply a template restoring the original visible content.
4. Create an alternative plan, switch and switch back.
5. Change a Quals detail and change it back.
6. Make and reverse a permitted posting change.
7. Make and reverse a Leave War decision. Inspect any resulting input independently.
8. For each family, compare a manual return with Undo of the recorded action where available.

**EXPECTED** — The build intentionally treats each unplaced action as its own change until its step is undone. The clearest comparison is the untouched-looking OIL switch after two toggles giving `2 new`, against a change and its Undo giving zero. Design §§2–3 and the recorded Chat 372 reading. For each distinct family, **RECORD exactly what it says**.

**Disproof** — An Undo leaves its own action standing, an unrelated action cancels another, a simple no-effect save creates a false difference, or the heading claims a change for which there is no entry.

**Each manual return versus Undo — the reading's case - shown to him.** These are decisions for the owner, not automatic defect reports merely because the result is two.

---

## The independent renderers, doors and layout

### 27. A member's issued clock and the working-copy button

**Setup** — Ranger, View-only Sched, P/D. Newly issued Wednesday or Friday. Run with nothing waiting, unseen publication, pending changes and all changes marked. Repeat as Saber on View-only.

**Action**

1. Stay on the issued face. Press the grey clock.
2. Inspect the selected date and All changes. Open New to you and To go out.
3. Press a real assignment entry about an unpublished working change.
4. Inspect the explanation and the working copy reached.
5. Return to the issued face. Choose Working draft directly.
6. Press the working copy's pending or new button, and repeat when only its clock remains.
7. Inspect the full history including a newly created harmless medical-input change.

**EXPECTED** — The issued face always remains unnumbered. The clock is at the left on phone row two and before the desktop version tag. Heights are 73 and 42. A press opens that day's All changes. The working copy has its correct door, and no duplicate Working draft chip. A member can read the full history and has no editing powers. D3959, D3962, D3961, D171, D169, D211.

**Disproof** — Ranger must change versions before reaching history, sees a pending number on the issued face, lands on Week or the wrong tab, or can alter the schedule from the window.

### 28. All fixed heading positions, including the original phone growth fault

**Setup** — Saber, Edit and View-only, P/D. Prepare successive examples of an untouched day, touched quiet day, one new, double-digit new, issued quiet, pending, signed and unsigned.

**Action**

1. Photograph an untouched Friday.
2. Add one assignment and Undo. Photograph immediately, then after touching another row and after a reload.
3. As Hex create twelve independent standing differences for Saber.
4. Repeat with a full Wednesday heading, the actual Today heading and a busy day with its full sortie-count tag.
5. Publish through successive amendments with one small valid change each time, until the amendment line has ORIG through AL6 with AL7 waiting.
6. Compare the live draft, published quiet state, waiting amendment and invalidated signature.
7. Press every visible heading control at its centre and near its edges. Traverse with Tab on D.

**EXPECTED** — Edit heading 97 on P and 70 on D at the reference presentations. No extra line after the Undo. No control jumps to an improvised line. Only the amendment line may gain its second line. Today remains a word. View-only has no buttons line. D3493, D3494, D3495, D3497, D3498.

**Disproof** — The quiet published desktop header becomes shorter because Publish is absent, Publish drops on the phone, a selector or ⓘ overlaps its neighbour, or the fixed part grows with the amendment list.

### 29. Board order, including the fourth signature

**Setup** — Saber, Board, P/D. Prepared draft, published quiet day and working AL.

**Action**

1. Enter the Board from the week. Record the day bar and the entire day section.
2. Compare empty, news, pending, To sign and To publish states.
3. Press the fourth valid sign-off and compare the position of Publish before and after.
4. Invalidate a signature through an ordinary change.
5. On D, Tab through the controls in the section.
6. On P, use the weekday strip, open This day, Templates and OIL controls and return.
7. Open the Board's separate History control, close it and use the day-section door.

**EXPECTED** — P starts with what waits, selector and ⓘ, then version and Unpublish left with Publish right. D has version, selector, ⓘ, Unpublish, what waits and Publish in one line. Signed follows, then the amendment line, then boxes. No duplicate day line. Publish stays in its place when the fourth sign-off expands the section beneath it. D3496, D3498, D3497 and D171.

**Disproof** — Signing moves Publish down, a sign-off box remains above the amendment key, keyboard order follows the former layout, or either History door opens another date.

### 30. Amber, grey and solid gold across every surface

**Setup** — Hex creates a new assignment on a draft and a pending assignment on a newly issued day. Saber, P/D, Edit, Board and View-only working copy.

**Action**

1. Capture the new and pending chips together where possible.
2. Inspect the new chip in its normal, pressed and keyboard-focused appearances.
3. Open the window and inspect group NEW, entry dots and picker dots.
4. Inspect the admin's top clock and its number.
5. Mark the changes and inspect the remaining day clock.
6. Compare the appearance of both clocks. Open Day details before and after marking.

**EXPECTED** — Heading new and pending use the same amber words, faint tint and fine outline. Drawing colours are `#F2D699`, amber fill at 12% and edge at 40%. Window NEW, personal dot and the admin number retain their solid gold treatment. Quiet History is the grey clock only, without a word or number. D3964, D3502, D3960.

**Disproof** — Any one heading retains the solid orange new chip, the Board differs from the week, group NEW loses its solid treatment, a grey clock grows a label, or a marked panel retains an empty count line.

**Pending dot retained versus absent after marking — the reading's case - shown to him.**

### 31. Earlier version, saved plan and the next-week peek

**Setup** — Saber, P/D. Friday with ORIG and AL1 visibly different, a working change waiting for AL2, and a separate unpublished day with Plan A and Plan B.

**Action**

1. On Edit select ORIG without loading it. Inspect the header, Signed line, amendment key, changed puck and ⓘ.
2. Repeat on the Board. Use its standalone History control while looking back.
3. Return to live. Compare all personal and pending marks.
4. Create + Alt Plan. Make a new change in the live plan and look at the parked plan without switching.
5. Repeat from View-only where the saved-plan choice is offered.
6. Open the next-week peek containing an independently changed day. Enter that week, then return.
7. Finally switch plans deliberately and compare the results with merely looking.

**EXPECTED** — Previewed documents retain the correct version and their own record, without live OG or misleading personal news. The Board does not gain a second name line. The return restores the live presentation. D3496, D3498, D172, D1010 and the preview contract. For the exact height and any inert pending text in a look, **RECORD exactly what it says**.

**Disproof** — A preview advertises the live plan's new count, receives a live OG, borrows another week's count, falsely offers editing, or loses the user's way back.

The missing earlier-amendment shortcut already recorded under **SEL-JUMP** should be kept separate from any new defect in this work.

---

## History, persistence and the complete reader experience

### 32. Window entries and personal totals disagree for the right reason

**Setup** — Hex and Saber, P/D. Friday draft. Hex adds Blade, removes Blade, then adds Tally to another place before Saber marks.

**Action**

1. Saber compares the heading, top number and day-picker dot.
2. Open New to you, then All changes.
3. Switch Item → Who → Item. Fold the newest and oldest groups.
4. Mark all while a group is folded.
5. Inspect the same window, then close and reopen.
6. Repeat with only an unseen addition and its Undo.
7. Make two rows with identical names and rename one after changing it.
8. Make a move between items and compare its two Item appearances with Who.
9. For the sitting boundary, make a further change by the same author after a gap over 30 minutes in a retained browser session.

**EXPECTED** — The initial result is one standing difference and all three unseen entries. The returned pair alone has no heading number but keeps both entries. Folded entries are marked too. Same-named items stay separate, renamed items remain together, and Who groups the author by sitting. D3958, D3501, D345, D3462 and the changes-window contract.

**Disproof** — A returned pair disappears from the history, a folded entry survives marking, entry totals are forced down to the personal count, or the unmarked pair alone produces an admin badge.

### 33. Every line jump and both History-mode presentations

**Setup** — Saber, P/D. Create one changed seat, removed occupant, renamed and reordered row, accepted input, unaccepted input, hidden Personal Inputs section, note, timing detail, publication and deleted row.

**Action**

1. Open History and press each line from Item and Who.
2. For the seat, first replace the occupant. For the row, move it above another row.
3. File an input onto the programme, then move it to Unavailable and change its date.
4. Fold Personal Inputs and press its input entry.
5. On Board and week, separately try the area strip, in-times, traffic and wave-title entries where present.
6. Try a deleted row, publication and Quals or Leave War sentence with no schedule destination.
7. With the window open, hover a dot on D and tap it on P. Mark the change and try again. Close the window.
8. Repeat on View-only and an older Board look.

**EXPECTED** — A genuine jump finds the detail where it is now, taking account of the current date and folded sections. The phone window shrinks. The stationary bars do not cover the target. A sentence with no destination is not offered as a working button. Live edit and Board history dots remain available after marking while the window is open. View-only and document looks have no live detail-dot mode. D107, D167, D345, D733 and the input-jump contract.

**Disproof** — A line jumps by its former row number, lands on the wrong person, offers an impossible destination, demands that a member open the Board, or no longer exposes marked history.

The Board's in-times deserve a direct press because the implementation and the older contract description need checking against each other. **RECORD exactly what it says.**

### 34. Retarget, hide, stack and close the window

**Setup** — Saber, P/D. At least two changed dates and enough entries to scroll. One day with an ALL AVAIL control.

**Action**

1. Open Tuesday's day window. Choose Who and move it by its grip.
2. With it still open, press Friday's day door.
3. On Edit use the top clock to open Week. On the Board use its separate History toggle.
4. Open ALL AVAIL. Alternate which window is pressed last.
5. On D resize the changes window. Open a drawer, bubble and a confirmation in turn.
6. On P drag the panel upward, press Hide, open ALL AVAIL, press Show and press a history line. Repeat on View-only.
7. Change orientation across the phone-panel and wider schedule presentations. Include widths either side of 620 and 820 where practicable.
8. Press outside, scroll, press Escape, change week, change page and sign out in separate trials.

**EXPECTED** — One window follows the chosen day and tab. Desktop starts around 380 × 560 and can resize. Phone has the movable bottom panel and fixed slim bar. Its bar reports History on or Changes with entry counts as appropriate. Last pressed window comes forward below protected overlays. Outside presses and scrolling do not close it. Escape and the specified navigation changes do. D167, D339, D344, D345, D2112 and the floating-window contract.

**Disproof** — A second stale window opens, the date or total belongs to the previous day, the hidden bar follows the dragged position, ALL AVAIL covers Show, or History dots survive closing.

### 35. Saved place, personal cursor, access and week boundaries

**Setup** — Hex, Saber, Ranger, D/P. Newly created ordinary cancel, structural row, hidden warning and input changes. A new leave running Friday 17 July through Tuesday 21 July. Use a second permitted squadron and a newly granted account in separate runs.

**Action**

1. As Saber inspect the standing differences before reload. Mark just one date, leaving earlier and later unseen entries.
2. Reload. Sign out and back in. Change week and return.
3. Mark the spanning leave from one week, then inspect the other week.
4. Change squadron and return. Check that another person's mark never cleared Saber's view.
5. In a separate run, make all the changes before first opening as a seeded reader.
6. Grant access through Admin → Users to another eligible linked person only after those changes. Inspect All changes and New to you.
7. Change one of the earlier records again after the new account exists.
8. Repeat the unseen cancel/restore, add/delete and time-return pairs with a normal reload between the two actions. Check again after a second reload.

**EXPECTED** — Saved places and before/after values give the same personal answer across reload. Marks belong to the right person and squadron. A spanning leave marked on one week clears on the other. A newly admitted reader starts with no older news, while the seeded reader sees the standing changes since their own baseline. D170, D338(5), D3466, the Edit log contract and design §§2–4.

**Disproof** — A reload changes the answer without an edit, marking a later date silently clears earlier unrelated entries, one squadron borrows another's marks, or new access creates a backlog of earlier personal news.

For the history-retention boundary, extend a disposable run through ordinary saved edits until the retained history limit is crossed, then repeat a recent seen/unseen return. **RECORD exactly what it says** about an Undo whose earlier source entries are no longer retained. I would keep administrative clearing of all history out of the ordinary shared walk.

---

# 4. Open readings to put before the owner

These are the paired pictures I would select from the walk. Each pair should carry the caption **“the reading's case - shown to him”**.

| Reading | First picture | Second picture | What the build currently chooses |
|---|---|---|---|
| D3957, looked at | Published, history opened and closed | Same day explicitly marked | Only marking clears it |
| D3957, earlier changes | Publication alone | One new assignment followed by publication | One versus two |
| D3956, one input | Single appointment detail | Several details and the schedule row | One in either case |
| D3956, shared filing | Newly filed four-person input | Known input with one out, one in and other detail changes | One versus three |
| D109, moving into an input | Known seat to known input | Known input to another known input | One same-day move in each |
| Structural additions | Blank new row | Same new row with written details | Row and independently changed cells count separately |
| D3960, pending panel | Pending with personal news | Same pending after marking | Panel retains unpublished-edits wording, no personal dot |
| Signer identity | Clear and reselect the same person | Rename, clear and reselect the same person | Zero versus one by displayed callsign |
| Unplaced actions | Switch off and back manually | Switch off and Undo | Two versus zero |
| Other unplaced families | Reverse a Quals, posting, Leave War, sorting, template or plan action by hand | Undo its actual recorded step | Independent entries remain until undone |
| D3954, changed further | Another person removes your assignment | Another person replaces your assignment | Both new to you |
| D3955, overwritten place | Destination changed by someone else | You set that destination yourself | Its personal tag disappears |

## The four extra readings named in the brief

| Ruling | The agent's reading | Does the implementation follow it? |
|---|---|---|
| **D3964** | The owner's choice to change the heading count only also leaves the gold dot inside pending unchanged | **Yes in the source.** The heading colours change separately from the solid dot, window NEW and admin badge. Verify scenario 30 |
| **D3960** | Removing the quiet panel count also removes the hidden space formerly kept for it | **Yes in the panel construction.** The quiet count is omitted. Verify the actual rendered gap in scenario 30 |
| **D3957** | An unseen publication adds one without wiping out other unseen content changes made before it | **Yes in the calculation.** The publication has its own place and the calculation continues across it. Verify scenario 21 |
| **D3494** | “Day header” covers the fixed rows through Publish across the three schedule surfaces. “Standardise” originally asked for an opinion | **Substantially yes for live headings.** D3498 subsequently approved the standard. The separately drawn older-version Board look needs its own measurement in scenario 31 |

## Other words the build had to interpret

- **D3501, “one place”** — no adjacent clock when a count already shows. A touched quiet day gets the clock, an untouched day gets nothing. The clock opens All changes.
- **D3501 with D338, “published”** — the working copy follows the count priority, while the issued face remains unnumbered under D3959.
- **D3466, “last marked seen”** — the reader's own later edit also establishes what that reader knows about that place.
- **D3955, “not new”** — removes the personal tag on that place as well as its contribution to the number.
- **D3956, “one input”** — includes its filing and resulting schedule row. Membership on an already known shared input is separately counted.
- **D3498, “height”** — the signed record, amendment key and Board sign-off boxes are below the fixed heading. The fourth signature can enlarge the section below.
- **D3498, “one layout”** — the approved desktop Edit position differs from the earlier standard. View-only desktop retains pending on its amendment line.
- **D3496, “order”** — applies to desktop keyboard traversal as well as visual placement.
- **D3497, “To publish”** — depends on four currently valid signatures, not four names that were once selected.
- **D3958, “lines”** — counts the window's presented history entries, with its move grouping, independently of the standing personal differences.

---

# 5. Suspected missing or mismatched call sites

This section is for the host and builder. Paths are relative to `raptor-port/src`. These are the specific reasons for prioritising the earlier scenarios.

| Priority | Source location | Suspicion and exact proving action |
|---|---|---|
| **1** | `ui/board.ts:1111–1126`, `engine/rowids.ts:105`, `engine/keys.ts:48–77`, `engine/editlog.ts:351`, `ui/changesmodel.ts:652–692` | Day notes use positional keys. Deleting one can detach its typed history from the removed structure. Run **01**, adding `F17 HOLD`, deleting the note unseen, then reloading |
| **2** | `ui/board.ts:769–787` | An ordinary CX save records cancelled versus restored, with a fixed empty-to-CX pair. It does not preserve the previous reason as the compared value. Run **02**, mark WX, replace it with TECH, then Undo |
| **3** | `state/changelines.ts:686–735`, `ui/changesmodel.ts:597–610,700,734–740` | A single Undo can produce separate date-run sentences. The first replay may consume the whole step, leaving the second date without its own contribution. Run **03**, Tuesday to Friday, mark, Undo, mark only one affected day |
| **4** | `ui/board.ts:1054,1146–1158,1225,1264,1319–1340`, `engine/publish.ts:1351`, `engine/editlog.ts:531`, `state/changelines.ts:210–215` | Ordinary red-box and information-only actions appear to mark the edit without the paired values that write a history line. Input-backed rows have an explicit writer. Run **04** on matched ordinary and input-backed rows |
| **5** | `ui/interactions.ts:2195,2219`, `engine/slots.ts:335`, `ui/changesmodel.ts:618` | MAIN/SPARE and Flies on standby appear to share the same comparison key as Remarks. Run **05**, leaving only the standby switch different |
| **6** | `state/changelines.ts:772–785`, `ui/changesmodel.ts:649–666` | Mission role has its own formation-based place. The removed-row filter visibly covers structural and ordinary keyed places. The role case needs proving separately. Run **06** |
| **7** | `state/changelines.ts:174–184`, `ui/changesmodel.ts:702–731` | A single-person handover uses a different place from per-person membership changes. Run **07** through Blade → Tally → both → Blade |
| **8** | `ui/changesmodel.ts:702–731`, `engine/publish.ts` pending unit comparison | The personal count treats a person-key replacement as one without an obvious crowd exception at this point. Run **08** on SODB and duty extras against real individual seats |
| **9** | `state/changelines.ts:794–802` | A hidden warning's identity depends on its description. Run **10** with independently matching descriptions and a changed time |
| **10** | `ui/interactions.ts:1814–1851`, `ui/changesmodel.ts:649–652` | Loading an issued version can write a summary without reconstructing each changed schedule place. Run **25** by replacing a person and loading the original back unseen |
| **11** | `ui/board.ts:480`, `ui/html.ts:1900,2135–2155` | The older Board presentation returns before shared live controls are drawn. Edit's preview also has its own status treatment. Run **31** and compare the exact selector location, height, status, details and return gesture |
| **12** | `ui/html.ts:1947–1974`, `ui/scheduler/29-day-head-places.css:51–52,76–77` | View-only pending has two placements controlled by the responsive rules. Run **27–28**, press the visible button and check that the hidden equivalent cannot take focus, particularly after changing width |
| **13** | `ui/html.ts:442,506`, `ui/board.ts:480` | The member's issued selector and the admin's older-version look are distinct renderers. Run **27** and **31** independently. Do not infer the member's clock works from an admin preview |
| **14** | `state/changelines.ts:512–523` | Calendar notes have a separate sentence writer. Use Calendar → + Note → enter `CAL 17` → save → remove before marking. **RECORD exactly what it says** and distinguish that note from the Board's overall day note |
| **15** | `engine/editlog.ts:684`, `ui/changesmodel.ts:582–646,673–692` | Live callsign lookups and saved signing words have different purposes. Run **24** before and after a rename. Record the historical author display independently from the personal number |
| **16** | `ui/changesmodel.ts:582–646` | Publication and withdrawal are compared through issued-version labels. Run **25** where AL1 is withdrawn and reissued with altered content. Check the version record and content differences separately |

**The most important missing-writer distinction is between a saved visible change, a pending change and a recorded history change.** For every suspicious action, obtain all three observations. A day can visibly change and correctly become pending while still failing to tell the next scheduler who changed it.

---

# 6. Explicit negatives

I checked the following and found no separate defect scenario to invent for them.

- **A scheduler without admin rights.** D785 excludes that role. The comparison is two admins and a member.
- **A guest browsing schedules.** The waiting-for-access presentation supersedes guest schedule access. Its negative check is absence of schedule and History doors.
- **A member's top-bar clock.** D171 gives that door to admins on Edit Schedule. The member uses the day's own door.
- **A second History clock next to a live count.** D3501's chosen arrangement removes it.
- **A number on the member's issued face.** D3959 expressly requires the clock alone.
- **A duplicate Working draft chip.** D3961 removes it. The selector can still identify the working copy.
- **A matching number on the heading and New to you tab.** D3958 explicitly preserves the window's entry count.
- **Clearing history when a change is put back.** D3461 and D3462 preserve both history entries.
- **A personal OG on an empty seat, a text box or an issued document.** The personal puck mark requires a currently occupied changed draft place.
- **A personal count cleared by looking at a day.** The only implemented acknowledgement is Mark all as seen. The meaning of “looked at” belongs in the paired reading test.
- **A separate stored personal count or a new acknowledgement writer.** The design derives the count from retained history and the existing personal seen record.
- **Cross-device synchronisation before the database.** The relevant shared-world check uses one browser store.
- **A repair to old history rows lacking the new saved fields.** This brief excludes harm confined to old demo data. Every suspected loss above has a fresh-data route to test.
- **The old demo time-format discrepancy.** The job already attributes that case to existing demo values. The walk types new times.
- **The missing earlier-amendment shortcut as a new defect of this branch.** It is separately recorded under SEL-JUMP. Its interaction with the new clock still needs the walk.
- **Automatic failure for every unplaced action which counts twice after a manual reversal.** That treatment is explicitly an open reading. The paired evidence is needed before calling it wrong.
- **A requirement that the whole Board sign-off section stay the same height.** The approved fixed part and the sign-off boxes below it must be measured separately.
- **Destructive clearing of a shared world's history.** It is unnecessary to establish the ordinary new-data failures in this walk.

---

# 7. What I would require from the completed walk

For each failure, retain the smallest sequence that creates it, the acting person, the reader, the day, the browser size, and pictures showing the actual schedule before and after, the heading and the relevant history entries.

For a suspected counting failure, also retain the result after reload and after explicit marking. For a suspected missing writer, retain the visible changed object and its surviving state alongside the empty or incomplete history. For an alignment failure, retain the same crop before and after the state change.

I would treat **01–10, 21–25 and 27–31** as the first priority for independent browser evidence. The remaining cases establish whether the same underlying answer survives every reader, order and route into the window.

**Rulings: none this session.**

**Files changed: none. Walks or builds run: none. Excluded handoff block received: none.**