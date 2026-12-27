// @vitest-environment jsdom
/* PRESSING ADD CLOSES "CLOSE IT AND LOSE THEM?" AT ONCE (his D3287, 4 Dec 26 — question F37's A: "You chose to add, so
   that question is over. Your first click on the OIL question picks its answer").
   The walk's F37 (docs/handpass/2026-12-05-msq-s2-u6d.md §15): the input window's ✕ card up, the keys moved to Add and
   Enter pressed — the OIL question opened IN FRONT with the ✕ card still up behind it, and the first press on "Yes:
   credit HO" was a press off that card: it only closed the card (D3225, D3286), a second press picking Yes. Reached by
   the keyboard only — a mouse press on Add with the card up is itself a press off the card.
   The same fault through the window's other doors, closed with it (chat 275's reading of D3287, told to him — not his
   words): any of the window's question cards left up behind one of its blocking questions (the OIL question, the
   document ask, the upchit summary, the medical clash) is answered as its Cancel the moment that question opens. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
const said: string[] = []
const realToast = HOOKS.toast
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const tid = (id: string) => $(`#inpEditPop [data-testid="${id}"]`) || $(`[data-testid="${id}"]`)
const admin = 'stiff'
const others = () => Object.keys(PEOPLE).filter(id => !PEOPLE[id].archived && !PEOPLE[id].deleted && !PEOPLE[id].special && !PEOPLE[id].san && !PEOPLE[id].pers && id !== admin && id !== 'bane')
const live = (iid: string) => INPUTS.find((r: any) => r.iid === iid) as any
/* a press the KEYBOARD makes — Enter or Space on a button is a click with no press count (`detail` 0), as jsdom's own
   `click()` sends it */
const keyPress = async (el: Element | null) => {
  expect(el, 'the button the keys are on').toBeTruthy()
  await act(async () => { (el as HTMLElement).focus(); (el as HTMLElement).click() })
}
/* a press a POINTER makes: its down, its let-go, then its click (`detail` 1) — what a mouse or a finger sends */
const pointer = (target: Element, type: string, x: number, y: number) => {
  const e = new Event(type, { bubbles: true, cancelable: true })
  for (const [k, v] of Object.entries({ pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x, clientY: y }))
    Object.defineProperty(e, k, { value: v })
  target.dispatchEvent(e)
  return e
}
const pointerPress = async (el: Element | null, x = 400, y = 400) => {
  expect(el, 'the control pressed').toBeTruthy()
  await act(async () => {
    pointer(el!, 'pointerdown', x, y)
    pointer(el!, 'pointerup', x, y)
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
  })
}
const type = async (sel: string, v: string) => {
  const el = $(sel) as HTMLInputElement
  expect(el, sel).toBeTruthy()
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })) })
}
/* 17 Oct 26 is a Saturday: a duty on it asks the OIL question */
const SAT = { type: 'Duty', date: 'Oct 17', allday: true, s: 0, e: 1439 }
const T0 = new Date(2026, 8, 1, 8, 0).getTime()
let n = 0
const rec = async (people: string[], over: any = {}) => {
  const r: any = { iid: 'f37-' + (++n), yr: 2026, remarks: 'weekend', mod: '2026-09-01', by: admin, at: T0, ...SAT, ...over }
  r.people = people.map(p => ({ p, by: admin, at: T0 }))
  await act(async () => { expect(writeInputs(() => { INPUTS.push(r) })).toBe(true); notify() })
  return live(r.iid)
}
const openNew = async (over: any = {}) => act(async () => { setInpEdit({ _new: true, _calendar: true, _ctx: 'i', person: admin, ...SAT, ...over }); notify() })
const openOn = async (r: any) => act(async () => { setInpEdit(live(r.iid)); notify() })
const xCard = () => tid('inped-escask')
const oilQ = () => $$('[data-testid="oilconf"]')
const oilAdd = () => $('[data-testid="oilconf-save"]') as HTMLButtonElement

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: admin, role: 'admin' }); setMe(admin)
  lwInitStore(memoryBackend()); lwSetRole('admin')
  setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
  said.length = 0
  HOOKS.toast = ((m: string) => { said.push(m) }) as any
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<><InputsPage /><InputEditor /></>) })
})
afterEach(async () => {
  await act(async () => { root.unmount(); setInpEdit(null) })
  /* a press of its own ends whatever a press off a card left eating (ui/AskCard.tsx, rule 3) */
  pointer(document.body, 'pointerdown', 9999, 9999); pointer(document.body, 'pointercancel', 9999, 9999)
  HOOKS.toast = realToast
  host.remove(); _resetFloatWins()
})

