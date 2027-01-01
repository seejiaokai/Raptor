// @vitest-environment jsdom
/* ONE CASE FOR EACH GUARD NO OTHER TEST NOTICED ([TRK-NO-TYPED-STUDENT], his D4900 — the break list of 31 Dec 26: each was broken
   and every kept test stayed green). The states are forced: no press is known that brings most of them about today. The set-up
   is trk-list-door.test.tsx's. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { bindStorageUnit, setStorageImpl, setStorageMaker, storage } from './storage.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { setConflictChecker } from '../command/commit'
import { endTrackerSession } from './role.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'

/* his typed details, unreadable while `trap.details` is up */
const trap = vi.hoisted(() => ({ details: false }))
vi.mock('./app/eventDetails.js', async real => { const r: any = await real(); return { ...r, isDetailsTable: (t: any) => { if (trap.details) throw new Error('away'); return r.isDetailsTable(t) } } })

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
  for (const k of MEN) delete P[k]
  MEN.forEach((k, i) => { P[k] = { cs: CS[i], seat: 'FCP', q: 'OCU' } })
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { trap.details = false; setConflictChecker(null); setStorageMaker(null, null); storage.get = get0; storage.list = list0; board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })
const lull = (id: string) => JSON.stringify(C.lulls[id] || [])
/* three men, the first one's lull period copied to the other two: one Undo step for both */
async function copied() {
  const c = await course('ZZ ONE'); for (const m of MEN.slice(0, 3)) await adds(m, 'three men'); const y = C.curSylId() as string, ids = C.roster.map((r: any) => r.id) as string[]
  C.setActive(ids[0]); C.openLullPicker(ids[0]); await job(() => C.lullDayClick('2026-11-02')); await job(() => C.lullDayClick('2026-11-06'))
  C.openLullCopy(ids[0]); C.toggleLullCopy(ids[1], true); C.toggleLullCopy(ids[2], true); await job(() => C.applyLullCopy())
  expect([C.undoWhat(), lull(ids[1]!), lull(ids[2]!)]).toEqual(['the lull periods for 2 students', lull(ids[0]!), lull(ids[0]!)]); expect(lull(ids[0]!)).not.toBe('[]')
  return { c, y, ids }
}
const strange = async (c: string, y: string) => { const l = await list(c, y); await C.storeRecordForTests(`v3:${c}:${y}:roster`, JSON.stringify([...l, { id: 'sother', name: 'FOURTH', pid: MEN[3] }])); await settle() }
const short = (what: string) => { storage.list = async (p: string) => { const l = await list0.call(storage, p); return { ...l, keys: (l.keys || []).filter((k: string) => !k.includes(what)) } } }
const exported = async () => {
  let text: string | null = null; (window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (t: string) => { text = t }, close: async () => {} }) })
  try { await C.openCopy(); C.setCopyPickAll(true); C.setCopyOpt('students', true); return { said: await job(() => C.saveCopyClick()), text: text as string | null } } finally { delete (window as any).__pickSaveForTests }
}

const put = async (k: string, v: any) => { await C.storeRecordForTests(k, JSON.stringify(v)); await settle() }
const kept = async (k: string) => JSON.parse((await C.storedRecordForTests(k)) || 'null')
/* once, at the first reading of a record whose key holds `what`: something is pressed in the middle of the reading */
const amid = (what: string, press: () => void) => { let done = 0; const once = (k: string) => { if (!done && k.includes(what)) { done++; press() } }
  storage.get = async (k: string) => { once(k); return get0.call(storage, k) }; storage.list = async (p: string) => { once(p); return list0.call(storage, p) }; return () => done }
const whole = () => { storage.get = get0; storage.list = list0 }
const shut = async () => { await settle(); const said: string[] = []; while (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(true); await tick() } await settle(); return said }

it.each([['another man under his number', { pid: 'zzp6' }], ['his place closed as finished', { goneKept: true }]])('the list in hand is not the one held, %s (forced): + Add refused and said, the stored list as it was', async (_n, other) => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); await adds(MEN[1]!, 'two'); const y = C.curSylId() as string, l = await list(c, y), now = [{ ...l[0], ...other }, l[1]]; await put(`v3:${c}:${y}:roster`, now)
  const held = await list(c, y); expect(held[0], 'the premise').toMatchObject(other); expect(await pick(MEN[2]!)).toContain(C.NOT_SAVED); expect(await list(c, y)).toEqual(held)
}, 60_000)

it('a pace changed in the middle of a reading (forced): refused, and his end date stays', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id; await C.setTarget(id, '2027-05-01'); await go(b)
  const ran = amid(`:${a}:m:${id}`, () => { void C.setEpw(id, '9') }); await C.switchSyllabus(a); await shut(); whole(); expect(ran(), 'the premise').toBe(1)
  expect(await kept(`v3:${c}:pace:${id}`)).toMatchObject({ target: '2027-05-01' }); expect(String((await kept(`v3:${c}:pace:${id}`)).epw)).not.toBe('9'); await go(a); expect(C.paceOf(id).target).toBe('2027-05-01')
}, 60_000)

