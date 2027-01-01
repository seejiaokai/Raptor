// @vitest-environment jsdom
/* THE ONE DOOR TO A STUDENT LIST ([TRK-NO-TYPED-STUDENT], his D4900, 31 Dec 26 — the design's part D, and its condition 7: no press
   ends in silence). On the engine: every honest road that ends on a list, then + Add; a list that is not the one the Tracker
   holds; a store that answers short. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl, storage } from './storage.js'
import { wireTrackerPeople } from './peoplewire'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { notify } from '../state/store'
import { commandStream } from '../command/commit'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'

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
  for (const k of MEN) delete P[k]
  MEN.forEach((k, i) => { P[k] = { cs: CS[i], seat: 'FCP', q: 'OCU' } })
  try { localStorage.clear() } catch { /* none */ }
  wb = new Whiteboard(); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  wireTrackerPeople(); await crossed(); await restart()
})
afterEach(() => { storage.get = get0; storage.list = list0; board.remove(); for (const k of Object.keys(P)) if (!(k in seed)) delete P[k]; document.body.innerHTML = '' })

it('E1 every honest road that ends on a list, then + Add: course made, renamed, deleted, restored, chart copied, deleted, Crew order, Remove, Import, opened again', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'a new course'); await adds(MEN[1]!, 'the second man'); const first = C.curSylId()
  await job(() => C.renCourse(), m => (/Rename/i.test(m) ? 'ZZ RENAMED' : true)); await adds(MEN[2]!, 'renamed')
  await job(() => C.dupSyl(), m => (/name/i.test(m) ? 'COPY' : true)); expect(C.curSylName()).toBe('COPY'); const copy = C.curSylId(); await adds(MEN[0]!, 'on the copy'); await adds(MEN[3]!, 'on the copy, a new man')
  await job(() => C.saveCrewOrder(C.roster.map((r: any) => r.id).reverse())); await adds(MEN[1]!, 'after Crew order')
  await job(() => C.removeStudent(C.roster[0].id)); await adds(MEN[4]!, 'after Remove')
  const f = await file([copy]); await job(() => C.delSyl()); expect(charts()).not.toContain(copy); await go(first); await adds(MEN[5]!, 'after a chart was deleted')
  expect((await bring(f)).join('|')).toMatch(/students & marks restored/i); await go(copy); expect(C.roster.length).toBe(3); await adds(MEN[6]!, 'the deleted chart brought back by Import')
  await go(first); await adds(MEN[7]!, 'the other chart after the Import')
  await job(() => C.delCourse()); expect(C.course).not.toBe(c); await adds(MEN[8]!, 'the course shown after a delete'); await job(() => C.restoreCourse(c)); await job(() => C.switchCourse(c)); await go(first); await adds(MEN[8]!, 'the course restored')
  await restart(); await job(() => C.switchCourse(c)); await go(copy); await adds(MEN[8]!, 'opened again')
}, 60_000)

it('E2 opened, and every chart of every course looked at: nothing stored, no command, no Undo, nothing to save', async () => {
  await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const y = charts()[0]!; await go(y); await restart()
  const was = rows(), n = commandStream().length
  for (const c of C.COURSES.map((e: any) => e.id)) { await job(() => C.switchCourse(c)); for (const s of charts()) { await go(s); expect([C.canUndo(), C.sylDirty], s).toEqual([false, false]) } }
  await go(y); expect(rows()).toEqual(was); expect(commandStream().slice(n).filter(e => e.changes.some(x => !String(x.id).endsWith(':plan')))).toEqual([]); await restart(); expect(rows()).toEqual(was)
}, 60_000)

it('E3 a chart with a ball that has no place: put right once and stored, nothing to undo or save, and looked at again it stores nothing', async () => {
  await course('ZZ ONE'); await job(() => C.dupSyl(), m => (/name/i.test(m) ? 'COPY' : true)); const copy = C.curSylId(), k = 'v3:master:lay:' + copy, other = charts().find(s => s !== copy)!; await adds(MEN[0]!, 'one')
  const l = JSON.parse((await C.storedRecordForTests(k))!), ball = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[ball]; await go(other); await C.storeRecordForTests(k, JSON.stringify(l)); await settle()
  let n = commandStream().length; const was = rows(); await go(copy); expect(JSON.parse((await C.storedRecordForTests(k))!)[ball], 'put right').toBeTruthy(); expect(commandStream().length - n).toBe(1); const now = rows(); expect(Object.keys(now).filter(x => now[x] !== was[x])).toEqual([k]); expect([C.canUndo(), C.sylDirty]).toEqual([false, false])
  n = commandStream().length; const real = () => commandStream().slice(n).filter(e => e.changes.some(x => !String(x.id).endsWith(':plan'))).length; await go(other); await go(copy); expect(real()).toBe(0); await restart(); await go(copy); expect(real()).toBe(0); await adds(MEN[1]!, 'then + Add')
}, 60_000)

