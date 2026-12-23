// @vitest-environment jsdom
/* THE GUARD RAIL'S STEP G1-4, PART (b) — "DISCARD WHAT YOU TYPED?" WHERE AN UNDO OR REDO CLOSES A FORM WHERE IT STANDS (chat
   323, the night of 8 Dec 26; the G1-4 brief, Revision 4 over 3 over 2, and its two fresh Fable checks — the first's F1 table
   "each form by what closes it today, never by 'the step touches its record'", the second's F5 and F2).

   His D3413 137 A: it asks wherever an Undo or Redo would close a form with two boxes changed (the Input window at one, 141 A);
   where the form stays open nothing is asked. So each form is asked about only where the step closes it today:
   - the Input window (both its shapes): the step REMOVES that input — a change to it leaves the window open, following it;
   - a squadron's row, a place's row on Admin → Squadrons: the step removes that squadron or place;
   - Give access: the step removes the request (a change of it is its own page's verdict — part (e),
     msq-guard-discard-undo-users.test.tsx);
   - the Users rows: their own judge's verdict — part (e), the same file.
   "Removed" is read over the step's own changes in the direction taken (the second check's F5): the last change of that
   record in the list is a delete.

   His D3442, ruled, reading 10: after Discard at an Undo no second "nothing was saved" note — "its picture shown before it is
   built": not built here, so the form closes as it does today, with its own note (those tests are `todo`, naming it).

   Written FIRST and seen failing on part (a)'s code, but for the pins. The world: three squadrons (withThird). */
