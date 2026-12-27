// @vitest-environment jsdom
/* A GREY UNDO OR REDO SAYS WHY WHERE THERE IS NO HOVER (his D350, D4252; the drawing docs/mock/2026-12-19-undo-refresh-postings/img/b8a.png).
   With a mouse the greyed arrow is truly disabled and its reason is the hover's. On a phone a tap on it shows the reason as a passing note in amber,
   and does nothing else: OIL Earn stays open. Words just typed in a box that saves itself are saved first, and then it is Undo that takes them back
   (his D4360). The wiring is undo-caret.test.tsx's: the page's and the board's buttons pressed through the DOM, on the real one undo. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { SCHED } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { initStore, wireStore, weekstashStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore } from '../state/sched-commit'
import { setOilDay, setPage } from '../state/view'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks, undoState } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { closeScheduler, openScheduler } from './board'
import { toggleOilMode, oilModeOn } from './oilmode'
import { txtGet } from '../engine/slots'
import { clearToast, toast } from './toast'
import { readSchedulerCss } from '../testing/scheduler-css'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const SCHED_COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
const DSNAP = JSON.stringify(DAYS), SAT = 5
const editableDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
const wasMatch = window.matchMedia, was = { toast: HOOKS.toast, day: HOOKS.oilEarningDay, iso: HOOKS.oilDayISO, sent: HOOKS.oilSentinel }
let host: HTMLDivElement
let root: Root
let said: [string, unknown][] = []
const $ = (sel: string) => { const el = document.querySelector(sel) as HTMLElement | null; expect(el, sel).toBeTruthy(); return el! }
const tick = (ms = 15) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const focus = (el: HTMLElement) => act(async () => { el.focus() })
const tap = async (sel: string) => { await act(async () => { $(sel).click() }); await tick(); await tick() }
/* only the device's own answer: never one about its width, so this is an iPhone on its side as much as one held up */
const phone = () => { (window as any).matchMedia = (q: string) => ({ matches: q === '(hover: none)', media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) }
const draw = async () => {
  await act(async () => { root.render(<App />) })
  await act(async () => { setPage('editsched'); notify() })
  said = []
}
const grey = (sel: string) => { const b = $(sel) as HTMLButtonElement; return b.disabled ? 'disabled' : b.getAttribute('aria-disabled') === 'true' ? 'hears a tap' : 'lit' }
const words = () => said.map(x => x[0])
const nothings = () => words().filter(w => /^Nothing/.test(w))

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    let el: HTMLElement | null = this
    while (el) { if (el.hasAttribute('contenteditable')) return el.getAttribute('contenteditable') !== 'false'; el = el.parentElement }
    return false
  } })
})
afterAll(() => {
  if (editableDescriptor) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editableDescriptor)
  else delete (HTMLElement.prototype as any).isContentEditable
})
beforeEach(() => {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
  setSession({ user: 'ad', role: 'admin' } as any)
  wireStore(); initStore(); ensureRowIds(DAYS)
  _resetTimeline(); installUndo()
  setUndoHooks({ postRestore: schedPostRestore })
  registerUndoStore(schedStore, SCHED_COLLS)
  registerUndoStore(weekstashStore, ['weekstash'])
  setCutoverModules(['sched', 'inputs', 'plan'])
  HOOKS.toast = (m: any, k?: any) => { said.push([String(m), k]); toast(m, k) }
})
afterEach(async () => {
  await act(async () => { (document.activeElement as HTMLElement)?.blur?.() }); await tick()
  await act(async () => { setOilDay(null); closeScheduler(); notify() })
  await act(async () => { root.unmount() }); host.remove()
  clearToast(); _resetTimeline()
  window.matchMedia = wasMatch
  HOOKS.toast = was.toast; HOOKS.oilEarningDay = was.day; HOOKS.oilDayISO = was.iso; HOOKS.oilSentinel = was.sent
})
const box = () => $('#eWeek .day[data-day="0"] [data-txt="ff:0.0.0.br"]')

