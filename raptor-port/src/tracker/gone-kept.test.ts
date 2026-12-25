// @vitest-environment jsdom
/* A MAN DELETED ON ADMIN → USERS, ON THE TRACKER (owner D981, D299) — the redesign of 26 Dec 26 (chat 599).
   Where a deleted man stays is decided ONCE for a course, the first time the Tracker meets him there as a deleted man,
   and written in that course's own record (`v3:<course>:gone` = { personId: [chart ids he stays on] }), which no import,
   restore or chart change writes. One routine (core.js leaveRunningCoursesNow) holds every list to that record.
   One file: `npx vitest run src/tracker/gone-kept.test.ts`.
   KEEP = right before the redesign too, and must stay so. FAULT = red at 4f3afbbb0a, for the reason its title says. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import * as core from './app/core.js'
import * as FMT from './app/fileFormat.js'
import { setStorageImpl, setSaveHealth } from './storage.js'
import { setPeople, setGonePeople, getGonePeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireRows } from '../state/persist'
const C: any = core, F: any = FMT
let board: HTMLDivElement
const tick = () => new Promise(r => setTimeout(r, 0))
const until = async (f: () => any) => { for (let i = 0; i < 800; i++) { if (f()) return; await tick() } throw new Error('timed out') }
const settle = async () => { await C.whenLoaded(); await tick(); await tick() }
const listOf = async (c: string, s: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:${s}:roster`)) || '[]')
const pidsOf = async (c: string, s: string) => (await listOf(c, s)).map((r: any) => r.pid || r.name).sort()
const recOf = async (c: string) => JSON.parse((await C.storedRecordForTests(`v3:${c}:gone`)) || '{}')
async function addMember(pid: string) { const p = C.addStudent(); await until(() => C.dlg); C.dlgClose({ pick: pid }); await p; await settle() }
async function newCourse(name: string, ...on: string[]) { const p = C.addCourse(); await until(() => C.dlg); C.dlgClose(name); await p; await settle(); for (const x of on) await addMember(x); return C.course as string }
const idOf = (pid: string) => C.roster.find((r: any) => r.pid === pid).id
async function finish(pid: string) { const id = idOf(pid), all: any = {}; C.SYL.forEach((e: any) => { all[e.id] = { g: 'dco', f: 0 } }); C.marks[id] = all; await C.storeRecordForTests(`v3:${C.course}:${C.curSylId()}:m:${id}`, JSON.stringify(all)); await tick() }
async function chart(s: string) { await C.switchSyllabus(s); await settle(); expect(C.curSylId()).toBe(s) }
const otherChart = (s: string) => C.orderedSylIds().find((x: string) => x !== s) as string
const del = async (...m: string[]) => { setGonePeople([...getGonePeople(), ...m]); await settle() }
const restart = async () => { C.resetInitForTests(); await C.init(); await settle() }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a backup is a file: what comes back is exactly its JSON text
const backup = async (ids?: string[]) => JSON.parse(JSON.stringify(F.buildFile({ savedAt: '2026-12-26T00:00:00Z', charts: await C.collectCharts(ids || [C.curSylId()], ids ? { deleted: true } : {}), students: ids ? undefined : await C.collectStudents() })))
/* a chart gains an event, through the chart's own list editor and ✓ Save changes (D474) */
async function addBall(id: string) {
  const arr = structuredClone(C.SYL); arr.push({ id, type: 'sim', seq: 999, prereqs: [], phase: arr.length ? arr[0].phase : 'P' })
  expect(await C.saveSylText(JSON.stringify(arr))).toBeNull(); await C.persistSyl(); await settle()
}
/* the File menu's own Import; how = the answer to "already exists" (true = Replace it, '__alt__' = Add as new) */
async function imp(file: any, how: any = true, newName = '') {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  try {
    let over = false; const p = C.importClick().then(() => { over = true })
    while (!over) { await until(() => C.dlg || over); if (over) break
      const m = String(C.dlg.msg)
      if (/already exists/.test(m)) C.dlgClose(how); else if (/^Name for/.test(m)) C.dlgClose(newName); else C.dlgClose(true)
      await tick() }
    await p
  } finally { delete (window as any).__pickOpenForTests }
  await settle()
}
beforeAll(async () => {
  const wb = new Whiteboard(); wireRows(wb); setStorageImpl(trackerTarget(wb))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  setPeople('ABCDEFGHIJKLMNOPQRST'.split('').map(x => ({ id: 'p' + x, cs: 'MAN' + x, seat: 'FCP', q: 'OCU', sxo: false })) as any)
  await C.init(); await settle()
})
afterAll(() => { board.remove(); setStorageImpl(null); setSaveHealth(null) })

