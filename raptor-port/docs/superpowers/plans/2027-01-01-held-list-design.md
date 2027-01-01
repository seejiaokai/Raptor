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