describe('a phone: a tap on a grey arrow shows its reason', () => {
  it.each([['the top bar', '#undoBtn', '#redoBtn', false], ['the Scheduler Board', '#sbUndo', '#sbRedo', true]] as const)('%s: "Nothing to undo." and "Nothing to redo.", in amber', async (_, undo, redo, board) => {
    phone(); await draw()
    if (board) await act(async () => { openScheduler(0); notify() })
    expect([grey(undo), grey(redo)]).toEqual(['hears a tap', 'hears a tap'])
    await tap(undo)
    const note = () => { const t = $('#toastEl'); return [t.textContent, t.style.opacity, t.style.color] }
    expect(note()).toEqual(['Nothing to undo.', '1', 'var(--adv)'])
    await tap(redo)
    expect(note()).toEqual(['Nothing to redo.', '1', 'var(--adv)'])
    expect(said).toEqual([['Nothing to undo.', 'warn'], ['Nothing to redo.', 'warn']])
  })
  it('a double tap says it once; a tap after it says it again', async () => {
    phone(); await draw()
    await tap('#undoBtn'); await tap('#undoBtn')
    expect(words()).toEqual(['Nothing to undo.'])
    await tick(600); await tap('#undoBtn')
    expect(words()).toEqual(['Nothing to undo.', 'Nothing to undo.'])
  })
  it('a double tap on the last Undo takes it back, and the second tap puts no reason over its note', async () => {
    phone(); await draw()
    await focus(box()); box().textContent = '0815'; await act(async () => { box().blur() }); await tick()
    expect([txtGet('ff:0.0.0.br'), grey('#undoBtn')]).toEqual(['08:15', 'lit'])
    await tap('#undoBtn'); await tap('#undoBtn')
    expect([txtGet('ff:0.0.0.br') === '08:15', grey('#undoBtn'), nothings()]).toEqual([false, 'hears a tap', []])
  })
  it('it wears the grey look the disabled one wears', () => {
    const css = readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).toMatch(/\.abtn\.hbtn\[disabled\],\.abtn\.hbtn\[aria-disabled="true"\]\{opacity:\.35;cursor:not-allowed\}/)
  })
})

describe('a PC: the grey arrow is truly disabled, and a click says nothing', () => {
  it.each([['the top bar', '#undoBtn', '#redoBtn', false], ['the Scheduler Board', '#sbUndo', '#sbRedo', true]] as const)('%s', async (_, undo, redo, board) => {
    await draw()
    if (board) await act(async () => { openScheduler(0); notify() })
    expect([grey(undo), grey(redo), $(undo).getAttribute('aria-disabled'), $(undo).title, $(redo).title]).toEqual(['disabled', 'disabled', null, 'Nothing to undo.', 'Nothing to redo.'])
    await tap(undo); await tap(redo)
    expect(words()).toEqual([])
  })
})

describe('OIL Earn', () => {
  it('a grey tap says the reason and leaves it open', async () => {
    HOOKS.oilEarningDay = (di: number) => di === SAT
    HOOKS.oilDayISO = (di: number) => (di === SAT ? '2026-07-18' : '2026-07-15')
    HOOKS.oilSentinel = () => ['bane', 'stiff']
    phone(); await draw()
    await act(async () => { openScheduler(SAT); notify() })
    await act(async () => { toggleOilMode(SAT); notify() })
    said = []
    expect([oilModeOn(SAT), grey('#sbUndo')], 'the premise: in OIL Earn, nothing to undo').toEqual([true, 'hears a tap'])
    await tap('#sbUndo')
    expect([oilModeOn(SAT), words()]).toEqual([true, ['Nothing to undo.']])
  })
})

describe('words just typed in a box that saves itself', () => {
  const typed = async () => {
    phone(); await draw()
    const first = txtGet('ff:0.0.0.br')
    await focus(box()); box().textContent = '0815'
    expect([first === '08:15', grey('#undoBtn'), undoState().canUndo], 'the premise: typed, not saved, the arrow still grey').toEqual([false, 'hears a tap', false])
    return first
  }
  it('a tap on the grey Undo saves them and takes them back: Redo brings them', async () => {
    const first = await typed()
    await tap('#undoBtn')
    expect([txtGet('ff:0.0.0.br'), nothings()]).toEqual([first, []])
    await tap('#redoBtn')
    expect(txtGet('ff:0.0.0.br')).toBe('08:15')
  })
  it('a tap on the grey Redo saves them and says there is nothing to redo', async () => {
    await typed()
    await tap('#redoBtn')
    expect([txtGet('ff:0.0.0.br'), nothings()]).toEqual(['08:15', ['Nothing to redo.']])
  })
})
