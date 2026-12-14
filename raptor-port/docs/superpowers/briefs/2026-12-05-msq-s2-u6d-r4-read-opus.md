# The narrow read of the two one-line fixes (`212d2c777`) — the fresh Opus's report (his D3291)

*Head, written by the host (chat 276) from the brief, the helper's start and its own first line: read by a fresh Opus
5.5 helper (it names itself `claude-opus-5-5`) on 4 Dec 26, about 21:50–21:57 (387 seconds; its report's last write
21:57:16), in an exported copy of commit `212d2c777` (`D:/rr/u6d276-opus`, the test tools linked in — 128 of 128 focused
tests passing before it began) from which this branch's handoff block, the evidence sheet, and every brief, report and
walk log of this job were taken out; blind to GPT-6 Astra's read, which ran at the same time in a copy of its own. Brief:
`2026-12-05-msq-s2-u6d-r4-read-brief.md`. The run did not stop early. The host then ran its one test on the build before
the fix (`e202bbe45`): it FAILS there (the card stays up) and passes on `212d2c777` — adopted whole as
`src/ui/inpwin-held-save-xcard.test.tsx`. Its report, whole:*

Model: Claude Opus 5.5 (claude-opus-5-5) — a fresh, blind reader; I read an exported copy of commit 212d2c777 (D:/rr/u6d276-opus). No handoff block, evidence sheet or other reader's report was pasted into my context, and I opened none.

Baseline: `npx vitest run src/ui/inpwin-f37read src/ui/inpwin-add-closes-xcard src/ui/askcard` — 15 files, 128 tests, all pass.

## Findings