it.each([['another chart', false], ['this chart', true]])('E4 one row of the list of %s cannot be read (no road writes one today): + Add, Import, Export and the chart left; what is said', async (_n, here) => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await adds(MEN[1]!, 'a'); await go(b); await adds(MEN[2]!, 'b'); await adds(MEN[3]!, 'b'); const f = await file()
  const at = `v3:${c}:${b}:enr:${C.roster[0].id}`, t = trackerTarget(wb); await go(a); t.set(at, '{broken'); await restart(); await job(() => C.switchCourse(c)); await go(here ? b : a)
  let threw = ''; const say = async (g: () => Promise<string[]>) => { threw = ''; try { return (await g()).join(' | ') } catch (e: any) { threw = 'THREW ' + (e?.message || e); return threw } }
  const seen = C.roster.length, add = await say(() => pick(MEN[4]!)), exp = await say(async () => { await file(); return ['exported'] }), imp = await say(() => bring(f)); const left = await say(async () => { await go(here ? a : b); return ['left, ' + C.roster.length + ' on it'] })
  expect([seen, left].join(' '), 'the sheet reads').toMatch(/^[12] left, /); expect(t.get(at) === '{broken' || String(t.get(at)).includes('"id"'), 'never silently gone').toBe(true)
  expect([add, exp, imp].filter(x => x.startsWith('THREW')), 'a press that failed without a word').toEqual([])
  expect(add, 'one spoilt row stops nobody else').not.toContain(C.NOT_SAVED); expect(exp).toBe('exported'); expect((await list(c, here ? b : a)).map(e => e.pid)).toContain(MEN[4])
}, 60_000)

it('E5 a man deleted, then + Add, Crew order and Import there: he alone is gone from the stored lists, and nothing is refused', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await adds(MEN[1]!, 'a'); await go(b); await adds(MEN[0]!, 'b'); await adds(MEN[2]!, 'b'); const f = await file()
  await del(MEN[0]!); expect((await list(c, a)).map(e => e.pid)).toEqual([MEN[1]]); expect((await list(c, b)).map(e => e.pid)).toEqual([MEN[2]]); await adds(MEN[3]!, 'after he left'); await job(() => C.saveCrewOrder(C.roster.map((r: any) => r.id).reverse()))
  const said = await bring(f); expect(said).not.toContain(C.NOT_SAVED); for (const y of [a, b]) expect((await list(c, y)).map(e => e.pid)).not.toContain(MEN[0]); expect((await list(c, b)).map(e => e.pid).sort()).toEqual([MEN[2], MEN[3]].sort()); await adds(MEN[4]!, 'after the Import'); await go(a); await adds(MEN[4]!, 'the other chart')
}, 60_000)

it('E6 presses run together, none waited for (forced): a pick of a chart, + Add, Crew order, Remove, a pick back; the stored lists whole', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); for (const y of [a, b]) { await go(y); for (const m of MEN.slice(0, 3)) await adds(m, y) }
  await go(a); const ids = C.roster.map((r: any) => r.id); let n = 0
  const said = await job(() => Promise.all([C.switchSyllabus(b), C.addStudent(), C.saveCrewOrder(ids.slice().reverse()), C.switchSyllabus(a), C.addStudent(), C.switchSyllabus(b)]), m => (/crew member/i.test(m) ? { pick: MEN[3 + n++] } : true))
  const la = await list(c, a), lb = await list(c, b); expect(said).not.toContain(C.NOT_SAVED); for (const l of [la, lb]) { expect(l.map(e => e.pid)).toEqual(expect.arrayContaining(MEN.slice(0, 3))); expect(new Set(l.map(e => e.pid)).size).toBe(l.length) } expect(la.length + lb.length).toBe(8); await adds(MEN[5]!, 'after all of it')
}, 60_000)

