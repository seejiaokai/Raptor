// @vitest-environment jsdom
/* [TRK-LINE-LOSES-LINK] (28 Dec 26, his "yes, fix those two faults in talon") — A DRAWN LINE AND THE PREREQUISITE IT MAKES
   ARE KEPT TOGETHER OR DROPPED TOGETHER. The line lives in the chart's layout record and its prerequisite in the event list;
   the layout record was stored whole on every chart edit while the event list waits for ✓ Save changes, so leaving without
   saving kept the line and dropped the prerequisite: the chart showed ACG-05 → ACG-07 and "Plannable now" offered ACG-07
   before ACG-05 was done. A structure edit waits for the button (docs/ui-contracts.md, "The STORE is the record"); a moved
   ball goes on saving itself.
   Every case leaves the chart the way a person does (another syllabus picked, the edits given up), then comes back: the
   chart is then read from the store, as after a reload. Its own file so the Tracker engine boots fresh. */
import { beforeAll, afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import { initStore, resetSession } from '../state/store'
import { setTrkUnitProbe } from '../state/perms'

const C: any = core
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out waiting') }
/* the next question answered; its words handed back */
async function said(v: any = true) { await until(() => C.dlg); const m = C.dlg.msg; C.dlgClose(v); await tick(); return m }

let board: HTMLElement
beforeAll(async () => {
  initStore()
  resetSession({ user: 'ad', role: 'admin' })
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  Object.defineProperty(board, 'clientWidth', { configurable: true, get: () => 800 })
  Object.defineProperty(board, 'clientHeight', { configurable: true, get: () => 600 })
  await C.init()
  await C.whenLoaded()
})
afterAll(() => { board.remove(); setTrkUnitProbe(null) })

const y26 = () => C.sylIdOf('2026'), y24 = () => C.sylIdOf('2024')
/* the chart this case works on: a fresh copy of 2026, so no case meets another's edits */
let own = '', nth = 0
const lines = () => (C.layout.__lines || []) as any[]
const between = (p: string, c: string) => lines().filter(l => [l.a?.id, l.b?.id].includes(p) && [l.a?.id, l.b?.id].includes(c))
const needs = (c: string, p: string) => (C.byid[c].prereqs || []).includes(p)
/* what the chart shows and what it holds, for one pair */
const pair = (p: string, c: string) => ({ line: between(p, c).length > 0, link: needs(c, p) })

const ptr = (type: string, x: number, y: number) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: 1 })
  Object.defineProperty(e, 'pointerType', { value: 'mouse' }); Object.defineProperty(e, 'pointerId', { value: 7 })
  return e
}
/* a chart point as the screen point the mouse would be at (the canvas's pan and zoom, read off the page) */
const at = (x: number, y: number) => {
  const [tx, ty, k] = (document.getElementById('viewport')!.getAttribute('transform') || '').split(/[^-.0-9]+/).filter(Boolean).map(Number)
  return [x * k! + tx!, y * k! + ty!] as const
}
const svg = () => document.getElementById('flowSvg')!
const ballOf = (id: string) => [...document.querySelectorAll('#flowSvg .ball')].find(b => (b as HTMLElement).dataset.id === id)!
/* where the chart on screen has an event */
const place = async (id: string) => (await C.layoutSnapshotFor(C.curSylId(), C.SYL, true))[id] as { x: number, y: number }
const press = (x: number, y: number) => { svg().dispatchEvent(ptr('pointerdown', ...at(x, y))); svg().dispatchEvent(ptr('pointerup', ...at(x, y))) }
/* the Line tool: the right port of one event, then the left port of another */
async function draw(p: string, c: string) {
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('line')
  const a = await place(p), b = await place(c)
  press(a.x + 29, a.y); press(b.x - 29, b.y)
  C.setTool('move')
}
async function drag(id: string, dx: number, dy: number) {
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('move')
  const p = await place(id), ball = ballOf(id)
  ball.dispatchEvent(ptr('pointerdown', ...at(p.x, p.y)))
  ball.dispatchEvent(ptr('pointermove', ...at(p.x + dx, p.y + dy)))
  ball.dispatchEvent(ptr('pointerup', ...at(p.x + dx, p.y + dy)))
  await tick()
}
/* a drawn line picked with the Line tool, as a press on it does */
function pickLine(p: string, c: string) {
  if (!C.arrangeMode) C.toggleArrange()
  C.setTool('line')
  document.querySelector(`#flowSvg .linehit[data-lid="${between(p, c)[0].id}"]`)!.dispatchEvent(ptr('pointerdown', 1, 1))
}
/* away to another chart, the unsaved edits given up, and back: the chart as a reload would show it */
async function leaveAndReturn() {
  const go = C.switchSyllabus(y24())
  if (C.sylDirty) await said(true)
  await go; await C.whenLoaded()
  await C.switchSyllabus(own); await C.whenLoaded()
}
const save = async () => { await C.saveChangesClick(); expect(C.sylDirty, 'saved').toBe(false) }
const P = 'ACG-05', K = 'ACG-07'
const BOTH = { line: true, link: true }, NEITHER = { line: false, link: false }

