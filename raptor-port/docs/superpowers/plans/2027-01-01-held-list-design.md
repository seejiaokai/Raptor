# Discard during a press — redesign

Chat 723 · Extra thinking · Design only. I read the exported copy at `change`, including all seven supplied test files. The export withholds the current handoff blocks and part of the backlog. Its preparation time was unavailable.

**Use two independent lists.** One records contacts still down. The other records gestures that can be abandoned. A click’s history establishes neither. Losing the window ends both lists. Returning never resumes a gesture.

## 1. What is down now

Add `ui/holds.ts`. One installation, before the existing press guards, using window capture. No rendering, polling, expiry timer or length limit.

Each contact has its device kind, pointer ID, unique down number, original target, current button mask and a reference to its originating press. Retain it independently of the sixteen-place history.

| Event | Action |
|---|---|
| Pointer down | Reconcile an abandoned previous contact of that kind, then record this one. A fresh primary touch starts a new hand. A second finger adds a contact. |
| Mouse or pen move | Reconcile that pointer against `buttons`, including button changes reported as moves. A positive mask establishes a hold even when its down was missed. Zero ends it. |
| Pointer up | Remove the released button and reconcile the remaining mask. Remove an empty contact. |
| Pointer cancel | End just that contact, subject to the calendar and native-drag exceptions below. |
| Window blur, page hidden or `pagehide` | Synchronously abandon every gesture and empty the contacts. Listen for window blur itself, never a field losing focus. |

Use the standard button bits, including left 1, right 2, middle 4, back 8, forward 16 and pen eraser 32. A down always establishes its named button. A touch remains down until its own end, regardless of a move’s button mask. Pen hover cannot release a mouse.

A fresh mouse down replaces a missed preceding mouse release. A new secondary finger never retires a primary finger. Keep different device kinds independent.

**Browser-owned interactions.** Exclude presses originating in native choice lists, including their options. Remember that exclusion through their pointer sequence. A context menu can appear before release. A prevented menu, keyboard menu or right-button menu cannot clear an unrelated hold. Reconcile a reported release, including a mouse context-menu event reporting the initiating button up. Otherwise use the ordinary recovery events.

The app prevents real native drag starts today. A prevented start changes nothing. For an accepted native drag, transfer the initiating hold to a separate drag entry. Its intervening pointer cancellation does not finish it. Drop, drag end, window loss or convincing evidence of a missed end clears it. Listen on the drag source too, in case it leaves the document.

**Detached targets.** Keep lightweight end listeners on each original target until its contact ends, even if its component disappears. Deduplicate events heard there and on the window.

Share the calendar’s decision about an apparent cancellation. A finger’s stray pointer cancellation during a month replacement leaves its contact and gesture alive. Its actual pointer up, matching touch end or touch cancellation ends both. Bind touch identifiers at touch start using the originating target and contact. Search `changedTouches` for that identifier. Pointer IDs and touch identifiers need not agree. Allow the sole unambiguous target match where no start was received. A pen needs no touch twin.

**The raising press.** Only a down currently being dispatched may exempt its own contact and initiating button. Identify it by the actual event, its dispatch phase and its down number. Clear that eligibility on intervening input. Never infer it from `pressNow()` surviving until a timer runs.

An ordinary up or click has already released its button. Preserve the existing missed-up case by accepting an original pointer-generated click as release evidence only for its matching, still-live down number and released button. Use the existing click attribution. Never clear a newer down, another button, or a contact from a keyboard click or forwarded copy. Where attribution is ambiguous, retain the hold until stronger evidence arrives.

At the instant `askDiscard` would raise a card, check **every** remaining contact, older and newer alike. A key, delayed Undo or completed save has no exemption.

If blocked, immediately return `Promise.resolve(false)`. Do this before replacing an existing question, preparing its position, notifying, moving focus or scrolling. Queue nothing. Preserve `null` for callers that have nothing at risk. Only an affirmative answer authorises their continuation.

## 2. One way to abandon a carry

Add a small gesture registry alongside the contacts. A registration takes the originating contact, initiating button and an idempotent cancellation callback. It returns an ownership check and disposer.

Register **when the gesture starts waiting**, before its movement threshold or long-press timer. Join `sheetfocus.ts escHeld` only when that gesture joins Escape today. Have `escHeld` use the same cancellation callback, retaining its existing Escape ordering.

