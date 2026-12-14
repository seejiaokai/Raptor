// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-6c, PART (1) — THE SCHEDULE'S OWN INPUT POP-UP ASKS ITS OWN QUESTION AT ITS ✕, ESCAPE AND A TAP ON
   ITS GREY SURROUND (chat 325, 8 Dec 26; the brief docs/superpowers/briefs/2026-12-08-msq-guard-g1-6-brief.md, Revision 3,
   step 2, and the second Fable check's part 4 G1-6c row, …-g1-6b-brief-fable-check.md).

   His D3442 reading 14: "the Input window on the schedule asks after one change at a tap on its grey surround, as at its ✕";
   card 154 part 1: its ✕ and Escape ask the same question the Inputs page's window asks, right under the ✕; his D1622 (the
   window's own "Close it and lose them?" at ✕ and Escape, Cancel still closing at once) and D3413 141 A (one change is
   enough in the Input window). Drawn: round three's pictures 09a (the ✕) and 09b (the surround) — the same card, in the same
   place, under the ✕.

   The pop-up's question is its own: never G1's "Discard what you typed?" for its ✕, Escape or surround. At a door (a pick,
   the view switch, Logout) and at an Undo that removes its input, the door asks G1's card and closes the pop-up by its
   quiet close — one card on screen, the door's, never two.

   jsdom lays nothing out: here what each press raises and what each answer does; the browser file
   (e2e/msq-guard-discard.spec.ts) proves the card's place under the ✕ and that the middle of Keep editing is that button. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { INPUTS } from '../engine/inputs'
import { SESSION } from '../state/auth'
import { setPage } from '../state/view'
import { commandStream } from '../command'
import { INPEDIT, setInpEdit } from './pops'
import { setReloadSeam } from './logout'
import { $, tid, app, press, settle, doing, escape, guardTeardown, named } from '../test-support/msq-guard-testkit'
import { fileFor, keyPress, topPickByKeys, storedAnywhere } from '../test-support/msq-guard-drops-kit'
import { isAdmin } from '../state/perms'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unseam: (() => void) | null = null
afterEach(async () => { unseam?.(); unseam = null; await guardTeardown() })

/* ---- what a person sees ---- */
const own = () => tid('inped-escask')                          // the pop-up's own "Close it and lose them?"
const g1 = () => tid('discard-card')                           // G1's "Discard what you typed?"
const g1Count = () => document.querySelectorAll('[data-testid="discard-card"]').length
const popUp = () => { const p = $('#inpEditPop'); return !!p && !p.hidden && !!INPEDIT }
const remarks = () => ($('#inpEditRmk') as HTMLTextAreaElement | null)?.value ?? null
const steps = () => commandStream().length
const WORDS = 'Overseas leave, Bali'

/* a pointer's whole press as a browser sends it — the primary pointer's down (jsdom's own pointer event is not a primary
   one, which a standing card takes for a second finger), then the mouse's and the click with its count */
async function pointerPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'mouse', isPrimary: true }))
    fireEvent.mouseDown(el!); fireEvent.mouseUp(el!); fireEvent.click(el!, { detail: 1 })
  })
  await settle()
}
/** a desktop press: the keys move to the control first, then the press (ui/msq-guard-logout.test.tsx's way) */
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}

/** his own leave, filed now (one Undo step), opened from Edit Schedule — the pop-up shape (the `inputdlg` row) */
async function popUpOpen(): Promise<any> {
  await app('hunter')
  const x = await fileFor(PID.hunter, 'LL', '2026-07-15')
  await doing(() => { setPage('editsched') })
  await doing(() => { setInpEdit(x) })
  expect(named(), 'the premise: the pop-up shape, the `inputdlg` row').toBe('inputdlg')
  expect(popUp(), 'the premise: the pop-up drawn').toBe(true)
  return x
}
/** …and ONE change made: its Remarks retyped (his D3413 141 A — one change is enough in the Input window) */
async function popUpOneChange(): Promise<any> {
  const x = await popUpOpen()
  await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: WORDS } }) })
  await settle()
  expect(remarks(), 'the premise: the words in the box').toBe(WORDS)
  return x
}
const WAYS: Array<{ way: string; go: () => Promise<void> }> = [
  { way: 'its ✕', go: () => press($('#inpEditClose'), 'the pop-up\'s ✕') },
  { way: 'Escape', go: escape },
  /* the grey surround: a press whose target is the veil itself (ui/outside.ts clickedOutside) */
  { way: 'a tap on its grey surround', go: () => press($('#inpEditPop'), 'the grey surround') },
]

