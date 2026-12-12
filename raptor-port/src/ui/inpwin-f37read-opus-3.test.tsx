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

it('negative check: delAll taken down by (b) — the keyboard ends in the OIL question, not on Delete', async () => {
  const ids = crew().slice(0, 2)
  const row: any = { iid: 'zz3', yr: 2026, remarks: 'w', mod: '2026-09-01', by: admin, at: 1, type: 'Duty', date: 'Oct 17', allday: true, s: 0, e: 1439 }
  row.people = ids.map(p => ({ p, by: admin, at: 1 }))
  await act(async () => { writeInputs(() => { INPUTS.push(row) }); notify() })
  await act(async () => { setInpEdit(INPUTS.find((x: any) => x.iid === 'zz3')); notify() })
  await type('#inpEditRmk', 'changed')
  await pointerPress($('#inpEditDel'))
  expect(tid('inped-delall')).toBeTruthy()
  await keyPress($('#inpEditSave'))
  expect(tid('inped-delall')).toBeNull()
  const a = document.activeElement as HTMLElement
  expect(!!a.closest('[data-testid="oilconf"]') || a.id === 'inpEditSave', 'keys: ' + (a.id || a.dataset.testid || a.tagName)).toBe(true)
})