Window loss cancels a snapshot of **all** registrations, including pending ones and gestures between clicks. An inferred missing release cancels just the gestures belonging to the lost contact or button, before their move handlers run.

Normal matching releases still reach their existing handlers. Retire any unfinished registration after release dispatch, before another input can use it. Cancellation, completion and unmount remove both registrations, timers, capture, listeners, scrolling, ghosts and temporary marks. Check ownership in moves, releases, cancellations and delayed callbacks.

Never simulate Escape or a release. They can close a form or commit a drop. Suppress the abandoned gesture’s own trailing click through the existing press-refusal facility where necessary. Never install a blanket next-click eater on window loss.

### Complete carry inventory

Paths below are relative to `src`.

| File | On interruption |
|---|---|
| `ui/caldrag.ts` | Clear waiting and armed calendar bars and notes through `clearGesture`. Stop month turning. |
| `ui/calpick.ts` | Drop the Inputs or SANS date gesture and clear any painted range. |
| `ui/caldays.ts` | Share the detached-target and touch-end handling above. |
| `ui/InputsCal.tsx` | Section reorder uses `end(false)`. Register person movement before six pixels and use `done(null)`. |
| `ui/drag.ts` | Clear pending and armed schedule pucks, native drag state and week stepping through `dropDragInHand`. |
| `ui/rowdrag.ts` | Clear rows, waves and sections. Preserve the existing collective Escape cancellation. |
| `ui/QualsPage.tsx` | Cancel the column drag. |
| `leavewar/ui/GradesSheet.tsx`, `Matrix.tsx` | Use `end(false)` for grades, people, counters, groups and priority lists, including grips supplied by `CountRows.tsx` and `SettingsSheet.tsx`. |
| `leavewar/ui/OpenDatesSheet.tsx` | Clear the hold timer, sweep and outstanding window release listener. Prevent its abandoned click toggling a month. |
| `leavewar/ui/select.ts` | Tear down and clear paint for roster, event, Required and OIL row selections (`OilTracker.tsx`). Clear finger bookkeeping. Cancel both `wireMove` previews through their existing `Matrix.tsx` callbacks, including between clicks. |
| `tracker/components/Modals.jsx` | Cancel waiting and active reorder through existing stop and `end(false)` paths. |
| `tracker/app/core.js` | Use `cancelGestures` for balls, groups, selection rectangle and all four line handles. Restore layout, syllabus, dirty state and both history stacks. Clear deferred first-finger work without saving, stop pan and pinch tracking, abandon an unfinished line with `finishLine(false)`, repaint. |

Also cover the followers outside Escape’s list.

- `ui/floatwin.ts` covers `AvailWindow.tsx`, `ChangesWindow.tsx` and `FloatWindow.tsx`. Restore pre-drag placement. Cover the latter’s separate phone pull too. Restore `leavewar/ui/Sheet.tsx` title offsets and stop its scrim pan.
- `ui/board.ts` restores both splitter dimensions without remembering the interrupted width. Stop day scrubbing. `tracker/App.jsx` restores its divider.
- `ui/PeoplePick.tsx` stops the sweep and edge scroll. My reading is that faces already picked remain draft choices, since each takes effect immediately.
- `ui/DateCal.tsx`, `pan.ts`, `sideswipe.ts`, `pinchzoom.ts` and `tracker/components/SidePanel.jsx` end outstanding tracking or hold timers. Preserve completed scrolling and zooming. `state/idle.ts` observes activity only. Native sliders have no app-owned carry.

## 3. Build order and tests that must fail first

1. **Preserve the supplied reproductions.** Establish these eight failures against `change`, retaining their passing controls.

   1. Left down → right down → left released and clicked → key. Mask remains 2. Cancel the left gesture. Right movement cannot move the note or remove its person. Final release permits a fresh key.
   2. Hold → switch away → return → move reporting 1 → Escape. Old gesture gone, card refused. A return by keyboard alone permits the question. Subsequent movement cannot revive the drag.
   3. Hold → sixteen other taps → Escape. Original contact survives. Its legitimate subsequent drop still works.
   4. Tap cross → hold again → first click arrives. New contact blocks it. Both lifted permits it. Repeat with deferred Undo.
   5. Carry over month edge → replacement → stray cancellation → detached touch end. Exactly one finish. Escape works immediately.
   6. Hold or drag → release elsewhere → free mouse movement → next click. No ghost, movement, removal or history entry.
   7. Dirty form → held menu line → Enter. Refusal leaves visible keyboard focus.
   8. Dirty All events row → scroll away → hold → Escape. No scroll until a permitted retry.