it('a refused press empties the sheet while the list is read (forced): the chart is not taken for one with no events, and is right at the next pick', async () => {
  await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id; await go(b)
  const ran = amid(`:${a}:enr:`, () => { void C.setEpw(id, '9') }); await C.switchSyllabus(a); await shut(); whole(); expect(ran(), 'the premise').toBe(1)
  expect(C.SYL.length > 0 || C.roster.length === 0, 'men on a chart with no events').toBe(true); if (!C.SYL.length) expect(await pick(MEN[1]!)).toContain(C.NOT_SAVED); await go(a); expect(C.SYL.length).toBeGreaterThan(0); expect(C.roster).toHaveLength(1)
}, 60_000)

it('his typed details cannot be read at the opening, then a chart is picked with a ball that has no place (forced): it is shown, nothing is saved, nothing is said; the details read again, its place is put back', async () => {
  const c = await course('ZZ ONE'); const y0 = C.curSylId() as string; await job(() => C.dupSyl(), m => (/name/i.test(m) ? 'MINE' : true)); const y = C.curSylId() as string, k = 'v3:master:lay:' + y, lay = await kept(k); expect(lay, 'the premise: his own drawing').toBeTruthy()
  const ball = C.SYL[0].id; await C.saveInfoFor(ball, { ...C.infoFor(ball), name: 'TYPED BY HIM' }); await settle(); await go(y0); const less = { ...lay }; delete less[ball]; await put(k, less); const was = await C.storedRecordForTests(k); expect(JSON.parse(was!)[ball], 'the premise').toBeUndefined()
  trap.details = true; await restart(); expect([C.course, C.curSylId()]).toEqual([c, y0]); await C.switchSyllabus(y); const said = await shut()
  expect(C.curSylId()).toBe(y); expect(C.SYL.length, 'the chart is shown').toBeGreaterThan(0); expect(said).toEqual([]); expect((await C.storedRecordForTests(k)) === was, 'nothing saved').toBe(true); expect(await pick(MEN[0]!), 'the premise: held').toContain(C.NOT_SAVED)
  trap.details = false; await restart(); await go(y); expect((await kept(k))[ball]).toBeTruthy(); expect(C.infoFor(ball).name).toBe('TYPED BY HIM')
}, 60_000)

it('his dates come back short: the chart is not opened with none, and is right at the next reading', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id; await put(`v3:${c}:${a}:d:${id}`, { lastSyll: '2026-12-01', lastCurr: null }); await go(b)
  storage.get = async (k: string) => (k.endsWith(`:${a}:d:${id}`) ? null : get0.call(storage, k)); await C.switchSyllabus(a); await shut(); expect(C.SYL).toEqual([]); whole(); await go(a); expect(C.dates[id].lastSyll).toBe('2026-12-01')
}, 60_000)

it('Export, his marks coming back short: said, and no file; read whole, the file holds them', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const id = C.roster[0].id, y = C.curSylId(), ev = C.SYL[0].id; await put(`v3:${c}:${y}:m:${id}`, { [ev]: { g: 'marg', f: 0 } })
  storage.get = async (k: string) => (k.endsWith(':m:' + id) ? null : get0.call(storage, k)); const a = await exported(); expect(a.said).toContain(C.NOT_SAVED); expect(a.text).toBeNull()
  whole(); const b = await exported(); expect(b.text).toContain('marg')
}, 60_000)

it('a chart brought in while another is still being read (forced): it waits its turn, and nothing is refused', async () => {
  await course('ZZ ONE'); const [a, b] = await two(); await go(b); await adds(MEN[0]!, 'b'); const f = await file([a]); await go(a); let q: any = null
  const ran = amid(`:${b}:m:`, () => { q = C.applyCharts(f.charts, { ids: [a], mode: 'add', rename: { from: a, to: 'sczzcopy', label: 'ZZ COPY' } }).catch((e: any) => String(e?.message || e)) })
  const said = await job(async () => { await C.switchSyllabus(b); await q }); whole(); expect(ran(), 'the premise: in the middle of the reading').toBe(1)
  expect(said).not.toContain(C.NOT_SAVED); expect(C.curSylId()).toBe(b); expect(C.SYL.length).toBeGreaterThan(0); expect(charts()).toContain('sczzcopy')
}, 60_000)

it('a pace changed between two readings of the reload after an import (forced): refused and said, the record as it was', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const id = C.roster[0].id; await C.setTarget(id, '2027-05-01'); const f = await file()
  let on = false; const press = amid('v3:master:sylcat', () => { on = true; void C.setEpw(id, '9') }); const said = await bring(f); whole(); expect([press(), on], 'the premise').toEqual([1, true])
  expect(said).toContain(C.NOT_SAVED); expect(String((await kept(`v3:${c}:pace:${id}`)).epw)).not.toBe('9')
}, 60_000)