**None.** No failing test could be written against either fix. One new test was written, as the brief asked (a held window's Save with the ✕ card up) — it PASSES, so it is evidence, not a finding (below).

## The asked-for test: a held window's Save with "Close it and lose them?" up — PASSES

`raptor-port/src/ui/zz-read-opus-1.test.tsx` (in my copy only, not committed). Held by his own move at midnight (the hold whose controls stay live; a pick's hold greys Save and makes it dead, `holdReadOnly`, so Save is unreachable there and Fix B's `held` return cannot be reached from that hold at all).

```tsx
// @vitest-environment jsdom
/* Read (fresh Opus, chat 276): the brief's asked-for test — a HELD window's Save with "Close it and lose them?" up.
   Held across his own move at midnight (the controls stay live — msq-pick-windows.test.tsx heldAtMidnight). Save by the
   keyboard (a detail-0 click) closes the ✕ card, saves nothing, keeps his words, the window stays; ✕ asks again. */
import { it, expect, afterEach, beforeEach } from 'vitest'
import { fireEvent, act } from '@testing-library/react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID, on, moveMan, pastMidnight } from '../test-support/msq-world'
import { notify } from '../state/store'
import { InputEditor } from './InputWindow'
import { INPEDIT, setInpEdit } from './pops'
import { setPage, setInpView } from '../state/view'
import { INPUTS } from '../engine/inputs'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

useMsqWorld()
let host: HTMLDivElement, root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host) })
afterEach(async () => { await act(async () => { root.unmount(); setInpEdit(null) }); host.remove() })

it('a held window (his move at midnight): ✕ card up, the keys on Save → card closed, nothing saved, words kept, ✕ asks again', async () => {
  on(15, 23, 57)
  signInAs('saber')
  expect(moveMan(PID.hunter, 'u149')).toMatchObject({ ok: true })
  signInAs('hunter')
  setPage('inputs'); setInpView('cal')
  await act(async () => { root.render(<InputEditor />) })
  await act(async () => { setInpEdit(INPUTS[0]); notify() })
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'UNSAVED-WORDS' } }) })
  await act(async () => { pastMidnight() })
  await act(async () => { notify() })
  expect($('[data-testid="inped-moveband"]'), 'premise: held at midnight').not.toBeNull()
  const x = $('[data-testid="win-inputedit-x"]')
  expect(x, 'premise: the window is a window with its ✕').not.toBeNull()
  await act(async () => { x!.focus(); x!.click() })
  expect($('[data-testid="inped-escask"]'), 'premise: ✕ asks "Close it and lose them?"').not.toBeNull()
  const was = INPEDIT, list = JSON.stringify(INPUTS)
  await act(async () => { $('#inpEditSave')!.focus(); $('#inpEditSave')!.click() })
  expect($('[data-testid="inped-escask"]'), 'Save answers the card even from a held window').toBeNull()
  expect(INPEDIT, 'the window stays').toBe(was)
  expect(JSON.stringify(INPUTS), 'nothing saved').toBe(list)
  expect(($('#inpEditRmk') as HTMLInputElement).value, 'his words kept').toBe('UNSAVED-WORDS')
  expect($('[data-testid="inped-moveband"]'), 'still held, its band says why').not.toBeNull()
  await act(async () => { $('[data-testid="win-inputedit-x"]')!.click() })
  expect($('[data-testid="inped-escask"]'), '✕ asks again').not.toBeNull()
})
```
Output: `Test Files 1 passed (1) · Tests 1 passed (1)`. (I could not show it red on the build before 212d2c777: that would mean editing InputWindow.tsx, which the brief forbids. It pins the held path going forward.)

## Explicit negatives — Fix A

1. **Roll-call and missing call sites.** `useOffCard`'s callers: AskCard (idy-ask in InputsCal's opened day; inped-takeout-ask, inped-delall, inped-swap (portal) in the input window; po-delete-ask in BidPicker; postout-delete-ask in BidPicker; sel-po-delete-ask in SelectSheet) and the input window's ✕ card (`.inped-xask`). Wearers of `.upconf-pop`: OilConfirm, UpchitConfirm, MedClashConfirm, DocConfirm — mounted by the input window's `sheets`, by InputsPage (its own OilConfirm), by App-level MedMoveConfirm (the calendar drag, the schedule's reassign, and the opened day's Delete key on an upchit — `updel`) and by App-level OilWait. A route where the fix now helps that the tests do not pin: the day's "Delete this input?" up on line X, the keys Tab to an upchit line Y and press Delete → InputsCal.tsx line 991 opens the upchit sheet (`.upconf-pop`) WITHOUT `setDelAsk(null)`; the first press on that sheet now closes X's card as Keep and goes on to the sheet (before the fix it was eaten). Sound. Surfaces that stand in front of a card WITHOUT wearing `.upconf-pop` — the document viewer (`.airpop`, z 460, opened from a line's document button by Tab+Enter while idy-ask is up), the day's OIL one list, the DateBox calendar layer (z 600): the first press there still only closes the card. That is D3286's literal rule, so not a finding; whether the fix's reason (the question in front hides the card) should reach them is under R-A, the owner's.
2. **Where the guard should not fire.** No AskCard or `.inped-xask` is drawn inside any `.upconf-pop` today (none of the four components renders one; the swap card's portal target is the control's window/page, never a question), so `q.contains(c)` is a correct, presently unexercised guard. Every `.upconf-pop` stands in front of every card by the CSS: `.airpop.upconf-pop` z 470 over floatwins 410/411, a card's own z 30 inside its window, `.askcard.ac-over` 415; over a raised Leave War sheet (481) the `body:has(.bidsheet.raised)` rule lifts it to 483; the Leave War's ordinary sheets sit at 80. No `.upconf-pop` is kept in the page hidden or closing (the non-window dialog's `hidden` hides its `sheets` with it; a hidden element cannot be a press's target in a real browser). Two `.upconf-pop` at once: the card is behind both; a press on either is that question's. A press on the question's ✕, Back, title or blank part: the card goes as its Cancel and the press goes on — Back/✕ cancel the question too. A press on the SURROUND (the `.upconf-pop` shade itself) now both closes the card and, at its click, cancels the question (`clickedSurround` — the press now begins and ends on the surround); before the fix it only closed the card. Two dismissals in one press, both the safe answers, nothing saved or deleted, and the card behind was not what he saw — I judge this right; recorded so the owner can see it.
3. **The press that goes on.** Module state: `lastPress`/`live` are set by the load-time listeners as for any press; the card's `raiser` is not consulted (the guard returns before the twin check, so a double-click's second half can never be taken for the card's); a swallow of an earlier press still in flight ends on this press's down (rule 3, `down` → `off()`), and this press is not swallowed. The card's Cancel unmounts it; its focus hand-back runs only when the keyboard is in the card, on the body, or nowhere — with a blocking question up the keyboard is in that question (`useSheetFocus`), so focus is not pulled out of it, no window is brought forward (`bringForward` is not called by any Cancel) and the cards are `position: fixed`/out of flow, so nothing under the pointer moves before the click. Two cards up: each listener runs the same guard, neither stops the press, both go as Cancel. Finger/mouse/pen: the guard is above the `isPrimary === false` return only for primaries; a right press now opens the browser's menu on the question as it would with no card. Double-click on an answer: first press closes the card and picks; the second finds no card. (jsdom has no real microtask point between capture listeners, no layout and no real touch — the CSS stacking and focus claims rest on reading, not on a browser.)
4. **The half left as it is (D3286).** A press off a card on anything not inside a `.upconf-pop` is still stopped, its rest swallowed, the card cancelled; a press on the card is the card's; a press on another question card goes on to it. The askcard suites (all passing) pin these; the guard is a pure early return that cannot change them.

## Explicit negatives — Fix B

1. **Every way in.** `save()` is reached from Add/Save (`onClick={() => save(false)}` — mouse or keyboard), Enter in three text boxes (lines 1142, 1154, 1257), and DocConfirm's "No document" → `save(true)`. `setEscAsk(false)` is now the first statement, so every return (held, `undecided()`, no date, ALL AVAIL refusal, picker refusals, who-door refusal, medical-entry refusal, OIL refused, each question opened, `doSave`) has the card closed. `save()` is called only from event handlers, never while rendering. (`medSaveNow`'s own `held || undecided()` is reached only from the medical sheet, which already set the ✕ card down — e202bbe45.)
2. **Nothing lost.** The card is only a flag: the draft, `clash` and the band are untouched; ✕ and Escape ask again (`askClose`/the Escape peel read `unsavedNow()` afresh); `undecided()`'s "Choose which to keep first" is still said; nothing more is saved (the returns are unchanged in order). Held: pinned by my test above (passes).
3. **The other cards on a refused Save** (`swap`, `delAll`, `takeOut` stay up): D3287's words name only "Close it and lose them?" and D3286 governs presses, not keys, so they are right by the rulings' words; whether "he chose to save" should also answer "Delete this input for all N people?" or "Take yourself out?" on a refused Save is the owner's to decide. No harm found: each stays a question with its safe answer, and a successful save closes the window.
4. **The half left as it is.** A mouse press on Add/Save with the card up is a press off the ✕ card (the window is a FloatWin, not inside any `.upconf-pop`), so it is stopped and only closes the card — pinned by inpwin-add-closes-xcard's D3286 test (passes).

