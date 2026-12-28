/* The presses the chart-saving tests share (trk-line-link.test.tsx, trk-chart-halves.test.tsx — [TRK-LINE-LOSES-LINK]):
   a line drawn, a ball dragged, a line's end or bend carried, the chart left and opened again. Every one goes through the
   chart's own pointer events and the app's own questions, and what the chart shows is read off the DRAWING — never
   through the function that builds an export, which can fall back to the stored place and report that instead (the plan's
   first read, find 6). */
import { afterAll, afterEach, beforeAll, expect } from 'vitest'
import * as core from './app/core.js'
import { DEFAULT_LAYOUTS } from './data/layouts.js'
import { storage } from './storage.js'
import { initStore, resetSession } from '../state/store'
import { setTrkUnitProbe } from '../state/perms'

export const C: any = core
export const tick = () => new Promise(r => setTimeout(r, 0))
export const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out waiting') }
/* the next question answered; its words handed back */
export async function said(v: any = true) { await until(() => C.dlg); const m = C.dlg.msg; C.dlgClose(v); await tick(); return m }

/* one Tracker, booted fresh for the file; `shipped` is what is stored right after that boot */
const shipped = new Map<string, string>()
export function useTrackerChart() {
  let board: HTMLElement
  beforeAll(async () => {
    initStore()
    resetSession({ user: 'ad', role: 'admin' })
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    Object.defineProperty(board, 'clientWidth', { configurable: true, get: () => 800 })
    Object.defineProperty(board, 'clientHeight', { configurable: true, get: () => 600 })
    await C.init()
    await C.whenLoaded()
    for (const k of (await storage.list('')).keys) shipped.set(k, (await storage.get(k))!.value)
  })
  afterEach(async () => {
    setTrkUnitProbe(null)
    window.dispatchEvent(ptr('pointercancel', 0, 0)); window.dispatchEvent(ptr('pointercancel', 0, 0, 'touch'))
    while (C.dlg) { C.dlgClose(false); await tick() }
    if (C.copyOpen) C.closeCopy()
    if (C.editId) C.closeEdit()
    if (C.sylDirty) { const go = C.switchSyllabus(awayId || y24()); await said(true); await go; await C.whenLoaded() }
    if (C.arrangeMode) C.toggleArrange()
  })
  afterAll(() => { board.remove(); setTrkUnitProbe(null) })
}

export const y26 = () => C.sylIdOf('2026'), y24 = () => C.sylIdOf('2024')
/* the chart a case works on */
let own = '', nth = 0, awayId = ''
export const ownId = () => own
export const open = async (id: string) => { await C.switchSyllabus(id); await C.whenLoaded(); own = id }
/* a chart the app ships, nothing on it ever changed: the store put back as the boot left it, whatever the cases before did */
export async function openShipped(id: string) {
  await open(y24())
  for (const k of (await storage.list('')).keys) if (!shipped.has(k)) await storage.delete(k)
  for (const [k, v] of shipped) await storage.set(k, v)
  await C.rehydrateForTests()
  C.trkStore.restore(C.trkStore.capture())
  await open(id)
  expect([storedLayout(), C.sylHasOwnDef(id), C.sylDirty], 'as shipped').toEqual([null, false, false])
}
/* a small chart of his own: seven of 2026's events, so it is drawn by the shipped map as a copy is, and drawn fast */
const SMALL = ['ACG-01', 'ACG-02', 'ACG-03', 'ACG-05', 'ACG-06', 'ACG-07', 'ACG-08']
export async function smallChart() {
  if (C.curSylId() !== y26()) await open(y26())
  const seven = JSON.parse(JSON.stringify(C.SYL)).filter((e: any) => SMALL.includes(e.id)).map((e: any) => ({ ...e, prereqs: e.prereqs.filter((p: string) => SMALL.includes(p)) }))
  const make = async (name: string, events: any[]) => {
    const a = C.addSyl(); await said(name); await a; await C.whenLoaded()
    C.toggleArrange(); expect(await C.saveSylText(JSON.stringify(events))).toBeNull(); await C.saveChangesClick(); C.toggleArrange()
    return C.curSylId() as string
  }
  if (!C.sylIdOf('SMALL AWAY')) awayId = await make('SMALL AWAY', seven.slice(0, 1))
  own = await make('SMALL ' + ++nth, seven)
}
/* a fresh copy of 2026, so no case meets another's edits */
export async function freshCopy() {
  await open(y26())
  const d = C.dupSyl(); await said('LINK ' + ++nth); await d; await C.whenLoaded()
  own = C.curSylId()
  expect(own).not.toBe(y26())
  expect(C.sylDirty).toBe(false)
}
/* away to another chart, the unsaved edits given up, and back: the chart as a reload would show it */
export async function leaveAndReturn() {
  const go = C.switchSyllabus(awayId || y24())
  if (C.sylDirty) await said(true)
  await go; await C.whenLoaded()
  await C.switchSyllabus(own); await C.whenLoaded()
}
export const save = async () => { await C.saveChangesClick(); expect(C.sylDirty, 'saved').toBe(false) }
/* the app refuses every Tracker save from here on, as it does past his move to another squadron */
export const refuseSaves = () => setTrkUnitProbe(() => 'u149')
export const allowSaves = () => setTrkUnitProbe(null)
export const NOT_SAVED = 'This change could not be saved.'