it('a Remove refused as it is saved leaves the "Copy to…" step whole: Undo still reaches the man it could not remove', async () => {
  const { c, y, ids } = await copied(); setConflictChecker(ch => (ch.some(x => String(x.collection).startsWith('trk.roster')) ? 'forced' : null)); const said = await job(() => C.removeStudent(ids[2])); setConflictChecker(null)
  expect(said).toContain(C.NOT_SAVED); expect((await list(c, y)).map(e => e.id)).toEqual(ids); expect(C.undoWhat()).toBe('the lull periods for 2 students')
}, 60_000)

it('a man deleted after he had finished, and a file with another grade and pace of his: his record here stays', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); await adds(MEN[1]!, 'two'); const y = C.curSylId() as string, id = C.roster[0].id as string, m = `v3:${c}:${y}:m:${id}`, p = `v3:${c}:pace:${id}`
  await C.setEpw(id, '3'); await put(m, Object.fromEntries(C.SYL.map((e: any) => [e.id, { g: 'dco', f: 0 }]))); await restart(); await job(() => C.switchCourse(c)); await go(y); await del(MEN[0]!); expect((await list(c, y))[0], 'the premise').toMatchObject({ id, goneKept: true })
  const f = await file(), cv = f.students.byCourse[c], was = [await kept(m), await kept(p)]; cv.bySyllabus[y].marks[id] = { [C.SYL[0].id]: { g: 'marg', f: 2 } }; cv.pace[id] = { ...cv.pace[id], epw: '9' }
  expect(await bring(f)).not.toContain(C.NOT_SAVED); expect(await kept(m), 'his marks').toEqual(was[0]); expect(await kept(p), 'his pace').toEqual(was[1])
}, 60_000)

it('a man deleted while another chart\'s list comes back short: nobody is judged then, and he leaves at the next reading', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(b); await adds(MEN[1]!, 'b'); const other = C.roster[0].id; await go(a); await adds(MEN[0]!, 'a')
  short(`:${b}:enr:${other}`); await del(MEN[0]!); expect((await list(c, a)).length, 'the premise: still there').toBe(1); whole(); await go(a); expect(await list(c, a)).toEqual([])
}, 60_000)

it('a man another window put on this chart (forced), then deleted: found in the store, not on the sheet, and he leaves at the next reading', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const y = C.curSylId() as string; await strange(c, y); await del(MEN[3]!); await shut(); await go(y); expect((await list(c, y)).map(e => e.pid)).toEqual([MEN[0]])
}, 60_000)

/* THE IMPORT'S LEAVE TO SAVE is good for the session and the squadron it began in, and never over details nobody could read */
it.each([['he signs out', () => endTrackerSession()], ['the Tracker moves to another squadron', () => { setStorageMaker(() => trackerTarget(wb), null); expect(bindStorageUnit('u149'), 'the premise: moved').toBe(true) }]])('%s while the file\'s students are being read (forced): none of them is written', async (_n, go2) => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); await adds(MEN[1]!, 'two'); const y = C.curSylId() as string, id = C.roster[1].id, f = await file(); await job(() => C.removeStudent(id)); expect((await list(c, y)).length).toBe(1)
  let asked = false; const ran = amid(`v3:${c}:plan`, () => { go2() }); const said = await bring(f, m => { if (/also contains students/.test(m)) asked = true; return true }); whole(); expect([asked, ran()], 'the premise').toEqual([true, 1])
  expect((await list(c, y)).map(e => e.pid)).toEqual([MEN[0]]); expect(said.join(' ')).not.toMatch(/students & marks restored/i)
}, 60_000)

it('his typed details become unreadable between two charts of one import (forced): the second is refused, and what he typed is still stored', async () => {
  await course('ZZ ONE'); const [a, b] = await two(); const f = await file([a, b]); await go(a); const ev = C.SYL[0].id; await C.saveInfoFor(ev, { ...C.infoFor(ev), name: 'TYPED BY HIM' }); await settle()
  f.charts.eventInfoBySyl = { [b]: { [ev]: { name: 'FROM THE FILE' } } }; const was = await kept('v3:master:eventinfo'); expect(JSON.stringify(was), 'the premise').toContain('TYPED BY HIM')
  let n = 0; const said = await bring(f, m => { if (/already exists/.test(m) && ++n === 2) { trap.details = true; C.trkStore.restore(C.trkStore.capture()) } return true }); trap.details = false
  expect(n, 'the premise: two charts asked about').toBe(2); expect(said).toContain(C.NOT_SAVED); expect(await kept('v3:master:eventinfo')).toEqual(was)
}, 60_000)