2. **Add the registry and gate.** In `presses.ts` supply the down identity and existing click result. Remove `over`, `gone`, `moved`, `still`, their listeners and `heldBefore`. Reset the new lists in test cleanup. Replace the check in `discard.ts`. Leave click matching, retention and the shield intact.

3. **Connect the carry inventory above**, starting with `sheetfocus.ts` and the calendars. Remove duplicate window-loss handling from `drag.ts` and Tracker reorder. Update `escape-rollcall.test.ts` to enforce coverage.

4. **Fix the two callers.** In `Drawer.tsx` reuse `closeToOpener` wherever refusal closes the menu, including Logout’s callback and the squadron path expecting a Tracker question. A plain squadron pick keeps the drawer open and focuses its picker. Never steal focus from a standing question. Remove `SaEdit`’s preliminary scroll in `ShowAllPanel.jsx`. In `ui/trackerdiscard.ts`, prepare the unanchored All events row only after risk and hold checks, before `standIn` measures it. Give `askDiscard` an optional lazy position preparer.

5. **Add regression tests for every carry family**, pending and armed, switching away then returning, moving, releasing and clicking. Assert unchanged saved records, drafts and history, then prove a fresh drag works. Correct omitted button masks in old drag fixtures without weakening expectations.

Also test long stationary holds, independent devices, two fingers, capture loss, native menus, prevented drag starts, Escape cancelling an armed carry, subsequent Escape working, refusal preserving an existing card, and every caller receiving false without continuing. Retain the shield, foreground-question and second-finger placement tests unchanged.

**Limit.** Without a browser event, nobody can distinguish a button still held elsewhere from one released there, or reliably identify every delayed click with a reused identifier. No timeout resolves that safely. Browser-specific menu and detached-touch sequences remain verification risks.

Rulings: D4980, D4942, D1581, D3288, D3292 and D4856 applied. The 1 January window-switch choice governs interruption. Fresh Opus checks this design before implementation.

Not checked: No execution, browser, installation, edits or independent review, as ordered. The supplied tests establish the reported sequences. Additional failure cases above are predictions.

FIND 1 | TODAY | 142 admin ; Inputs calendar ; hold note, press right, release left, Escape, move, release right | D4980: breaks it  
FIND 2 | TODAY | 142 admin ; Inputs calendar ; hold note, switch away and back, move held, Escape, drop | D4980: breaks it  
FIND 3 | TODAY | 142 admin ; Inputs settings ; hold, make sixteen other taps, Escape | D4980: breaks it  
FIND 4 | TODAY | 142 admin ; Inputs settings ; tap cross and immediately hold it again | D4980: breaks it  
FIND 5 | TODAY | 142 admin ; Inputs calendar ; carry note across month, lift, Escape | D4980: breaks it  
FIND 6 | TODAY | 142 admin ; Inputs calendar ; carry note or person, release outside, return and click  
FIND 7 | TODAY | 142 admin ; Add a person ; change two boxes, open menu, hold Logout, view or squadron line, Enter  
FIND 8 | TODAY | 142 admin ; Tracker All events ; edit two boxes, scroll away, hold, Escape
---
Chat 723's note: the fresh Astra's design for his D4981, unaltered above. A fresh Opus wrote first how any cure could fail (`D:/raptor-work/723/report-fail81.md`) and judges this; its verdict and amendments are added here before anything is built. Filed from [FIRST-ADMIN-WALK-LEADS] (45).

## The checker's verdict (a fresh Opus, 1 Jan 27), unaltered

**ACCEPT WITH** the seven amendments below. I read the design and the code and ran nothing.

