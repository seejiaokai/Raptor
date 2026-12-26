# Round 15's redesign: Astra's design, word for word (chat 517, 22 Dec 26)

The joined plan wins over it: `../plans/2026-12-22-lw-round15-redesign-plan.md`.

**Codex, based on GPT-6.** You requested extra thinking. I cannot independently verify the active thinking setting from this session. I did not write this code. I worked independently, using only the material in your folder.

## Independent redesign

**My main finding is that the last design put common names around decisions that were still being made in several places.** The keeper, the Escape checks and the history writer each had to guess something another part of the app already knew. That is why apparently successful fixes keep failing on another route.

I recommend four changes.

| Kind | One place that decides | Risk |
|---|---|---|
| 1. Escape and what is in front | One ordered list of open things, used by both the keyboard and the screen | High |
| 2. Was it really saved? | The writer of each record must account for every intended change before the command can succeed | High |
| 3. History | The history writer chooses the owner and follows the days through joins and splits | Medium–high |
| 4. Logout | The drag window gives permission to leave separately from actually closing | High, but small in size |

**Evidence labels throughout this report**

- **Ran** means I ran the supplied test against this copy.
- **Read** means I established it from the code, rulings, previous design or supplied reports. I distinguish the host's results from mine.
- **Proposed** means my design for the builder. I have not implemented or tested it.

## What I reproduced

**Ran.** Ten test files completed, containing 31 tests. Twenty-one failed and ten passed. Two of those failures were faulty test setups for the red list. They do not prove the app fault.

All test paths below start at `raptor-port/src/`.

| Test file | My result |
|---|---|
| `zz-host-o2/esc.test.tsx` | 8 failed, 2 passed. Includes the clean figure box, Move, Legend and grade list faults. One failure on the red-list setup. |
| `zz-host-a1/front.test.tsx` | Calendar behind the View focus failed. Saving the remark before Tracker Stay passed. |
| `zz-host-o2/tabs.test.tsx` | 1 failed, 3 passed. Escape saved the hidden draft and left the grade list open. |
| `zz-host-a2/test5.test.tsx` | Failed. Measuring the Events columns raised Events over OIL. |
| `zz-host-of/esc2.test.tsx` | Both failed. Move and the person's window both closed. The red-list setup failed. |
| `zz-host-o1/c.test.tsx` | All 3 failed. A lone refused bid, a mixed Refuse and a single run crossing the move. |
| `zz-host-a1/records.test.tsx` | All 3 failed. Auto-approve, the absorbed leave's history and the 21st file. |
| `zz-host-of/week.test.tsx` | Both earlier-week cases passed. Its assertion about the wording is conditional on a note being present. |
| `zz-host-f/logout-stay-nowhere.test.tsx` | Failed. The window and its remark were gone after Stay. |
| `zz-host-o2/past.test.tsx` | 1 failed, 2 passed. The Grant OIL reason disappeared. Reopening Calendar and saving a remark with somewhere to go passed. |

The shared checks lock refused `zz-host-f/away-bid-words.test.tsx` and `zz-host-o2/allavail.test.ts`. I moved on without retrying either. Several other checks waited automatically inside the test runner before they ran.

---

## 1. Escape and what is in front

**Rows 4, 9, 12, 13 and 14**

## Cause

**Read.** The previous design asks each window whether it should stand aside. It does not establish which thing will actually answer the key.

There are separate orders for Leave War windows, floating windows, things that hold the keyboard, and the Escape list. A few controls answer the key independently. Drawing the windows uses yet another test.

That allows all three failures.

- Two listeners both answer.
- Everybody stands aside and nobody answers.
- The right window answers while another is drawn in front of it.

**Ran.** The most revealing example is Calendar over Selected days with the keys in View. The first Escape saved `Private` and closed Selected days. Calendar stayed through the second Escape. The existing check that counts how many windows remain cannot distinguish that from the correct first result.

Another example is the clean figure box. The sheet yielded to Calendar, the box stopped the key, and Calendar never received it.

## Proposed shape

**One ordered list, one decision per Escape, one drawing order.**

Extend the existing service in `ui/sheetfocus.ts`. Use `ui/escape.ts` as the one place that receives Escape first.

Each participating thing supplies the following.

- Its identity for **this opening**.
- Its containing window, if any.
- Whether it is currently available on the visible page and tab.
- The actual window or control, including any detached parts of it.
- What answering Escape does.
- Whether it holds Tab, and whether it needs a cover behind it.
- Its opening order, changed only by opening or deliberately bringing it forward.

A Move can participate without being a conventional window. Its control for Escape is the active Move operation.

There is no need for a second general-purpose window system.

### The order

| Situation | What receives Escape |
|---|---|
| A question over a window | The question |
| A question or newer sheet over the bell | That question or sheet, then the bell on the next press |
| A list opened within or over a window | The list |
| Calendar opened after Selected days | Calendar, even with the keys in View |
| A person's window opened after Calendar | The person's window |
| Calendar deliberately brought forward again | Calendar |
| A figure being changed in the winning window | Its established revert action, where applicable |
| A clean figure box | No separate action. Its window follows the ordinary order |
| Move followed by Settings, Calendar or the squadron list | The newer thing |
| A person's window followed by Move | Move alone |
| Selected days behind Balances or Approvals | Selected days is absent from the Escape decision |

**Read.** D2112 and D4258 support this order. D641 still allows the user to work behind a non-blocking window. Clicking into an ordinary box does not automatically promote the entire page above a window.

Keep the established special handling of Timing, genuine schedule editors and the bell. A real editor with something to revert can own its action. The fact that the keys happen to be in an ordinary input or select is insufficient.

### One press

**Proposed.** For each genuine, non-repeated Escape:

1. Take a snapshot of the eligible entries in order.
2. Choose the one entry that owns this press.
3. Mark the key answered before invoking its action.
4. Invoke that action once.

If the action asks Discard, refuses to save, retains the window or opens another question, that press is finished.

There is no second search after the first action. There is no fallback to the window behind it if the first one stays open.

Keep the existing protection against a held Escape and input-method composition.

### Legend and the red list — my decision

**Join both to the common list.** I agree with o2 on the destination and with “of” on the defect in the present list.

**Read.** `escTop` currently removes an entry whenever its box cannot be found. The Leave War page can remain mounted while parts of it are hidden or temporarily absent. Registering Legend unchanged in that list would leave a route to losing its registration.

**Proposed.** Fix that lifetime rule first.

- Closing or destroying an opening removes its entry.
- A hidden tab makes its entries ineligible.
- A temporarily missing element cannot win Escape.
- Returning to the tab restores eligibility if the same opening still exists.
- A genuinely new opening gets a new position, even if React reuses the same element.

`StageBar` must register the actual displayed list. For the red list that includes checking that red days still exist.

I would reject the separate window-capture listener proposed by “of”. It could cure the immediate double-close while retaining another private answer to the question of which window is newer. The squadron list over Legend is already evidence against that arrangement.

### The eye must use the same order

**Read.** `Sheet.tsx` records the floating window turn once, but recalculates `over` whenever it draws. Finding any floating window can raise Events even when that floating window opened later.

The Legend and red-list drawing heights are also below some Leave War windows they are supposed to cover.

**Proposed.** The common list supplies the relative drawing positions of windows, covers and lists. Use a small set of bounded positions derived from the current order. Group each cover with its window.

An ordinary redraw, column measurement, state notification, focus change or callback replacement must never advance the order.

Pay particular attention to the holiday save that restores Events and opens OIL together. Record the intended opening sequence at that action. Restoring the parent must not acquire a newer opening than its newly opened OIL list because its layout work ran later.

When the foremost floating window closes, reveal the previous position of the remaining windows. Do not simulate a fresh press on the older floating window.

## Build order and protections

All steps below are **proposed**. The named existing checks are **read**, unless included in my results above.

| Step | Work | What must remain true | Cost |
|---|---|---|---|
| 1 | `ui/sheetfocus.ts` — extend `escCloses`, replace the separate decisions in `escTop`, `escListTop` and `escAbove` with one selection operation | Unmounting, reopening, hidden pages, focus restoration and nested questions still work. `ui/escwindows.test.tsx`, `ui/escabove.test.tsx`, `leavewar/ui/sheetfocus.test.tsx` | Medium |
| 2 | `ui/escape.ts`, `ui/topbits.tsx` — route Escape through the existing early handler. Make the bell a participant in the decision | Bell, Discard, Tracker questions, Timing, composition and repeated keys. `ui/bell-escape.test.tsx`, `ui/boardescape.test.tsx`, `ui/msq-escape-over-lw.test.tsx` | Medium |
| 3 | `ui/winorder.ts`, `ui/floatwin.ts`, `ui/FloatWindow.tsx` — make `forward`, `bringForward` and `gone` update that order. Remove the broad page-box veto from this route | Dragging, genuine presses, several floats, no artificial promotion on close. `ui/floatwindow.test.tsx`, `ui/escabove.test.tsx` | Medium |
| 4 | `leavewar/ui/Sheet.tsx`, `leavewar/LeaveWarPage.tsx` — register the opening and its owning tab. Retain `leaveRef` as the actual escape action. Remove the independent Escape listener and the remembered `under` element | The existing Discard and refused-close rules, behind-page editing, retained drafts, window counts and focus. `ui/msq-guard-discard-lw-grid.test.tsx`, `leavewar/ui/dragblocked.test.tsx` N17 | Medium |
| 5 | `Chrome.tsx` `StageBar`, `select.ts` `wireMove`, its two callers in `Matrix.tsx`, and `BalancesPage.tsx` `GradePick` and figure `key` | One stable entry throughout a Move, including event moves. Clean figures do not swallow Escape. Dirty figures still revert correctly. `leavewar/ui/balances.test.tsx`, `leavewar/ui/personwindow.test.tsx` | Medium |
| 6 | Connect the remaining overlapping controls, including `PersonWindow.tsx`, `GradesSheet.tsx`, `InputWindow.tsx`, `DocViewer.tsx`, question cards, date pickers and subsidiary menus | Their own cancellation, unsaved-work and focus rules survive. `ui/msq-sqnlist-escape-over-input.test.tsx`, `leavewar/ui/docviewer-sheet.test.tsx`, `ui/bell-escape.test.tsx` | Medium–large |
| 7 | `Sheet.tsx`, floating-window styling and the Leave War window and list styles — derive the visible order from the same positions | Opening either way, pressing again, measuring columns, resizing and reopening. `ui/msq-escape-over-lw.test.tsx`, `ui/floatwindow.test.tsx` | Medium |

**Important distinction.** Keep the existing record of mounted Leave War windows used by `state/guard.ts`. Logout and Discard need to find a retained draft behind another tab. Escape and drawing need only the eligible visible windows. Those are two uses of the same openings.

### Tab

**Read.** The existing `ui/msq-escape-over-lw.test.tsx` deliberately expects Tab from the page to enter Events, while Tab already in OIL stays there. D641 also protects work behind a floating window.

**Proposed.** Use the common order to decide whether a window may hold the keyboard. Preserve the existing rule for Tab from the page until the owner decides otherwise. Do not turn every floating window into a window that traps Tab.

For row 10, the builder's question must participate in this order and hold its own Tab. No wider change to that row is needed for my design.

## Failing checks first

**Ran or read as identified.**

