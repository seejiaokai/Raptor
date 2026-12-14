Claude Opus (fresh, blind) — read an exported copy of commit e202bbe45

I worked only in D:/rr/u6d275-opus. I read no HANDOFF file and nothing under C:/Users/User/projects/Raptor. No handoff text was put in front of me.

Starting point: `npx vitest run src/ui/askcard src/ui/inpwin-add-closes-xcard` gives 11 files and **122 of 122 tests passing**, the figure the brief expected.

## Findings

### F1 — A card in another window stays up behind the OIL question, so the first press on "Yes" is swallowed (the brief's part 2, question 1: a missing call site)

- **The presses:** on the Inputs page, open a day and press the Delete key on one of its lines. The day asks "Delete this input?" and its Keep holds the keys. The input window is also open with typed words: a new weekend duty, Add. Move the keys to that window's Add (Tab works: the window on the Inputs page does not hold the keyboard) and press Enter.
- **What he sees:** the OIL question opens in front. The day's "Delete this input?" card is still up behind it. His first click on "Yes: credit" only closes the day's card. Nothing is picked and Add stays greyed. He has to click Yes a second time.
- **What he should see:** the first click on the OIL question picks its answer (D3287, second half). This is the F37 fault again, through a card the fix does not reach.
- **The same fault by a second keyboard door:** pressing the bell by keyboard while the day's card is up. The bell opens the input with its OIL question straight up.
- **The cause:** the fix's part (b) sets down only this window's own cards (`escAsk`, `swap`, `delAll`, `takeOut`). The day's card belongs to the month view (`InputsCal.tsx`, `delAsk`), which never hears that a blocking question has opened. Its listener in `AskCard.tsx` (`useOffCard`'s `down`) treats any press outside the card as that card's Cancel and swallows it. The only exception is a press on another question card (line 161), and the four blocking questions are not question cards.
- **The fix, step by step** (one place, so every card in the app is covered):
  1. In `AskCard.tsx`, beside `QUESTION_CARD`, add `const BLOCKING_SHEET = '.upconf-pop'`. The OIL, document, upchit and medical questions all draw `airpop upconf-pop`.
  2. In `useOffCard`'s `down`, just after the `QUESTION_CARD` line, add: `if (t instanceof Element) { const s = t.closest(BLOCKING_SHEET); if (s && !s.contains(c)) { cancelRef.current?.(); return } }`. A press on a blocking question standing in front then closes the card as its Cancel and goes on to the button it landed on, the same way the two-cards case already works.
  3. Keep part (b) in `InputWindow.tsx` as it is: it still closes the window's own cards the moment the sheet opens.
  4. Pin it with the test below, plus the bell door.
