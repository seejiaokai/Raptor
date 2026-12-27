I read an exported copy of f229b0944, blind.

**One confirmed finding: Move can silently discard an edited OIL award.** I found no second confirmed fault in the eight fixes. This is a code-trace result; tests could not start in this read-only environment.

I read the supplied patch, touched code, shared guard paths, applicable rulings and plan. I did not consult another reader’s report or recover the blanked material. No target handoff was supplied after compaction. No files were changed, committed or pushed.

**F1 — P2: guard the day list’s Move button before it closes an unrelated award editor.**

Location: [DayList.tsx:191](D:/raptor-work/325/rc4/raptor-port/src/leavewar/ui/DayList.tsx:191), continuing into [Matrix.tsx:4420](D:/raptor-work/325/rc4/raptor-port/src/leavewar/ui/Matrix.tsx:4420).

An admin opens a day containing an OIL award and approved leave, edits the award’s reason and giver, then presses **Move beside the leave**. The day list closes immediately. Both award edits disappear, without a question and without being saved. Cancelling the move cannot recover them.

The cause is a missing guard call:

- The Move handler flushes the selected leave’s remarks and calls `onMove` directly.
- The receiving handler closes the day list before entering move mode.
- The award draft belongs to the unmounted editor. Its writer runs only through its Save button.
- The new protection on the award’s own **Edit…** button does not cover this neighbouring exit.

This affects freshly created records. It is not a problem confined to old demo data. Nor is it switching directly between two editors, which the plan preserves in some places: this action closes the editor and starts a grid move.

The expected question belongs at the pressed **Move** button, naming the day list. **Keep editing** must retain both fields and leave move mode unopened. **Discard** may close the list and pick up that leave, without saving the award.

Exact fix instructions:

1. Give the day-list Move handler the pressed button as its anchor.
2. Before flushing or calling `onMove`, obtain the day list’s existing award count, using the same opened values as its sheet count.
3. At two changed boxes, call the shared sheet question and return without closing anything.
4. On Keep editing, do nothing further.
5. On Discard, recheck that the same person, day and leave remain eligible to move; then perform the existing flush and move once. Never call the award writer.
6. Preserve the quiet one-box route. Add Keep, Discard and one-box controls beside the proof below.

**Exact proof input for the host**

Add this test inside the existing item-8 `describe` in [msq-guard-discard-lw.test.tsx:558](D:/raptor-work/325/rc4/raptor-port/src/ui/msq-guard-discard-lw.test.tsx:558). It uses that block’s existing setup and helpers:

```tsx
it('Move beside an edited award asks before closing the day list', async () => {
  const id = await openEditor()
  const before = stored()

  await type(`oil-edit-why-${id}`, 'Recovery')
  await type(`oil-edit-given-${id}`, 'CO')

  expect(why(id)).toBe('Recovery')
  expect(
    (tid(`oil-edit-given-${id}`) as HTMLInputElement).value,
  ).toBe('CO')
  expect(stored()).toBe(before)

  const moves = document.querySelectorAll<HTMLElement>(
    '[data-testid^="dl-move-"]',
  )
  expect(moves).toHaveLength(1)

  await click(moves[0]!, 'Move the approved LL')

  expect(card(), 'ask before losing the award draft').not.toBeNull()
  expect(discardStanding()?.at).toBe(moves[0])
  expect(tid('daylist-sheet')).not.toBeNull()
  expect(why(id)).toBe('Recovery')
  expect(
    (tid(`oil-edit-given-${id}`) as HTMLInputElement).value,
  ).toBe('CO')
  expect(stored()).toBe(before)
})
```

Run in a writable host copy:

```powershell
Set-Location 'D:\raptor-work\325\rc4\raptor-port'
npx.cmd vitest run src/ui/msq-guard-discard-lw.test.tsx --maxWorkers=2 -t "Move beside an edited award"
```

The predicted first failing post-action assertion is that the question exists. **I have not executed this proof and do not claim a measured failure.**

**Coverage of the promise**

| Objects and renderers traced | Visible control and required behaviour |
|---|---|
| Day-list award editor; OIL credit and tracker editors | Edit…, close, outside press and applicable navigation must protect qualifying drafts. Save writes the named award; Discard does not. F1 is the uncovered Move exit. |
| Leave War bid/posting and Selected days sheets; new-period sheet; events and presets; manning, counters, Required and date forms | Their controls report changes against opened values. Two boxes ask when lost; one-control date ranges remain one box. Self-saving fields are excluded. |
| Users’ active/archive/access/add-person rows; new/move-squadron and place rows | Row changes and page or squadron departures use the shared counts and closers. The question names each qualifying form actually lost. |
| Inputs/SANS settings, holiday/Every Monday/import forms, new qualification, Default window, data-clear forms and Help report | Page-bound forms join a page departure’s question. Surviving floating forms are not discarded merely because the page changes. File/import cases retain their special counting. |
| Input window’s two renderers and Tracker forms | Their existing questions retain their own rules. Input’s question blocks native text undo. Tracker’s save question follows permission and G1 checks. |
| Read-only sheets, menus, search/filter boxes, self-saving remarks and question sheets | These do not become two-box forms merely because they contain controls. |
| Shared question, sheet and discard renderers | Mouse/touch buttons, keyboard activation, ✕, Escape and outside presses reach the appropriate closing path. Question placement is tied to the initiating control. |