1. Keep `zz-host-a1/front.test.tsx`, `zz-host-a2/test2.test.tsx`, `zz-host-o2/esc.test.tsx`, `zz-host-o2/esc2.test.tsx`, `zz-host-of/esc.test.tsx` and `zz-host-of/esc2.test.tsx`.
2. Correct the red-list *setup* in the cases that never display it. Use the working premise in a2's test. Require both the list and the underlying window to be present before the key.
3. Keep `zz-host-o2/tabs.test.tsx` and add the same case on Approvals without a grade list. Check that no invisible window closes or saves.
4. Keep `zz-host-a2/test5.test.tsx`, `zz-host-a2/test3.test.tsx`, `zz-host-of/second.test.tsx` and the redraw case in `zz-host-o2/esc2.test.tsx`.
5. Strengthen the existing Calendar test to check **which** window remains, the unsaved text, the stored remark and the next Escape.
6. Add both opening orders, reopening the same element, a hidden then restored Legend, genuine dirty versus clean figures, a three-window sequence and a close that refuses.
7. Check each sequence with the relevant window retaining its position through an unrelated redraw.

**Later browser proof required.** Inspect the actual pictures and which element receives a press where the windows overlap, on desktop and phone. Test Events after its column measurement, the screen cover and both lists. A class name in a unit test cannot establish the final drawing order.

### Preventing the next listener from slipping past

Add a source check that examines production keyboard registrations across Leave War and the shared window code.

It should inventory document and window keyboard listeners, React keyboard handlers, and local handlers passed through other functions. Use the TypeScript syntax tree. Include Escape comparisons through constants, common key helpers and numeric forms.

Every registration must either route through the common owner or appear in a short reviewed list with its precise other purpose. A newly introduced unclassified keyboard listener fails the check, even if its body hides the key comparison in another function.

Give that check its own failing examples, including an independent capture listener and a React handler that stops propagation. Combine it with the behavioural checks above. Source inspection alone cannot prove single delivery.

### Alternative considered

**Read and rejected.** Extend `escAbove`, add more exclusions to `keysInPageBox`, and give each remaining listener another early return.

That is the previous design's approach. It has no way to guarantee that somebody answers after all the exclusions, and it leaves the visible order independently calculated.

---

## 2. Was it really saved?

**Rows 15, 2 and 6, the file limit, Fable's Q1 and held bids**

## Cause

**Read.** The keeper knows whether a command was accepted and how many records reported changes. It cannot tell whether every intended record received every intended word.

`putList` can refuse. `setRequestWords` can ignore that refusal and inspect only the starting day. `setRemarksOn` converts the outcome into a count. `keep` treats a zero count as unchanged.

The same information loss occurs elsewhere.

- A true tick disappears when the draft is converted into ordinary saved fields.
- A file list is cut before the keeper can detect the loss.
- An approved leave gives a reason which the keeper replaces with a generic refusal.
- The proposed longer leave disappears during rollback before the window works out which week was damaged.

**Ran.** One bid run was reported as saved with `Private` on one day and `Trip` on the other. In the mixed Refuse, one bid actually became refused with `Private` while the other remained pending with `Trip`. The app then described the latter as having no bid.

Those are failures of the save contract itself.

## Proposed shape

**Keep the existing single-command arrangement. Change what a writer must prove to that command.**

There are three responsibilities.

| Owner | Decision |
|---|---|
| `leavewar/state/store.ts` and the existing Inputs writer | Which actual records are involved, whether the requested fields can be written, and whether they were written |
| `leavewar/ui/wordskeeper.ts` | Whether the entire press, including every intended change to words, may complete |
| `leavewar/ui/blockedwords.ts` | How to explain the specific refusal the writer supplied |

The keeper must receive a meaningful result for every intended destination. There are five distinct outcomes.

| Outcome | Meaning |
|---|---|
| No words supplied | Nothing to save |
| No destination | There genuinely is no applicable record |
| Already held | Every requested field is already correct |
| Written | Every requested field was written and verified |
| Refused | An intended record could not receive its change |

A mixture of written and already held succeeds. One refusal defeats the entire press under D4279.

The outward result may retain today's `none`, `nowhere`, `unchanged`, `saved` and `refused` names. The improvement is how those answers are established.

## A. Decide the complete bid run before changing it

**Proposed — high risk, medium change.**

In `leavewar/state/store.ts`, extract the run discovery currently inside `setRequestWords` into one shared operation.

For a real bid it records the person, war, day, record identity and original contents across the complete run. Continue to use the existing `reqRunKey` definition, including the state, remark, till and files.

Resolve all the runs affected by the press before changing the first one. Remove duplicate destinations.

That matters because writing a remark can make two formerly different neighbouring bids look alike. Looking for the next run after the first write could then expand it by accident.

Separate two questions currently mixed together by `wordsMayGoOn`.

1. Is this a bid to which this person's words apply?
2. Can this change actually be made to the entire bid?

A legitimate intended destination that cannot be written must remain visible to the second decision.

**Do not cure row 15 by adding `notThisWarsDay` to the filtering condition alone.** That would convert an existing but unwritable bid into an apparent empty day.

Keep the present access rules. A member gets no new rights over somebody else's bid. Preserve his ability to edit his own pending bid where the day is closed, and the established restrictions on a refused bid.

### The man who changes squadron

Suppose one bid runs from 15 to 17 July. His old squadron may change the 15th. His new squadron owns the 16th and 17th.

He selects only the 15th and types `Private`.

**My decision is to refuse the whole attempted change.** The bid's existing rule makes all three days one run for remarks. Selecting one day does not give authority to split it.

The same answer applies if he selects all three days, or selects one of the other two alone.

