Reviewed an **exported copy of `claude/banner-old-finds-271` at commit `2bede20d1`, not a live checkout**.

**Result: one medium-severity finding in the rename flow.** I found no additional source-level defect in the keyboard-focus or window-placement changes. This was a blind, read-only review: I opened no `READ-271-*` report, walk report or evidence sheet, and changed no files.

**Finding — Select hides the explanation that a plan name was refused.**

Setup and action:

1. Create two plans, Plan A and Plan B, with Plan B live.
2. Open Plan A’s rename window.
3. Replace its name with `Plan B`, without leaving the name box.
4. Click Select once. Repeat with an empty name.

Expected: the invalid name is refused, and the person can read why. Selecting the plan can retain its existing behaviour.

Actual: the rename refusal and the successful switch message are written during the same click. The switch message replaces the refusal before it can be painted. Plan A becomes live under its original name, but the person sees only `Monday is now "Plan A".`

The same overwrite occurs through **Delete plan**: its success message replaces the rename refusal.

Cause:

- [DraftsModal.tsx:95](D:/rr/bof271r/raptor-port/src/ui/DraftsModal.tsx:95) produces the refusal.
- [DraftsModal.tsx:172](D:/rr/bof271r/raptor-port/src/ui/DraftsModal.tsx:172) immediately continues into Select; [board.ts:1894](D:/rr/bof271r/raptor-port/src/ui/board.ts:1894) produces the switch message.
- Delete follows the same sequence at [DraftsModal.tsx:143](D:/rr/bof271r/raptor-port/src/ui/DraftsModal.tsx:143) and line 167.
- [toast.ts:191](D:/rr/bof271r/raptor-port/src/ui/toast.ts:191) replaces the single message’s text.

I checked this with an **in-memory harness using the extracted rename, commit and Select implementations**, with unrelated scheduling dependencies stubbed. Both invalid-name cases kept `Plan A`, selected it, and produced the refusal followed immediately by the success message. This confirms the handler sequence; it is not a rendered-browser reproduction.

Exact fix:

1. Wrap the **entire Select click handler**, including `commitName()` and the subsequent action, in the existing `HOOKS.toastBatch`.
2. Do the same for **Delete plan**. Its rename and delete remain separate undo steps; only their messages are collected together.
3. Keep the existing mouse-down prevention and the behaviour of Done, Close, tabs, Enter, blur and Escape.
4. Add browser cases for duplicate and empty names followed directly by Select and Delete. Assert the **final visible message contains the refusal**, not merely that a toast callback received it.
5. Check that valid rename-and-select still saves once, switches once, and reverses correctly through Undo and Redo.

This concerns freshly typed data, so the demo-data exclusion does not apply.

**Coverage traced from the promise**

“Present” below means wired in the source, not browser-verified in this review.

| Object or surface | Required visible sign and gesture | Source assessment |
|---|---|---|
| Board: window resized but never dragged | ALL AVAIL and changes keep the chosen size and left edge, with their top clear of the banner | Present. Left is established before the clearance measurement. |
| Board: window placed by the app | Both windows follow banner growth when the side panel narrows | Present. Both pass `BOARD_BAR`; its current banner receives a size observer. |
| Board: scrolling Live Checks | Bringing the banner back into sight also moves an app-placed window clear | Present. Captured scroll events check ancestors containing the banner. |
| Board: banner replaced, removed or restored | Clearance follows the replacement; an obsolete node stops being watched | Present. Child changes retarget the size observer and place the window again. |
| Dragged windows | A banner change must not take back the person’s chosen position | Present. The moved-window branch retains its existing placement rule. |
| Phone windows | ALL AVAIL and changes retain their bottom-panel behaviour | Present. The phone branches still precede desktop clearance. |
| Board’s issued-version banner | Keyboard Load arms on Keep editing; keyboard Keep editing returns to Load on the board | Present. The helper distinguishes the board from its duplicate behind it. |
| Edit Schedule’s issued-version banners | The same keyboard sequence, on the correct day | Present. The destination selector includes the day. |
| Saved-plan banners | Back and Switch to this plan remain usable; no issued-version Load confirmation is added | Present. They retain their separate switch path. |
| View-only Sched, issued and working faces | Read-only information; no editing Load or rename door | No new editing door introduced. |
| Rename from either Plans menu | Per-plan pencil and Manage plans open the same day-scoped window | Present for the week and board. |
| Rename buttons | Done, Close, tabs, Select and Delete commit at click completion | Present; Select and Delete have the message-overwrite finding above. |
| Rename’s other exits | Enter/blur commit; Escape discards unfinished text; shade click commits through blur | Existing paths retained. |
| Disabled rename actions | Select and Delete remain disabled for the live plan | Retained. No additional enabled route introduced. |