describe('D3287 — pressing Add closes "Close it and lose them?" at once', () => {
  it('F37: the ✕ card up, Enter on Add → the OIL question opens with the card GONE, and the first press on Yes picks it', async () => {
    const before = INPUTS.length
    await openNew()
    await type('#inpEditRmk', 'weekend brief')
    await pointerPress(tid('win-inputedit-x'))
    expect(xCard(), 'premise: ✕ asks "Close it and lose them?"').toBeTruthy()
    await keyPress($('#inpEditSave'))
    expect(oilQ(), 'premise: a weekend duty — Add opens the OIL question').toHaveLength(1)
    expect(xCard(), 'he chose to add: "Close it and lose them?" is gone at once').toBeNull()
    expect(oilAdd().disabled, 'premise: nothing answered yet').toBe(true)
    await pointerPress(tid('oil-yes'))
    expect(tid('oil-yes')!.getAttribute('aria-pressed'), 'ONE press on "Yes: credit" picks it').toBe('true')
    expect(oilAdd().disabled, 'and the OIL question’s Add is lit by that one press').toBe(false)
    await pointerPress(oilAdd())
    expect(INPUTS.length, 'one press on its Add files the input').toBe(before + 1)
    expect(tid('win-inputedit'), 'and the window is closed').toBeNull()
  })
  it('a changed input’s Save the same: the card gone the moment Enter is pressed on Save', async () => {
    const r = await rec([others()[0]])
    await openOn(r)
    await type('#inpEditRmk', 'changed')
    await pointerPress(tid('win-inputedit-x'))
    expect(xCard(), 'premise: the card is up').toBeTruthy()
    await keyPress($('#inpEditSave'))
    expect(oilQ(), 'premise: its OIL question was never answered — Save asks it').toHaveLength(1)
    expect(xCard()).toBeNull()
  })
  it('an Add that is refused closes the card too — he chose to add; the window and what he typed stay', async () => {
    await openNew({ date: undefined })
    await type('#inpEditRmk', 'no date yet')
    await pointerPress(tid('win-inputedit-x'))
    expect(xCard(), 'premise: the card is up').toBeTruthy()
    await keyPress($('#inpEditSave'))
    expect(said.join(' | '), 'premise: the Add was refused, in its own sentence').toMatch(/Pick a start date/)
    expect(xCard(), 'the card is gone').toBeNull()
    expect(tid('win-inputedit'), 'the window stays').toBeTruthy()
    expect(($('#inpEditRmk') as HTMLInputElement).value, 'with what he typed').toBe('no date yet')
  })
  it('THE LEFT-AS-IT-IS HALF (D3286): a MOUSE press on Add with the card up only closes the card — nothing added, no OIL question', async () => {
    const before = INPUTS.length
    await openNew()
    await type('#inpEditRmk', 'weekend brief')
    await pointerPress(tid('win-inputedit-x'))
    expect(xCard(), 'premise: the card is up').toBeTruthy()
    await pointerPress($('#inpEditSave'), 600, 600)
    expect(xCard(), 'the press off the card is its "Keep editing"').toBeNull()
    expect(oilQ(), 'and pressed nothing: no OIL question').toHaveLength(0)
    expect(INPUTS.length, 'nothing added').toBe(before)
    expect(tid('win-inputedit'), 'the window stays').toBeTruthy()
  })
})

describe('the same fault by the window’s other doors — a card never stays up behind a blocking question', () => {
  it('the ✕ card up, Enter on "Answer…" → the OIL question opens with the card gone; one press on Yes picks it', async () => {
    const r = await rec([others()[0]])
    await openOn(r)
    await type('#inpEditRmk', 'changed')
    await pointerPress(tid('win-inputedit-x'))
    expect(xCard(), 'premise: the card is up').toBeTruthy()
    await keyPress(tid('oil-answer'))
    expect(oilQ(), 'premise: "Answer…" opens the OIL question').toHaveLength(1)
    expect(xCard(), 'the card behind it is answered "Keep editing"').toBeNull()
    await pointerPress(tid('oil-yes'))
    expect(oilAdd().disabled, 'one press on Yes lights its Save').toBe(false)
    expect(($('#inpEditRmk') as HTMLInputElement).value, 'what he typed is still in the window').toBe('changed')
  })
  it('"Delete this input for all N people?" up, Enter on Save → the OIL question opens with that card gone, nobody deleted', async () => {
    const ppl = others().slice(0, 2)
    const r = await rec(ppl)
    await openOn(r)
    await type('#inpEditRmk', 'changed')
    await pointerPress($('#inpEditDel'))
    expect(tid('inped-delall'), 'premise: Delete asks first for a shared input').toBeTruthy()
    await keyPress($('#inpEditSave'))
    expect(oilQ(), 'premise: Save asks the OIL question').toHaveLength(1)
    expect(tid('inped-delall'), 'the card behind it is answered "Keep"').toBeNull()
    expect(live(r.iid), 'and the input is still there').toBeTruthy()
    await pointerPress(tid('oil-yes'))
    expect(oilAdd().disabled, 'one press on Yes lights its Save').toBe(false)
  })
})