| Press | Result |
|---|---|
| ✕ or Escape | All three records retain their original words. The window stays, with `Private` available to copy. |
| Refuse or Approve | No day changes state or words. |
| Auto-approve affecting that held run | No replacement, new placement or approval from that press survives. |
| Repeat the same way out with unchanged words | Close without saving, subject to the existing protection against an accidental double press. |
| Change his words | The next exit tries again. |

The note must tell him that part of the bid belongs to another squadron from the relevant date, that the change could not be saved across the bid, and how to proceed.

This follows the whole-press requirement in your order. Splitting at the move date would introduce a separate change to the meaning of a bid run.

## B. Make the actual writer answer for every day

**Proposed — high risk, medium change.**

Retain `putList` as the low-level writer. Its existing removal-only exception is used elsewhere.

Add a checked operation behind `setRequestWords`.

1. Calculate the intended contents for each record.
2. Detect a genuine unchanged result before writing.
3. Check the entire run for known refusals before the first write.
4. Apply each necessary change by its original identity.
5. Require each `putList` to accept it.
6. Verify the resulting fields on every affected day while that bid still exists.
7. Raise a command refusal immediately on any discrepancy.

Keep the existing field limits and normalisation. Compare the intended saved representation, including field removal, with the stored result.

The precheck prevents ordinary partial writes. The actual write and verification protect against a refusal or changed record the precheck missed.

`setRemarksOn` should aggregate those checked answers. It may retain a numerical wrapper where existing callers require one. The keeper must consume the checked result.

**Read.** `gestureAnswer` already distinguishes a failed outer command. `gesture` returns its provisional output. A nested gesture also executes inside its parent's command.

**Proposed.** Use that distinction deliberately.

- Inside an existing command, a real failure must reach the command boundary as a refusal.
- Called independently, `setRequestWords` must continue to return `false` for a refused or unchanged write.
- Independent range and approval calls must return truthful failure results with zero committed changes when their command fails.
- No nested writer may catch the refusal and allow the parent to continue.

Keep the whole-run precheck even for callers operating before the normal command machinery is ready.

**Existing protections — read.** `leavewar/reqwords.test.ts`, `leavewar/state/placeapproved.test.ts`, `leavewar/state/warpress.test.ts`, `leavewar/m4decide.test.ts` and `leavewar/m4bell.test.ts`.

In particular, preserve the existing checks on open and closed days, member permissions and the difference between changed and unchanged records.

## C. Carry the tick as an instruction

**Proposed — medium risk, small change.**

This is the point where the last design was closest to being right.

**Read.** `SelectSheet.decide` passes the choice from `carried()`. `writeFill` passes `wordsOf(fillWords())`. `reqdraft.wordsOf` drops a true tick because true is normally the default.

That conversion destroys the difference between **he made no choice** and **he deliberately put the tick back on**.

Keep three possible instructions for this press.

| Instruction | Meaning when approving or joining |
|---|---|
| Absent | Retain the established inheritance behaviour |
| Off | The selected leave must have its date hidden |
| On | The selected leave must have its date shown |

Capture `carried()` once for the press. Use that same instruction in `writeFill`, `decide`, new placements, replacements and held bids.

Keep the compact saved format. A deliberate On can remove a stored false while still being carried to the approval operation as an explicit choice.

In `leavewar/sync.ts` `doorApprove`, resolve the effective tick once. Use it for the actual new leave, the comparison with neighbours and the final joined result.

Preserve the existing requirements that neighbouring records match in person, war, squadron, leave type, portion, remark and files. Preserve the rule against bridging two neighbours whose dates have different visibility.

**Ran.** In the failing Auto-approve case the unselected Sunday changed from hidden to shown. The wrong result came back after Redo and reload.

The required result for Sunday, Monday and Tuesday is **hidden, shown, shown**. Undo leaves Sunday hidden. Redo and reload restore that same three-day result.

**Existing protections — read.** `leavewar/state/placeapproved.test.ts` already checks both approval routes when the writer is actually handed `true`. Keep those tests. Add the real window path that loses it. Also retain `engine/tilldate.test.ts`, `ui/tilltick.test.tsx` and `leavewar/ui/dragwords.test.tsx`.

## D. Held bids and the 20-file limit

**Proposed — high risk, medium change.**

`placeApproved` must not have a private, less strict path for bids already standing.

**Read.** It identifies held bids, calls `writeMany`, then attempts to patch the held bids while ignoring `setRequestWords`' answer. The keeper's later inspection could come too late because approval removes those bids.

**Proposed.**

- Identify and plan the held runs before `writeMany`.
- Use the same checked writer for the held bids before handing them to `DOOR.approve`.
- A required failed change refuses the entire command.
- Verify the resulting approved leave or remaining pending bid, as appropriate.
- Retain the distinction between `written`, `placed` and `approved`. A merely held bid is not a new placement.

For files, introduce one operation that calculates the complete set of distinct file identities a change would leave on each bid or Leave War approval.

Use it in these places.

- `setCell`, including replacement and inherited files.
- `setRequestWords` and `setRemarksOn`.
- `placeApproved` for held bids.
- The keeper's approved-leave writes.
- `doorApprove` for a join.
- `doorDecideApproved` for putting an approval back as a bid.

If the resulting set would exceed 20, refuse before dropping or replacing any link. An existing file offered twice does not consume a second place.

A pre-existing oversized record must not be shortened as a side effect of editing its remark. Do not change the unrelated recovery reader or introduce a cap on ordinary Inputs filings.

**Ran.** The 21st-file case closed the window and saved the new remark on both bids while the full bid remained at 20 files. That is precisely the mixed result the new rule must prevent.

The grey note must say that the leave is full, give the limit and make clear that the press saved nothing. Preserve the picked file for correction or copying until the user actually discards it.

