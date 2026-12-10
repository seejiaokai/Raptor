I read an exported copy of `93d221c4b`, blind.

**Five static findings; I would return this for fixes.** No files changed, tests run, commits made or pushes made. I did not consult another reader’s report.

**Coverage limitation:** I did not complete the brief’s whole-file reading requirement. Several large reads were truncated, and the complete touched-test inventory and Tracker core remain unread. This is a partial review, not a completed sign-off.

**1. OIL credits lose their draft when a picked name changes — P2**

Location: [OilTracker.tsx:501](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/OilTracker.tsx:501), with the form replacement at [line 974](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/OilTracker.tsx:974).

- **Setup:** As an admin, pick Slipway and type `Det recovery` as the credit’s reason. The picked person and reason are two boxes under D3442.
- **Action:** Press Slipway again, or pick another person.
- **Expected:** Ask before losing the credit form, or preserve its draft.
- **Failure:** Unpicking the last person removes the form; changing the picked set recreates it and clears the draft. Neither asks.
- **Cause:** The new outside-click check explicitly excludes `[data-oilpick]`, although changing those picks changes the credit form’s React key. Keyboard selection also changes the picks directly.

**Fix:**

1. Check the credit draft before applying any recipient change that would recreate or remove it.
2. Route mouse, keyboard and completed drag selections through that check.
3. Combine this with any award-editor question caused by the same gesture, producing one card.
4. Keep editing must preserve both the recipients and draft. Discard must apply the intended selection once, without writing an OIL award.
5. Keep recipient-only selection changes quiet.

**2. Enter on another OIL award bypasses the discard question — P2**

Location: [OilTracker.tsx:731](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/OilTracker.tsx:731); the correction entry has the same bypass at [line 805](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/OilTracker.tsx:805).

- **Setup:** Open Slipway’s 3 January award. Change its reason to `Weekend recovery (CNY)` and Given by to `OC Ops`.
- **Action:** Tab to the 14 March award and press Enter.
- **Expected:** One question, with the original editor unchanged until answered.
- **Failure:** The second award opens immediately and replaces both unsaved values.
- **Cause:** The guard listens for `click`; these keyboard handlers call the replacement functions directly. A `div` with `role="button"` does not supply the missing native click.

**Fix:**

1. Give mouse and keyboard activation one guarded opening path.
2. Route both award and correction entries through it.
3. Keep editing must retain the original entry and draft.
4. Discard must open the intended entry once, checking that it still exists.
5. Verify that neither answer changes the ledger.

The existing OIL tests exercise the guarded mouse path. Their keyboard helper explicitly uses the separate path that the click listener cannot hear.

**3. Changing the Holidays year silently drops an imported sheet — P2**

Location: [HolidaysPanel.tsx:191](D:/raptor-work/325/rc2/raptor-port/src/ui/HolidaysPanel.tsx:191) and [line 196](D:/raptor-work/325/rc2/raptor-port/src/ui/HolidaysPanel.tsx:196).

- **Setup:** Import `holidays-2026.csv`, leaving its preview awaiting Add:
  ```csv
  From,To,Name,Kind
  2026-05-04,,Sheet day A,PH
  2026-05-05,,Sheet day B,PH
  ```
- **Action:** Press either Holidays year arrow.
- **Expected:** Preserve the preview, or ask before discarding it. D3364 makes an imported sheet always qualify.
- **Failure:** The year change clears the preview without asking.
- **Cause:** The year-change reset calls `setPv(null)` directly. The parent’s sideways year gesture reaches the same reset.

This is an additional missing call site in the current export, **not a claim that tonight introduced the reset**. It is separate from the expressly excluded narrow-screen Month-tab loss.

**Fix:**

1. Keep the imported preview independent of the displayed Holidays year.
2. Remove its automatic clearing from the year-change reset.
3. Retain explicit Cancel and successful Add as its clearing paths.
4. Verify both arrows and the sideways year gesture preserve the preview and write nothing.

**4. Logout’s Discard leaves below-threshold forms open — P2**

Location: [logout.ts:69](D:/raptor-work/325/rc2/raptor-port/src/ui/logout.ts:69).

- **Setup:** Have unsaved Tracker chart changes; open Add a person with callsign `Bandit` and initials `BK`; also open Add a holiday with only its name changed.
- **Action:** Logout → Discard → Tracker’s Stay.
- **Expected:** Remain signed in, with every form discarded by Logout closed. D3413 counts forms separately but says Discard closes every open form.
- **Failure:** Add a person closes, but the one-box holiday form remains open with its draft.
- **Cause:** Logout closes only the qualifying rows returned in `asked.named`, plus its special case for an unchanged Input window. It uses the asking threshold to decide what closes.