it('E7 a reading is over before the browser can take another press', async () => {
  await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await go(b); await adds(MEN[1]!, 'b'); void C.switchSyllabus(a)
  let over = 0; void C.whenLoaded().then(() => { over = 1 }); await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = () => { m.port1.close(); r(0) }; m.port2.postMessage(0) }); expect([over, C.curSylId(), C.roster.map((e: any) => e.pid)]).toEqual([1, a, [MEN[0]]]); await settle()
}, 60_000)

it('E8 the list changed under the sheet (another window\'s, forced): + Add refused once and said, the list as stored then on screen, and the next press works', async () => {
  const c = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const y = C.curSylId(), k = `v3:${c}:${y}:roster`, l = await list(c, y); await C.storeRecordForTests(k, JSON.stringify([...l, { id: 'sother', name: 'Merlin', pid: MEN[1] }])); await settle(); expect(C.roster.length).toBe(1)
  expect(await pick(MEN[2]!)).toContain(C.NOT_SAVED); expect((await list(c, y)).map(e => e.pid)).toEqual([MEN[0], MEN[1]]); expect(C.roster.length).toBe(2); await adds(MEN[2]!, 'the next press')
}, 60_000)

it('E9 the store cannot be read for one press (forced), + Add and Remove: said to him, nothing lost, and the next press works', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(b); await adds(MEN[0]!, 'b'); await go(a); await adds(MEN[1]!, 'a'); let bad = true; const out: string[] = []
  storage.list = async (p: string) => { if (bad && p.includes(':enr:')) throw new Error('away'); return list0.call(storage, p) }
  for (const g of [() => pick(MEN[2]!), () => job(() => C.removeStudent(C.roster[0].id))]) { try { out.push((await g()).join(' | ')) } catch (e: any) { out.push('THREW ' + e.message) } } bad = false
  expect((await list(c, a)).length).toBeGreaterThan(0); await adds(MEN[3]!, 'the next press'); expect(out.filter(x => x.startsWith('THREW')), 'a press that failed without a word').toEqual([])
}, 60_000)

/* ---------- a refusal puts back what it found ---------- */
const lull = (id: string) => JSON.stringify(C.lulls[id] || [])
/* three men, the first one's lull period copied to the other two: one Undo step for both */
async function copied() {
  const c = await course('ZZ ONE'); for (const m of MEN.slice(0, 3)) await adds(m, 'three men'); const y = C.curSylId() as string, ids = C.roster.map((r: any) => r.id) as string[]
  C.setActive(ids[0]); C.openLullPicker(ids[0]); await job(() => C.lullDayClick('2026-11-02')); await job(() => C.lullDayClick('2026-11-06'))
  C.openLullCopy(ids[0]); C.toggleLullCopy(ids[1], true); C.toggleLullCopy(ids[2], true); await job(() => C.applyLullCopy())
  expect([C.undoWhat(), lull(ids[1]!), lull(ids[2]!)]).toEqual(['the lull periods for 2 students', lull(ids[0]!), lull(ids[0]!)]); expect(lull(ids[0]!)).not.toBe('[]')
  return { c, y, ids }
}
/* another window's man on the stored list: the next change to the list is refused, once */
const strange = async (c: string, y: string) => { const l = await list(c, y); await C.storeRecordForTests(`v3:${c}:${y}:roster`, JSON.stringify([...l, { id: 'sother', name: 'FOURTH', pid: MEN[3] }])); await settle() }
it.each([['Undo', false], ['Undo, then Redo', true]])('a Remove refused leaves the "Copy to…" step whole: %s still reaches the man it could not remove', async (_n, redo) => {
  const { c, y, ids } = await copied(), gave = lull(ids[0]!); if (redo) await job(() => C.doUndo())
  await strange(c, y); expect(await job(() => C.removeStudent(ids[2]))).toContain(C.NOT_SAVED); expect((await list(c, y)).map(e => e.id)).toEqual([...ids, 'sother'])
  if (redo) { expect(C.redoWhat()).toBe('the lull periods for 2 students'); await job(() => C.doRedo()); expect([lull(ids[1]!), lull(ids[2]!)]).toEqual([gave, gave]) }
  else { expect(C.undoWhat()).toBe('the lull periods for 2 students'); await job(() => C.doUndo()); expect([lull(ids[1]!), lull(ids[2]!)]).toEqual(['[]', '[]']) }
}, 60_000)
it('a deleted man whose leaving is refused: the "Copy to…" step whole, and he leaves after the next reading', async () => {
  const { c, y, ids } = await copied(); await strange(c, y); await del(MEN[2]!); while (C.dlg) C.dlgClose(true); await settle()
  expect((await list(c, y)).map(e => e.id), 'refused').toEqual([...ids, 'sother']); expect(C.undoWhat()).toBe('the lull periods for 2 students'); await job(() => C.doUndo()); expect([lull(ids[1]!), lull(ids[2]!)]).toEqual(['[]', '[]'])
  await go(y); expect((await list(c, y)).map(e => e.id)).toEqual([ids[0], ids[1], 'sother'])
}, 60_000)