- **Alternative fix if the owner prefers it narrower:** have the month view close `delAsk` whenever the input window raises a sheet. That covers only the day's card.
- **The test**, whole: `src/ui/zz-read-opus-1.test.tsx`
```tsx
// @vitest-environment jsdom
/* Read (fresh Opus): the opened day's "Delete this input?" card (raised by the Delete key) is still up when the keyboard
   opens the input window's OIL question in front — the first press on "Yes" is a press off the DAY's card. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { InputEditor } from './InputWindow'
import { initStore, notify, setSession, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { setMe } from '../state/auth'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { HOOKS, storeBackend } from '../engine/hooks'
import { initStore as lwInitStore, setRole as lwSetRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement, root: Root
const seed = JSON.stringify(INPUTS)
const realToast = HOOKS.toast
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const tid = (id: string) => $(`[data-testid="${id}"]`)
const admin = 'stiff'
const crew = () => Object.keys(PEOPLE).filter(id => !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].special && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin && id !== 'bane')
const key = async (el: Element, k: string) => act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) })
const keyPress = async (el: Element | null) => { expect(el).toBeTruthy(); await act(async () => { (el as HTMLElement).focus(); (el as HTMLElement).click() }) }
const pointer = (target: Element, type: string, x: number, y: number) => {
  const e = new Event(type, { bubbles: true, cancelable: true })
  for (const [k, v] of Object.entries({ pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x, clientY: y }))
    Object.defineProperty(e, k, { value: v })
  target.dispatchEvent(e)
}
const pointerPress = async (el: Element | null, x = 400, y = 400) => {
  expect(el).toBeTruthy()
  await act(async () => {
    pointer(el!, 'pointerdown', x, y); pointer(el!, 'pointerup', x, y)
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
  })
}
const type = async (sel: string, v: string) => {
  const el = $(sel) as HTMLInputElement
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })) })
}

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: admin, role: 'admin' }); setMe(admin)
  lwInitStore(memoryBackend()); lwSetRole('admin')
  setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
  HOOKS.toast = (() => {}) as any
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<><InputsPage /><InputEditor /></>) })
  await act(async () => { setCalMonth({ y: 2026, m: 10 }); notify() })
})
afterEach(async () => {
  await act(async () => { root.unmount(); setInpEdit(null) })
  pointer(document.body, 'pointerdown', 9999, 9999); pointer(document.body, 'pointercancel', 9999, 9999)
  HOOKS.toast = realToast
  host.remove(); _resetFloatWins()
})

it('the day\'s Delete card up, Enter on the input window\'s Add → the OIL question in front; ONE press on Yes picks it', async () => {
  /* an input on 7 Oct for the opened day's Delete key */
  const row = { iid: 'zz1', person: crew()[0], type: 'LL', date: 'Oct 7', yr: 2026, allday: true, s: 360, e: 1080, mod: '2026-09-01' }
  await act(async () => { writeInputs(() => { INPUTS.push(row) }); notify() })
  /* the day opened, the Delete key on its line: "Delete this input?" up */
  await key($('[data-icday="2026-10-07"]')!, 'Enter')
  const line = tid('idy-row-zz1')!.querySelector('[data-testid="idy-open"]') as HTMLElement
  await key(line, 'Delete')
  expect(tid('idy-ask'), 'premise: the day asks "Delete this input?"').toBeTruthy()
  /* a new weekend duty in the input window (17 Oct 26 is a Saturday) */
  await act(async () => { setInpEdit({ _new: true, _calendar: true, _ctx: 'i', person: admin, type: 'Duty', date: 'Oct 17', allday: true, s: 0, e: 1439 }); notify() })
  await type('#inpEditRmk', 'weekend brief')
  expect(tid('idy-ask'), 'premise: the day\'s card is still up').toBeTruthy()
  /* the keys on Add, Enter */
  await keyPress($('#inpEditSave'))
  expect(document.querySelectorAll('[data-testid="oilconf"]'), 'premise: the OIL question opens in front').toHaveLength(1)
  await pointerPress(tid('oil-yes'))
  expect(tid('idy-ask'), 'cause: the press was taken as the day card\'s "Keep"').toBeNull()
  expect(tid('oil-yes')!.getAttribute('aria-pressed'), 'ONE press on "Yes" picks it (D3287: the first click on the OIL question picks its answer)').toBe('true')
})
```
- **Its output:** every premise passed. The line labelled "cause" passed too, which shows the day's card took the press as its Keep. Then the last line failed:
```
 FAIL  |raptor| src/ui/zz-read-opus-1.test.tsx > the day's Delete card up, Enter on the input window's Add → the OIL question in front; ONE press on Yes picks it
AssertionError: ONE press on "Yes" picks it (D3287: the first click on the OIL question picks its answer): expected 'false' to be 'true' // Object.is equality
 Test Files  1 failed (1)
      Tests  1 failed (1)
```
- **Limits of the proof:** jsdom checks the press's events, not the layout. In a real browser, Tab reaching the input window's Add from the day's card follows the windows' order in the page; I could not check that without a browser.

### F2 (minor) — Save refused because a field changed behind the window leaves "Close it and lose them?" up (part 2, question 2)