## The two readings

- **(R-A)** The code does widen D3287's second half to every card behind every `.upconf-pop`. D3225 ("every question card in the app alike") supports one rule for all cards; D3287's reason ("he chose to add, so that question is over"; the question in front hides the card) generalises; D3286's literal words ("a press off a question card that lands on another control only closes the card") are contradicted for every case D3287 does not name — e.g. the upchit sheet the day's Delete key opens, the App-level OIL question a keyboard move opens. So: not settled by his words — **the owner's to decide**. Every card's Cancel is the safe answer (Keep / Stay in / Keep editing / Cancel that puts the chip or date back / the other input not opened) — I found no card whose Cancel is unsafe when a blocking question is pressed in front of it. Two things to show him with it: the surround press now dismisses both (above), and the same reason would apply to the document viewer and other non-`.upconf-pop` surfaces, which still follow D3286.
- **(R-B)** **Supported.** "Closes that card at once" plus his reason ("he chose to add, so that question is over") makes the closing independent of what the save does next; closing it loses nothing (Fix B 2) and ✕ asks again.

## What I could not check

A real browser: CSS stacking, the microtask point between capture listeners after the card's Cancel, WebKit's tap retargeting, real touch, a real double-click, and the focus hand-back's effect on Safari (where a clicked button does not take focus). The upchit `updel` route (Fix A 1) I read but did not drive in a test (it needs an upchit whose delete gives a downchit days back). My held test was not shown failing on the old build (that needs an edit outside my allowed files).

## Outside the brief (one line)

InputsCal.tsx line 960 sets `delAt.current` to the pressed line BEFORE the upchit branch returns (line 991), so with "Delete this input?" up on line X, the Delete key on an upchit line Y re-points X's card to hang from Y (and hands the keyboard back there) — pre-existing, not part of these two changes.

## Tidiness note (filed, not fixed)

- Fix A's correctness rests on CSS stacking (every `.upconf-pop` in front of every card), which no code checks; a styling class now carries a behaviour, so a future blocking question built without `upconf-pop` silently falls back to D3286, and a future card drawn above 470 would be wrongly treated. A named marker (e.g. a data attribute set by the four components) would make the contract explicit.
- The new constant's comment ("the input window's `sheets`") understates its reach: the class is also worn by App-level MedMoveConfirm and OilWait and by InputsPage's own OilConfirm, all now covered.
- `inpwin-f37read-opus-2.test.tsx` and `-3.test.tsx` carry `-1`'s header comment (the day's Delete card), which describes neither test.
- Fix B itself: one line moved, no new responsibility.