beforeEach(async () => {
  await C.switchSyllabus(y26()); await C.whenLoaded()
  const d = C.dupSyl(); await said('LINK ' + ++nth); await d; await C.whenLoaded()
  own = C.curSylId()
  expect(own).not.toBe(y26())
  expect(pair(P, K), 'the premise: no line and no link between them').toEqual(NEITHER)
  expect(C.sylDirty).toBe(false)
})
afterEach(async () => {
  setTrkUnitProbe(null)
  while (C.dlg) { C.dlgClose(false); await tick() }
  if (C.sylDirty) { const go = C.switchSyllabus(y24()); await said(true); await go; await C.whenLoaded() }
  if (C.arrangeMode) C.toggleArrange()
})

describe('[TRK-LINE-LOSES-LINK] — a drawn line and its prerequisite, together', () => {
  it('drawn, then the chart left without ✓ Save changes: neither is kept', async () => {
    await draw(P, K)
    expect(pair(P, K), 'on screen: both').toEqual(BOTH)
    expect(C.sylDirty, '✓ Save changes is offered').toBe(true)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
  })
  it('drawn and saved: both are kept', async () => {
    await draw(P, K); await save(); await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
    expect(C.layout.__derived).toContain(P + '▸' + K)
  })
  it('a saved line deleted, then the chart left without saving: both are still there', async () => {
    await draw(P, K); await save()
    pickLine(P, K); await C.toolButtonClick('delball')
    expect(pair(P, K), 'on screen: neither').toEqual(NEITHER)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
  })
  it('a saved line\'s arrowhead turned, then the chart left without saving: the line points the way its link runs', async () => {
    await draw(P, K); await save()
    pickLine(P, K); C.arrowClick()
    expect(between(P, K)[0].arrow, 'on screen: turned round').toBe(1)
    await leaveAndReturn()
    expect(needs(K, P)).toBe(true)
    expect(between(P, K)[0].arrow ?? 0, 'the arrowhead as it was saved').toBe(0)
  })
  it('drawn, undone, then the chart left: neither', async () => {
    await draw(P, K); await C.doUndo()
    expect(pair(P, K)).toEqual(NEITHER)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
  })
  it('drawn, undone and redone, then the chart left without saving: neither', async () => {
    await draw(P, K); await C.doUndo(); await C.doRedo()
    expect(pair(P, K), 'on screen: both').toEqual(BOTH)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
  })
  it('drawn, undone, redone and saved: both', async () => {
    await draw(P, K); await C.doUndo(); await C.doRedo(); await save(); await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
  })
})

describe('[TRK-LINE-LOSES-LINK] — what goes on saving itself, and what waits', () => {
  it('a ball moved while a line waits: the ball\'s place is kept, the line is not', async () => {
    await draw(P, K)
    const was = await place(K)
    await drag(K, 40, 70)
    const now = await place(K)
    expect(now, 'it moved').not.toEqual(was)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
    expect(await place(K)).toEqual(now)
  })
  it('an event deleted and not saved: back at the place he had given it', async () => {
    await drag(K, 40, 70)
    const mine = await place(K)
    C.setTool('delball')
    ballOf(K).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await said(true); await until(() => !C.byid[K])
    await leaveAndReturn()
    expect(C.byid[K]).toBeTruthy()
    expect(await place(K)).toEqual(mine)
  })
  it('a font size not saved is not kept', async () => {
    if (!C.arrangeMode) C.toggleArrange()
    const was = C.currentFont()
    C.setFont(was + 3)
    await leaveAndReturn()
    expect(C.currentFont()).toBe(was)
  })
  it('↺ Reset layout not saved: the lines, their links and the places are as they were', async () => {
    await draw(P, K); await save(); await drag(K, 40, 70)
    const mine = await place(K)
    const r = C.resetLayoutClick(); await said(true); await r
    expect(between(P, K)).toEqual([])
    expect(C.sylDirty, '✓ Save changes is offered').toBe(true)
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
    expect(await place(K)).toEqual(mine)
  })
  it('↺ Reset layout, a ball moved, neither saved: only the ball moved has a new place', async () => {
    await draw(P, K); await save(); await drag(K, 40, 70); await drag('ACG-06', 0, 90)
    const mine = await place(K)
    const r = C.resetLayoutClick(); await said(true); await r
    await drag('ACG-06', 60, 60)
    const now = await place('ACG-06')
    await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
    expect(await place(K)).toEqual(mine)
    expect(await place('ACG-06')).toEqual(now)
  })
  it('↺ Reset layout, then ✓ Save changes: the lines stay gone', async () => {
    await draw(P, K); await save()
    const r = C.resetLayoutClick(); await said(true); await r
    await save(); await leaveAndReturn()
    expect(between(P, K)).toEqual([])
  })
})