- **The presses:** the input window is open with a remark typed. Someone changes the same remark on the page behind, so "Changed while this window was open" lists it. He presses ✕ and the card "Close it and lose them?" comes up. He moves the keys to Save and presses Enter.
- **What he sees:** the note "Choose which to keep first…". The ✕ card stays up. His next press, on "Keep mine" or "Take theirs", only closes the card (D3286), so he needs one more press.
- **What he should see:** the card closes at once. D3287 says "pressing Add … closes that card at once — he chose to add, so that question is over". The fix's own comment promises the same: "Whatever the save does next — saved, asked about, refused — the card is answered."
- **The cause:** in `save()`, `setEscAsk(false)` comes after `if (held || undecided()) return`. A refusal there returns first, and the card stays.
- **The fix:**
  1. Move `setEscAsk(false)` to the first line of `save()`, above the `held || undecided()` line.
  2. Make the comment say it covers the "held" and "choose which to keep" refusals too.
- **The test**, whole: `src/ui/zz-read-opus-2.test.tsx`. Its imports and set-up are the same as zz-read-opus-1 above, with this test in place of that one:
```tsx
it('D3287: the ✕ card up and a field changed behind the window, Enter on Save → the card is closed at once (he chose to save)', async () => {
  const row: any = { iid: 'zz2', person: crew()[0], type: 'LL', date: 'Oct 7', yr: 2026, allday: true, s: 360, e: 1080, mod: '2026-09-01', remarks: 'old' }
  row.people = [{ p: crew()[0], by: admin, at: 1 }]
  await act(async () => { writeInputs(() => { INPUTS.push(row) }); notify() })
  await act(async () => { setInpEdit(INPUTS.find((x: any) => x.iid === 'zz2')); notify() })
  await type('#inpEditRmk', 'mine')
  /* someone changes the same remark on the page behind */
  await act(async () => { writeInputs(() => { const x: any = INPUTS.find((y: any) => y.iid === 'zz2'); x.remarks = 'theirs' }); notify() })
  expect(tid('inped-clash'), 'premise: the remark is in dispute').toBeTruthy()
  await pointerPress(tid('win-inputedit-x'))
  expect(tid('inped-escask'), 'premise: ✕ asks "Close it and lose them?"').toBeTruthy()
  await keyPress($('#inpEditSave'))
  expect(tid('inped-escask'), 'pressing Save closes "Close it and lose them?" at once — whatever the save does next').toBeNull()
})
```
- **Its output:** every premise passed, then the last line failed. The ✕ card's markup (`inped-escask` … "Keep editing") was printed as the received value:
```
 ❯ src/ui/zz-read-opus-2.test.tsx:80:119
     80|   expect(tid('inped-escask'), 'pressing Save closes "Close it and lose…
 Test Files  1 failed (1)
      Tests  1 failed (1)
```
- **Weight:** low. No question stands in front, so nothing is lost; the cost is one extra press, and the code breaks its own stated promise.

## The reading to rule on — part (b)

**Supported, for this window's own cards.** Each card is set down as its Cancel: Keep editing, Keep, Stay in. D3225 makes the Cancel the safe answer (nothing deleted, nothing saved). D3287's reason, "you chose to add, so that question is over; your first click on the OIL question picks its answer", applies equally to "Answer…", "Change…" and Save. Nothing in the rulings contradicts it.

Door by door:
- **"Delete for all" (`delAll`):** Keep is plainly right. He chose to save, and nothing is deleted.
- **"Take yourself out?" (`takeOut`):** in practice it cannot be up when a sheet opens. That card only shows in a read-only form, which has no Save, "Answer…" or "Change…".
- **The other-input question (`swap`):** the one door I would put to the owner. Its Cancel keeps this input, and the other input he asked for is not opened afterwards; he has to press it again. Nothing is lost, so it is safe, but whether he expects the other input to open after the save is his call.

**Not covered by the reading:** cards outside this window, such as the opened day's Delete-key card (F1). The reading closes only part of the fault.

