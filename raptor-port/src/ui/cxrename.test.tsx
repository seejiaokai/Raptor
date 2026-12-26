// @vitest-environment jsdom
/* A QUICK CANCEL REASON HALF RENAMED, THEN ESCAPE (his D550, D1011): the old name is back and the window stays; the next Escape closes it. The
   box saves as it is left, and a window that closes gives the keys back, so until 23 Dec 26 the half-typed name was saved. */
import { afterAll, beforeAll, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { askCx } from './board'
import { CXR_CFG } from '../engine/cxreasons'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
let host: HTMLDivElement, root: Root
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const click = async (el: Element | null) => { expect(el, 'click target exists').toBeTruthy(); await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) }) }
const type = async (el: HTMLInputElement, value: string) => {
  await act(async () => {
    el.focus()
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
const key = async (el: Element, k: string) => { await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) }) }
const nameBox = () => document.querySelector<HTMLInputElement>('#cxEdit .cxedit-row .cxedit-name')!
/* the window opened with the keys on a control of the page (the line he pressed), or on nothing */
async function openEdit(keysOnPage: boolean) {
  let b = document.getElementById('zzFrom') as HTMLButtonElement | null
  if (!b) { b = document.createElement('button'); b.id = 'zzFrom'; document.body.appendChild(b) }
  await act(async () => { if (keysOnPage) b!.focus(); else (document.activeElement as HTMLElement | null)?.blur?.() })
  await act(async () => { askCx({}, 'x', 'this line') })
  expect(($('#cxPop') as any).hidden).toBe(false)
  await click($('[data-cxedit]'))
}

beforeAll(async () => {
  initStore()
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click([...document.querySelectorAll<HTMLElement>('.nav a[data-page]')].find(a => a.dataset.page === 'editsched')!)
})
afterAll(async () => { await act(async () => { root.unmount() }); host.remove() })

it.each([['a line he pressed', true], ['nothing', false]] as const)('opened with the keys on %s: the first Escape puts the old name back, the second closes, and nothing is saved', async (_n, keys) => {
  const was = [...CXR_CFG]
  await openEdit(keys)
  const old = nameBox().value
  await type(nameBox(), 'TYPO')
  await key(nameBox(), 'Escape')
  expect([($('#cxPop') as any).hidden, nameBox().value, document.activeElement === nameBox()]).toEqual([false, old, true])
  await key(nameBox(), 'Escape')
  expect(($('#cxPop') as any).hidden).toBe(true)
  expect(CXR_CFG).toEqual(was)
})