**Fix:**

1. Separate “forms that require the question” from “forms Logout closes after Discard”.
2. After Discard, close all relevant open forms through their existing quiet closers, including those below threshold.
3. Preserve the existing blur/save ordering and the separate Tracker chart question.
4. Check the mixed two-box/one-box case before the Tracker question and again after Stay.
5. Do not apply this broader closing rule to Undo: Undo must still close only affected forms.

**5. The OIL window’s own close question loses the credit-form name — P2**

Location: [sheetask.ts:23](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/sheetask.ts:23), called by [Sheet.tsx:561](D:/raptor-work/325/rc2/raptor-port/src/leavewar/ui/Sheet.tsx:561).

- **Setup:** Pick Slipway and type a credit reason.
- **Action:** Press the OIL window’s × or Escape.
- **Expected:** The question names `OIL credits · Slipway`; when both forms qualify, it names the award editor and credit bar separately.
- **Failure:** It names only `OIL tracker`.
- **Cause:** The window tests the combined threshold, then constructs one form description from the window heading. It ignores the separate descriptions already supplied in `count.parts`.

**Fix:**

1. Pass the qualifying form descriptions into the sheet’s question.
2. Preserve each form’s name and element for Keep editing.
3. Name only qualifying forms, while retaining the whole-window close after Discard.
4. Cover credit-only, editor-only and both-form cases at ×, Escape and outside tap.

**Exact proof inputs for the host**

No scratch folder was available. These are proposed tests, **not reported failures from a run**.

Using the existing helpers in `msq-guard-discard-oil.test.tsx`:

```tsx
it('asks before unpicking the credit draft’s last recipient', async () => {
  await tracker()
  await barTwo()
  const before = oilRecord()
  expect(warSheetCounts().map(c => c.boxes)).toContain(2)

  await click(tid('oil-name-slipway'), 'unpick Slipway')

  expect(oilRecord()).toBe(before)
  expect(card()).not.toBeNull()
  expect((tid('oil-reason') as HTMLInputElement).value)
    .toBe('Det recovery')
})

it('asks before Enter replaces an edited award', async () => {
  await tracker()
  await editorTwo()
  const before = oilRecord()
  expect(warSheetCounts().map(c => c.boxes)).toContain(2)

  await act(async () => {
    award(a14)!.focus()
    fireEvent.keyDown(award(a14)!, { key: 'Enter' })
  })
  await settle()

  expect(oilRecord()).toBe(before)
  expect(card()).not.toBeNull()
  expect(award(a3)?.classList.contains('editing')).toBe(true)
})

it('names the credit form at the whole window’s close', async () => {
  await tracker()
  await barTwo()
  const who = tid('oil-credit-who')!.textContent
  expect(warSheetCounts().map(c => c.boxes)).toContain(2)

  await click(tid('oil-close'), 'close OIL tracker')

  expect(cardSub()).toBe(who)
})
```

Using the existing helpers in `msq-guard-calendar-reasked.test.tsx`, test the proposed preservation fix:

```tsx
it('keeps an imported holiday sheet across a year change', async () => {
  await app('hunter')
  await openHolImport()
  expect(formsAtRisk().map(f => f.row.id)).toContain('holimport')
  const preview = tid('hol-preview')!.textContent

  await press(tid('hol-next'), 'next Holidays year')

  expect(tid('hol-year')!.textContent).toBe('2027')
  expect(tid('hol-preview')?.textContent).toBe(preview)
})
```

Using the existing helpers in `msq-guard-logout.test.tsx`:

```tsx
it('Logout Discard also closes a one-box holiday form', async () => {
  await app('hunter')
  await goTracker()
  await chartEdit()
  await addPersonTwo()
  await OPEN.holiday!.open()
  expect(holidayOpen()).toBe(true)
  expect(formsAtRisk().map(f => f.row.id)).toEqual(['addperson'])

  await barLogout()
  await press(tid('discard-go'), 'Discard')
  await untilTrackerAsks()

  expect(holidayOpen()).toBe(false)
  await act(async () => {
    C.dlgClose(false)
    await Promise.resolve()
  })
  await settle()
  expect(SESSION).toBeTruthy()
  expect(holidayOpen()).toBe(false)
})
```

In the host’s writable checkout, run each affected file separately from `raptor-port`, using:

```text
npx vitest run src/ui/msq-guard-discard-oil.test.tsx --maxWorkers=2
npx vitest run src/ui/msq-guard-calendar-reasked.test.tsx --maxWorkers=2
npx vitest run src/ui/msq-guard-logout.test.tsx --maxWorkers=2
```

**Coverage and explicit negatives**

The production paths I traced include:

| Surface | Visible doors and working checks |
|---|---|
| OIL award/correction editor and credit bar | Award entries, recipient names, ×, Escape, outside clicks; separate counts, ledger writers and question callbacks. Findings 1, 2 and 5. |
| Calendar holiday, Every weekday and import preview | Side-form replacement, repeated Calendar opening, window closing, year changes; holiday/flying-plan writers and imported-preview state. Finding 3. |
| Input window, both shapes | Own ×/Escape/surround question at one change; Cancel’s quiet close; shared door question. No additional fault found in the paths inspected. |
| Default window and both Data clear forms | Counts, quiet closers, squadron changes and later Save/clear consumers. No wrong-squadron write found in the new guard paths inspected. |
| Users and Squadrons | Row replacement, same-name folding, Escape, current-record checks after an answer, hidden-row restoration. No additional replacement fault confirmed. |
| Leave War sheet wrapper | ×, desktop surround, phone shield, nonblocking grid clicks, drag suppression, Escape and Tab handling. Code inspected; phone geometry not verified. |
| Tracker | Bridge, form counts and changed keyboard interception. I checked the new Ctrl+Z/Delete standing-card guards and found no bypass there. Full core read incomplete. |
| Shared doors | Pick, view/page changes, bell continuation, Logout, Undo/Redo selection. I checked the picker’s post-wait access check and found no missing recheck. Finding 4 concerns Logout’s closing scope. |

I found no OIL ledger write in the new question, Keep editing or Discard callbacks inspected. I found no removal of the pick’s “Not saved” refusal. These are bounded code-reading conclusions, not runtime assurances.

The scenarios above cover the confirmed failures. Remaining verification includes real phone hit targets and keyboard restoration, second-pointer interaction, browser Back while a question stands, and the complete Undo/Redo and test inventory. The brief’s expressly known-open items are not counted as findings.

**Open readings**

“Supported” below means consistent with the cited rule or its recorded interpretation; it does not turn an interpretation into a new ruling.

| Reading | Verdict |
|---|---|
| Discard then Tracker Stay preserves forms at pick/view but removes them at Logout | **His to decide** for pick/view; Logout’s discarded work staying gone is supported by D3442. Finding 4 is the separate omission of other open forms. |
| Compare remarks without trimming | **Supported:** compare the control’s actual value; Save’s normalization is a separate operation. |
| Counter counts only the shape Save would write | **His to decide:** hidden, retained draft choices can still represent work lost on close. Save’s omission alone does not establish that they never count. |
| Help retains Category as the new baseline after Send | **His to decide:** explicitly a builder choice. |
| A throwing Undo judge means “closes” | **His to decide:** conservative about loss, but can ask when the step would leave the form open. |
| Range counted by the days the window acts on | **Supported** where it normalizes an equivalent selection, including returning to the original single day. |
| Every Monday: “A date” then its date are two boxes | **Supported:** two separate controls. |
| Kind carried into Other does not count | **Supported as an application of the recorded automatic-fill reading**, not a separately ruled case. |
| Escape anchors at × | **Supported as D1626’s recorded interpretation**, distinguished from the owner’s exact words. |
| Question order outside Logout | **Supported as the reading recorded under D3413**, not an independently explicit order ruling. |
| Comments saying “named … as R<n>” | **His to decide where behavior remains an interpretation.** Those references establish neither approval nor correctness; I did not open the excluded reports. |

The failures also expose two unintended definitions: recipient changes count as “inside” a credit form even when they destroy it, and Logout treats “forms that ask” as “all forms that close”.

**Tests and tidiness**

The test changes I inspected cite rulings for several altered expectations, including per-form counting, Input’s one-change threshold and Admin Escape. I cannot certify every altered test or any red-before/green-after claim. The missing assertions demonstrated above are recipient changes after typing, keyboard award replacement, credit-only naming at whole-window close, year changes with an import, and mixed-threshold Logout.

Tidiness, filed here only:

- **Needed where it sits?** Keep asking thresholds separate from closing scope.
- **Where a reader would look?** Put OIL activation protection at the shared activation path.
- **Repeated?** Consolidate sheet-form naming and shorten repeated historical commentary; retain the applicable ruling and any explicit interpretation.

**Rulings:** None. Read-only findings only; no records changed.