**AMENDMENTS**
1. **Move button.** Strike "Cancel both `wireMove` previews… including between clicks". D4981's reading: a record picked up with Move "is no drag and goes on". As designed, Move → Alt+Tab → back loses the pick-up. Cancel only a press-and-drag under way inside it (`dragOff`'s gesture) and keep the move.
2. **Half-drawn Tracker line.** Strike `finishLine(false)`. The line is made by two separate clicks (`core.js` 4297–4317), so nothing is held between them.
3. **Tracker finger saves.** "Clear deferred first-finger work without saving" loses finished work. With a finger, Delete, Merge and a finished line act at the touch and wait for the lift to save (`saveLayout`, 1579). With no drag live, `cancelGestures` drops that save and restores nothing, so the change shows on screen but is unsaved. Use `cancelGestures` only when a gesture is live, otherwise `releaseFirstFinger()`.
4. **Windows and edges.** Strike the restoring in `floatwin.ts`, `FloatWindow.tsx`, `Sheet.tsx`, both `board.ts` splitters and `tracker/App.jsx`. D4981's readings leave a window where it stands and a resized edge as it is. Stop the following and end as at a let-go. Only if he answers the open question the other way do windows go back.
5. **Order of hearing.** `holds.ts` hears a down before `presses.ts` has recorded it, so "a reference to its originating press" is empty then. Keep the down event and look the press up later with `pressOf`. `presses.ts` must pass on the click it has matched.
6. **The raiser.** Count the `mousedown` the browser makes of that same down as the raising press too. Today `pressNow()` covers it; "a down currently being dispatched" alone does not, and a control acting there would be refused by its own press. I found no such control that asks today.
7. **State the limit.** After a real cancel (a scroll), a finger still on the glass no longer counts as held. Nothing is carried then, but the card can come, so he must be told.

**MY 20 LINES**

| Line | Judgement |
|---|---|
| 1 not yet lifted | HANDLED, §2 "when the gesture starts waiting" |
| 2 made-up cancel | HANDLED, "never simulate", and a callback for each file |
| 3 two buttons | HANDLED, §1 mask and moves |
| 4 left let go, right down | HANDLED, §2 and test 1 |
| 5 keyboard-only return | HANDLED, side named in test 2 |
| 6 finger taken by scroll | NOT HANDLED, amendment 7 |
| 7 detached target | HANDLED, §1 |
| 8 refusal as "no" | HANDLED, §1, `null` kept, callers tested |
| 9 nothing in hand | HANDLED but for amendments 1–3 |
| 10 wrong blur | HANDLED, §1 table |
| 11 iPhone switch | HANDLED, hidden and `pagehide` |
| 12 late let-go | HANDLED, §2, by press number. "Where necessary" must mean every abandoned press whose click could act |
| 13 eater left standing | HANDLED, §2 |
| 14 carry restarting | HANDLED, ownership check, test 2 |
| 15 who raises | HANDLED with amendments 5 and 6 |
| 16 swallowed lifts | HANDLED, next move reading zero, or a fresh down |
| 17 pointers apart | HANDLED, §1. App-made cancels are not named, but come after the lift is counted |
| 18 another pointer's lift | HANDLED, ownership in releases |
| 19 small ones | HANDLED, §3 step 4 |
| 20 real browser | NOT HANDLED as a build step, only "verification risks". The walk must press two buttons, Alt+Tab and a scrollbar |

