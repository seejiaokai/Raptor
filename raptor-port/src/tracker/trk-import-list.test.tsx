// @vitest-environment jsdom
/* AN IMPORT'S STUDENTS AND THE STORED LISTS (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT], the plan's Task 4): one save for them
   all, made only if nothing here changed since they were matched. The set-up is trk-list-door.test.tsx's. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl, storage } from './storage.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { commandStream } from '../command/commit'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'

/* one press made here at the very moment a file's students have been matched to ours */
const trap = vi.hoisted(() => ({ go: null as null | (() => void), ran: 0 }))
vi.mock('./app/ids.js', async real => { const r: any = await real(); return { ...r, reconcileIds: (...a: any[]) => { const v = r.reconcileIds(...a), go = trap.go; trap.go = null; if (go) { trap.ran++; go() } return v } } })

const C: any = core, F: any = FMT, P: any = PEOPLE
const MEN = ['zzp1', 'zzp2', 'zzp3', 'zzp4', 'zzp5', 'zzp6', 'zzp7', 'zzp8', 'zzp9'], CS = ['Raven', 'Merlin', 'Newman', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth']
let wb: Whiteboard, board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { await C.whenLoaded(); for (let i = 0; i < 4; i++) await tick() }
const crossed = async () => { indexCallsigns(); notify(); await settle() }
const del = async (id: string) => { Object.assign(P[id], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); await crossed() }
const restart = async () => { C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await settle() }
async function job(go: () => any, ans: (m: string) => any = () => true) {
  const said: string[] = []; let over = false, err: any = null
  const p = (async () => go())().catch(e => { err = e }).then(() => { over = true })
  for (let i = 0; i < 4000 && !over; i++) { if (C.dlg) { const m = String(C.dlg.msg); said.push(m); C.dlgClose(ans(m)) } await tick() }
  if (!over) throw new Error('it never ended'); await p; if (err) throw err
  await settle(); while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
  return said
}
const pick = (pid: string) => job(() => C.addStudent(), m => (/crew member/i.test(m) ? { pick: pid } : true))
const go = async (y: string) => { await job(() => C.switchSyllabus(y)); expect(C.curSylId()).toBe(y) }
const charts = () => C.orderedSylIds() as string[]
const course = async (name: string) => { await job(() => C.addCourse(), m => (/name/i.test(m) ? name : true)); return C.course as string }
const list = async (c: string, y: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:roster`)) || '[]') as any[]
const rows = () => { const t = (wb.snapshot() as any).tracker as Record<string, string>; return Object.fromEntries(Object.entries(t).filter(([k]) => !k.endsWith(':plan')).sort()) }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file
const file = async (withCharts: any = undefined) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', ...(withCharts ? { charts: await C.collectCharts(withCharts) } : {}), students: await C.collectStudents() })))
async function bring(f: any, ans?: (m: string) => any) { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await job(() => C.importClick(), ans) } finally { delete (window as any).__pickOpenForTests } }
/* + Add works here and now: nothing refused, he is on it, and nobody left the stored list */
async function adds(pid: string, where: string) {
  const c = C.course, y = C.curSylId(), was = await list(c, y), said = await pick(pid)
  expect(said, where).not.toContain(C.NOT_SAVED); const now = await list(c, y)
  expect(now.map(e => e.pid), where).toEqual([...was.map(e => e.pid), pid]); expect(now.slice(0, was.length).map(e => e.id), where).toEqual(was.map(e => e.id)); expect(C.roster, where).toEqual(now)
}
const two = async () => { const a = C.curSylId() as string, b = charts().find(x => x !== a); if (b) return [a, b] as [string, string]; await job(() => C.dupSyl(), m => (/name/i.test(m) ? 'TWO' : true)); return [a, C.curSylId()] as [string, string] }
const seed = { ...P }
const get0 = storage.get, list0 = storage.list
beforeEach(async () => {
  trap.go = null; trap.ran = 0
  for (const k of MEN) delete P[k]
  MEN.forEach((k, i) => { P[k] = { cs: CS[i], seat: 'FCP', q: 'OCU' } })
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { storage.get = get0; storage.list = list0; board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })
const marks = async (c: string, y: string, s: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${y}:m:${s}`)) || '{}')
const his = (pid: string) => C.roster.find((r: any) => r.pid === pid)?.id as string
async function grade(id: string, g: string, i = 0) { C.setActive(id); C.openPop(C.SYL[i].id, { clientX: 1, clientY: 1 }); await C.popGrade(g); await settle(); C.closePop() }