import { describe, it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { CURPAGE, setPage, setInpView, setInpMode } from '../state/view'
import { units, unitsLoad } from '../state/units'
import { undoState, globalUndo } from '../undo/timeline'
import { notify } from '../state/store'
import { undoPress } from '../state/undo-wire'
import { closeNamedForm } from './guard'
import { INPEDIT, setInpEdit } from './pops'
import { discardStanding } from './discard'
import { NEW_PLACE } from './squadrons-model'
import { $, tid, app, press, settle, typeIn, doing, guardTeardown, goAdmin, note } from '../test-support/msq-guard-testkit'
import { fileFor, windowWithWords, WORDS } from '../test-support/msq-guard-drops-kit'
import { removeInput } from './inputedit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
let unToast: (() => void) | null = null
afterEach(async () => { unToast?.(); unToast = null; await guardTeardown() })

const card = () => tid('discard-card')
const cardSub = () => card()?.querySelector('.askcard-sub')?.textContent ?? null
async function deskPress(el: Element | null, what: string) {
  expect(el, `${what} is drawn`).not.toBeNull()
  await act(async () => { (el as HTMLElement).focus() })
  await press(el, what)
}
const pressUndo = () => deskPress($('#undoBtn'), 'the top bar\'s Undo')
const pressRedo = () => deskPress($('#redoBtn'), 'the top bar\'s Redo')
function toasts(): string[] {
  const said: string[] = []
  const was = HOOKS.toast
  HOOKS.toast = (...a: any[]) => { said.push(String(a[0])); return (was as any)?.(...a) }
  unToast = () => { HOOKS.toast = was }
  return said
}
const hasInput = (x: any) => INPUTS.some((r: any) => r.iid === x.iid)
const remarks = () => ($('#inpEditRmk') as HTMLTextAreaElement | null)?.value ?? null
async function onInputs() { await doing(() => { setPage('inputs'); setInpView('table'); setInpMode('member') }) }

/* ================= the Input window on the Inputs page (inputedit) ================= */
describe('G1-4 (b) — the Input window over an input the Undo removes asks first, at one change (his D3413 137 A, 141 A)', () => {
  async function filedThenOpen(who: 'hunter' | 'ranger' = 'hunter'): Promise<any> {
    await app(who)
    await onInputs()
    const x = await fileFor(who === 'hunter' ? PID.hunter : PID.ranger, 'LL', '2026-07-27')
    await windowWithWords(x)
    expect(INPEDIT?.iid, 'the premise: its window open').toBe(x.iid)
    return x
  }
  it('Undo of its filing: the card under Undo naming the window; the input still filed, the window as typed', async () => {
    const x = await filedThenOpen()
    await pressUndo()
    expect(cardSub(), 'the card names the window').toBeTruthy()
    expect(discardStanding()?.at).toBe($('#undoBtn'))
    expect([hasInput(x), INPEDIT?.iid, remarks(), CURPAGE]).toEqual([true, x.iid, WORDS, 'inputs'])
  })
  it('Keep editing: the input still filed, the window as typed, nothing said', async () => {
    const x = await filedThenOpen()
    await pressUndo()
    const said = toasts()
    await press(tid('discard-stay'), 'Keep editing')
    expect([card(), hasInput(x), INPEDIT?.iid, remarks()]).toEqual([null, true, x.iid, WORDS])
    expect(said).toEqual([])
  })
  it('Discard: the input removed, the window closed, "Undid: …" said', async () => {
    const x = await filedThenOpen()
    await pressUndo()
    await press(tid('discard-go'), 'Discard')
    expect([card(), hasInput(x), INPEDIT]).toEqual([null, false, null])
    expect(undoState().canRedo, 'the Redo of it offered').toBe(true)
  })
  /* (built at G1-5 part (d) — his D3442 reading 10 and D3446, card 158: after Discard at an Undo or Redo no second note; the top
     bar's Undo and Redo hand the quiet closer, so the window closes before its own note) */
  it('Discard: no "That input was removed…" note after it, "Undid: …" said (his D3442 reading 10, D3446 card 158)', async () => {
    const x = await filedThenOpen()
    const said = toasts()
    await pressUndo()
    expect(cardSub(), 'the card stands').toBeTruthy()
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), INPEDIT]).toEqual([false, null])
    expect(said.filter(t => /removed while its window was open/.test(t)), 'no second note').toEqual([])
    expect(note()).toMatch(/^Undid: /)
  })
  it('the Redo twin: a Redo that removes the input under its window — Discard: no "That input was removed…" note', async () => {
    await app('hunter')
    await onInputs()
    const x = await fileFor(PID.hunter, 'LL', '2026-07-27')
    await doing(() => { removeInput(INPUTS.find((r: any) => r.iid === x.iid)) })
    expect(hasInput(x), 'the premise: removed').toBe(false)
    await pressUndo()
    expect(hasInput(x), 'the premise: put back by the Undo').toBe(true)
    await windowWithWords(INPUTS.find((r: any) => r.iid === x.iid))
    const said = toasts()
    await pressRedo()
    expect(cardSub(), 'the card stands').toBeTruthy()
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), INPEDIT]).toEqual([false, null])
    expect(said.filter(t => /removed while its window was open/.test(t)), 'no second note').toEqual([])
  })
  /* THE CLOSE AFTER THE STEP, HANDED BY HAND (the second Fable check's F7 items 2–3, F2): the app hands no closer yet (reading 10,
     above); a press handed one closes, after Discard and only once the step is seen taken, exactly the forms the step closed
     where they stood — so dropping the note later is the closer handed in ui/topstate.ts, nothing more */
  it('(by hand) a press that hands a closer: after Discard the step taken, the closer asked for the Input window alone, the window closed before its own note', async () => {
    const x = await filedThenOpen()
    const closed: string[] = []
    const said = toasts()
    await doing(() => { undoPress('undo', () => { globalUndo(); notify() }, id => { closed.push(id); closeNamedForm(id) }) })
    expect(cardSub(), 'the card').toBeTruthy()
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), INPEDIT, closed]).toEqual([false, null, ['inputedit']])
    expect(said.filter(t => /removed while its window was open/.test(t)), 'no note of the window\'s own').toEqual([])
  })
  it('(by hand) a closer handed, Keep editing: nothing closed, nothing taken', async () => {
    const x = await filedThenOpen()
    const closed: string[] = []
    await doing(() => { undoPress('undo', () => { globalUndo(); notify() }, id => { closed.push(id) }) })
    await press(tid('discard-stay'), 'Keep editing')
    expect([hasInput(x), INPEDIT?.iid, closed]).toEqual([true, x.iid, []])
  })
  it('a member (Ranger), his own Input window over his own input his Undo removes: the card (the second check\'s F4 (3))', async () => {
    const x = await filedThenOpen('ranger')
    await pressUndo()
    expect(cardSub()).toBeTruthy()
    expect([hasInput(x), INPEDIT?.iid]).toEqual([true, x.iid])
  })
  it('(pin — the step changes, not removes, the input under it) the window saved once, opened again with words, Undo of that edit: no card, the window open, the remark what the Undo went back to (his D4359)', async () => {
    await app('hunter')
    await onInputs()
    const x = await fileFor(PID.hunter, 'LL', '2026-07-27')
    await windowWithWords(x, 'first words')
    await press($('#inpEditSave'), 'Save')
    expect(INPUTS.some((r: any) => r.iid === x.iid && r.remarks === 'first words'), 'the premise: the edit saved').toBe(true)
    const now = INPUTS.find((r: any) => r.iid === x.iid)
    await doing(() => { setInpEdit(now) })
    await act(async () => { ($('#inpEditDate') as HTMLElement | null)?.focus() })
    const { fireEvent } = await import('@testing-library/react')
    await act(async () => { fireEvent.change($('#inpEditRmk')!, { target: { value: 'second words' } }) })
    await settle()
    await pressUndo()
    expect(card(), 'no card').toBeNull()
    expect([hasInput(x), INPEDIT?.iid, remarks()]).toEqual([true, x.iid, ''])
  })
  it('(pin) a Redo that puts the input back: no card', async () => {
    await app('hunter')
    await onInputs()
    const x = await fileFor(PID.hunter, 'LL', '2026-07-27')
    const y = await fileFor(PID.hunter, 'LL', '2026-07-29')
    await pressUndo()
    expect(hasInput(y), 'the premise: the second undone').toBe(false)
    await windowWithWords(x)
    await pressRedo()
    expect(card()).toBeNull()
    expect([hasInput(y), INPEDIT?.iid]).toEqual([true, x.iid])
  })
})

