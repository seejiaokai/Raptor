// @vitest-environment jsdom
/* WHAT IS OPEN ON A STUDENT STANDS ONLY OVER THE SHEET IT WAS OPENED ON (1 Jan 27, [TRK-NO-TYPED-STUDENT]): the same course and
   chart, not read again from the store, and he still on its list. One rule at the one redraw door, core.js settleOpen, after
   the windows had been mended one by one six times. O01 to O09 and O11 to O15 were red on the code before it. The people are
   Raptor's own (PEOPLE through peoplewire.ts), as in trk-who.test.tsx, whose helpers these are.
   The design and its readers: docs/superpowers/plans/2027-01-01-trk-open-on-a-student-design.md */
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl } from './storage.js'
import { getPeople } from './people.js'
import { endTrackerSession } from './role.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { setHomeResolver } from '../engine/roster'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import SidePanel from './components/SidePanel.jsx'
import Header from './components/Header.jsx'
import { DlgModal, OrdModal } from './components/Modals.jsx'

const C: any = core, F: any = FMT, P: any = PEOPLE
const A = 'zzpa', B = 'zzpb', N = 'zzpn', M = 'zzpm'
let wb: Whiteboard, board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { await C.whenLoaded(); for (let i = 0; i < 4; i++) await tick() }
const crossed = async () => { indexCallsigns(); notify(); await settle() }
const man = (id: string, cs: string) => { P[id] = { cs, seat: 'FCP', q: 'OCU' } }
const callsign = async (o: Record<string, string>) => { for (const k in o) P[k].cs = o[k]; await crossed() }
const archive = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'admin' }); await crossed() }
const del = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); await crossed() }
const restart = async () => { C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await settle() }
/* one job, each question answered as it comes */
async function job(go: () => any, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false, err: any = null
  const p = (async () => go())().catch(e => { err = e }).then(() => { over = true })
  for (let i = 0; i < 4000 && !over; i++) { if (C.dlg) { const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)) } await tick() }
  if (!over) throw new Error('it never ended'); await p; if (err) throw err
  await settle(); while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
  return said
}
const pick = (pid: string) => job(() => C.addStudent(), m => (/crew member/i.test(m) ? { pick: pid } : true))
const all = (pid: string) => C.roster.filter((r: any) => (C.pidOf(r.id) || r.pid) === pid)
const his = (pid: string) => { const l = all(pid); expect(l.length, pid + ' is on this chart, once').toBe(1); return l[0].id as string }
const off = (pid: string) => job(() => C.removeStudent(his(pid)))
const go = async (y: string) => { await C.switchSyllabus(y); await settle(); expect(C.curSylId()).toBe(y) }
const ev = (i = 0) => C.SYL[i].id as string
async function grade(id: string, g: string, i = 0) { C.setActive(id); C.openPop(ev(i), { clientX: 1, clientY: 1 }); await C.popGrade(g); await settle(); C.closePop(); expect(C.gradeOf(id, ev(i)) || '0').toBe(g) }
const has = (pid: string, i = 0) => C.gradeOf(his(pid), ev(i))
const charts = () => C.orderedSylIds() as string[]
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file
const file = async () => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', students: await C.collectStudents() })))
async function bring(f: any) { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await job(() => C.importClick()) } finally { delete (window as any).__pickOpenForTests } }
const course = async (name = 'ZZ COURSE') => { await job(() => C.addCourse(), m => (/name/i.test(m) ? name : true)); await settle(); expect(C.roster).toEqual([]); return C.course as string }
const rows = () => { const t = (wb.snapshot() as any).tracker as Record<string, string>; return Object.fromEntries(Object.entries(t).sort()) }
/* the store's list of a chart, a row put in by hand (a state only a file or old data can bring today) */
const list = async (c: string, y: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:roster`)) || '[]')

const seed = { ...P }
beforeEach(async () => {
  for (const k of [A, B, N, M]) delete P[k]
  man(A, 'Raven'); man(B, 'Merlin'); man(N, 'Newman'); man(M, 'Fourth')
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { setHomeResolver(null); cleanup(); board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })

const lullsOf = async (id: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:lulls:${id}`)) || '[]').map((l: any) => l.start + '>' + l.end)
const lull = async (s: string, a: string, b: string) => { C.setActive(s); C.openLullPicker(s); await C.lullDayClick(a); await C.lullDayClick(b); await settle() }
const A1 = ['2027-01-11>2027-01-12'], B1 = ['2027-01-18>2027-01-19']
/* A and B on chart y, each with a period of his own; `onZ` alone on chart z; y in hand */
const twoCharts = async (onZ: string[] = [B], name = 'ZZ COURSE') => {
  await course(name); const y = C.curSylId() as string, z = charts().find(x => x !== y)!; for (const p of [A, B]) await pick(p); const a = his(A), b = his(B)
  await lull(a, '2027-01-11', '2027-01-12'); await lull(b, '2027-01-18', '2027-01-19'); await go(z); for (const p of onZ) await pick(p); await go(y)
  expect([await lullsOf(a), await lullsOf(b)], 'the premise').toEqual([A1, B1]); return { y, z, a, b }
}
const openAll = (s: string) => { C.openFailLog(s); C.openDownLog(s); C.openLullPicker(s); C.openLullCopy(s) }
const openNow = () => [C.failLog && 'Failures', C.downLog && 'Down days', C.lullPick && 'lull', C.lullCopy && 'Copy to', C.pop && 'marking', C.ordMode && 'Crew order'].filter(Boolean)
const shutAll = () => { C.closeFailLog(); C.closeDownLog(); C.closeLullPicker(); C.closeLullCopy(); C.closePop(); C.closeOrd() }
it('O01 Copy to… open on A with B ticked, the chart changed to one A is not on, Copy pressed: both men\'s periods as they were', async () => {
  const { z, a, b } = await twoCharts([B]); C.openLullCopy(a); C.toggleLullCopy(b, true); await go(z); await C.applyLullCopy(); await settle(); expect([await lullsOf(a), await lullsOf(b)]).toEqual([A1, B1])
})
it('O02 the same, the chart changed to one B is not on: his periods, out of sight, as they were', async () => {
  const { z, a, b } = await twoCharts([A]); C.openLullCopy(a); C.toggleLullCopy(b, true); await go(z); await C.applyLullCopy(); await settle(); expect([await lullsOf(a), await lullsOf(b)]).toEqual([A1, B1])
})
it('O03 the lull window open on A, its first day pressed, the chart changed, the second pressed: his periods as they were', async () => {
  const { z, a, b } = await twoCharts([B]); C.setActive(a); C.openLullPicker(a); await C.lullDayClick('2027-01-25'); await go(z); await C.lullDayClick('2027-01-26'); await settle(); expect([await lullsOf(a), await lullsOf(b)]).toEqual([A1, B1])
})
it('O04 all that is open on A shuts as the chart changes, as the course changes and as he is taken off the chart; an empty chart leaves nothing counted open', async () => {
  const { y, z, a } = await twoCharts([B]), shut: Record<string, any> = {}, c1 = C.course
  openAll(a); await go(z); shut.chart = openNow(); shutAll(); await go(y)
  openAll(a); await off(A); shut.remove = openNow(); shutAll()
  const empty = charts().find(x => x !== y && x !== z)!; openAll(his(B)); await go(empty); expect(C.roster, 'the premise').toEqual([]); shut.empty = openNow(); shutAll(); await go(y)
  openAll(his(B)); await job(() => C.addCourse(), m => (/name/i.test(m) ? 'ZZ OTHER' : true)); await settle(); expect(C.course).not.toBe(c1); shut.course = openNow(); shutAll()
  expect(shut).toEqual({ chart: [], remove: [], empty: [], course: [] })
})
it('O05 Crew order open, the chart changed under it, Save order: the other chart keeps its order, and the window is shut', async () => {
  const { y, z, a, b } = await twoCharts([B, A]); await go(z); const was = C.roster.map((r: any) => r.id); expect(was, 'the premise').toEqual([b, a]); await go(y)
  C.openOrdCrew(); const w = render(createElement(OrdModal as any)); await act(async () => { await go(z) }); w.rerender(createElement(OrdModal as any)); const open = openNow()
  const save = document.querySelector('#ordSave'); if (save) await act(async () => { fireEvent.click(save); await settle() }); w.unmount(); expect({ open, order: (await list(C.course, z)).map((r: any) => r.id) }).toEqual({ open: [], order: was })
})
it('O06 the marking window open on A as he is taken off the chart: shut, and a grade pressed then marks nobody', async () => {
  const { a, b } = await twoCharts([]); C.setActive(a); C.openPop(ev(), { clientX: 1, clientY: 1 }); await off(A); const open = openNow(); if (C.pop) { await C.popGrade('dco'); await settle() } expect({ open, b: C.gradeOf(b, ev()) || '0' }).toEqual({ open: [], b: '0' })
})
it('O07 "Remove his lull period?" answered yes in the turn his delete is signalled: his period stays on record', async () => {
  const { b } = await twoCharts([]); const p = C.removeLull(b, 0); await tick(); expect(C.dlg, 'the premise').toBeTruthy()
  Object.assign(P[B], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); indexCallsigns(); notify(); if (C.dlg) C.dlgClose(true); await p; await settle()
  expect(C.roster.some((r: any) => r.id === b), 'he has left').toBe(false); expect(await lullsOf(b)).toEqual(B1)
})
/* jsdom lays nothing out: the rows are given 40px boxes, as reorderdrag.test.tsx does */
const ROW = 40, TOPY = 100, ordRows = () => [...document.querySelectorAll('#ordList .ordrow')] as HTMLElement[]
const point = (type: string, y: number) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: 20, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1 })
it('O08 Crew order: A held by his grip as his delete comes, and let go under the last row: nobody else moves, on screen or in the saved order; another man held as A leaves is let go too', async () => {
  const rect = HTMLElement.prototype.getBoundingClientRect, efp = document.elementFromPoint, got: any = {}
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) { const i = ordRows().indexOf(this); return i < 0 ? rect.call(this) : ({ top: TOPY + i * ROW, bottom: TOPY + (i + 1) * ROW, left: 0, right: 400, width: 400, height: ROW, x: 0, y: TOPY + i * ROW, toJSON() {} } as DOMRect) }
  document.elementFromPoint = (_x: number, y: number) => (ordRows()[Math.floor((y - TOPY) / ROW)] || document.body) as Element
  try {
    await course(); for (const p of [A, B, M]) await pick(p); const [b, m] = [his(B), his(M)], { useSyncExternalStore } = await import('react')
    C.openOrdCrew(); const w = render(createElement(() => { useSyncExternalStore(C.subscribe, C.getVersion); return createElement(OrdModal as any) }))
    const at = ordRows().findIndex(r => (r.textContent || '').includes(C.nameOf(his(A)))); expect(at, 'the premise: he is the first row').toBe(0)
    await act(async () => { ordRows()[0].querySelector('.grip')!.dispatchEvent(point('pointerdown', TOPY + 20)) }); await act(async () => { window.dispatchEvent(point('pointermove', TOPY + ROW + 10)) }); expect(document.querySelectorAll('#ordList .dragging'), 'the premise: he is in the hand').toHaveLength(1)
    await act(async () => { await del(A) }); got.held = document.querySelectorAll('#ordList .dragging').length
    await act(async () => { window.dispatchEvent(point('pointermove', TOPY + 2 * ROW - 4)) }); await act(async () => { window.dispatchEvent(point('pointerup', TOPY + 2 * ROW - 4)) })
    await act(async () => { fireEvent.click(document.querySelector('#ordSave')!); await settle() }); w.unmount(); got.order = C.roster.map((r: any) => r.id); expect(got).toEqual({ held: 0, order: [b, m] })
  } finally { HTMLElement.prototype.getBoundingClientRect = rect; document.elementFromPoint = efp }
})
it('O09 a period set to its own days, and a copy that changes nothing: no Undo step, and Redo is kept (his D4590)', async () => {
  const { a, b } = await twoCharts([]), got: any = {}
  await grade(a, 'dco'); await C.doUndo(); await settle(); expect(C.canRedo(), 'the premise').toBe(true); C.openLullPicker(a, 0); await C.lullDayClick('2027-01-11'); await C.lullDayClick('2027-01-12'); await settle(); got.same = C.canRedo()
  C.openLullCopy(a); C.toggleLullCopy(b, true); await C.applyLullCopy(); await settle(); await grade(a, 'dco'); await C.doUndo(); await settle(); expect(C.canRedo(), 'the premise, again').toBe(true); C.openLullCopy(a); C.toggleLullCopy(b, true); await C.applyLullCopy(); await settle(); got.copy = C.canRedo()
  expect(got).toEqual({ same: true, copy: true }); expect([await lullsOf(a), await lullsOf(b)]).toEqual([A1, A1])
})
/* AND WHAT MUST STAY OPEN: a change that is no change of sheet */
it('O10 all four open on A stay open as B is picked, archived or given another callsign, or his pace saved', async () => {
  const { a, b } = await twoCharts([]), still = ['Failures', 'Down days', 'lull', 'Copy to']; openAll(a); expect(openNow(), 'the premise').toEqual(still); C.toggleLullCopy(b, true)
  C.setActive(b); await settle(); expect(openNow(), 'another man picked').toEqual(still); await C.setEpw(b, '3'); await settle(); expect(openNow(), 'his pace saved').toEqual(still)
  await callsign({ [B]: 'Osprey' }); expect(openNow(), 'a callsign').toEqual(still); await archive(B); expect(openNow(), 'archived').toEqual(still); expect(C.lullCopy.picked, 'and ticked still').toEqual([b]); shutAll()
})