The navigation paths traced include squadron picks, view changes, page tabs and drawer links, bell destinations, logout, Undo/Redo, period selection, clash lines, Approvals’ other-period count, and both Create routes. I also followed the direct day-list controls rather than relying only on the navigation inventory.

The writers and downstream readers checked were the award editor’s ledger writer and day-list reader, period creation and selection, page/squadron entry, Tracker’s dirty-chart continuation, notification read marking, sheet closure and undo listeners. I found no changed path that writes an award to another person or squadron.

Role checks covered admin/member rendering, Plan and View access, master access, own-squadron access, and rights changing while a question waits. Overlay checks covered stacked sheets, retained Selected days, page forms, bell/drawer state, the Input window’s own question, and blocking questions in front of a card.

**Ranked failure scenarios**

These were evaluated in code, not certified by a browser walk.

| Rank | Setup and action | Expected result; observation disproving it |
|---|---|---|
| 1 | Award reason and giver changed; press neighbouring leave’s Move | Ask before closing. **Confirmed violation:** direct closure drops both fields. |
| 2 | Same award, two changes; press its own Edit… again | Keep preserves; Discard folds without writing. Silent folding or a ledger write would disprove it. No fault found. |
| 3 | Selected days has two changes; Create a period | Keep creates nothing; Discard closes the affected sheet and creates/selects once. Early creation, duplication or no creation would disprove it. No confirmed fault found. |
| 4 | Selected days retained over another page; that page also has a qualifying form; press another-period bell line | One card names both. Keep retains both and leaves the line unread. A second card or partial closure would disprove it. No fault found. |
| 5 | Clash question open; admin rights removed; answer Discard | No Approvals rendering, including a transient render. The continuation and renderer both check admin status. No fault found. |
| 6 | Squadron question open; target access removed; Tracker has unsaved work; answer Discard | Stop before Tracker’s question and retain chart edits. Conversely, a still-readable target must remain selectable. No fault found. |
| 7 | Any question stands over typed text; use undo/redo; then close it and repeat | Block while standing, release afterwards. A behind-card edit or a lingering block would disprove it. No listener-lifetime fault found. |
| 8 | Answer by mouse/touch, then the second press of a double-tap; follow with a distinct press or keyboard action | Suppress only the duplicate answer press. Swallowing a later independent action would disprove it. No fault found in the bounded timer logic. |

For the creation routes, I checked the new-period sheet, schedule offer and Approvals button separately. The schedule test’s constructed control does not, by itself, prove the placement or operation of the production offer.

**Explicit negatives and test limits**

- I checked permission rechecks against the readable-squadron calculation and found no newly denied legitimate pick.
- I checked both clash continuation and Approvals rendering and found no remaining member-render route in this change.
- I checked combined form naming and answer forwarding and found no second-question path in the repaired bell route.
- I checked Save, Cancel, one-box, self-saving and search exclusions and found no new unwanted question in the changed paths.
- I checked question-listener cleanup and Input reseeding and found no established undo block surviving its question.
- I checked award identity and Discard handling and found no unintended OIL write.
- I did not turn the expressly open readings on credit-bar sliding, selection replacement or delayed phone caret restoration into findings.

The new tests generally assert their setup and exercise the relevant continuation. The changed day-list expectation names its ruling and interpretation; the extra permission-reader expectation follows the added check. I found no unexplained weakening of an older assertion.

I cannot verify the claim that each test was observed failing before its fix. The exported result alone cannot establish that history. The call-site inventory also does not prove every local exit is guarded: F1 bypasses it.

I attempted the single-file war-switch test. PowerShell first refused the `npx` script; using `npx.cmd` reached Vitest, which then failed creating its temporary client directory with `EPERM`, before collecting tests. **Zero tests ran.** No suite or build ran.

Synthetic events cannot establish real phone hit targets, native browser text-undo history or iPhone shake undo. Those remain browser/device checks, not passes inferred from this read.

**Tidiness questions — recorded here, not changed**

1. Could the award’s changed-box calculation be shared between its sheet report and its Edit… handler, so future fields cannot diverge?
2. Could the period-switch helper make the inclusion of page forms explicit at each caller, instead of a positional boolean?
3. Could the answer-twin reset live in one shared test cleanup, so individual test files cannot omit it?

Rulings: none this session.