/* ================= the Input window over the schedule (inputdlg) ================= */
describe('G1-4 (b) — the Input window over Edit Schedule (inputdlg), its input removed by the Undo', () => {
  it('Undo of its filing pressed on Edit Schedule: the card; Discard — the input removed, the window closed', async () => {
    await app('hunter')
    const x = await fileFor(PID.hunter, 'LL', '2026-07-15')
    await doing(() => { setPage('editsched') })
    await windowWithWords(x)
    await pressUndo()
    expect(cardSub()).toBeTruthy()
    expect([hasInput(x), INPEDIT?.iid]).toEqual([true, x.iid])
    await press(tid('discard-go'), 'Discard')
    expect([hasInput(x), INPEDIT]).toEqual([false, null])
  })
})

/* ================= Admin → Squadrons: a squadron's row over a squadron the Undo removes ================= */
describe('G1-4 (b) — a squadron\'s row over the squadron the Undo removes asks first', () => {
  async function saberMakes151(): Promise<string> {
    await app('saber')
    await goAdmin('Squadrons')
    await press($('#sqNew'), '+ New squadron')
    await typeIn('#sqNewNum', '151')
    const admin = [...document.querySelectorAll<HTMLOptionElement>('#sqNewAdmin option')].find(o => o.value)
    await typeIn('#sqNewAdmin', admin!.value)
    await press($('#sqNewSave'), 'Save')
    unitsLoad()
    const made = units().find(u => u.num === '151')
    expect(made, 'the premise: 151 made').toBeTruthy()
    return made!.id
  }
  const has = (id: string) => { unitsLoad(); return units().some(u => u.id === id) }
  async function rowWithTwo(id: string) {
    await press($(`#sqList [data-unit="${id}"] .acc-tap`), `${id}'s row`)
    await typeIn('#sqPlace', NEW_PLACE)
    await typeIn('#sqPlaceName', 'Far base')
    expect($(`[data-moving="${id}"]`), 'the premise: the row open').not.toBeNull()
  }
  it('151 made (142 in view), 151\'s row open with a new place typed, Undo: the card naming 151\'s place; Keep editing: 151 still there', async () => {
    const id = await saberMakes151()
    expect(UNIT, 'the premise: 142 in view').toBe('u142')
    await rowWithTwo(id)
    await pressUndo()
    expect(cardSub()).toBe('151\'s place')
    await press(tid('discard-stay'), 'Keep editing')
    expect([has(id), !!$(`[data-moving="${id}"]`)]).toEqual([true, true])
  })
  it('Discard: 151 gone, its row closed', async () => {
    const id = await saberMakes151()
    await rowWithTwo(id)
    await pressUndo()
    await press(tid('discard-go'), 'Discard')
    expect([has(id), !!$(`[data-moving="${id}"]`), card()]).toEqual([false, false, null])
    expect(note()).toMatch(/^Undid: /)
    /* (G1-5 part (d) — his D3442 reading 10, D3446 card 158: no second note after Discard) */
    expect(document.body.textContent ?? '', 'no "…changed while it was open…" note').not.toMatch(/changed while it was open|was removed while/)
  })
  it('(pin — the step removes another squadron) 142\'s row open with a new place typed, Undo of "+ New squadron": no card, 151 gone, 142\'s row open as typed', async () => {
    const id = await saberMakes151()
    await rowWithTwo('u142')
    await pressUndo()
    expect(card()).toBeNull()
    expect([has(id), !!$('[data-moving="u142"]'), ($('#sqPlaceName') as HTMLInputElement)?.value]).toEqual([false, true, 'Far base'])
  })
})
