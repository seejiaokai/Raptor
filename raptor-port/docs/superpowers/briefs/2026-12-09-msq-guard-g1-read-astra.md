**I read an exported copy of `cba894330`, blind.**

Five source-based findings follow. I read no other reviewer’s report and changed no files. **This is a partial review, not a clearance:** I did not complete the required whole-file read of all 82 files.

Tests could not start: PowerShell blocked `npx.ps1`; using `npx.cmd` reached Vitest, but its temporary-directory creation failed with `EPERM`. Zero tests ran. The expected failures below are deductions from the code, not claimed test results.

1. **[P1] Tracker shortcuts can change work behind a discard question raised by another door.**

   **Place:** [core.js:3626](D:/raptor-work/325/rc/raptor-port/src/tracker/app/core.js:3626), also line 6931; the counter is maintained at line 227.

   **Exact reproduction:** Sign in as Hunter, open Tracker, make a chart edit that can be undone, open Edit poke-ball and change its text and crew. Using the keyboard, open the squadron menu and choose 149. With “Discard what you typed?” standing and Keep editing focused, press Ctrl+Z.

   **Expected:** No chart step happens behind the question.  
   **Disproof of correctness:** The chart edit is undone while the discard question remains unanswered. Likewise, Delete can raise another question behind it when events are selected and the flex form supplies the changed boxes.

   **Cause:** Both keyboard handlers check `discardAsking`, but that counter is incremented only by Tracker’s `closeAsking`. The shared squadron, view-switch and Logout questions bypass it. `DiscardCard` handles Tab, but does not stop these shortcuts propagating to Tracker.

   **Fix:**
   - Expose whether the shared discard question stands through Tracker’s existing bridge.
   - Consult that shared state in both `handleUndoKey` and `handleDeleteKey`, irrespective of which door asked.
   - Retain the ordinary shortcuts after the question is answered.
   - Extend the existing keyboard tests to raise the question through the squadron menu and Logout, not only Tracker’s own close routes.

2. **[P2] Undo and Redo still produce the additional closure note after Discard.**

   **Place:** [topstate.ts:377](D:/raptor-work/325/rc/raptor-port/src/ui/topstate.ts:377), both Undo and Redo; [undo-wire.ts:740](D:/raptor-work/325/rc/raptor-port/src/state/undo-wire.ts:740).

   **Exact reproduction:** File an input, reopen it on Inputs, change Remarks, press the top-bar Undo and answer Discard. The input is removed, then its window reports that it was removed while open. The corresponding Users case is: rename Hex’s sign-in, reopen his row, change sign-in and role, Undo, Discard.

   **Expected:** The intended step happens and only the affected form closes, without the additional “nothing was saved”/window-closure note. D3442(10) and D3446 cover this.

   **Cause:** The quiet closer is implemented, but neither production button passes the third `closeForm` argument to `undoPress`. The source explicitly acknowledges this missing connection. The input test still has an `it.todo` for the ruled behaviour.

   **Fix:**
   - Import `closeNamedForm` into the production Undo-button module.
   - Pass it to `undoPress` for both directions.
   - Keep the existing restriction that closure follows a successfully applied step and covers only `after`.
   - Replace the TODO with a test through the actual button; add the equivalent Users and Redo assertions.
   - Preserve closure notes for unrelated external changes.