## Explicit negatives

### Part 1 — the let-go is stamped once

1. **Every shape:**
   - Finger, mouse and pen all stamp the let-go once.
   - These are all ignored: a primary up with the press's id after the let-go, a non-primary up with the id, and a primary up with another id.
   - A press that is cancelled (taken for a scroll) keeps no let-go. The twin test then fails, so the next press off the card is its Cancel — the safe side. `live` clears at the end of the turn, so the NEXT card does not inherit the press.
   - A new primary press replaces the last press; `raiser` keeps the old one by reference, and nothing can stamp the old one any more.
   - Leftover, not a finding: a mouse press whose own up is lost (pressed inside, let go outside the browser without capture), followed by a mouse press from outside the window let go inside, would stamp the old press late. That needs a lost mouse up and is not tested.
2. **What worked on 726729628 still works:**
   - One double-click is one press, for a mouse and a finger. The twin test reads the raising press, and the second down does not replace that reference.
   - A card raised at the press's down, at its up, or at its click: all sound.
   - A touch's late click makes the let-go press live again (the `click` listener is unchanged).
   - A mouse whose down was never heard is now better: it no longer renews an old press's let-go with old coordinates.
   - The ✕ card in the input window behaves the same; the baseline tests pass.
3. **`end`, `id`, `live`:** `end` is stamped at most once per press. `id` is fixed when the down is heard. `live` lasts at most one turn and is cleared by any key down. I found no way to fool them beyond the lost-up case in 1.

### Part 2 — pressing Add closes the card

1. **Every way in:**
   - `save()` is reached by the Add/Save button (mouse and keyboard), Enter in the three text boxes, and "No document" → `save(true)`.
   - Blocking questions are raised from `save` (OIL, document, upchit, medical), from `del` (upchit), from "Change…" and "Answer…", and from the bell's open (the seed effect clears every card itself).
   - This window's own cards are covered on every route. Missing: cards of other windows (F1). I did not find a Leave War posting-sheet card that can stand at the same time as this window's blocking question (a different page). Reasoned only.
2. **Does (a) lose anything?** Typed words are kept, the ✕ can ask again, and a refused save's note still shows. Lost: the "held" and "choose which to keep" refusals leave the card up (F2).
3. **Does (b) loop or fire wrongly?** It cannot loop: each line is guarded by its own state. It does not fight the two `swap` lines above it, which also only set `swap` to null. `swapOk` is set only by "Discard and open", so nothing stale is left.
   - A card raised behind a sheet is set down at once. That is right: the sheet blocks the form.
   - With `delAll` taken down this way, the keyboard ends in the OIL question, not back on Delete. I checked this with `zz-read-opus-3.test.tsx`, which passes.
   - The ✕ card has no focus hand-back, and none is needed here: the keys are on Save.
4. **The half left as it is:** a mouse press on Add with the card up still only closes the card (D3286). The existing test for it passes.

## What I could not check

- Real-browser focus order across windows (F1's Tab step).
- Real touch: a pointer id reused by the browser, a cancel for a scroll, a late click. All reasoned from the code or simulated in jsdom.
- Whether the owner wants the other input opened after a save that set its question down.

## Tidiness (changed lines only; filed, not fixed)

- **Part (b):** a fourth "set state while drawing" block in an already busy window file. The test "is any blocking question up?" (`docConf || upConf || medConf || oilConf`) now appears about five times in the file; one shared helper would do.
- **(a) and (b) overlap:** (b) already covers every route that raises a sheet, so (a) only adds the refusal routes — and its comment overstates even those (F2).
- **Part 1:** the three-condition guard is clear. Its comment is long for one line of code.

My test files are left in the copy, uncommitted: `D:/rr/u6d275-opus/raptor-port/src/ui/zz-read-opus-1.test.tsx`, `zz-read-opus-2.test.tsx` and `zz-read-opus-3.test.tsx`, in that same folder. No app source file was changed.