D3255 and `[DOC-ONE-BUTTON]` already cover the underlying limit. No new file control is needed.

**Existing protections — read.** `leavewar/reqwords.test.ts`, `leavewar/ui/bidwords.test.tsx`, `leavewar/state/placeapproved.test.ts`, `leavewar/ui/dragwords-keeper.test.tsx`.

## E. Retain the keeper, with stronger terms

**Proposed — high risk, medium change.**

Keep `wordskeeper.ts` `pressWithWords` and `saveWordsAlone`, and the existing `warPress` command boundary.

Preserve the order appropriate to the action.

| Action | Required order |
|---|---|
| Approve, Refuse, send back, Grant OIL and applicable filings | Check and apply the intended words before the action changes or consumes their records |
| Fill and Auto-approve | Plan existing destinations first. Carry words through placement and approval. Check the resulting destinations before completing |
| Delete | Apply the established deletion and save words only where an applicable destination remains |
| Close | Save the words alone |
| Begin Move | Finish the existing separate words save before starting Move |
| Posting | See the separate decision below |

There are two checks on success.

1. Did the requested action actually do something?
2. Did every required destination receive the intended words?

A legitimate, separately explained partial placement can still succeed. An inability to save required words on one of the applicable destinations cannot be treated as an ordinary skipped placement.

Only after the outer command succeeds may `SelectSheet.remember` update what the window regards as saved, or the file picker release its pending files.

On refusal, require the following together.

- No change to either store.
- No new Undo step, Changes line or bell notification.
- No decision or placement left behind.
- No partly updated run.
- No loss of the typed remark, tick or picked files.
- One accurate explanation.

Preserve the existing handling where Delete leaves nothing to edit and the final words command itself refuses. `dragblocked.test.tsx` expressly checks that case.

### Discard and the second press

**Read.** `wordsHaveHome` also feeds the calculation of what would be lost. A known but unwritable destination must not be treated as proof that the words are safe.

**Proposed.** Use the same destination assessment in the window's `count` and `lost` calculations. Count genuinely unsaved work once. Keep one-box, two-box, picked-file and restore behaviour under D3349 and D3613.

Keep the waiting-to-close decision separate from the currently displayed explanation. Record the opening, the way out and the revision of the words at the first refusal.

A new revision is created by editing a remark, changing the tick or changing the files, including editing and then changing back. An unsuccessful unrelated press does not create a new revision.

Consequently, Delete tapped once, a below-zero first tap, invalid Grant OIL amount or Nothing to decide must not silently turn the next identical exit into another save attempt.

This prevents `begin()` or replacing an amber explanation from accidentally cancelling the promise made by the grey note.

Rows 7 and 8 affect this design only in requiring a fresh opening identity on each new drag, including an identical selection.

**Existing protections — read.** `leavewar/ui/dragblocked.test.tsx` N7–N17, `dragpress.test.tsx`, `dragwords-keeper.test.tsx`, `ui/msq-guard-discard-undo-war.test.tsx` and `ui/msq-guard-discard-lw-grid.test.tsx`.

There is one existing expectation to reconcile explicitly. The Delete-once case currently expects the next exit to save. My reading of D4330 requires it to close unsaved when his words remain unchanged. The builder must record that reversal and its authority.

## F. Preserve the reason and the week before taking the change back

**Proposed — high risk, medium change.**

A refusal should carry the facts that caused it while those facts still exist.

### An approved leave's own reason

**Read.** `setLeaveRemarks` can return false after producing an amber explanation. `keep` then supplies a different, private refusal message. `blockedWords` only recognises certain matching warnings. This is Fable's Q1.

Give the approved-leave write a checked result containing its own refusal facts, or capture the warning for that particular write inside the existing scoped `hearing` operation.

Keep the association with the specific failed write. An earlier unrelated warning must never become the explanation.

Carry that result through the command refusal. Where the command machinery reduces an exception to its general reason and message, capture the structured facts inside the command before rethrowing them. Retain them only for the duration of that press.

Avoid a global last-error variable and avoid extracting a reason by parsing displayed sentences.

### A damaged week

**Read.** `state/store.ts` `runInputWrite` already has the original snapshot, the protected dates and the proposed Inputs contents before rollback. `protectedTouched` compares the protected projection. `lockedWeekNote()` in `engine/publish.ts` answers a broader question about unreadable weeks.

The blind spot is the proposed leave that extends beyond the dates in the drag.

**Proposed.** At the point where the existing protection refuses the write, determine which protected week or weeks actually caused that refusal.

- Compare the original and proposed protected contents by week, using the same date coverage and projection as the existing protection.
- Include additions, removals and extensions of a surviving leave.
- Include the protected schedule-day check where it applies.
- Record the affected Monday and `weekLockReason` before rollback.
- Give early refusals in `ui/inputedit.tsx` `protectedInput` the same treatment.
- Preserve the existing protection's decision and scope. This is additional evidence about a refused write.

Then let `SelectSheet.refusalText` draw the Leave War explanation from those facts. Remove its dependence on reconstructing the failed leave through `wordsDays` after rollback.

For the reported example the note must name **the week of 27 Jul**, explain that its saved copy could not be read, say that nothing was saved, and retain the instruction about reporting the problem.

Where more than one affected week is genuinely damaged, name the relevant weeks. Do not accidentally select an unrelated unreadable week elsewhere. Keep the separate older-format reason and the schedule's existing “this week's” wording.

**Ran.** The supplied earlier-week checks passed. **Read.** The host reproduced the later-week failure in `zz-host-a1/edge.test.tsx`. Those two directions need separate lasting tests.