The other shared-window caller, `FloatWin`, still uses the common placement code without a board-banner clearance callback. Its existing top-bar placement remains in scope; these changes do not add a new board-banner promise to its unrelated windows.

The roles traced were scheduler/admin and the non-editing faces available to members or people without editing access. I did not invent a scheduler-without-admin case. The rename window’s page/role checks and the Load handler’s editing and protected-week checks remain in place.

The downstream paths checked were rename/delete commands and their undo capture; plan selection and its OIL-question handoff; issued-version loading, pending changes and issued-copy preservation; and the plan names read by tabs, selectors and preview banners. The patch does not introduce another saved-data writer.

**Ranked failure scenarios**

These are the concrete checks that matter most, starting with specialised surfaces. Only the finding above was demonstrated by the in-memory harness.

| Priority | Setup and action | Expected result | Observation disproving correctness |
|---|---|---|---|
| 1 | Open each board window, resize only its corner, then narrow and widen the side panel; arm and cancel Load | Chosen width/height and left edge survive; top follows the banner with the required clearance | Covered banner button, lost chosen dimensions, or incorrect left edge |
| 2 | Type a duplicate or empty plan name, then press Select or Delete directly | Refusal remains readable alongside the action’s outcome | Only the success message remains — demonstrated |
| 3 | Open a window with the banner scrolled away; scroll back, change preview, close and reopen | Current banner controls remain reachable; observers follow the current node | Placement follows an obsolete banner or stops after reopening |
| 4 | On both banner surfaces, arm with Enter/Space, cancel, then deliberately reach and press confirm | Focus stays on the originating surface; only deliberate confirmation discards edits | Focus behind the board, lost focus, or an unintended load |
| 5 | Hold Enter on Load, including repeated key-down events during redraw | Unpublished edits remain | A load occurs without navigating to confirm |
| 6 | Type a wrapping name; press each rename control once by mouse, touch and keyboard | Correct plan changes once; intended action completes | Lost press, wrong-plan rename, duplicate undo step, or swallowed keyboard activation |
| 7 | Rename, switch/delete, then Undo and Redo; also reopen after Escape and shade dismissal | Each action reverses independently; unfinished text does not leak between plans | Extra rename step, wrong restored name, or stale text on another plan |
| 8 | Drag a window, then resize the banner; cross the phone breakpoint and return | User placement and phone-panel rules survive | App placement overrides a dragged position or desktop dimensions remain on the phone |

**Explicit negatives and verification limits**

I checked and found no missing `BOARD_BAR` attachment between ALL AVAIL and changes, no missing observer disconnect on close, and no newly unused observer state. I found no changed writer that publishes a preview, changes an issued snapshot, or bypasses the existing Load permission checks.

The rename buttons all carry the new mouse-down treatment. Keyboard activation is not directly prevented by that handler. The commit path remains day-and-plan scoped, and the new code does not itself add a second history push for one successful rename.

The supplied tests cover both banner surfaces, both floating windows, side-panel narrowing by drag and keys, scroll return, corner resizing, and long-name clicks/taps. However:

- The “held Enter” test performs separate presses with two animation frames between them. It does **not** exercise a held key’s repeat sequence.
- Phone touch tests run under the Chromium configuration. They do not establish iOS/WebKit behaviour.
- The new placement assertions check that windows are below the banner, rather than pinning the full eight-pixel clearance.
- The new rename cases do not cover the invalid-name-plus-Select/Delete sequence above.

No dependencies or built app were present in this export. I therefore ran no application suite or rendered browser walk and make no claim that those checks passed.

Walk: **NOT DONE — code-review export without dependencies or a built app.**  
Files changed: **none**.  
Rulings: **none this session**.

**Tidiness note — for the host to file, not fixed**

- **Repeated work:** each rename button repeats “commit, then act.” A small shared wrapper could keep commit timing and message batching together.
- **Misleading comments:** the held-Enter test’s description overstates what its separate key presses prove; describe it accurately and add the actual repeat case.
- **Unused work:** no newly unused code found in the changed lines. No rules-engine tidying proposed.