/* ---------- a press or a job already begun (the two readers of the design, 1 Jan 27) ---------- */
const boxes = () => {
  const rect = HTMLElement.prototype.getBoundingClientRect, efp = document.elementFromPoint
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) { const i = ordRows().indexOf(this); return i < 0 ? rect.call(this) : ({ top: TOPY + i * ROW, bottom: TOPY + (i + 1) * ROW, left: 0, right: 400, width: 400, height: ROW, x: 0, y: TOPY + i * ROW, toJSON() {} } as DOMRect) }
  document.elementFromPoint = (_x: number, y: number) => (ordRows()[Math.floor((y - TOPY) / ROW)] || document.body) as Element
  return () => { HTMLElement.prototype.getBoundingClientRect = rect; document.elementFromPoint = efp }
}
const live = async (comp: any, props: any = {}) => { const { useSyncExternalStore } = await import('react'); return render(createElement(() => { useSyncExternalStore(C.subscribe, C.getVersion); return createElement(comp, props) })) }
it('O11 Crew order: a row in the hand as A–Z is pressed is let go: the list is A–Z, and nobody moves at the release', async () => {
  const undo = boxes()
  try {
    await course(); for (const p of [A, B, M]) await pick(p); const [a, b, m] = [his(A), his(B), his(M)]; C.openOrdCrew(); const w = await live(OrdModal)
    await act(async () => { ordRows()[0].querySelector('.grip')!.dispatchEvent(point('pointerdown', TOPY + 20)) }); await act(async () => { window.dispatchEvent(point('pointermove', TOPY + ROW + 30)) })
    await act(async () => { fireEvent.click(document.querySelector('#ordAlpha')!) }); await act(async () => { window.dispatchEvent(point('pointermove', TOPY + ROW + 30)) }); await act(async () => { window.dispatchEvent(point('pointerup', TOPY + ROW + 30)) })
    await act(async () => { fireEvent.click(document.querySelector('#ordSave')!); await settle() }); w.unmount(); expect(C.roster.map((r: any) => r.id)).toEqual([m, b, a])
  } finally { undo() }
})
it('O12 Save order pressed as another chart is on its way in, or as the session ends: no chart\'s order changes', async () => {
  const { y, z, a, b } = await twoCharts([B, A]); const orders = async () => [(await list(C.course, y)).map((r: any) => r.id), (await list(C.course, z)).map((r: any) => r.id)], was = await orders(); expect(was, 'the premise').toEqual([[a, b], [b, a]])
  const byChart: any[] = []; for (let n = 0; n < 40; n += 3) { C.openOrdCrew(); const sw = C.switchSyllabus(z); for (let i = 0; i < n; i++) await Promise.resolve(); const sv = C.saveCrewOrder(C.curSylId() === z ? [b, a] : [b, a].reverse()); await sw; for (let i = 0; i < 9 && C.dlg; i++) { C.dlgClose(true); await tick() } await sv; await settle(); while (C.dlg) { C.dlgClose(true); await tick() } byChart.push(await orders()); await go(y) }
  C.openOrdCrew(); const s2 = C.saveCrewOrder([b, a]); endTrackerSession(); await s2; await settle(); expect({ byChart, bySession: await orders(), corner: /crew order saved/.test(C.saveWords().text) }).toEqual({ byChart: byChart.map(() => was), bySession: was, corner: false })
})
it('O13 a button held on one man is not another man\'s button when he has gone: ✕ of a lull period, and the answer to a question', async () => {
  const { a } = await twoCharts([]); C.setActive(a); await settle(); const w = await live(SidePanel, { zoom: 1 }); const x = [...document.querySelectorAll('button')].filter(n => /lull/i.test(n.title || n.getAttribute('aria-label') || '') && /remove|delete/i.test(n.title || n.getAttribute('aria-label') || ''))
  expect(x.length, 'the premise: his ✕ is drawn').toBeGreaterThan(0); await act(async () => { await del(A) }); const lullX = x.some(n => n.isConnected); w.unmount(); await back2(A)
  const d = await live(DlgModal); let p1: any, p2: any; await act(async () => { p1 = C.uiConfirm('one', his(B)); p2 = C.uiConfirm('two') }); const ok = document.querySelector('#dlgOk')!; expect(ok, 'the premise').toBeTruthy()
  await act(async () => { await del(B) }); const answer = ok.isConnected && !!C.dlg; await act(async () => { while (C.dlg) C.dlgClose(null) }); await p1; await p2; d.unmount(); expect({ lullX, answer }).toEqual({ lullX: false, answer: false })
})
const back2 = async (id: string) => { Object.assign(P[id], { archived: false, deleted: false }); delete P[id].archivedBy; delete P[id].deletedFrom; await crossed() }
it('O14 "Remove his lull period?" open as the chart changes: he is on the new one too, and Yes removes that period; he is not, and the question goes, his period kept', async () => {
  for (const on of [true, false]) {
    const { z, b } = await twoCharts(on ? [B] : [A], 'ZZ ' + on); const p = C.removeLull(b, 0); await tick(); expect(C.dlg, 'the premise').toBeTruthy(); await go(z); expect(!!C.dlg, 'he is on it: ' + on).toBe(on); while (C.dlg) C.dlgClose(true); await p; await settle(); expect(await lullsOf(b), 'he is on it: ' + on).toEqual(on ? [] : B1)
  }
})
it('O15 Copy to two men, one of whom has those periods already, and the other then leaves: Undo takes back the change before it, not nothing', async () => {
  const { a, b } = await twoCharts([]); await pick(M); const m = his(M); await lull(m, '2027-01-11', '2027-01-12'); await grade(a, 'dco')
  C.openLullCopy(a); C.toggleLullCopy(b, true); C.toggleLullCopy(m, true); await C.applyLullCopy(); await settle(); expect(await lullsOf(b), 'the premise').toEqual(A1); await off(B); await C.doUndo(); await settle(); expect(C.gradeOf(a, ev()) || '0', 'the grade before it').toBe('0')
})
it('O16 the Syllabus and Course order windows hold no student: a chart change leaves them; + Add leaves what is open on another man; an Import, which reads the sheet afresh, shuts it', async () => {
  const { y, z, a } = await twoCharts([B]); for (const open of [C.openOrd, C.openOrdCourse]) { open(); await go(z); expect(openNow()).toEqual(['Crew order']); C.closeOrd(); await go(y) }
  const f = await file(); openAll(a); await pick(M); expect(openNow(), 'another man added').toEqual(['Failures', 'Down days', 'lull', 'Copy to']); await bring(f); expect(openNow(), 'read afresh').toEqual([]); expect([await lullsOf(a), await lullsOf(his(B))]).toEqual([A1, B1])
})
it('O17 Crew order: a man above the row in the hand leaves, or an arrow moves the list under it: it is let go, and what is saved is the list shown', async () => {
  const undo = boxes()
  try {
    for (const way of ['he leaves', 'an arrow']) {
      await course('ZZ ' + way); for (const p of [A, B, M]) await pick(p); const [a, b, m] = [his(A), his(B), his(M)]; C.openOrdCrew(); const w = await live(OrdModal)
      await act(async () => { ordRows()[2]!.querySelector('.grip')!.dispatchEvent(point('pointerdown', TOPY + 2 * ROW + 20)) }); await act(async () => { window.dispatchEvent(point('pointermove', TOPY + 10)) }); expect(document.querySelectorAll('#ordList .dragging'), 'the premise').toHaveLength(1)
      await act(async () => { if (way === 'he leaves') await del(A); else fireEvent.click(ordRows()[0]!.querySelectorAll('button')[1]!) }); expect(document.querySelectorAll('#ordList .dragging'), way).toHaveLength(0)
      await act(async () => { window.dispatchEvent(point('pointermove', TOPY + 10)) }); await act(async () => { window.dispatchEvent(point('pointerup', TOPY + 10)) })
      await act(async () => { fireEvent.click(document.querySelector('#ordSave')!); await settle() }); w.unmount(); expect(C.roster.map((r: any) => r.id), way).toEqual(way === 'he leaves' ? [b, m] : [b, a, m]); await back2(A)
    }
  } finally { undo() }
})
it('O19 two questions about one man, one behind the other, and he leaves: both are answered "cancelled", neither is left up', async () => {
  const { b } = await twoCharts([]); const p = C.uiConfirm('one', b), q = C.uiConfirm('two', b); expect(C.dlg.msg, 'the premise').toBe('one'); let up = ''; const un = C.subscribe(() => queueMicrotask(() => { if (C.dlg && !C.roster.some((r: any) => r.id === b)) up = C.dlg.msg }))
  await del(B); un(); expect({ up: up === 'two' ? 'left up' : '', dlg: C.dlg, got: [await p, await q] }).toEqual({ up: '', dlg: null, got: [false, false] }); expect(await lullsOf(b)).toEqual(B1)
})
/* a press between the new sheet and its redraw: nobody's finger is that quick, but what it would write is saved */
it('O18 Copy and a second day pressed at every step of a chart change: both men\'s periods as they were, no box says a change was not saved, and the new chart shows its list', async () => {
  const { y, z, a, b } = await twoCharts([B]); let hit = 0
  for (const press of ['copy', 'day']) for (let n = 0; n < 40; n += 3) {
    await go(y); if (press === 'copy') { C.openLullCopy(a); C.toggleLullCopy(b, true) } else { C.openLullPicker(a); await C.lullDayClick('2027-01-25') }
    const s = C.switchSyllabus(z); for (let i = 0; i < n; i++) await Promise.resolve(); if (C.curSylId() !== z) { shutAll(); await s; await settle(); continue }
    hit++; await (press === 'copy' ? C.applyLullCopy() : C.lullDayClick('2027-01-26')); await s; await settle(); const box = C.dlg && String(C.dlg.msg); while (C.dlg) { C.dlgClose(true); await tick() } shutAll(); expect([await lullsOf(a), await lullsOf(b), box, C.roster.map((r: any) => r.id)], press + ' ' + n).toEqual([A1, B1, null, [b]])
  }
  expect(hit, 'some press landed on the new chart').toBeGreaterThan(0)
}, 30_000)
/* the last read of the cure (1 Jan 27) */
it('O20 a Connect begun on one chart is not finished on the next: the first ball pressed there begins one, and links nothing', async () => {
  const { y, z } = await twoCharts([B]); if (!C.arrangeMode) await job(() => C.toggleArrange()); C.setTool('connect'); const press = async (id: string) => { const g = [...board.querySelectorAll('[data-id]')].find(n => (n as any).dataset.id === id)!; expect(g, 'the premise: the ball is drawn').toBeTruthy(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); await settle() }
  const from = ev(0); await press(from); await go(z); const pre = () => JSON.stringify(C.SYL.map((e: any) => [e.id, e.prereqs])), was = pre(); await press(ev(1)); const linked = pre() !== was, dirty = C.sylDirty
  if (C.arrangeMode) await job(() => C.toggleArrange()); await job(() => C.switchSyllabus(y)); expect({ linked, dirty }).toEqual({ linked: false, dirty: false })
})
it('O21 the Failures and the Down days button held on one man, and he leaves: neither is the next man\'s', async () => {
  const { a } = await twoCharts([]); C.setActive(a); await settle(); const w = await live(SidePanel, { zoom: 1 }), of = (re: RegExp) => [...document.querySelectorAll('button')].filter(n => re.test((n.textContent || '').trim()) || re.test(n.title || '') || re.test(n.getAttribute('aria-label') || ''))
  const fails = of(/^Failures$|Every failure/), down = of(/down days/i); expect([fails.length > 0, down.length > 0], 'the premise: both are drawn').toEqual([true, true])
  await act(async () => { await del(A) }); expect({ fails: fails.some(n => n.isConnected), down: down.some(n => n.isConnected) }).toEqual({ fails: false, down: false }); w.unmount()
})
it('O22 "Remove his lull period?" answered as the course changes to one where another man has his number and those dates (a file can bring that): that man\'s period stays, and it is said', async () => {
  const { b } = await twoCharts([]), c1 = C.course; await course('ZZ SECOND'); const c2 = C.course as string, y2 = C.curSylId() as string
  await C.storeRecordForTests(`v3:${c2}:${y2}:roster`, JSON.stringify([{ id: b, name: 'FOURTH', pid: M }])); await C.storeRecordForTests(`v3:${c2}:lulls:${b}`, JSON.stringify([{ start: '2027-01-18', end: '2027-01-19' }])); await C.switchCourse(c1); await settle(); expect(await lullsOf(b), 'the premise').toEqual(B1)
  const p = C.removeLull(b, 0); await tick(); expect(C.dlg, 'the premise').toBeTruthy(); const sw = C.switchCourse(c2); C.dlgClose(true); await sw; await tick(); const said = C.dlg && String(C.dlg.msg); while (C.dlg) { C.dlgClose(true); await tick() } await p; await settle()
  expect(C.course, 'the premise').toBe(c2); expect({ his: await lullsOf(b), said }).toEqual({ his: B1, said: C.NOT_SAVED })
})
it('O23 a period whose last day alone changes is a change, set or copied; and of two that begin on one day, the one asked about is the one removed', async () => {
  const { a, b } = await twoCharts([]); C.openLullPicker(a, 0); await C.lullDayClick('2027-01-11'); await C.lullDayClick('2027-01-15'); await settle(); expect(await lullsOf(a)).toEqual(['2027-01-11>2027-01-15'])
  await lull(b, '2027-01-11', '2027-01-13'); const p = C.removeLull(b, 1); await tick(); C.dlgClose(true); await p; await settle(); expect(await lullsOf(b), 'the premise: that one alone').toEqual(['2027-01-11>2027-01-13'])
  C.openLullCopy(a); C.toggleLullCopy(b, true); await C.applyLullCopy(); await settle(); expect(await lullsOf(b)).toEqual(['2027-01-11>2027-01-15'])
  await lull(b, '2027-01-11', '2027-01-20'); const l = await lullsOf(b); expect(l, 'the premise: two of one first day').toHaveLength(2); const q = C.removeLull(b, 1); await tick(); C.dlgClose(true); await q; await settle(); expect(await lullsOf(b)).toEqual([l[0]])
})
it('O24 "Remove his lull period?" answered yes, and the session ends before its turn: the period stays', async () => {
  const { b } = await twoCharts([]); const p = C.removeLull(b, 0); await tick(); expect(C.dlg, 'the premise').toBeTruthy(); C.dlgClose(true); endTrackerSession(); await p; await settle(); expect(await lullsOf(b)).toEqual(B1)
})
it('O25 Crew order: the mouse pressed on a row and not yet moved, as the man above leaves: that press is over, and nobody moves', async () => {
  const undo = boxes(), mouse = (type: string, y: number) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: 20, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1 })
  try {
    await course(); for (const p of [A, B, M]) await pick(p); const [b, m] = [his(B), his(M)]; C.openOrdCrew(); const w = await live(OrdModal)
    await act(async () => { ordRows()[1]!.querySelector('.onm')!.dispatchEvent(mouse('pointerdown', TOPY + ROW + 20)) }); await act(async () => { await del(A) })
    for (const y of [TOPY + 30, TOPY + 6, TOPY + 4]) await act(async () => { window.dispatchEvent(mouse('pointermove', y)) }); await act(async () => { window.dispatchEvent(mouse('pointerup', TOPY + 4)) })
    await act(async () => { fireEvent.click(document.querySelector('#ordSave')!); await settle() }); w.unmount(); expect(C.roster.map((r: any) => r.id)).toEqual([b, m])
  } finally { undo() }
})
it('O26 a period whose first day alone changes is a change; of two that end on one day, the one asked about is removed; Save order as the course changes, the chart the same, changes neither course', async () => {
  const { a, b, y } = await twoCharts([]); C.openLullPicker(a, 0); await C.lullDayClick('2027-01-09'); await C.lullDayClick('2027-01-12'); await settle(); expect(await lullsOf(a)).toEqual(['2027-01-09>2027-01-12'])
  await lull(b, '2027-01-15', '2027-01-19'); const l = await lullsOf(b); expect(l, 'the premise: two of one last day').toEqual(['2027-01-15>2027-01-19', '2027-01-18>2027-01-19']); const q = C.removeLull(b, 1); await tick(); C.dlgClose(true); await q; await settle(); expect(await lullsOf(b)).toEqual([l[0]])
  const c1 = C.course; await course('ZZ SECOND'); const c2 = C.course as string; await go(y); await C.storeRecordForTests(`v3:${c2}:${y}:roster`, JSON.stringify([{ id: b, name: 'MERLIN', pid: B }, { id: a, name: 'RAVEN', pid: A }])); await C.switchCourse(c1); await settle(); await go(y)
  const both = async () => [(await list(c1, y)).map((r: any) => r.id), (await list(c2, y)).map((r: any) => r.id)], was = await both(); expect(was, 'the premise').toEqual([[a, b], [b, a]])
  let landed = 0, said = 0; for (let n = 0; n < 40 && !said; n++) { C.openOrdCrew(); const sw = C.switchCourse(c2); for (let i = 0; i < n; i++) await Promise.resolve(); const early = C.course === c1; const sv = early ? C.saveCrewOrder([a, b]) : null; if (early) landed++; await sw; await sv; await settle(); while (C.dlg) { if (String(C.dlg.msg) === C.NOT_SAVED) said++; C.dlgClose(true); await tick() } C.closeOrd(); expect(await both(), 'pressed at ' + n).toEqual(was); await C.switchCourse(c1); await settle(); await go(y) }
  expect([landed > 0, said > 0], 'some were pressed before the course changed, and some of those refused and said').toEqual([true, true])
}, 40_000)
