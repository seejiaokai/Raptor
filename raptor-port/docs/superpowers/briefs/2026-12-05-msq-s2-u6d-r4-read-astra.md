# The narrow read of the two one-line fixes (`212d2c777`) — GPT-6 Astra's report (his D3291)

*Head, written by the host (chat 276) from the brief, the run command and the run log: read by GPT-6 Astra (`codex exec
-m gpt-6-astra`, reasoning effort high, read-only sandbox — it could neither write nor run tests) on 4 Dec 26, about
21:50–21:59 (the log's last write 21:59:22; 223,114 tokens), in an exported copy of commit `212d2c777` (`D:/rr/u6d276-astra`)
from which this branch's handoff block, the evidence sheet, and every brief, report and walk log of this job were taken
out; blind to the fresh Opus's read, which ran at the same time in a copy of its own. Brief:
`2026-12-05-msq-s2-u6d-r4-read-brief.md`. The run did not stop early. Its report, whole:*

GPT-6 Astra — I read an exported copy of commit `212d2c777`.

**No confirmed findings in the two fixes.** This is a read-only conclusion, not a test pass. No files were changed and no tests or browser checks were run. The required held-window test is supplied below, **NOT RUN**.

I did not open this round’s other reader reports or its evidence sheet. The supplied plan’s historical explanations and the regression tests named in the brief were read.

**Fix A: coverage and explicit negatives**

The complete card inventory is seven `AskCard` locations plus the close-question’s separate `useOffCard` call:

| Card | Cancel’s effect |
|---|---|
| Opened day: Delete / Take me out | Clears the pending question |
| Input window: Open the other input | Keeps the current input and draft |
| Input window: Delete for everyone | Keeps the input |
| Input window: Take yourself out | Keeps membership |
| Leave War: one-day posting Delete | Clears the confirmation; retains the posting choice |
| Leave War: selected-days posting Delete | Same |
| Leave War: existing posting Delete / changed date | Clears the unconfirmed deletion/date |
| Input window: Close it and lose them | Keeps the window and draft |

None of these Cancel callbacks saves or deletes a record.

**A1 — Surfaces in front.** All four `.upconf-pop` renderers are covered: OIL, upchit summary, medical clash and document question. Their uses outside the input window are covered too: the Inputs list’s OIL question, pending OIL changes, and medical move/delete questions.

The concrete route addressed by Fix A is sound by inspection: open a calendar day → Delete on an input → use the keyboard to open its editor → Save → press the OIL answer. Cancelling the day’s card no longer installs a swallowed-event tail for that press.

Other surfaces retain the ordinary press-off behaviour:

| Surface and route | First pointer press with a card still up |
|---|---|
| Document viewer: raise a card, then activate the document button by keyboard | Cancels the card; viewer control waits |
| Day’s OIL list: raise a card, then open an eligible bell entry by keyboard, or trigger the holiday list | Cancels the card; answer waits |
| Sign-off’s OIL list: raise a card, then reach and change the sign-off using the keyboard, where the surrounding page permits it | Same |
| Another Leave War sheet: open it by keyboard while a card survives in the earlier sheet | Same |
| Day-details, Traffic, templates, plans and other windows: keyboard opener while the card survives | Same |
| A button in a passing note or waiting band | Cancels the card; button waits |

These are **not missing applications of D3287**: its exception names the input’s OIL question. D3286 otherwise requires the first off-card press to do nothing else. Some navigation routes also close or refuse the underlying window before an overlap can arise.

Publishing and unpublishing are not additional `.upconf-pop` questions: the inspected unpublish warning arms a second press and displays a note.

**A2 — Guard firing too broadly.** The containment check correctly excludes a card inside the pressed question. A different question passes it. None of the four current question renderers contains an `AskCard`.

The guard checks ancestry, **not visual stacking**. Current styles place these questions above the card-bearing windows, including raised Leave War sheets. I found no current production route establishing a contrary arrangement. A synthetic event sent to a hidden or obscured question would pass the guard; that alone does not prove a reachable defect.

The title, blank area, Close, Back and surrounding shade also qualify. The old card is cancelled; the pressed question then handles the press normally. That breadth belongs to reading R-A below.

**A3 — Remaining events and focus.** The new branch neither stops the press nor creates another swallow. An earlier swallow is retired by the next primary pointer-down through its existing listener. The raising-press tracker still receives the event; the new branch returns before the twin check.

With two external cards, both listeners cancel their own cards without swallowing the answer. A card contained inside the pressed question still takes the ordinary off-card path.

The blocking question takes focus when opened. `AskCard`’s cleanup does not reclaim focus already inside that question, and the floating-window shell raises itself on pointer-down rather than focus. I found no concrete focus-induced loss of the answer. Actual hit testing, touch ordering and double-click behaviour remain browser checks.

**A4 — Unchanged half.** Presses inside the card remain untouched. Presses on another card retain their existing exception. Ordinary off-card presses still cancel and swallow the press for mouse, finger and pen; the new branch does not alter that path.

**Fix B: explicit negatives**

- **B1 — Every caller:** the Add/Save button, Enter handlers for the editable text fields, and the document question’s `save(true)` continuation all reach the first-line dismissal. No render-time invocation of `save()` was found.
- **B2 — Refusals:** held state, unresolved competing edits, missing date, unsuitable people/type, permission refusals and later validation returns now all follow that dismissal. It changes only the question state: draft fields remain, refusal messages remain, and Close can ask again.
- **B3 — Other cards:** D3287 expressly ends “Close it and lose them?”. It does not require all other questions to disappear after a refused Save. Their broader treatment remains an owner choice; the previously built blocking-question cleanup is outside this diff.
- **B4 — Mouse press:** with the close-question up, a mouse press on Add/Save is still intercepted before the button’s click handler. It only closes the card. The existing regression test explicitly checks this; I did not run it.

**The two readings**

- **R-A: the owner’s to decide.** The code implements the proposed widening, but D3287 does not expressly extend the exception to every blocking question, every opener and every part of its surface. D3286 supplies the general opposite behaviour. I recommend making this exception explicit before treating it as an app-wide promise. I found no current card whose Cancel itself is unsafe.
- **R-B: supported.** “He chose to add, so that question is over” supports ending the close-question when the save attempt begins, including a refusal. A held window’s handler can do this while still refusing every write. An inert control that cannot invoke the handler is a different case.

**Required held-window test — NOT RUN**

Proposed host file: `raptor-port/src/ui/zz-read-astra-1.test.tsx`.

This tests the actual midnight hold, rather than invoking a disabled control in an artificially held window. It covers a saved input’s Save button and Enter in Remarks. Expected by inspection: passes on `212d2c777`; the close-question assertion fails with Fix B reverted. There is no observed test output.

```tsx
// @vitest-environment jsdom
import { act } from 'react'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { expect, it } from 'vitest'
import {
  useMsqWorld,
  signInAs,
  PID,
  on,
  moveMan,
  pastMidnight,
} from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { notify, writeInputs } from '../state/store'
import { setPage, setInpView } from '../state/view'
import { InputEditor } from './InputWindow'
import { INPEDIT, setInpEdit } from './pops'
import { _resetFloatWins } from './winorder'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

useMsqWorld()

function get(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  expect(element, `Required element: ${selector}`).not.toBeNull()
  return element!
}

function question() {
  return document.querySelector('[data-testid="inped-escask"]')
}

async function keyboardClick(element: HTMLElement) {
  await act(async () => {
    element.focus()
    // jsdom does not generate button activation from Enter.
    // Native keyboard activation produces a detail-zero click.
    element.click()
  })
}

it.each(['Save button', 'Enter in Remarks'] as const)(
  'D3287: a held window ends its close question through %s without saving',
  async route => {
    const iid = 'zz-astra-held-save'

    try {
      on(15, 23, 57)
      signInAs('saber')
      expect(moveMan(PID.hunter, 'u149')).toMatchObject({ ok: true })
      signInAs('hunter')

      const at = Date.now()
      const row: any = {
        iid,
        u: 'u142',
        type: 'Duty',
        date: 'Jul 15',
        yr: 2026,
        allday: true,
        s: 360,
        e: 1080,
        remarks: 'as filed',
        mod: '2026-07-15',
        by: PID.hunter,
        at,
        people: [{ p: PID.hunter, by: PID.hunter, at }],
      }

      await act(async () => {
        expect(writeInputs(() => { INPUTS.push(row) })).toBe(true)
        setPage('inputs')
        setInpView('cal')
        notify()
      })

      render(<InputEditor />)

      await act(async () => {
        setInpEdit(INPUTS.find((input: any) => input.iid === iid))
        notify()
      })

      await act(async () => {
        fireEvent.change(get('#inpEditRmk'), {
          target: { value: 'my unsaved words' },
        })
      })

      await keyboardClick(get('[data-testid="win-inputedit-x"]'))
      expect(question(), 'premise: the close question is up').not.toBeNull()

      await act(async () => { pastMidnight() })
      await act(async () => { notify() })

      expect(
        document.querySelector('[data-testid="inped-moveband"]'),
        'premise: the midnight move holds the window',
      ).not.toBeNull()
      expect(question(), 'premise: the question survived the hold')
        .not.toBeNull()

      const save = get('#inpEditSave') as HTMLButtonElement
      expect(save.disabled, 'midnight hold is enforced by the save guard')
        .toBe(false)
      expect(save.closest('[inert]'), 'this is not an inert pick-held control')
        .toBeNull()

      const before = JSON.stringify(INPUTS)
      const opened = INPEDIT

      if (route === 'Save button') {
        await keyboardClick(save)
      } else {
        await act(async () => {
          const remarks = get('#inpEditRmk')
          remarks.focus()
          fireEvent.keyDown(remarks, { key: 'Enter' })
        })
      }

      expect(
        question(),
        'choosing Save ends the close question even while held',
      ).toBeNull()
      expect(INPEDIT, 'the held input remains open').toBe(opened)
      expect(JSON.stringify(INPUTS), 'the attempt writes nothing').toBe(before)
      expect((get('#inpEditRmk') as HTMLInputElement).value)
        .toBe('my unsaved words')
      expect(
        document.querySelector('[data-testid="inped-moveband"]'),
        'the hold remains',
      ).not.toBeNull()
      expect(
        document.querySelector(
          '[data-testid="oilconf"], [data-testid="docconf"], ' +
          '[data-testid="upconf"], [data-testid="medclash"]',
        ),
        'the held attempt opens no save-time question',
      ).toBeNull()

      await keyboardClick(get('[data-testid="win-inputedit-x"]'))
      expect(question(), 'Close can ask again about the retained draft')
        .not.toBeNull()
      expect(JSON.stringify(INPUTS)).toBe(before)
    } finally {
      await act(async () => {
        cleanup()
        setInpEdit(null)
        notify()
      })
      _resetFloatWins()
    }
  },
)
```

Host command, from `raptor-port/`:

```text
npx vitest run src/ui/zz-read-astra-1.test.tsx
```

**Limitations and tidiness**

This read supplies no runtime or layout evidence. jsdom cannot establish real touch, double-click, context-menu, focus timing or stacking behaviour. The host should retain the browser checks for those cases.

Fix A adds a blocking-question policy to the shared card handler and identifies it through a styling class. That coupling is worth filing for later consideration; no equivalent existing helper was found that can simply replace it. Fix B adds no new responsibility or duplicated helper.

Outside the brief: no additional finding reported.

Walk: **NOT DONE — read-only review.**  
Rulings: none this session.