describe('G1-6c (1) — the pop-up asks its own question after one change (his D3442 reading 14; card 154 part 1; D1622; D3413 141 A)', () => {
  for (const w of WAYS) {
    it(`${w.way}, one change: its own "Close it and lose them?", the pop-up still open, never G1's card`, async () => {
      await popUpOneChange()
      await w.go()
      expect(own(), 'its own question').not.toBeNull()
      expect(own()?.textContent).toContain('This input has unsaved changes. Close it and lose them?')
      expect(popUp(), 'the pop-up still open').toBe(true)
      expect(remarks(), 'as typed').toBe(WORDS)
      expect(g1(), 'never G1\'s card (the window\'s own question, never doubled)').toBeNull()
    })
    it(`${w.way}: Keep editing — the pop-up open as typed, nothing stored`, async () => {
      await popUpOneChange()
      const before = steps()
      await w.go()
      await press(tid('inped-escask-stay'), 'Keep editing')
      expect(own(), 'the card gone').toBeNull()
      expect(popUp(), 'still open').toBe(true)
      expect(remarks(), 'as typed').toBe(WORDS)
      expect(steps(), 'nothing stored').toBe(before)
    })
    it(`${w.way}: Discard and close — the pop-up closed, the words stored nowhere`, async () => {
      const x = await popUpOneChange()
      await w.go()
      await press(tid('inped-escask-go'), 'Discard and close')
      expect(popUp(), 'closed').toBe(false)
      expect(own(), 'no card left').toBeNull()
      expect(INPUTS.find((r: any) => r.iid === x.iid)?.remarks ?? '', 'the input as it was').not.toBe(WORDS)
      expect(storedAnywhere(WORDS), 'stored nowhere').toEqual([])
    })
  }
  it('the card is drawn in the pop-up, right under its head — where its ✕ is (pictures 09a, 09b)', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    const at = own()?.closest('.inped-xask-at')
    expect(at, 'in its anchor').toBeTruthy()
    expect(at?.closest('#inpEditPop .airpop-box'), 'inside the pop-up\'s box').toBeTruthy()
    expect(at?.previousElementSibling?.classList.contains('airpop-head'), 'right under the head that holds the ✕').toBe(true)
  })
  it('Escape on the standing card is Keep editing; a second Escape asks again', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await escape()
    expect(own(), 'Keep editing').toBeNull()
    expect(popUp()).toBe(true)
    await escape()
    expect(own(), 'asked again').not.toBeNull()
    expect(popUp()).toBe(true)
  })
  it('a press on the grey surround while the card stands is Keep editing, and closes nothing (his D3225)', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await pointerPress($('#inpEditPop'), 'the grey surround')
    expect(own(), 'the card gone, as Keep editing').toBeNull()
    expect(popUp(), 'the pop-up still open').toBe(true)
    expect(remarks()).toBe(WORDS)
  })
  it('the ✕ pressed again by a pointer while the card stands: Keep editing, nothing closes', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await pointerPress($('#inpEditClose'), 'the ✕ again')
    expect(popUp(), 'still open').toBe(true)
    expect(remarks()).toBe(WORDS)
  })
})

describe('G1-6c (1) — the pins: unchanged, Cancel and Save close as today (his D1622: "Cancel still closes at once")', () => {
  for (const w of WAYS) {
    it(`pin: nothing changed — ${w.way} closes quietly, no card`, async () => {
      await popUpOpen()
      await w.go()
      expect(own()).toBeNull()
      expect(g1()).toBeNull()
      expect(popUp(), 'closed').toBe(false)
    })
  }
  it('pin: Cancel with one change — closed at once, no card, nothing stored', async () => {
    const x = await popUpOneChange()
    await press($('#inpEditCancel'), 'Cancel')
    expect(own()).toBeNull()
    expect(popUp(), 'closed').toBe(false)
    expect(INPUTS.find((r: any) => r.iid === x.iid)?.remarks ?? '').not.toBe(WORDS)
  })
  it('pin: Save with one change — saved, closed, no card', async () => {
    const x = await popUpOneChange()
    await press($('#inpEditSave'), 'Save')
    expect(own()).toBeNull()
    expect(popUp(), 'closed').toBe(false)
    expect(INPUTS.find((r: any) => r.iid === x.iid)?.remarks, 'saved').toBe(WORDS)
  })
})