describe('[TRK-LINE-LOSES-LINK] — the file and the copy', () => {
  it('Export without the unsaved edits: the file holds neither the line nor the link', async () => {
    await draw(P, K)
    const f = await C.collectCharts([own])
    const drawn = (f.layouts[own].__lines || []).filter((l: any) => l.a?.id === P && l.b?.id === K).length
    const linked = f.syllabi[own].find((e: any) => e.id === K).prereqs.includes(P)
    expect({ drawn, linked, listed: (f.layouts[own].__derived || []).includes(P + '▸' + K) }).toEqual({ drawn: 0, linked: false, listed: false })
  })
  it('Duplicate, "No — only in the copy": the copy holds both, the chart it came from neither', async () => {
    await draw(P, K)
    const d = C.dupSyl(); await said('__alt__'); await said('LINK COPY'); await d; await C.whenLoaded()
    expect(C.curSylName()).toBe('LINK COPY')
    expect(pair(P, K), 'the copy').toEqual(BOTH)
    await C.switchSyllabus(own); await C.whenLoaded()
    expect(pair(P, K), 'the original').toEqual(NEITHER)
  })
})

describe('[TRK-LINE-LOSES-LINK] — a ball\'s save refused while a line waits', () => {
  it('the ball goes back, the line and its link stay on the chart, still to be saved', async () => {
    await draw(P, K)
    const was = await place(K)
    setTrkUnitProbe(() => 'u149')
    await drag(K, 40, 70)
    expect(C.dlg?.msg).toBe('This change could not be saved.')
    C.dlgClose(true); await tick()
    setTrkUnitProbe(null)
    expect(await place(K), 'the ball is where it was').toEqual(was)
    expect(pair(P, K)).toEqual(BOTH)
    expect(C.sylDirty).toBe(true)
    await save(); await leaveAndReturn()
    expect(pair(P, K)).toEqual(BOTH)
  })
})

/* last: these two work on the shipped chart itself */
describe('[TRK-LINE-LOSES-LINK] — a chart the app ships', () => {
  beforeEach(async () => { await C.switchSyllabus(own = y26()); await C.whenLoaded() })
  it('never saved over: drawn, a ball moved, then left without saving: neither, and the chart\'s own lines are all there', async () => {
    const shipped = JSON.stringify(C.layout.__lines)
    expect(C.layout.__lines.length, 'the chart ships with lines').toBeGreaterThan(0)
    await draw(P, K); await drag(K, 40, 70); await leaveAndReturn()
    expect(pair(P, K)).toEqual(NEITHER)
    expect(JSON.stringify(C.layout.__lines)).toBe(shipped)
  })
  /* found by the plan's second reader, 28 Dec 26: ↺ Reset left the stored chart with no lines and with no word on which
     prerequisites lines had made; the load then took the shipped list of those, and the next line drawn took back every
     prerequisite on it that no line stands for now */
  it('↺ Reset layout kept, the chart opened again, one line drawn: every other prerequisite still stands', async () => {
    const others = () => C.SYL.flatMap((e: any) => (e.prereqs || []).map((p: string) => p + '▸' + e.id)).filter((k: string) => k !== P + '▸' + K).sort()
    const was = others()
    if (!C.arrangeMode) C.toggleArrange()
    const r = C.resetLayoutClick(); await said(true); await r
    await drag(K, 40, 70); await C.saveChangesClick(); await leaveAndReturn()
    await draw(P, K)
    expect(was.filter((k: string) => !others().includes(k)), 'prerequisites lost').toEqual([])
  })
  it('"Revert edits only": the line goes with the link it made', async () => {
    await draw(P, K); await save()
    const d = C.delSyl(); await said('__alt__'); await d; await C.whenLoaded()
    expect(C.sylHasOwnDef(own), 'reverted').toBe(false)
    expect(pair(P, K)).toEqual(NEITHER)
  })
})