/* ---------- the store answers short ---------- */
const short = (what: string) => { storage.list = async (p: string) => { const l = await list0.call(storage, p); return { ...l, keys: (l.keys || []).filter((k: string) => !k.includes(what)) } } }
const exported = async () => {
  let text: string | null = null; (window as any).__pickSaveForTests = async (name: string) => ({ name, createWritable: async () => ({ write: async (t: string) => { text = t }, close: async () => {} }) })
  try { await C.openCopy(); C.setCopyPickAll(true); C.setCopyOpt('students', true); return { said: await job(() => C.saveCopyClick()), text: text as string | null } } finally { delete (window as any).__pickSaveForTests }
}
it('Export, one man missing from what the store gives back: it says the change could not be saved and writes no file; read whole, the file holds him', async () => {
  await course('ZZ ONE'); await adds(MEN[0]!, 'one'); await adds(MEN[1]!, 'two'); const id = C.roster[0].id as string; short(':enr:' + id)
  const a = await exported(); expect(a.said).toContain(C.NOT_SAVED); expect(a.said.join(' ')).not.toMatch(/Exported as/); expect(a.text).toBeNull()
  storage.list = list0; const b = await exported(); expect(b.said.join(' ')).toMatch(/Exported as/); expect(b.text).toContain(id)
}, 60_000)
it('Remove, while the list of another chart comes back short: he may be on it, so it is refused and said, and the next press works', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await go(b); await adds(MEN[0]!, 'b'); const id = C.roster[0].id as string
  await C.setEpw(id, '7'); short(`:${a}:enr:` + id); expect(await job(() => C.removeStudent(id))).toContain(C.NOT_SAVED); expect((await list(c, b)).length).toBe(1)
  storage.list = list0; expect(await job(() => C.removeStudent(id))).not.toContain(C.NOT_SAVED); expect((await list(c, b)).length).toBe(0); await go(a); expect(String(C.paceOf(id).epw), 'his pace stays: he is on the other chart').toBe('7')
}, 60_000)
it('a deleted man whose marks do not come back whole is not judged, the other leaves; read whole at the next reading, he leaves too', async () => {
  const c = await course('ZZ ONE'); for (const m of MEN.slice(0, 3)) await adds(m, 'three men'); const y = C.curSylId() as string, ids = C.roster.map((r: any) => r.id) as string[]
  await C.storeRecordForTests(`v3:${c}:${y}:m:${ids[0]}`, JSON.stringify({ [C.SYL[0].id]: { g: 'dco', f: 0 } })); await restart(); await job(() => C.switchCourse(c)); await go(y)
  storage.get = async (k: string) => (k.endsWith(':m:' + ids[0]) ? null : get0.call(storage, k))
  await del(MEN[0]!); await del(MEN[1]!); expect((await list(c, y)).map(e => e.id)).toEqual([ids[0], ids[2]])
  storage.get = get0; await go(y); expect((await list(c, y)).map(e => e.id)).toEqual([ids[2]]); expect(C.roster.map((r: any) => r.id)).toEqual([ids[2]])
}, 60_000)
it('a chart whose marks do not come back whole is not opened as a sheet with none: held, and right at the next reading', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id, ev = C.SYL[0].id
  await C.storeRecordForTests(`v3:${c}:${a}:m:${id}`, JSON.stringify({ [ev]: { g: 'dco', f: 0 } })); await go(b)
  storage.get = async (k: string) => (k.endsWith(':m:' + id) ? null : get0.call(storage, k)); await go(a); expect(C.SYL).toEqual([]); expect(await pick(MEN[1]!)).toContain(C.NOT_SAVED)
  storage.get = get0; await go(a); expect(C.gradeOf(id, ev)).toBe('dco'); expect((await list(c, a)).length).toBe(1)
}, 60_000)