describe('a deleted man on the Tracker: decided once for a course, held by every door (D981, D299)', () => {
  it('KEEP 1 — he had finished: an older backup, a restart and the backup again leave him on the course; the man with events to do is gone', async () => {
    const c = await newCourse('ONE', 'pA', 'pB', 'pC'), s = C.curSylId()
    const file = await backup()
    await finish('pA'); await del('pA', 'pB')
    expect(await pidsOf(c, s)).toEqual(['pA', 'pC'])
    await imp(file); expect(await pidsOf(c, s), 'after the import').toEqual(['pA', 'pC'])
    await restart(); await imp(file); await restart()
    expect(await pidsOf(c, s), 'after a restart, the import again and a restart').toEqual(['pA', 'pC'])
  })

  it('KEEP 2 — tested once: his chart gains an event after his delete, the app restarts, the older backup comes in: he stays', async () => {
    const c = await newCourse('TWO', 'pD'), s = C.curSylId()
    await finish('pD'); const file = await backup(); await del('pD')
    await addBall('ZZ-NEW-1'); await restart()
    expect(await pidsOf(c, s), 'after the chart gained an event and a restart').toEqual(['pD'])
    await imp(file); await restart()
    expect(await pidsOf(c, s), 'and after the backup').toEqual(['pD'])
  })

  it('FAULT 3 — Import, "Add as new": he is not put on the new chart, where he never finished anything', async () => {
    const c = await newCourse('THREE', 'pE', 'pF'), s = C.curSylId()
    const file = await backup(); await finish('pE'); await del('pE')
    await imp(file, '__alt__', 'INCOMING3')
    const n = C.sylIdOf('INCOMING3'); expect(n).toBeTruthy()
    expect(await pidsOf(c, s), 'the chart he finished').toEqual(['pE', 'pF'])
    expect(await pidsOf(c, n), 'the new chart').toEqual(['pF'])
    await restart(); expect(await pidsOf(c, n), 'the new chart, after a restart').toEqual(['pF'])
  })

  it('FAULT 4 — taken off a second chart by Remove before his delete: the older backup does not put him back on it', async () => {
    const c = await newCourse('FOUR', 'pG', 'pH'), s = C.curSylId(), y = otherChart(s)
    await chart(y); await addMember('pG'); await addMember('pH')
    const file = await backup()
    const rp = C.removeStudent(idOf('pG')); await until(() => C.dlg); C.dlgClose(true); await rp; await settle()
    await chart(s); await finish('pG'); await del('pG')
    expect(await pidsOf(c, s)).toEqual(['pG', 'pH']); expect(await pidsOf(c, y)).toEqual(['pH'])
    await imp(file)
    expect(await pidsOf(c, s), 'the chart he finished').toEqual(['pG', 'pH'])
    expect(await pidsOf(c, y), 'the chart he was taken off').toEqual(['pH'])
    await restart(); expect(await pidsOf(c, y), 'after a restart').toEqual(['pH'])
  })

  it('FAULT 5 — a built-in chart put away by a backup that names it deleted, the man deleted, the chart restored: he is not on it', async () => {
    await C.switchCourse(await newCourse('FIVE')); await settle()
    const id = C.sylIdOf('2024'); const c = C.course
    await chart(id)
    const d = C.delSyl(); await until(() => C.dlg); C.dlgClose(true); await d; await settle()
    const file = await backup(C.orderedSylIds())
    expect(file.charts.deleted).toContain(id)
    await C.restoreHiddenSyl(id); await chart(id); await addMember('pI')
    await imp(file)
    expect(C.orderedSylIds(), 'put away by the import').not.toContain(id)
    await del('pI')
    await C.restoreHiddenSyl(id); await settle()
    expect(await pidsOf(c, id), 'the restored chart').toEqual([])
    await restart(); expect(await pidsOf(c, id), 'after a restart').toEqual([])
  })

  it('FAULT 7 — where he stays is the course\'s own record, not a mark on his list entry: an import cannot lose it or spread it', async () => {
    const c = await newCourse('SEVEN', 'pK', 'pL'), s = C.curSylId()
    const file = await backup(); await finish('pK'); await del('pK', 'pL')
    expect(await recOf(c), 'decided once: he stays on the chart he finished; the other man nowhere').toEqual({ pK: [s], pL: [] })
    expect((await listOf(c, s)).every((e: any) => !('goneKept' in e)), 'no mark on a list entry').toBe(true)
    const before = JSON.stringify(await recOf(c))
    await imp(file); await imp(file, '__alt__', 'INCOMING7'); await restart()
    expect(JSON.stringify(await recOf(c)), 'no import or restart rewrites it').toBe(before)
    expect((await listOf(c, s)).every((e: any) => !('goneKept' in e)), 'and a file brings no mark in').toBe(true)
  })

  it('KEEP 8 — a course new to this Tracker, brought by a file made before his delete (142\'s course imported on 149): tested as it lands, by the file\'s marks', async () => {
    const c = await newCourse('EIGHT', 'pM', 'pN'), s = C.curSylId()
    await finish('pM')
    const students = structuredClone(await C.collectStudents())
    /* the same course as another Tracker would hand it over: its own id and name */
    const nid = 'c' + Date.now().toString(36) + 'zzzzzz'
    const copy = { courses: [{ id: nid, name: 'EIGHT FROM 142' }], byCourse: { [nid]: students.byCourse[c] }, sylcat: students.sylcat }
    await del('pM', 'pN')
    await C.applyStudents(copy, null, 3); await settle()
    expect(await pidsOf(nid, s), 'the finished man lands and stays; the man with events to do does not').toEqual(['pM'])
    await restart(); expect(await pidsOf(nid, s)).toEqual(['pM'])
  })

  it('FAULT 9 — a store from before the redesign (the mark on his entry, no record): he stays where he was marked, and the mark becomes the record', async () => {
    const c = await newCourse('NINE', 'pO'), s = C.curSylId()
    const e = (await listOf(c, s))[0]
    await C.storeRecordForTests(`v3:${c}:${s}:roster`, JSON.stringify([{ ...e, goneKept: true }]))
    await restart(); await del('pO'); await restart()
    expect(await pidsOf(c, s), 'events to do today, but marked as staying by the older build').toEqual(['pO'])
    expect(await recOf(c)).toEqual({ pO: [s] })
    expect('goneKept' in (await listOf(c, s))[0]).toBe(false)
  })

  it('BY COURSE — on two charts of one course, one finished and one not: he leaves both (D981, D299)', async () => {
    const c = await newCourse('TEN', 'pP', 'pQ'), s = C.curSylId(), y = otherChart(s)
    await finish('pP')
    await chart(y); await addMember('pP'); await addMember('pQ')
    await del('pP')
    expect(await pidsOf(c, s), 'the chart he finished').toEqual(['pQ'])
    expect(await pidsOf(c, y), 'the chart with events to do').toEqual(['pQ'])
    expect(await recOf(c)).toEqual({ pP: [] })
    await restart()
    expect(await pidsOf(c, s), 'after a restart').toEqual(['pQ']); expect(await pidsOf(c, y)).toEqual(['pQ'])
  })

  it('TWO MEN — deleted together on one chart, one finished and one not: only the one with events to do goes, on screen too', async () => {
    const c = await newCourse('ELEVEN', 'pR', 'pS', 'pT'), s = C.curSylId()
    await finish('pR'); const r = idOf('pR'), gone = idOf('pS'), t = idOf('pT')
    C.setActive(gone); await settle(); expect(C.active).toBe(gone)
    await del('pR', 'pS')
    expect(C.roster.map((e: any) => e.id).sort(), 'the list on screen').toEqual([r, t].sort())
    expect(Object.keys(C.marks[r] || {}).length, 'his marks still on screen').toBeGreaterThan(0)
    expect(C.marks[gone], 'the man who left has none on screen').toBeUndefined()
    expect(C.active, 'the picker is not left on the man who left').not.toBe(gone)
    expect(await pidsOf(c, s), 'the stored list').toEqual(['pR', 'pT'])
    expect(await recOf(c)).toEqual({ pR: [s], pS: [] })
  })
})