**Existing protections — read.** `leavewar/ui/blockedwords.test.ts`, `state/quarantine-funnel.test.ts`, `engine/lockednote.test.ts` and the damaged-week checks in `leavewar/ui/dragblocked.test.tsx`.

## G. Every affected caller

**Read and proposed.** These are the callers I would require the builder to account for before changing the writer contract.

| Caller | Required treatment |
|---|---|
| `SelectSheet.tsx` | Use the complete checked result for every press and close, including the held-bid path. |
| `BidPicker.tsx` `onWords`, `heldSave`, `flushWords`, `closeKeeping` | Keep the existing boolean interface where convenient. A failed write retains its draft. Do not clear its pending save or mark files kept on failure. Avoid an unmount retry of an expressly discarded draft. |
| `BidPicker.tsx` placement routes | Handle refusal from `setCell`, `setCellRange` and `placeApproved` before recording successful placement or releasing files. |
| `ClosedNoteSheet.tsx` | Check the answer on an immediate edit and when collecting pending edits on close. Preserve the closed-day permission rules. |
| `DayList.tsx` `BidWords`, pending save and carry action | Propagate failed writes to the existing refusal handling. Do not report success or clear the draft merely because the callback ran. Keep D4243's unsettled close policy separate. |
| `ReqWords.tsx` `LeaveWords` | Preserve its existing success/refusal handling for approved leaves and file retention. |
| `setRemarksOn` | Keep its numerical compatibility result for existing independent uses and tests. The keeper consumes the stronger result underneath. |
| `writeMany`, `setCells`, `setCellRange` | Preserve ordinary date skips. A failed mandatory metadata change must defeat the enclosing command. |
| `setBidStates`, `setBidState`, `decideRequestById`, `decideRequests` and the approval and put-back callers | Keep their normal behaviour where no explicit tick is supplied. Preserve the decision counts, explanations and the existing batch and permission rules. |
| `putList` callers doing removal, clearing, restoration and other record changes | Retain their existing low-level contract. Do not change every false return into a thrown refusal globally. |

The existing unmount and flush paths are particularly easy to overlook. A writer fix that returns a more accurate false while the caller still closes and discards the draft leaves the original harm in place.

## H. Posting

**Read.** `finishPosting` already treats a successful posting and its later words save as separate operations. D350 gives a posting its own way back.

**My recommendation** is to preserve that separation. A refused posting must not save words. Once a posting has succeeded, a refused words save must tell him which posting succeeded, which words did not, and whether he can retry or should copy them. A later exit must never repeat the posting.

One Undo must continue to take back only the separately saved words.

For D4278, separate “this posting is due and unfinished” from “the automatic runner is allowed to run it right now”.

`postingWouldRun` currently combines those questions. A posting held for the last administrator or refused earlier in this session can therefore remain dim.

Use the existing `dayTurned` notification and posting clock to refresh the open form, including on return from sleep. Verify that the form actually redraws at midnight. Do not add another clock without first proving the existing one insufficient.

Keep the due choice lit under the literal D4278 rule. The actual posting operation must still enforce the last-administrator and other restrictions. No new button or permanent explanatory mark.

**Read.** The existing held-administrator case in `dragwords-keeper.test.tsx` expects the button to be disabled. That expectation conflicts with the literal due-and-unfinished reading. Preserve its protection against actually posting the administrator out. Obtain the owner's clarification on the button before reversing that part.

## Failing checks first for kind 2

| Fault | Supplied tests to retain |
|---|---|
| Refused and partly written bids | `zz-host-f/away-bid-words.test.tsx`, `zz-host-of/moved.test.ts`, `zz-host-o1/c.test.tsx`, S2 in `zz-host-o1/a.test.tsx` |
| Tick turned back on | `zz-host-a1/records.test.tsx`, `zz-host-a2/test1.test.tsx`, `zz-host-o2/words.test.tsx` T1 and T1b, `zz-host-of/till.test.tsx`, S1 in `zz-host-o1/a.test.tsx` |
| File limit | The file cases in those same files, including both a bid and an approved leave |
| Joined neighbour's damaged week | `zz-host-a1/edge.test.tsx` and `zz-host-of/week.test.tsx` |
| Existing successful behaviour | `zz-host-of/gone.test.ts`, `zz-host-o1/b.test.tsx` and the existing keeper, approval, refusal and Undo tests |

**Add these before building.**

1. A three-day run crossing the move, selecting just the first day, just the last and the whole run. Inject refusal at the first, middle and last actual write.
2. A held bid that cannot take words inside `placeApproved`, beside a new bid which otherwise succeeds.
3. A successful write that deliberately omits one requested field. The checked verification must catch it.
4. Two initially different adjacent runs that become alike after the first change.
5. Files at 19, 20 and 21, including a duplicate, replacement, join, put-back and an already oversized record.
6. A leave writer returning false with its own amber reason, another unrelated warning, and a refusal at the final command check.
7. A later damaged week reached only by the proposed join, plus an unrelated damaged week and an older-format week.
8. Every named exit after an intervening unsuccessful tap, after an actual edit, and after editing back.
9. Both posting buttons, midnight with the form open, a held posting and a previous failed attempt.

For each refusal compare both stores, their history, Undo availability, notifications, surviving draft and file links. For each success exercise Undo, Redo and reload.

### Alternative considered

**Read and rejected.** Add the moved-day check to `wordsMayGoOn` and make the keeper read back whatever it can find after the action.

That would improve some simple close cases. It cannot reliably inspect a held bid already consumed by approval, a replaced record, a discarded attachment, a joined leave's original identity or a week visible only during the proposed write.

The checked writer must do its part before those facts disappear. The keeper then decides the whole press.

---

## 3. Whose history, and what became of a joined leave

**Rows 1 and 5. The same design also covers the suspected row 16.**

## Cause

