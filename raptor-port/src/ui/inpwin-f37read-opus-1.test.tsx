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
