/* TEST-ONLY: the real page, signed in on Edit Schedule, for tests that work a wave's boxes as a person does: the week and
   the Scheduler Board drawn by the app itself, its history, its Undo and Redo, publishing and the published page. Day 0's
   first wave holds VL (off 12:40) and RU (13:40) under `L`; its second is a night wave. A test file calls `schedPage()` once,
   at its top, and says `@vitest-environment jsdom` itself. */
import { afterAll, afterEach, beforeAll, beforeEach, expect } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { initStore, wireStore, weekstashStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore, commitPublishALDay, commitSetDayApproved } from '../state/sched-commit'
import { setPage } from '../state/view'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { openScheduler, closeScheduler } from './board'
import { setAirKey } from './pops'
import { viewDayHTML } from './html'

const COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
export const WEEK = '#eWeek .day[data-day="0"]', BOARD = '#sbBoard'
/* the two pages, each with its own Undo and Redo */
export const PAGES: [string, string, string, string][] = [['Edit Schedule', WEEK, '#undoBtn', '#redoBtn'], ['the Scheduler Board', BOARD, '#sbUndo', '#sbRedo']]
export const L = ['09:40H: VL IN TIME', '10:40H: RU IN TIME']

export const $ = (s: string) => { const e = document.querySelector(s) as HTMLElement | null; expect(e, s).toBeTruthy(); return e! }
export const tick = () => act(async () => { await new Promise(r => setTimeout(r, 15)) })
export const focus = (el: HTMLElement) => act(async () => { el.focus() })
export const W = (g = 0) => DAYS[0].waves[g] as any
export const caret = () => document.activeElement as HTMLElement
export const key = async (el: HTMLElement, k: string, o: KeyboardEventInit = {}) => {
  await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o })) }); await tick()
}
export const click = async (el: HTMLElement) => { await act(async () => { el.click() }); await tick(); await tick() }
/* the mouse on another box: the press, the caret taken there, the lift */
export const go = async (el: HTMLElement) => {
  const p = (t: string) => el.dispatchEvent(Object.assign(new Event(t, { bubbles: true, cancelable: true }), { pointerType: 'mouse' }))
  await act(async () => { p('pointerdown'); el.focus(); p('pointerup') }); await tick()
}
/* what stands in a box replaced, the caret still in it */
export const fill = async (el: HTMLElement, html: string) => {
  await focus(el)
  await act(async () => { el.innerHTML = html; el.dispatchEvent(new Event('input', { bubbles: true })) })
  return el
}
export const leave = async (el: HTMLElement) => { await act(async () => { el.blur() }); await tick() }
/* another window: the browser tells the box it is left as the window goes, and entered as it comes back; the caret stays */
export const winGoes = async (el: HTMLElement) => { await act(async () => { el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) }); await tick(); expect(document.activeElement).toBe(el) }
export const winComes = (el: HTMLElement) => act(async () => { el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })) })

export const board = async () => { await act(async () => { openScheduler(0); notify() }); await tick() }
export const shut = async () => { await act(async () => { closeScheduler(); notify() }); await tick() }
export const lines = (g = 0) => [...document.querySelectorAll(`${WEEK} .intimes[data-intimes="0|${g}"] [data-itline]`)].map(e => e.textContent)
export const sign = () => Object.assign(signOf(0), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
export const publish = async () => { await act(async () => { sign(); commitSetDayApproved(0, true); notify() }); await tick() }
export const AL = async () => { await act(async () => { sign(); expect((commitPublishALDay(0) as any).ok).toBe(true); notify() }); await tick() }
/* the published page's first wave */
export const face = () => {
  const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); const g = d.querySelector('.go')!
  return { title: g.querySelector('.asd > span')!.textContent, lines: [...g.querySelectorAll('.intimes > span')].map(x => x.textContent) }
}

export function schedPage() {
  const DSNAP = JSON.stringify(DAYS), editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
  let host: HTMLDivElement, root: Root
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
      let el: HTMLElement | null = this
      while (el) { if (el.hasAttribute('contenteditable')) return el.getAttribute('contenteditable') !== 'false'; el = el.parentElement }
      return false
    } })
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterAll(async () => {
    await act(async () => { root.unmount() }); host.remove()
    if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable)
    else delete (HTMLElement.prototype as any).isContentEditable
  })
  beforeEach(async () => {
    DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d)); INPUTS.length = 0
    W(0).intimes = L.slice(); W(1).intimes = ['16:45H: VL IN TIME']
    Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
    setSession({ user: 'ad', role: 'admin' } as any); wireStore(); initStore(); ensureRowIds(DAYS)
    _resetTimeline(); installUndo(); setUndoHooks({ postRestore: schedPostRestore })
    registerUndoStore(schedStore, COLLS); registerUndoStore(weekstashStore, ['weekstash']); setCutoverModules(['sched', 'inputs', 'plan'])
    await act(async () => { root.render(<App />) })
    await act(async () => { setPage('editsched'); notify() }); await tick()
  })
  afterEach(async () => { await act(async () => { caret()?.blur?.(); setAirKey(null); closeScheduler(); notify() }); await tick(); _resetTimeline() })
}
