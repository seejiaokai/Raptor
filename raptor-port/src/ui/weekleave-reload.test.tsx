// @vitest-environment jsdom
/* THE LINE HALF TYPED AS THE WEEK IS SWIPED AWAY, READ BACK AFTER A RELOAD ([INTIME-WEEK-STEP-CARET]). The screen half is
   ui/weekleave.test.tsx; here the page is loaded afresh from what was stored: the week left holds the line, and the week come
   to was never written. A real whiteboard and a second boot on the same store (harness: ui/putback-reload.test.ts). */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { MemoryBackend } from '../storage/memory'
import { bootStorage } from '../storage/boot'
import { makeSchema, schemaJSON } from '../storage/schema'
import { settingsAdapter } from '../storage/adapters'
import type { Postman } from '../storage/postman'
import { hydrate, wirePersist } from '../state/persist'
import { initStore, resetSession, loadWeek, notify } from '../state/store'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { stashClear, stashHas } from '../engine/weekstash'
import { storeBackend } from '../engine/hooks'
import { setSession } from '../state/auth'
import { setPage } from '../state/view'
import { signIn, sessionFor, accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline } from '../undo/timeline'
import '../tracker/fold'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const NOW = '13/07/2026', NEXT = '20/07/2026'
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable'), wide = window.innerWidth
let postman: Postman | null = null, host: HTMLDivElement, root: Root
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 15)) })
const lines = () => [...(DAYS[0].waves[0] as any).intimes]
const boot = async (be: MemoryBackend) => {
  const r = await bootStorage(be); postman = r.postman
  await act(async () => {
    storeBackend.impl = settingsAdapter(r.wb); hydrate(r.wb); initStore(); wirePersist(r.wb); accountsLoad(); unitsLoad()
    resetSession(sessionFor(signIn('ad', 'a'))); setPage('editsched'); notify()
  }); await tick()
}
const down = async () => { if (!postman) return; await act(async () => { await postman!.flush() }); postman.detach(); postman = null; await act(async () => { setSession(null); resetSession(null) }); stashClear() }
const touch = (type: string, x: number) => act(async () => {
  const pt = [{ clientX: x, clientY: 200 }]
  document.querySelector('#eWeek .day')!.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: type === 'touchend' ? [] : pt, changedTouches: pt }))
})

beforeEach(async () => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]'); return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true, writable: true })
  _resetTimeline(); installGlobalUndo()
  host = document.body.appendChild(document.createElement('div')); root = createRoot(host); await act(async () => { root.render(<App />) })
})
afterEach(async () => {
  await down(); await act(async () => { root.unmount() }); host.remove(); _resetTimeline(); storeBackend.impl = null
  Object.defineProperty(window, 'innerWidth', { value: wide, configurable: true, writable: true })
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
})

it('next week\'s Monday line half typed, a swipe back to this week, then a reload: the line is next week\'s, and this week was never stored', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  await boot(be); expect(String(CURWEEK)).toBe(NOW); const home = lines()
  await act(async () => { loadWeek(NEXT) }); await tick(); const theirs = lines()
  const line = document.querySelector('#eWeek [data-itline="0|0|0"]') as HTMLElement
  await act(async () => { line.focus(); line.textContent = 'VL IN TIME 0900'; line.dispatchEvent(new Event('input', { bubbles: true })) })
  const w = document.querySelector('#eWeek') as HTMLElement
  Object.defineProperty(w, 'scrollWidth', { value: 2800, configurable: true }); Object.defineProperty(w, 'clientWidth', { value: 400, configurable: true }); w.scrollLeft = 0
  await touch('touchstart', 100); await touch('touchmove', 180); await touch('touchend', 200); await tick()
  expect(String(CURWEEK), 'the swipe went back a week').toBe(NOW)
  await act(async () => { (document.activeElement as HTMLElement | null)?.blur() }); await tick()
  await down(); await boot(be)
  expect([stashHas(NEXT), stashHas(NOW)], 'stored: next week, and not this one').toEqual([true, false])
  expect(lines(), 'this week').toEqual(home)
  await act(async () => { loadWeek(NEXT) }); expect(lines(), 'next week').toEqual(['VL IN TIME 09:00', ...theirs.slice(1)])
})