3. **[P2] Keep editing focuses a floating form without bringing it in front.**

   **Place:** [DiscardCard.tsx:115](D:/raptor-work/325/rc/raptor-port/src/ui/DiscardCard.tsx:115); window ordering is controlled by [FloatWindow.tsx:295](D:/raptor-work/325/rc/raptor-port/src/ui/FloatWindow.tsx:295).

   **Exact reproduction:** At 402 × 874, open Inputs calendar settings. Change the filing-for-others switch and set the late cut-off to `10`. Open Calendar using the settings window’s Calendar button. Choose 149 from the top-bar menu, then Keep editing.

   **Expected:** The settings form comes back into view with its caret restored, as D3413(142 A) requires.  
   **Disproof:** Calendar remains the front window, covering the settings form that now owns the keyboard.

   **Cause:** Keep editing restores Admin sections, scrolls and focuses. It never calls the floating-window ordering helper. Programmatic focus does not invoke the pointer handler that brings a window forward. Calendar fills the phone area above the settings window.

   **Fix:**
   - Resolve the named form’s containing floating window.
   - Bring that window forward synchronously using the existing ordering helper.
   - Commit that change before measuring visibility and restoring focus.
   - Check both Inputs and SANS settings behind Calendar. Do not close Calendar or discard either draft.

4. **[P2] Closing the drawer can undo Keep editing’s scroll restoration.**

   **Place:** [Drawer.tsx:76](D:/raptor-work/325/rc/raptor-port/src/ui/Drawer.tsx:76), with the new answer-dependent closing at line 126 and the squadron-list closing at line 234; [DiscardCard.tsx:115](D:/raptor-work/325/rc/raptor-port/src/ui/DiscardCard.tsx:115).

   **Exact reproduction:** On phone-width Admin → Users, open Add a person, enter `Bandit` and `BK`, then scroll the document until that form is off-screen. Open the drawer, press another page or choose 149, then Keep editing.

   **Expected:** The drawer closes and the form remains visible with Initials focused.  
   **Disproof:** After the drawer’s cleanup, the document returns to its pre-question scroll position and the form disappears again.

   **Cause:** Keep editing scrolls first. Resolving the answer then closes the drawer. Its effect cleanup restores the scroll position captured when the drawer opened whenever page and squadron are unchanged—which is precisely Keep editing’s case.

   **Fix:**
   - Give this dismissal an explicit way to avoid restoring the drawer’s old document position.
   - Remove the drawer’s scroll lock before restoring the form’s position and caret, within the same user gesture.
   - Preserve ordinary drawer-dismissal scroll restoration.
   - Test the final position after drawer cleanup, not merely that `scrollBy` was called or the input received focus.

5. **[P2] Pressing an already-selected event preset can count two changed boxes.**

   **Place:** [EventSheet.tsx:264](D:/raptor-work/325/rc/raptor-port/src/leavewar/ui/EventSheet.tsx:264), with initial state at lines 232–236 and `pressPreset` at line 319.

   **Exact reproduction:** Create and save a new PH preset event. Reopen it and press its already-lit PH preset. Change nothing else. Reach the squadron menu by keyboard and choose another squadron.

   **Expected:** Zero changed controls; no discard question.  
   **Disproof:** The count becomes two and the question appears.

   **Cause:** An existing matching preset opens with `pressed = null` and `otherKind` containing its effective kind. Pressing that same preset sets `pressed` to its index and `otherKind` to `null`. Both implementation fields count as changes although the displayed preset and saved event remain the same.

   **Fix:**
   - Compare canonical values of the controls, including the effective preset selection, against their opening values.
   - Do not count an inactive, internally cleared Kind value as another edited control.
   - Cover an unchanged preset press, switching away and back, one genuinely changed preset, and a separately changed Kind.
   - Correct the existing test that counts an automatically carried preset kind as independently edited work. Cite D3613’s one-control/changed-value rule.

The production surfaces I mapped were:

| Surface | Count writer and reader | Visible question and working gesture |
|---|---|---|
| Tracker details, poke-ball editor, flex settings | Component counts → Tracker bridge → guard | Global doors; local surround/Escape; flex ✕. Cancel and Save remain direct. |
| Leave War bid/posting, Selected days, counter, Manning thresholds, Required number/name, new war, bidding dates, event/presets, day-list award and OIL tracker/credit forms | Sheet counts → open-sheet registry → guard | Completed global doors; Selected days additionally participates in restore closure. Local G1-6a routes excluded. |
| Input window, floating and schedule shapes | Draft differences → guard, threshold one | Global doors; existing own-close question preserved. Schedule G1-6c routes excluded. |
| Inputs/SANS settings, holiday, Every weekday, holiday import | Component counts → guard | Global doors and completed floating-window ✕/Escape. Imported holiday data always asks. |
| Users whole/short/archived rows, Give access, Add a person | Row/form counts; predictive row judges for Undo | Global doors. In-place row replacement remains excluded G1-5. |
| New squadron, squadron place, place editor | Component counts; removed-record detection | Global doors and applicable Undo/Redo. |
| Quals new qualification; Help report | Component counts → guard | Quals ordinarily has only one box. Help counts category and description at page loss/Logout, survives a simple squadron pick. |

The traced downstream actions were form closure, page/squadron entry, role switching, Tracker’s separate save question, session reset and history restore. The role distinctions included member, own-squadron admin, foreign Plan holder, View-only access and master-admin forms. The overlay checks included menus, nested drawer lists, overlapping floating windows, Tracker shades and Leave War sheets.

The meaningful orders examined were: question → Keep editing; question → Discard; Discard → Tracker Stay; a save completing or failing around a door; a second question replacing the first; Undo/Redo re-entry; and keyboard actions while a card stands. Browser Back, second-pointer behaviour and the complete role/surface cross-product were **not verified live**.

My verdicts on every listed reading are below. “Supported” concerns the reading, not a blanket implementation pass.

| Reading | Verdict |
|---|---|
| D3101: own Undo counts as an intervening access change | **Supported:** expressly settled by D3167. |
| D3101: foreign short-row callsign/name/seat changes do not stop its access Save | **Supported:** expressly settled by D3168. |
| D2730: an already-answered request speaks only when its own form is pressed | **His to decide:** still marked open in the full ruling. |
| D3293: only Users’ filter/search clear | **Supported for Users; wider application is his to decide.** The row expressly leaves that extension open. |
| Range counted by what the window acts on | **His to decide:** one range is one control, but normalising every intermediate range state is an additional interpretation. |
| Opening a panel is not itself a box | **Supported:** opening chrome alone changes no form value. |
| Remarks compared untrimmed | **Supported:** these are the words held by the control, even if Save later normalises them. |
| Counter counts only the shape Save would write | **His to decide:** this excludes changed values retained in the inactive shape. |
| Event draft and preset-add row count as one form | **His to decide:** they save independently; sharing a window does not itself settle D3413’s per-form rule. |
| Day-list award already removed counts zero | **Supported:** the editable award no longer exists. |
| Caret fallback to first named form’s first box | **Supported:** D3442(3). |
| Late question uses nearest surviving control | **Supported:** D3442(4). |
| Discard question precedes Tracker’s question | **Supported:** D3413’s stated ordering. |
| Unchanged Input closes before Tracker’s Logout question | **Supported:** D3442(12). |
| Page-loss table excludes surviving forms | **Supported:** D3442(8); every table entry still needs continuing correspondence with actual closure. |
| `APP_MOVE` is not the person’s press | **Supported for genuinely automatic moves.** It must not become a bypass for user navigation. |
| Help’s retained Category becomes the baseline after Send | **His to decide:** reasonable, but the precise reset boundary is not expressly settled. |
| Help survives a squadron pick/view switch without asking | **Supported where it survives unchanged.** |
| Drawer closes after the answered door in the same turn | **Supported as intended behaviour; finding 4 identifies the scroll conflict.** |
| Undo predicts session lapse for account/person/role removal or change | **Supported:** consistent with the session-refresh reader inspected. |
| A throwing predictive judge means “closes” | **His to decide:** conservative protection, but it can ask without a demonstrated closure. |
| Escape’s question hangs from ✕ | **Supported:** D1626; no-✕ placement settled by D3436. |
| Tracker seam returns “nothing” for one changed box | **Supported:** preserves synchronous quiet closure. |
| Counter rather than flag for overlapping standing asks | **Supported for local overlapping calls; finding 1 shows its coverage is insufficient.** |