**FILES**
- **Covered:** every carry and bar I named, and `caldays.ts`. `edgescroll`, `edgeTurn` and `followEdge` are covered through their owners.
- **Rightly left:** `DisplayPanel.tsx` (the browser's own slider). Also `BidBits.tsx`, `EventSheet.tsx`, `SettingsSheet.tsx`'s palette and `topbits.tsx`: on reading, they watch a press and carry nothing. I was wrong to list them as hold timers.
- **Missing:** none found.

**MORE THAN NEEDED**
- The separate entry for an accepted native drag: `drag.ts` refuses every real one, so leave it out.
- The rest is large but each part answers a listed fault.

**ORDINARY USE**
- Beyond amendments 1–3 and 6 I found nothing broken.
- One new dependence: a drag now ends if a browser reports no button on a move. The Tracker's reorder and the day strip already rely on this.

**NOT CHECKED:** browser behaviour, every caller of the question, and the design's own FIND lines.

FIND 1 | NOT THE APP | report-design81.md §2, the Move pick-up and the half-drawn line cancelled at a switch | D4981: breaks it
FIND 2 | NOT THE APP | report-design81.md §2, `core.js` row, a finished finger action left unsaved
FIND 3 | NOT THE APP | report-design81.md §2, windows and edges put back against the readings in force | D4981: breaks it

## The final form (the same Astra, 1 Jan 27), unaltered

**ONE ROAD: no.** Keep one shared way to interrupt a gesture. Calling the existing put-backs works. Sending a made-up `pointercancel` to every original target does not.

### Evidence by file

- `GradesSheet.tsx`, `Matrix.tsx` and both carries in `InputsCal.tsx` remove their window listeners and abandon the change. `QualsPage.tsx` clears the heading and scrolling. `Modals.jsx` abandons reordering. Their armed put-backs suffice. Several window listeners accept another pointer’s release.
- `rowdrag.ts` clears highlights, scrolling and the held id. Its permanent listeners then do nothing. Its ordinary up accepts any pointer. `cancelRowDrags` clears every instance.
- `drag.ts` clears the puck, timer and ghost. Before arming, its cancel needs the document. A detached target cannot reach it. Real native drags are refused.
- `caldrag.ts` and `calpick.ts` stop their timers, month turns and painting. `caldays.ts` deliberately ignores a detached finger’s pointer cancel. A manufactured one could leave the wait alive. `caldrag` also installs a second click eater.
- `select.ts` tears down the gesture, both timers, scrolling and paint. Its separate finger list survives pointer cancellation. Move’s hover scrolling runs independently. `OpenDatesSheet.tsx` clears its sweep and timer but leaves a window up listener. A trailing click can toggle a month.
- `tracker/app/core.js` restores the chart and histories for all seven live gestures. A subsequent cancel finds their listeners removed. **A real cancel arriving first can save a moved ball or group.** With no live gesture, indiscriminate cancellation loses a completed finger edit’s deferred save.
- The remaining followers are covered below. `pan.ts`, `sideswipe.ts` and `pinchzoom.ts` use touch events. A pointer cancel cannot finish them.
- A manufactured cancel also reaches `presses.ts`, removing click ownership, and can tell `apprmotion.ts` a finger is scrolling. `sheetfocus.ts`’s `eatLetGo` can swallow Enter’s click indefinitely if no lift or fresh down arrives.

### THE FINAL DESIGN

Build in this order.

**1. Tests first.** Bring in all seven `zz-readers` files. Require the following failures on `change` before fixing their causes.

1. Left down → right down → left lifted and clicked → key. No card. Right-only movement cannot carry or drop. Right up → retry works.
2. Down → switch → return still pressing → move. No resumed drag or card. Return without evidence of a hold permits the key.
3. Hold → sixteen unrelated taps → key. No card. The original ordinary drag can still finish.
4. Tap cross → hold again → first click arrives. Refuse until both lift. Repeat with delayed Undo.
5. Turn month → detached cancel → detached touchend. Finish once. Next key works immediately.
6. Lose lift → free movement or fresh down → click. Neither note nor person moves.

Add switch tests before and after each arming threshold, real cancel before blur, repeated loss signals, unrelated fingers, immediate Enter, ordinary drops, unchanged drafts, histories and save counts. Include both smaller faults and the existing card-placement cases. Give simulated held moves realistic button masks without weakening expectations.

**2. `ui/holds.ts`**, new. Install once in window capture. Keep current contacts by kind and id, with original down event, target, primary status, button mask and interruption cleanup. No history limit or timeout.

Reconcile mouse and pen masks on down, move and up, including intermediate button changes. Losing the initiating bit interrupts its gesture immediately. Remaining bits still block. A positive returning move establishes a hold without starting a gesture. Zero clears that device. Fresh primary contacts replace stale contacts of their kind. Secondary fingers coexist.

Observe matching ends on original targets too. Exclude browser-owned selects. Retire a browser-taken menu contact only when the menu takes over, preserving prevented menus and unrelated buttons.

On window’s **own** blur, hidden or pagehide, detach the current batch, run armed put-backs first, then remaining cleanups once. Include waits. Use the same operation for one interrupted contact. Ordinary up retains its ordinary handler. Never dispatch a substitute event.

**3. `presses.ts`, `discard.ts`.** Delete `heldBefore`, `over`, `gone`, `moved`, `still` and their wiring. Reset holds alongside presses. Pass the already matched original click to holds. Resolve stored downs later through `pressOf`. A matched physical click can retire its own missing lift only. Exempt only the synchronously raising down and its matching compatibility mousedown. Keys, delayed work and older clicks get no exemption for newer contacts.

Gate before replacing a standing card or preparing its anchor. Return `Promise.resolve(false)` on refusal. Never queue, return `null`, or imply consent. Preserve ownership, shield and saves.

**4. `sheetfocus.ts`.** Associate `escHeld`’s raw put-back with its originating contact. Disposal removes both registrations. Pending gestures use the same cleanup before joining Escape. Scope release suppression to that interrupted press’s physical click through existing refusal machinery. Remove blanket `eatLetGo` and `caldrag`’s extra interruption eater. Escape still puts back an armed carry without clearing its physical hold.

**5. Connect existing cleanup**, with owner checks on move, up and cancel.

- `caldays.ts` shares accepted detached endings with holds, matching touch identifiers and preserving stray-cancel handling. `caldrag.ts`, `calpick.ts`, `drag.ts`, `InputsCal.tsx`, `Modals.jsx` register from down. Remove redundant blur paths.
- `rowdrag.ts` uses its instance clear. `GradesSheet.tsx`, `Matrix.tsx`, `QualsPage.tsx` supply owners. `OpenDatesSheet.tsx` disposes its up listener too. `select.ts` clears stale fingers and stops hover scrolling, retaining Move. Its shared users need nothing.
- `core.js` intercepts owned real cancellation before saving handlers. Cancel live gestures only, otherwise `releaseFirstFinger()`. Clear pan, scroll and pinch tracking. Retain unfinished lines.
- End in place through `floatwin.ts` (also AvailWindow and ChangesWindow), `FloatWindow.tsx`, `Sheet.tsx`, `board.ts` (both grips, strip and dots), `tracker/App.jsx`, `DateCal.tsx`, `PeoplePick.tsx`. Stop `SidePanel.jsx`’s timer and the three touch followers above. Reuse `AskCard.tsx`’s placement callback after interruption. `idle.ts` carries nothing.

**6.** `Drawer.tsx` uses `closeToOpener` on refused closing paths, retaining open-list focus. `ShowAllPanel.jsx` moves scrolling into `trackerdiscard.ts`’s admitted anchor preparation. `tracker/role.js` fails closed on exceptions. Update `escape-rollcall.test.ts` for holds.

**Limits.** An unreported release is unknowable until fresh evidence. After genuine scroll cancellation, a finger still touching glass no longer counts. Browser menu and detached-touch ordering need device checks.

**Rulings:** D4980 and supplied D4981 readings retained.  
**Not checked:** Read-only design. Nothing changed or run.

FINDS: none

## What is built of Astra's final design, and what is left out (the host's cut, 1 Jan 27)

Astra's final form (`report-design81b.md`) stands whole but for its step 5, which is built only where a let-go can SAVE or OPEN something wrong. Read from the code:

**A. Joined to `ui/sheetfocus.ts escHeld` from the down itself, so the one door puts them back at a switch, or as the contact's own button is lost, with no change of their own:** `GradesSheet.tsx`, `Matrix.tsx startRowDrag`, `InputsCal.tsx` (a section), `QualsPage.tsx`, `rowdrag.ts`, `tracker/app/core.js` (every live gesture).
**B. Own window-loss handling today, moved to the shared one:** `ui/drag.ts` (pending and armed), `tracker/components/Modals.jsx` (pending and armed).
**C. They WAIT before joining (a distance or a timer), so each registers its own existing clean-up from the down:** `ui/caldrag.ts`, `ui/calpick.ts`, `InputsCal.tsx startPkDrag`, `leavewar/ui/select.ts`, `leavewar/ui/OpenDatesSheet.tsx` (its up listener too).
**D. `core.js`:** a real cancel of an owned contact puts back a live gesture before its saving handlers run; with none live, `releaseFirstFinger()`. `caldays.ts` tells the list of a detached finger's true end.
**E. Left out of this build:** `floatwin.ts` (`AvailWindow`, `ChangesWindow`), `FloatWindow.tsx`, `leavewar/ui/Sheet.tsx`, `board.ts` (grips, strip, dots), `tracker/App.jsx`, `DateCal.tsx`, `PeoplePick.tsx`, `SidePanel.jsx`'s timer, `pan.ts`, `sideswipe.ts`, `pinchzoom.ts`, `select.ts wireMove`'s hover scrolling. Why: D4981's readings leave a window, an edge and a slid page where they stand, and nothing here is put back; each is as in the live app today. What a person could still see: a window or an edge that goes on following a mouse let go in another program, until the next click.
**F. Left as in the live app:** another pointer's lift ending a carry in A's files (the checker's FIND 3), unless it can act behind the question.

Everything else of the final form is built as written: `ui/holds.ts`, `presses.ts`, `discard.ts`, `sheetfocus.ts` (the let-go's click refused by its press, no blanket eater), `Drawer.tsx`, `ShowAllPanel.jsx` with `trackerdiscard.ts`, `tracker/role.js`, the tests first.

## The checker on the final form and the cut (2 Jan 27), unaltered; its three amendments are built

**ACCEPT WITH** three small amendments. I read the final form, the cut and the code, and ran nothing.

**AMENDMENTS**
1. **Bring `PeoplePick.tsx` back into the build.** It is the only file in E that picks. At the down, register its own ending: stop the edge scroll, drop the drag, keep the faces already picked. Refuse that press's click, as for the other carries. By events:
   - **Waiting or sweeping:** mouse down on a face, switch, let go there, come back. The free mouse then picks (or un-picks) every face it passes, because `onMove` never asks whether a button is down.
   - **Held at the list's edge:** switch while the window stays in sight. The scroll goes on by itself and picks each face that slides under the still pointer.
   - **Behind the question:** come back by keyboard alone, then a key raises "Discard what you typed?". The sweep is still alive, and the card's shield lets moves through.

   The picks are only the form's draft, but his next Save writes them.
2. **`refuse(p, spare)` must spare everything but the `click`.** Without `spare`, `presses.ts up` also stops the lift and sends a made-up `pointercancel`, which the final form forbids.
3. **Correct E's "what a person could still see".** Add three things:
   - The Tracker's chart pan and its mouse drag-scroll can also go on following.
   - Where a board edge was following, the click that ends it is swallowed once (`board.ts swallowNextClick`), even on "Keep editing".
   - The side panel's new width is remembered.

**(1) MY SEVEN:** all are in the final form.

**(2) THE CUT**
- **List A is true.** All six join at the down, with no waiting stage, and no put-back saves. In `core.js` that covers the ball, group, selection box and four handles, not the pan. `rowdrag.ts` does save a text box he was typing in, but at the down itself, not by the put-back.
- **List C**, with B, is complete but for `PeoplePick.tsx`. `select.ts` also covers the drag inside Move, the OIL rows and the Required rows.

**(3) LISTS E AND F**
- **`board.ts`, `tracker/App.jsx`, `floatwin.ts`, `FloatWindow.tsx`, `Sheet.tsx`:** view only. The side panel's width goes to this browser alone, never to a record.
- **`DateCal.tsx`:** ends itself at the first move with no button. It then chooses the month or year shown. I did not follow that call further.
- **`SidePanel.jsx` timer:** shows a details bubble, nothing else.
- **`wireMove`:** hovering only previews. Landing needs a click, and the shield refuses one outside the card.
- **`pan.ts`, `sideswipe.ts`, `pinchzoom.ts`:** taken from the design's account, not read through again.
- **F can stay out.** While the carry is held no card can rise, and once it is interrupted there is nothing left to drop. A second finger's lift can still save a carry, as live today.

**(4) THE REFUSED CLICK against `eatLetGo`**
- **Mouse:** yes.
- **Finger:** better. Today's eater goes as the lift ends, before a phone's later click.
- **Let-go never heard:** better. Enter's click belongs to no press, so it is never refused, and a new press's click finds the new press.
- **One gap, to write down as accepted:** the record keeps 16 presses. Hold, sixteen other taps, Escape, let go on the same thing: that click is no longer known, so it acts. On a calendar note it opens the note, and nothing is saved by that alone.

**(5) ORDINARY DRAGGING AND ESCAPE**
I found nothing that breaks, provided two things the final form already says are kept:
- On a real lift, `holds.ts` must let the ordinary drop run and not treat the lost button as an interruption.
- A carry that joins Escape later, by a timer or a distance, must name the press noted at its down, never the newest.

After Escape puts a thing back, a second Escape does nothing until he lets go. That is D4980.

**NOT CHECKED:** any browser behaviour.

FIND 1 | TODAY | 142's admin ; Inputs, a new input for several people ; drag across the faces to the foot of the list, hold there, switch program with the window still in sight: faces go on being picked (read in the code, not run) | D4981: ruled, not built