it('E5 a man deleted, then + Add, Crew order and Import there: he alone is gone from the stored lists, and nothing is refused', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await adds(MEN[1]!, 'a'); await go(b); await adds(MEN[0]!, 'b'); await adds(MEN[2]!, 'b'); const f = await file()
  await del(MEN[0]!); expect((await list(c, a)).map(e => e.pid)).toEqual([MEN[1]]); expect((await list(c, b)).map(e => e.pid)).toEqual([MEN[2]]); await adds(MEN[3]!, 'after he left'); await job(() => C.saveCrewOrder(C.roster.map((r: any) => r.id).reverse()))
  const said = await bring(f); expect(said).not.toContain(C.NOT_SAVED); for (const y of [a, b]) expect((await list(c, y)).map(e => e.pid)).not.toContain(MEN[0]); expect((await list(c, b)).map(e => e.pid).sort()).toEqual([MEN[2], MEN[3]].sort()); await adds(MEN[4]!, 'after the Import'); await go(a); await adds(MEN[4]!, 'the other chart')
}, 60_000)

it('Y2 a file\'s entry linked to nobody that bears the number of a man here who is linked: his grade is not written over', async () => {
  const c = await course('ZZ ONE'); await pick(MEN[0]!); const id = his(MEN[0]!), y = C.curSylId(), ev = C.SYL[0].id; await grade(id, 'dco', 0)
  const f = await file(), on = f.students.byCourse[c].bySyllabus[y]; on.roster = [{ id, name: 'RAVEN' }]; on.marks = { [id]: { [ev]: { g: 'marg', f: 0 } } }
  const said = await bring(f); await restart();
  expect((await marks(c, y, id))[ev].g).toBe('dco'); expect(C.roster.find((r: any) => r.id === id).pid).toBe(MEN[0])
}, 60_000)

it('Y3 a course new to this Tracker brought in by a file: + Add works on it', async () => {
  const c = await course('ZZ ONE'); await pick(MEN[0]!); const y = C.curSylId(), f = await file()
  setStorageImpl(trackerTarget(new Whiteboard())); await restart(); await bring(f); await job(() => C.switchCourse(c)); if (C.curSylId() !== y) await go(y)
  expect(C.roster.length).toBe(1); const said = await pick(MEN[1]!); expect(C.roster.length).toBe(2)
}, 60_000)

it('Y4 a file\'s students saved while + Add is answered in the same moment (forced): the man added is still on the list', async () => {
  const out: any[] = []
  for (let k = 0; k < 40; k += 1) {
    const c = await course('ZZ R' + k); await pick(MEN[0]!); const y = C.curSylId(), f = await file(); let over = false
    ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); const said: string[] = []
    const add = C.addStudent(); await tick(); const imp = C.importClick()
    const both = Promise.all([add, imp]).then(() => { over = true })
    for (let i = 0; i < 100 && !(C.dlg && /crew member/i.test(C.dlg.msg)); i++) await tick()
    for (let i = 0; i < 20; i++) await tick()
    C.dlgClose(true && { pick: MEN[1] }); for (let i = 0; i < k; i++) await Promise.resolve()
    if (C.dlg && /also contains/.test(C.dlg.msg)) C.dlgClose(true)
    for (let i = 0; i < 2000 && !over; i++) { if (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true) } await tick() }
    await both; await settle(); while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() }
    delete (window as any).__pickOpenForTests
    const l = (await list(c, y)).map(e => e.pid); if (!l.includes(MEN[1])) out.push([k, l, said])
  }
  expect(out).toEqual([])
}, 110_000)

/* the import is refused if anything here changed between its students being matched and their one save */
it.each([['a man here has his pace changed', false], ['a man of the file, on no chart here, is deleted', true]])('Y5 while a file\'s students are matched, %s: refused and said, nothing of the file written; brought in again, it goes in', async (_n, deleted) => {
  const c = await course('ZZ ONE'); await pick(MEN[0]!); const y = C.curSylId() as string, id = his(MEN[0]!), ev = C.SYL[0].id; await grade(id, 'dco')
  await pick(MEN[1]!); const gone = his(MEN[1]!); await grade(gone, 'marg'); const f = await file(); await job(() => C.removeStudent(gone)); C.setActive(id)
  expect((await list(c, y)).map(e => e.pid), 'the premise: one on it').toEqual([MEN[0]]); const was = rows()
  trap.go = () => { if (deleted) { Object.assign(P[MEN[1]!], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); indexCallsigns(); notify() } else void C.setEpw(id, '7') }
  const said = await bring(f); expect(trap.ran, 'the premise: it was changed meanwhile').toBe(1)
  expect(said).toContain(C.NOT_SAVED); expect(said.join(' | ')).toContain('The students could not be brought in.'); expect(said.join(' | ')).not.toMatch(/students & marks restored/i)
  const now = rows(), changed = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter(k => was[k] !== now[k]); expect(changed.filter(k => !/:pace:/.test(k)), 'his pace alone may differ').toEqual([])
  expect((await marks(c, y, id))[ev].g).toBe('dco'); if (!deleted) expect(C.paceOf(id).epw).toBe('7')
  const again = await bring(f); expect(again).not.toContain(C.NOT_SAVED)
  expect((await list(c, y)).map(e => e.pid)).toEqual(deleted ? [MEN[0]] : [MEN[0], MEN[1]])
}, 60_000)
