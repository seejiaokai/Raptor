// @vitest-environment jsdom
/* WHO A TRACKER STUDENT IS (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]): one of the app's people, known by his fixed id
   alone, shown by the callsign he has in the app now. The people here are Raptor's own (PEOPLE through peoplewire.ts), so
   whatever crosses the bridge crosses here; a student is found by his person, never by a name. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, fireEvent, render } from '@testing-library/react'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl } from './storage.js'
import { getPeople } from './people.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { setHomeResolver } from '../engine/roster'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import SidePanel from './components/SidePanel.jsx'
import Header from './components/Header.jsx'
import { OrdModal } from './components/Modals.jsx'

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
const OK = /students & marks restored/i
const course = async (name = 'ZZ COURSE') => { await job(() => C.addCourse(), m => (/name/i.test(m) ? name : true)); await settle(); expect(C.roster).toEqual([]); return C.course as string }
const chips = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(SidePanel as any)); return [...d.querySelectorAll('.chips .chip')].map(x => (x.textContent || '').trim()) }
const drop = () => { const d = document.createElement('div'); d.innerHTML = renderToStaticMarkup(createElement(Header as any)); return [...d.querySelectorAll('option')].map(x => (x.textContent || '').trim()) }
const rows = () => { const t = (wb.snapshot() as any).tracker as Record<string, string>; return Object.fromEntries(Object.entries(t).sort()) }
/* the store's list of a chart, a row put in by hand (a state only a file or old data can bring today) */
const list = async (c: string, y: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:roster`)) || '[]')
const putList = async (c: string, y: string, l: any[]) => { await C.storeRecordForTests(`v3:${c}:${y}:roster`, JSON.stringify(l)); await restart() }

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

/* ---------- the callsign is the app's ---------- */
it('Z01 a callsign changed on Quals: shown at once on both charts, in the list, the picker and the card heads; his grade on him; no enrolment more', async () => {
  await course(); const [x, y] = charts(); await go(x!); await pick(A); const id = his(A); await grade(id, 'dco'); await go(y!); await pick(A)
  await callsign({ [A]: 'Osprey' })
  for (const k of [y!, x!]) { await go(k); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY'); expect(chips().join('|').toUpperCase()).toContain('OSPREY'); expect(drop().join('|').toUpperCase()).toContain('OSPREY'); expect(chips().join('|').toUpperCase()).not.toContain('RAVEN') }
  expect(has(A)).toBe('dco'); await restart(); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY')
})
it('Z05 archived, and his callsign then changed on Admin → Users: the course shows it', async () => { await course(); await pick(A); await archive(A); expect(C.nameOf(his(A)).toUpperCase()).toBe('RAVEN'); await callsign({ [A]: 'Osprey' }); expect(C.nameOf(his(A)).toUpperCase()).toBe('OSPREY') })
it('Z06 + Add never offers an archived, a deleted or a ground man, whatever crosses for the names', async () => {
  P.zzgnd = { cs: 'Ground', seat: 'GND', pers: true }; await archive(B); await del(M); const ids = getPeople().map((p: any) => p.id); expect(ids).toContain(A)
  let shown: string[] = []; await job(() => C.addStudent(), () => { shown = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).map((p: any) => p.key); return null }); expect(shown).toContain(A); for (const x of [B, M, 'zzgnd']) expect(shown).not.toContain(x)
})
it('Z07 the Tracker opened before the app\'s people have crossed: nobody blank, nobody off a list, nothing written; the names right once they have', async () => {
  await course(); await pick(A); await grade(his(A), 'dco'); const a = his(A), keep = { ...P }, was = rows()
  for (const k of Object.keys(P)) delete P[k]; await crossed(); await restart(); expect(C.roster.map((r: any) => r.id)).toEqual([a]); expect(C.nameOf(a), 'the callsign he was picked with').toBe('RAVEN'); expect(chips()[0]).toMatch(/[A-Za-z]{2}/); expect(rows()).toEqual(was)
  Object.assign(P, keep); await crossed(); expect(C.nameOf(a).toUpperCase()).toBe('RAVEN'); expect(has(A)).toBe('dco'); expect(rows()).toEqual(was)
})
it('Z08 a person the app does not hold at all (another browser\'s): shown by a name, never blank, never another man', async () => {
  const c = await course(); await pick(B); const y = C.curSylId(), l = await list(c, y); await putList(c, y, [...l, { id: 'sfar', name: 'FARMAN', pid: 'nobodyhere' }]); expect(C.roster.length).toBe(2); expect(C.nameOf('sfar')).toBe('FARMAN'); expect(chips()[1]).toContain('FARMAN')
})
it('Z23 changes in the app that are not about a student\'s name: the Tracker is told nothing, and draws nothing', async () => {
  await course(); await pick(A); await archive(B); let n = 0; const end = C.subscribe(() => { n++ }); for (let i = 0; i < 5; i++) notify(); end(); expect(n).toBe(0)
})
it('Z25 a deleted man with events to do leaves; a new man of his callsign, on the course already or picked after, stays', async () => {
  const c = await course(); await pick(A); await pick(N); await grade(his(N), 'marg'); await del(A); expect(all(A)).toEqual([]); await callsign({ [N]: 'Raven' }); expect(has(N)).toBe('marg'); await restart(); expect(has(N)).toBe('marg'); expect((await list(c, C.curSylId())).length).toBe(1)
})
it('Z26 archived, then restored, then deleted: he keeps his callsign, "archived" or "deleted" is said of him in full, and each is drawn at once', async () => {
  await course(); await pick(A); const a = his(A); let n = 0; const end = C.subscribe(() => { n++ })
  const read = () => [C.nameOf(a), C.goneWord(a), C.fullName(a)]; expect(read()).toEqual(['RAVEN', '', 'RAVEN'])
  await archive(A); expect(read()).toEqual(['RAVEN', 'archived', 'RAVEN · archived']); expect(n).toBeGreaterThan(0); n = 0
  P[A].archived = false; await crossed(); expect(read()).toEqual(['RAVEN', '', 'RAVEN']); expect(n).toBeGreaterThan(0); end()
  const c = C.course, y = C.curSylId(); await del(A); await putList(c, y, [{ id: a, name: 'RAVEN', pid: A, goneKept: true }]); expect(read()).toEqual(['RAVEN', 'deleted', 'RAVEN · deleted'])
})