**Read.** The history writer confuses the first displayed participant with the owner of the input. It also relies on an input retaining the same identity through an operation that can absorb it or create another piece.

**Ran.** After bridging two approved leaves, the approval appeared in Changes but the absorbed leave's changed remark did not.

## Proposed correction

I agree with the readers on both principles.

### Step 1 — choose the owner at the history line

**Small change, medium risk.**

In `state/changelines.ts` `inputLines`, use `engine/inputs.ts` `inputUnitOf` whenever the line concerns the input as a whole.

- Use the resulting input for an ordinary change and the original input for deletion.
- For the ALL AVAIL placeholder being added, use the resulting input's owner.
- For that placeholder being removed, use the original input's owner.
- A line specifically concerning a real named participant retains that participant's own applicable squadron.

Keep `leadOf` for the existing display and subject purposes. `namedOf` and `inputUnitOf` already know how to distinguish a real participant from the placeholder.

Pass the chosen unit through `engine/editlog.ts` `logAction` to `push`. Preserve its permission checks and the existing recording of which squadron actually received the line. Undo and Redo must follow those recorded destinations.

I see no need to edit either engine file for this correction.

### Step 2 — follow the leave's days

**Medium change, medium–high risk.**

Extend the existing coverage work in `state/changelines.ts` `warInputLines`.

For records whose lives change during an approval, refusal or split, pair the original and resulting coverage by person, war, squadron, leave type, date and applicable half-day.

Use the committed before-and-after contents. Compare remarks, till visibility and file identities wherever the leave actually continues.

Produce one line for each genuine change over its affected days. Combine adjacent identical changes. Retain the surviving record's link and the relevant original identity where the history needs it.

Do not produce artificial deletion or creation lines for an absorbed piece. Do not repeat the ordinary same-record field lines. Preserve the established separate treatment of actual moves, approvals and days returned to bids.

This handles both directions of lost identity.

- **Join.** The later leave disappears, but its days and their changed words survive in the earlier record.
- **Split.** The later piece has a new identity, but its days previously held different words.

**Read.** `zz-host-o1/d.test.tsx` is the supplied, unconfirmed test for the second case. I would include it in this work because a repair limited to disappeared records leaves the inverse defect intact.

### Failing checks and protections

**Read, except the bridge I ran.**

Start with `zz-host-a1/unit.test.ts`, `zz-host-o2/allavail.test.ts` H1–H6, `zz-host-a2/test4.test.tsx`, `zz-host-a1/swap.test.ts`, `zz-host-a1/records.test.tsx`, `zz-host-a2/test1.test.tsx`, `zz-host-o1/a.test.tsx` S3–S4 and `zz-host-o1/d.test.tsx`.

Assert the exact squadron, dates, old and new words, number of lines, Undo and Redo. Include unchanged neighbours, different half-days, a leave wholly removed and an actual move.

Protect `state/changelines.test.ts`, `state/msq-allavail-oil-history.test.ts`, `state/multi-sqn-job2-elogundo.test.ts`, `state/multi-sqn-elogundo-long.test.ts` and `leavewar/changelines-lw.test.ts`.

The main remaining trap is matching two unrelated leaves just because they share a date. Restrict the matching to the affected leave coverage in the same command. Prefer an existing identity when it genuinely continues.

---

## 4. Logout

**Row 11**

## Cause

**Read.** The last design proves that the drag window accepted the save by making it close and observing that it disappeared.

That loses a one-box draft even when the user is still signed in and never agreed to discard it.

**Ran.** A remark over empty days disappeared. A Grant OIL reason disappeared too. A remark with a destination was saved successfully.

## Proposed correction

I agree with the two-call fix. The important addition is to carry the answer from the first call all the way to the final close.

### Step 1 — separate permission from closing

**Small change.**

In `SelectSheet.tsx`, separate the existing `closeKeeping` into:

- `tryLeaving` — try saving, wait on refusal, or accept the authorised second press.
- `finishLeaving` — close the already checked opening without another save.

The ordinary ✕, Escape and other relevant exits can use both in sequence.

Expose the first operation for Selected days through `Sheet.tsx` and `state/guard.ts` `WarSheet`. Keep the existing close operation for the other windows.

A successful decision belongs to this particular opening and draft. A replacement window or further edit invalidates it.

### Step 2 — preserve the order at Logout

**Small change, high consequence.**

`ui/logout.ts` `signOut` should follow this sequence.

1. Ask the existing single Discard question if required.
2. Keep editing stops everything.
3. Try the drag window's words while he is signed in, before putting any other form into closing mode.
4. If refused, stop. Preserve the Help report, other forms and Tracker edits. The next Logout goes through the usual question again.
5. If he actually chose Discard, close the forms covered by that decision, including the existing one-box forms. Close the checked drag window without trying it again.
6. If no Discard was asked, leave the retained drag window open while the Tracker asks.
7. Tracker Stay leaves that window and its remaining draft available. Successfully saved words remain saved.
8. If the Tracker lets him go, finish closing the checked window and the other sign-out windows, then continue the existing sign-out.

### Step 3 — close exactly once

**Small change.**

Carry the permission for the current Logout attempt through `ui/guard.ts` `closeNamedForm`, the relevant `closeWarAll` route and `state/guard.ts` `closeWarBidsOnSignOut`.

An accepted second Logout must **never retry the refused words** during final shutdown. An unmount callback must not retry them either.

If the Tracker says Stay, discard the temporary permission to finish this Logout. Retain the proper draft and saved-state information for the next interaction.

The new `flushSync` in `ui/logout.ts` is unnecessary. Remove its import and use there. The first call answers synchronously without needing the window to disappear. Leave the existing guarded closing machinery's own uses alone.