describe('G1-6c (1) — a door pressed with the pop-up\'s own card standing: one card, the door\'s; the pop-up closed by its quiet close', () => {
  it('a squadron pick by the keys: one card on screen, G1\'s; Discard — 149 in view, the pop-up closed, no card left', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    expect(own(), 'the premise: its own card standing').not.toBeNull()
    await topPickByKeys('u149')
    expect(g1Count(), 'G1\'s card').toBe(1)
    expect(own(), 'never two cards on screen').toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(UNIT).toBe('u149')
    expect(INPEDIT, 'the pop-up closed').toBeFalsy()
    expect(own(), 'no card left').toBeNull()
    expect(g1()).toBeNull()
    expect(storedAnywhere(WORDS)).toEqual([])
  })
  it('…Keep editing at the pick: 142 still in view, the pop-up open as typed', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await topPickByKeys('u149')
    await press(tid('discard-stay'), 'Keep editing')
    expect(UNIT).toBe('u142')
    expect(popUp(), 'still open').toBe(true)
    expect(remarks()).toBe(WORDS)
    expect(g1()).toBeNull()
  })
  it('the view switch by the keys: one card on screen, G1\'s; Discard — the member view, the pop-up closed, no card left', async () => {
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await keyPress($('#roleBadge'), 'the name badge, by the keys')
    expect(g1Count(), 'G1\'s card').toBe(1)
    expect(own(), 'never two cards on screen').toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(isAdmin(), 'the member view').toBe(false)
    expect(INPEDIT, 'the pop-up closed').toBeFalsy()
    expect(own(), 'no card left').toBeNull()
  })
  it('Logout: one card on screen, G1\'s, the pop-up named; Discard — closed, signed out', async () => {
    let reloads = 0
    const prev = setReloadSeam(() => { reloads++ }); unseam = () => setReloadSeam(prev)
    await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    await deskPress($('#logout'), 'the top bar\'s Logout')
    expect(g1Count(), 'G1\'s card').toBe(1)
    expect(own(), 'never two cards on screen').toBeNull()
    expect(document.body.textContent, 'its own question not asked twice').not.toMatch(/Close it and lose them\?[\s\S]*Close it and lose them\?/)
    await press(tid('discard-go'), 'Discard')
    expect(INPEDIT, 'the pop-up closed').toBeFalsy()
    await act(async () => { for (let i = 0; i < 50 && SESSION; i++) await new Promise(r => setTimeout(r, 5)) })
    expect(SESSION, 'signed out').toBeNull()
    expect(reloads, 'the page reloads, as at every sign-out').toBe(1)
  })
})

describe('G1-6c (1) — the card goes with the pop-up when it goes by another road', () => {
  it('an Undo removing its input (G1-4 asks there): one card on screen, G1\'s; Discard — the input removed, the pop-up closed, no card left', async () => {
    const x = await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    expect(own(), 'the premise: its own card standing').not.toBeNull()
    await deskPress($('#undoBtn'), 'the top bar\'s Undo')
    expect(g1Count(), 'G1\'s card (G1-4)').toBe(1)
    expect(own(), 'never two cards on screen').toBeNull()
    await press(tid('discard-go'), 'Discard')
    expect(INPUTS.some((r: any) => r.iid === x.iid), 'the input removed').toBe(false)
    expect(INPEDIT, 'the pop-up closed').toBeFalsy()
    expect(own(), 'no card left').toBeNull()
  })
  it('the pop-up closed by its quiet close while its card stands (a door\'s closing step): the card goes with it, and does not come back on the next input opened', async () => {
    const x = await popUpOneChange()
    await press($('#inpEditClose'), 'the pop-up\'s ✕')
    expect(own(), 'the premise: its own card standing').not.toBeNull()
    await doing(() => { setInpEdit(null) })
    expect(own(), 'gone with the pop-up').toBeNull()
    await doing(() => { setInpEdit(x) })
    expect(popUp(), 'opened again').toBe(true)
    expect(own(), 'no card left over').toBeNull()
  })
})