/* ---------- the build review's proofs (31 Dec 26): the same short answer for a drawing, the charts, a pace; and one man twice ---------- */
const layK = (y: string) => 'v3:master:lay:' + y
async function own(name: string) { await job(() => C.dupSyl(), m => (/name/i.test(m) ? name : true)); expect(C.curSylName()).toBe(name); return C.curSylId() as string }
it('a layout that comes back short for one reading: his drawing is not replaced', async () => {
  await course('ZZ ONE'); const a = C.curSylId(), y = await own('MINE'), k = layK(y)
  const l = JSON.parse((await C.storedRecordForTests(k))!); l.__font = 17
  const ball = Object.keys(l).find(x => !x.startsWith('__'))!; l[ball] = { ...l[ball], x: 4321, y: 1234 }
  await go(a); await C.storeRecordForTests(k, JSON.stringify(l)); await settle(); const was = await C.storedRecordForTests(k)
  storage.get = async (q: string) => (q === k ? null : get0.call(storage, q))
  await job(() => C.switchSyllabus(y)); storage.get = get0
  expect(C.SYL, 'held, not opened as a drawing with nothing in it').toEqual([]); expect(String(C.saveStat && C.saveStat.text)).not.toMatch(/switched to/); expect((await C.storedRecordForTests(k)) === was).toBe(true); await go(y); expect(C.SYL.length).toBeGreaterThan(0)
}, 60_000)
it('the charts record comes back short of one chart for one reading, then another chart is saved: the first is still there', async () => {
  await course('ZZ ONE'); const a = C.curSylId(), y1 = await own('FIRST'); await go(a); const y2 = await own('SECOND'); await go(a)
  const defs = async () => Object.keys(JSON.parse((await C.storedRecordForTests('v3:master:syls'))!)); expect(await defs()).toEqual(expect.arrayContaining([y1, y2]))
  storage.list = async (p: string) => { const l = await list0.call(storage, p); return { ...l, keys: (l.keys || []).filter((k: string) => k !== 'v3:master:chart:' + y1) } }
  await job(() => C.switchSyllabus(y2)); storage.list = list0
  expect(C.SYL, 'held').toEqual([]); const third = () => job(() => C.dupSyl(), m => (/name/i.test(m) ? 'THIRD' : true)); await third(); expect(await defs()).toEqual(expect.arrayContaining([y1, y2]))
  await go(y2); const n = (await defs()).length; await third(); expect(await defs()).toEqual(expect.arrayContaining([y1, y2])); expect((await defs()).length, 'read whole, it is copied').toBe(n + 1)
}, 60_000)
it('the list of courses comes back short of one while an import is read back, then another course is made: the first is still there', async () => {
  const one = await course('ZZ ONE'); await adds(MEN[0]!, 'one'); const two = await course('ZZ TWO'); await adds(MEN[1]!, 'two'); const f = await file(), ids = async () => JSON.parse((await C.storedRecordForTests('v3:courses'))!).map((x: any) => x.id)
  /* each course is a record of its own, found by the listing */
  await bring(f, m => { if (/also contains students/.test(m)) storage.list = async (p: string) => { const l = await list0.call(storage, p); return { ...l, keys: (l.keys || []).filter((k: string) => k !== 'v3:master:course:' + one) } }; return true }); storage.list = list0
  const third = () => job(() => C.addCourse(), m => (/name/i.test(m) ? 'ZZ THREE' : true)); await third(); expect(await ids()).toEqual(expect.arrayContaining([one, two]))
  /* read whole, it is made, and both are there still */
  await go(C.curSylId()); const n = (await ids()).length; await third(); expect(await ids()).toEqual(expect.arrayContaining([one, two])); expect((await ids()).length).toBe(n + 1)
}, 60_000)
it('a pace that comes back short for one reading, then the pace changed: his course start and end date stay', async () => {
  await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id; await C.setTarget(id, '2027-05-05'); await C.setCourseStart(id, '2026-01-01'); await go(b)
  const real = Object.keys(rows()).find(x => x.includes(':pace') && x.includes(id))!; 
  storage.get = async (q: string) => (q === real ? null : get0.call(storage, q)); await go(a); storage.get = get0; expect(C.SYL, 'held').toEqual([]); await go(a)
  await C.setEpw(id, '7'); await settle(); const p = JSON.parse((rows() as any)[real]); expect(p.target).toBe('2027-05-05'); expect(p.courseStart).toBe('2026-01-01')
}, 60_000)
/* Crew order goes by each man's own number since Task 3, so two of one callsign are two men (it was refused while it went by the name) */
it('Crew order with two men of one callsign keeps both; an order naming one man twice (forced) is refused and said, and the chart still opens', async () => {
  const c = await course('ZZ ONE'); const y = C.curSylId(); await adds(MEN[0]!, 'a'); await adds(MEN[1]!, 'b'); await adds(MEN[2]!, 'c')
  Object.assign(P[MEN[0]!], { archived: true, archivedBy: 'admin' }); await crossed(); P[MEN[1]!].cs = CS[0]; await crossed()
  const was = (await list(c, y)).map(e => e.id)
  expect(await job(() => C.saveCrewOrder([was[1], was[0], was[2]]))).toEqual([]); expect((await list(c, y)).map(e => e.id)).toEqual([was[1], was[0], was[2]])
  expect(await job(() => C.saveCrewOrder([was[0], was[0], was[1]]))).toContain(C.NOT_SAVED); expect((await list(c, y)).map(e => e.id)).toEqual([was[1], was[0], was[2]]); await job(() => C.switchSyllabus(y))
  expect(C.SYL.length).toBeGreaterThan(0)
}, 60_000)
it.each([['pace', 'pace:'], ['lull periods', 'lulls:']])('+ Add of a man already on another chart, his %s coming back short: refused and said, nothing of his replaced; the next press adds him with them', async (_n, key) => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id as string
  await C.setCourseStart(id, '2026-01-01'); await C.setTarget(id, '2027-05-05'); await C.storeRecordForTests('v3:' + c + ':lulls:' + id, JSON.stringify([{ start: '2026-02-01', end: '2026-02-05' }])); await go(b)
  const kept = () => Object.entries(rows()).filter(([k]) => k.includes(id)).map(([k, v]) => k + v).sort(), was = kept(); expect(was.join()).toContain('2026-02-01')
  storage.get = async (q: string) => (q.includes(key + id) ? null : get0.call(storage, q)); expect(await pick(MEN[0]!)).toContain(C.NOT_SAVED); storage.get = get0
  expect(await list(c, b)).toEqual([]); expect(kept()).toEqual(was); await adds(MEN[0]!, 'read whole'); expect(C.roster[0].id).toBe(id); expect([C.paceOf(id).courseStart, C.paceOf(id).target, C.lulls[id]]).toEqual(['2026-01-01', '2027-05-05', [{ start: '2026-02-01', end: '2026-02-05' }]])
}, 60_000)
it('+ Add, while the list of another chart comes back short: he may be on it under a number of his own, so it is refused and said, and the next press gives him that number', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); const id = C.roster[0].id as string; await go(b)
  short(':' + a + ':enr:' + id); expect(await pick(MEN[0]!)).toContain(C.NOT_SAVED); expect(await list(c, b)).toEqual([]); storage.list = list0; await adds(MEN[0]!, 'read whole'); expect(C.roster[0].id).toBe(id)
}, 60_000)
it('a chart picked while one man of its list comes back short: not opened without him; read whole, he is there', async () => {
  const c = await course('ZZ ONE'); const [a, b] = await two(); await go(a); await adds(MEN[0]!, 'a'); await adds(MEN[1]!, 'a'); const ids = C.roster.map((r: any) => r.id); await go(b)
  short(`:${a}:enr:` + ids[1]); await go(a); expect([C.SYL, C.roster]).toEqual([[], []]); storage.list = list0; await go(a); expect(C.roster.map((r: any) => r.id)).toEqual(ids); expect((await list(c, a)).length).toBe(2)
}, 60_000)