This also addresses Fable's Q3 by moving the trial of his words ahead of `closeAsADoor` and its forced departure from the focused box.

### Checks

**Ran.** `zz-host-f/logout-stay-nowhere.test.tsx`, `zz-host-o2/past.test.tsx`, the saving case in `zz-host-a1/front.test.tsx`.

**Read.** Also keep `zz-host-a1/past.test.tsx`, `zz-host-a2/test3.test.tsx`, `zz-host-of/second.test.tsx` and `zz-host-o1/e.test.tsx`.

Protect `ui/msq-guard-logout.test.tsx`, especially D4331, the phone menu, the Help report and the actual Discard followed by Stay. Also protect `ui/logout.test.ts`, `ui/logout-matrix.test.tsx` and `ui/logout-cells.test.ts`.

Add a count of actual save attempts to the refused first Logout, authorised second Logout and Tracker-go case. The count must remain one. Include an invalid focused box on a phone-style press.

**D4182 qualification.** The supplied code disables this sign-out route in the Microsoft build. I would make the two-call separation as part of correcting the existing D4331 implementation, as your order requests. I would add no separate web-only sign-out machinery, cover change, reload fix or Microsoft sign-in experiment. D4183's accepted first-tap behaviour stays untouched.

---

## Overall build order

| Order | Package | Can go separately? | Risk |
|---|---|---|---|
| 1 | Preserve the supplied failures and add the missing cases above | Yes, as checks | Low |
| 2 | History ownership for ALL AVAIL | Yes | Medium |
| 3 | History through joins and splits | Yes | Medium–high |
| 4 | Explicit till instruction through both approval routes | Yes, provided the later checked writer retains it | Medium |
| 5 | Full-run discovery, checked writers, held bids and complete file accounting | Build together | High |
| 6 | Keeper integration, reason and week evidence, other callers, second-press handling | Complete with step 5 before shipping | High |
| 7 | Logout's two calls and reuse of the accepted answer | After the keeper contract is settled | High |
| 8 | Common Escape order, participating controls, visible positions and source check | Independent of the store work. Finish the whole Escape conversion before shipping | High |

Steps 2–3 can proceed independently of Escape. The Escape service can be built independently of the keeper. Both must use the builder's new selection-opening identity for rows 7 and 8.

I would keep the history and Escape work separately reviewable. The save and Logout changes need an additional combined review because they meet at the point where losing a draft becomes possible.

## Overlap with the other chat

**Read and proposed.**

| File | Required overlap |
|---|---|
| `leavewar/sync.ts` | **Yes.** `doorApprove`, `doorDecideApproved`, and the posting due check if included. Coordinate with the other chat. Leave `doorFile`'s ending, `askFiledOil`, and the OIL and holiday readers to it. |
| `ui/inputedit.tsx` | **Likely.** The precise refusal information from `setLeaveRemarks` and `protectedInput`. Coordinate that small interface. |
| `leavewar/ui/FlyEdit.tsx` | **Yes for Escape integration** if its independent keypad capture remains. Agree the keyboard ownership change before either implementation lands. |
| `engine/inputs.ts` | Read its existing owner functions. No edit required by my design. |
| `engine/publish.ts` | Reuse the existing schedule wording and reason helpers. No edit required if the affected-week facts are captured at the write. |
| `engine/oil.ts` | No change required by my design. |

## Questions for the owner

I would put only these points to him. The main repairs do not depend on waiting for all the answers.

1. **If a posting succeeds but the remark cannot be saved, should the posting stand?**  
   I recommend keeping the posting, keeping the remark available to copy or retry, and telling him plainly which succeeded. A posting already has its own way back.

2. **If a posting is due but cannot run because he is the last administrator, should the button still be lit?**  
   I recommend lit, with the existing explanation and protection. That follows the wording of D4278. The current test expects it dim.

3. **If one of his own refused bids is on a closed day, should trying to change its remark stop the whole selection?**  
   I recommend yes when that bid is an intended destination. His permission to change the bid remains exactly as today. The other days should not silently receive a remark it could not take.

4. **When an input moves entirely from one squadron to another, should both see what happened?**  
   I recommend that the old squadron see it leave and the new squadron see it arrive, subject to their existing visibility rights. That is a separate decision from ALL AVAIL being beside a named man. Do not broaden history access as part of row 1.

5. **When the keys are on the page and OIL is above Events, where should Tab go?**  
   I recommend OIL, because it is visibly in front. The present test expressly sends Tab into Events from the page, so preserve that expectation until he chooses.

For the other open readings, my recommendation is to apply D4330 consistently to every named way out, and to treat remarks, tick and files together under D4240. Keep the existing warning-only treatment for exits such as a squadron change that D4276 does not name. Do not add a new question or control.

---

## Closing assessment

The strongest protection against another recurrence is to insist that the builder demonstrate three things.

- The thing visibly in front is the one that answers Escape, and only one answers.
- A successful save accounts for every intended record and every intended field.
- A discarded draft can be traced to an actual decision to discard it.

The previous checks allowed weaker substitutes for all three.

**Changes made:** None. No trial edits, new test files, document changes, commits or pushes.

**Rulings:** No new owner ruling made or recorded during this review. The recommendations and open readings above are mine.

**Test guard:** No existing test changed and no resulting change flags. The live trial count was unavailable in this isolated copy. I identified the existing Delete-once, held-posting and Tab expectations that require explicit treatment before any reversal.

**Walk:** None, as ordered.

**Not checked:** Real browser drawing, hit testing, phone behaviour, physical keyboard behaviour, the full suite, build, database behaviour, the other designer's work or the other chat's current changes. I did not independently run the later-week failure, the suspected split-history case, the affected caller tests or the two files refused by the shared lock. The proposed redesign remains unbuilt and unverified.