export const lines = () => (C.layout.__lines || []) as any[]
export const between = (p: string, c: string) => lines().filter(l => [l.a?.id, l.b?.id].includes(p) && [l.a?.id, l.b?.id].includes(c))
export const needs = (c: string, p: string) => (C.byid[c]?.prereqs || []).includes(p)
/* what the chart shows and what it holds, for one pair */
export const pair = (p: string, c: string) => ({ line: between(p, c).length > 0, link: needs(c, p) })
export const BOTH = { line: true, link: true }, NEITHER = { line: false, link: false }
/* the chart's stored layout record, or null where nothing is stored */
export const storedLayout = (id = own): string | null => {
  const v = C.trkStore.records().get('trk.layout/v3:master:lay:' + id)?.value
  return v == null || v === '' ? null : v
}

export const arrange = (tool: string) => { if (!C.arrangeMode) C.toggleArrange(); C.setTool(tool) }
/* the whole chart as it is drawn outside Edit chart layout, nothing picked: every ball, letter size, line, bend and arrow */
export function picture() {
  if (C.arrangeMode) { C.setTool('move'); C.toggleArrange() }
  C.renderBoard()
  return document.getElementById('flowSvg')!.innerHTML
}

export const ptr = (type: string, x: number, y: number, kind = 'mouse', id = 7) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: 1 })
  Object.defineProperty(e, 'pointerType', { value: kind }); Object.defineProperty(e, 'pointerId', { value: id })
  Object.defineProperty(e, 'isPrimary', { value: true })
  return e
}
const nums = (s: string | null) => (s || '').split(/[^-.0-9]+/).filter(Boolean).map(Number)
/* a chart point as the screen point the mouse would be at (the canvas's pan and zoom, read off the page) */
export const at = (x: number, y: number) => {
  const [tx, ty, k] = nums(document.getElementById('viewport')!.getAttribute('transform'))
  return [x * k! + tx!, y * k! + ty!] as const
}
export const svg = () => document.getElementById('flowSvg')!
export const ballOf = (id: string) => [...document.querySelectorAll('#flowSvg .ball')].find(b => (b as HTMLElement).dataset.id === id)!
/* where the chart on screen DRAWS an event */
export const place = (id: string) => {
  const [x, y] = nums(ballOf(id).getAttribute('transform'))
  return { x: x! + 29, y: y! + 29 }
}
export const press = (x: number, y: number) => { svg().dispatchEvent(ptr('pointerdown', ...at(x, y))); svg().dispatchEvent(ptr('pointerup', ...at(x, y))) }
/* the Line tool: the right port of one event, then the left port of another */
export async function draw(p: string, c: string) {
  arrange('line')
  const a = place(p), b = place(c)
  press(a.x + 29, a.y); press(b.x - 29, b.y)
  C.setTool('move')
}
export async function drag(id: string, dx: number, dy: number) {
  arrange('move')
  const p = place(id), ball = ballOf(id)
  ball.dispatchEvent(ptr('pointerdown', ...at(p.x, p.y)))
  ball.dispatchEvent(ptr('pointermove', ...at(p.x + dx, p.y + dy)))
  ball.dispatchEvent(ptr('pointerup', ...at(p.x + dx, p.y + dy)))
  await tick()
}
export const reset = async () => { arrange('move'); const r = C.resetLayoutClick(); await said(true); await r }
export const deleteBall = async (id: string) => { arrange('delball'); tap(ballOf(id)); await said(true); await until(() => !C.byid[id]) }
export const addBall = async (name: string) => { arrange('move'); const p = C.addModule('acad'); await said(name); await p }
export const tap = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
/* an event's prerequisites typed over in its own window, and the whole list changed in Edit events */
export async function editLinks(id: string, prereqs: string[]) {
  arrange('text'); C.openEdit(id)
  expect(await C.saveEdit({ text: C.byid[id].label || id, type: C.byid[id].type, num: C.byid[id].num || '', links: prereqs.join(', '), crew: '', pre: '' })).toBeNull()
}
export async function editList(change: (list: any[]) => any[]) { arrange('move'); expect(await C.saveSylText(JSON.stringify(change(JSON.parse(JSON.stringify(C.SYL)))))).toBeNull() }
export const without = (id: string, p: string) => (l: any[]) => l.map(e => e.id === id ? { ...e, prereqs: e.prereqs.filter((x: string) => x !== p) } : e)
/* the chart whole: its events with their prerequisites, the drawing, and which crossings are merged */
export const chart = () => {
  /* (a shipped chart nothing was changed on holds no list of its own: the one it ships with is in force) */
  const ships = (DEFAULT_LAYOUTS as any)[C.curSylName()]
  const list = (k: string) => [...(C.layout[k] || ships?.[k] || [])].sort().join()
  return { events: JSON.stringify(C.SYL), drawn: picture(), merges: list('__merges'), unmerges: list('__unmerges') }
}
export const links = () => C.SYL.flatMap((e: any) => (e.prereqs || []).map((p: string) => p + '▸' + e.id)).sort() as string[]
/* a drawn line picked, as a press on it does */
export function pickLine(p: string, c: string, tool = 'line') {
  arrange(tool)
  document.querySelector(`#flowSvg .linehit[data-lid="${between(p, c)[0].id}"]`)!.dispatchEvent(ptr('pointerdown', 1, 1))
}
/* a picked line's handle taken hold of and carried by (dx, dy); `lift` lets it go, else it is left in the hand */
export function carry(handle: Element, dx: number, dy: number, lift = true, kind = 'mouse') {
  const n = (k: string) => Number(handle.getAttribute(k))
  const x = handle.hasAttribute('cx') ? n('cx') : n('x') + 5, y = handle.hasAttribute('cy') ? n('cy') : n('y') + 5
  handle.dispatchEvent(ptr('pointerdown', ...at(x, y), kind))
  window.dispatchEvent(ptr('pointermove', ...at(x + dx / 2, y + dy / 2), kind))
  window.dispatchEvent(ptr('pointermove', ...at(x + dx, y + dy), kind))
  const up = () => window.dispatchEvent(ptr('pointerup', ...at(x + dx, y + dy), kind))
  if (lift) up()
  return { up, cancel: () => window.dispatchEvent(ptr('pointercancel', ...at(x + dx, y + dy), kind)) }
}
/* the handle at the finishing end of a drawn line */
export const endHandle = (p: string, c: string) => { pickLine(p, c, 'editlines'); return [...document.querySelectorAll('#flowSvg .lend')].pop()! }