For the host, these are the exact additional proof inputs.

In the existing Tracker discard test file, using its existing helpers:

```tsx
it('squadron-door discard blocks Tracker Ctrl+Z', async () => {
  await app('hunter')
  await goTracker()
  await chartEdit()
  const before = C.SYL.length
  expect(C.canUndo()).toBe(true)

  await trkDo(() => C.openEdit(ev0()))
  await typeIn('#edText', T.text)
  await typeIn('#edCrew', T.ecrew)
  await topPickByKeys('u149')

  expect(card()).not.toBeNull()
  expect(C.dlg).toBeFalsy()
  expect(document.activeElement).toBe(tid('discard-stay'))

  await key('z', { ctrlKey: true })
  expect(C.SYL.length).toBe(before)
  expect(card()).not.toBeNull()
})
```

Replace the input-removal TODO inside its existing `describe` with:

```tsx
it('real Undo Discard closes without the extra removal note', async () => {
  const x = await filedThenOpen()
  const said = toasts()
  await pressUndo()
  expect(card()).not.toBeNull()
  await press(tid('discard-go'), 'Discard')
  expect([hasInput(x), INPEDIT]).toEqual([false, null])
  expect(said.filter(t => /removed while its window was open/.test(t)))
    .toEqual([])
})
```

In the existing second Leave War count test file:

```tsx
it('reselecting a newly saved preset changes no boxes', () => {
  let saved = false
  const first = render(
    <EventSheet line={0} date="2026-01-05"
      onClose={() => { saved = true }} />
  )
  press('event-quick-0')
  press('event-apply')
  expect(saved).toBe(true)
  first.unmount()

  render(<EventSheet line={0} date="2026-01-05" onClose={() => {}} />)
  expect(screen.getByTestId('event-quick-0')
    .getAttribute('aria-pressed')).toBe('true')
  expect(counts()).toEqual([0])

  press('event-quick-0')
  expect(counts()).toEqual([0])
})
```

Run separately from `raptor-port`, never concurrently:

```powershell
npx.cmd vitest run src/ui/msq-guard-discard-tracker.test.tsx --maxWorkers=2
npx.cmd vitest run src/ui/msq-guard-discard-undo-inplace.test.tsx --maxWorkers=2
npx.cmd vitest run src/leavewar/ui/g1-sheet-count-b.test.tsx --maxWorkers=2
```

For findings 3 and 4, use their exact 402 × 874 browser sequences above. After the menu has closed and rendering has settled, check the focused field’s rectangle and `document.elementFromPoint` at its centre. Finding 3 also requires the settings window to be the front window. A jsdom focus assertion alone cannot prove either fix.

Explicit negatives from the paths inspected:

- I checked the ordinary per-form threshold logic and found no summing of two separate ordinary one-box forms.
- I checked holiday import and found its unconditional protection.
- I checked the completed local Cancel/Save routes and found no added discard question there.
- I checked the pick’s save/refusal ordering and found the refusal rechecked after waiting.
- I checked the Undo answer’s step/direction binding and scoped cleanup and found no persistent general-purpose bypass flag.
- I checked Selected days’ restore handling and found it deliberately avoids invoking the close routine that would save discarded remarks.
- I found no confirmed wrong-squadron or wrong-person write in the routes traced. That is not an exhaustive negative.
- The older test changes I inspected name the applicable rulings when adding Discard answers. I cannot certify the entire test patch or historical fail-before/pass-after claims.

Tidiness, filed only: the shared question, count and closure pieces generally belong where readers would expect them. The duplicated Tracker window-to-element maps could drift. The local standing-question counter needs the shared-state connection identified above. Counter Save-shape and combined event/preset comments should explicitly say `READING D…`; a survey reference does not turn an interpretation into his ruling. The obsolete “picture still owed” Undo comment and TODO need updating with the fix.

**Rulings: none this session.**

