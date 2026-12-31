// @vitest-environment jsdom
/* A READING MET BY ANOTHER SQUADRON, A SIGN-OUT, A DELETE AND A NEW OPENING ([TRK-NO-TYPED-STUDENT], his D4900, 31 Dec 26 — the
   design's part D): no hold is left on a sheet that reads, and nothing is stored by looking. */
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { signInAs, signOut, withThird } from '../test-support/msq-world'
import { app, bootTrkProbe, doing, settle, goTracker, topPick, trkDo, C, TRK_WB } from '../test-support/msq-guard-testkit'
import { again, keepClean, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { commandStream } from '../command/commit'
import { storageUnit } from './storage.js'
import * as F from './app/fileFormat.js'
withThird()
spoiltFile()
const P: any = PEOPLE, real = globalThis.structuredClone
let bad = false
const undoDel: (() => void)[] = []
afterEach(() => { bad = false; vi.unstubAllGlobals(); bootTrkProbe(); for (const f of undoDel.splice(0)) f() })
const soon = () => new Promise(r => setImmediate(r))
const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
const copy = (v: any) => JSON.parse(JSON.stringify(v))
const listOf = async (y: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:${y}:roster`)) || '[]')
const run = async (go: () => any, ans: (m: string) => any = () => true) => { let over = false; const got: string[] = []; await act(async () => { const p = (async () => go())().catch((e: any) => { loose.push(String(e?.message || e)) }).then(() => { over = true }); for (let i = 0; i < 2500 && (!over || C.dlg); i++) { if (C.dlg) { const m = String(C.dlg.msg); got.push(m); C.dlgClose(ans(m)) } await soon() } await p; await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon(); while (C.dlg) { got.push(String(C.dlg.msg)); C.dlgClose(true); await soon() } }); await settle(); return got }
const addNth = (n: number) => run(() => C.addStudent(), m => { if (!/crew member/i.test(m)) return true; const on = new Set(C.roster.map((r: any) => C.pidOf(r.id))); const l = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).filter((p: any) => !on.has(p.key)); return { pick: l[n].key } })
const chart = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); expect(C.curSylName()).toBe(name); return C.curSylId() as string }
const bring = async (f: any, ans: (m: string) => any = () => true) => { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await run(() => C.importClick(), ans) } finally { delete (window as any).__pickOpenForTests } }
const go = async (y: string) => { const g = await run(() => C.switchSyllabus(y)); expect(C.curSylId()).toBe(y); return g }
const start = async () => { vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; await app('hunter'); await goTracker(); keepClean() }
const del = async (pid: string) => { const was = { ...P[pid] }; undoDel.push(() => { P[pid] = was; indexCallsigns() }); await doing(() => { Object.assign(P[pid], { archived: true, archivedBy: 'del', deleted: true, deletedFrom: '2026-12-31' }); indexCallsigns() }); await act(async () => { await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon() }); await settle() }
const on = async (u: string) => { await act(async () => { await vi.waitFor(() => { expect(C.ready).toBe(true); expect(storageUnit()).toBe(u) }, { timeout: 15000, interval: 10 }); await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon() }); await settle() }
/* + Add works, and nobody left the list */
async function adds(where: string) { const y = C.curSylId(), was = await listOf(y), g = await addNth(0), now = await listOf(y); expect(g, where).not.toContain(C.NOT_SAVED); expect(now.length, where).toBe(was.length + 1); expect(now.slice(0, was.length), where).toEqual(was); expect(C.roster, where).toEqual(now); expect(C.SYL.length, where).toBeGreaterThan(5) }
async function held() {
  await start(); const other = await chart('OTHER ONE'); await addNth(0); await addNth(0); const id = await chart('HELD'); await addNth(0); await addNth(0)
  const good = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([id]), students: await C.collectStudents() }))
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  cannot(); await again(); if (C.curSylId() !== id) await go(id); expect([C.SYL, C.roster], 'the premise: held').toEqual([[], []]); return { other, id, good }
}

it('K1 the other squadron picked in the same moment as a chart, and back: neither sheet is held, + Add works on both, the lists whole', async () => {
  await start(); const other = await chart('OTHER ONE'); await addNth(0); await addNth(0); const id = await chart('SECOND'); await adds('142'); const l1 = await listOf(other), l2 = await listOf(id)
  await act(async () => { void C.switchSyllabus(other) ; void 0 }); await topPick('u149'); await on('u149'); const c149 = C.course; (globalThis as any).process.stderr.write(['K1 149: course', c149, 'charts', C.SYL.length].join(' ') + '\n'); expect(c149, 'the premise').toBeTruthy(); await adds('149')
  await topPick('u142'); await on('u142'); await go(other); expect(await listOf(other)).toEqual(l1); expect(await listOf(id)).toEqual(l2); await adds('back on 142'); await go(id); await adds('the other chart'); expect(loose).toEqual([])
}, 90_000)

it('K2 the pick of a squadron pressed before the reading has run at all (forced, one tick): the same', async () => {
  await start(); const other = await chart('OTHER ONE'); await addNth(0); await chart('SECOND'); await addNth(0); const l1 = await listOf(other)
  const row = async (u: string) => { (document.querySelector('#sqnMenuBtn') as HTMLElement).click(); await soon(); return document.querySelector(`#sqnMenu .sqm-row[data-unit="${u}"]`) as HTMLElement }
  await act(async () => { const r = await row('u149'); void C.switchSyllabus(other); r.click() }); await on('u149'); await act(async () => { while (C.dlg) { C.dlgClose(true); await soon() } })
  if (C.course != null) await adds('149'); await topPick('u142'); await on('u142'); await go(other); expect(await listOf(other)).toEqual(l1); await adds('142'); expect(loose).toEqual([])
}, 90_000)

it('K3 a sign-out in the middle of a reading, another man signed in: his sheet is not held and + Add works', async () => {
  await start(); const other = await chart('OTHER ONE'); await addNth(0); await chart('SECOND'); await addNth(0); const l1 = await listOf(other)
  await act(async () => { void C.switchSyllabus(other); signOut() }); await settle(); await doing(() => signInAs('saber')); await goTracker(); await act(async () => { await C.whenLoaded(); for (let i = 0; i < 20; i++) await soon(); while (C.dlg) { C.dlgClose(true); await soon() } }); await settle()
  ;(globalThis as any).process.stderr.write(['K3', C.curSylName(), C.SYL.length, C.roster.length].join(' ') + '\n'); expect(C.SYL.length, 'his chart is drawn').toBeGreaterThan(5); await go(other); expect(await listOf(other)).toEqual(l1); await adds('the next man'); expect(loose).toEqual([])
}, 90_000)

it('K4 a man deleted while a sheet is held: he leaves both charts once one is read, nobody else does; Import then mends the held one', async () => {
  const { other, id, good } = await held(); const bOther = await listOf(other), bHeld = await listOf(id), man = bOther[0].pid as string; await del(man); expect((await listOf(other)).length, 'the premise: put off').toBe(bOther.length)
  await go(other); (globalThis as any).process.stderr.write(['K4', JSON.stringify([(await listOf(other)).map((e: any) => e.pid === man), (await listOf(id)).map((e: any) => e.pid === man)])].join(' ') + '\n'); expect(await listOf(other)).toEqual(bOther.filter((e: any) => e.pid !== man)); expect(await listOf(id)).toEqual(bHeld.filter((e: any) => e.pid !== man)); await adds('the sound chart')
  await go(id); expect(C.SYL).toEqual([]); const g = await bring(good); expect(g).not.toContain(C.NOT_SAVED); expect(C.SYL.length).toBeGreaterThan(5); expect((await listOf(id)).map((e: any) => e.pid)).not.toContain(man); await adds('mended'); expect(loose).toEqual([])
}, 90_000)

it('K5 a held sheet left by another course, by a new squadron and back: each other sheet works, the held chart is held again, its list whole', async () => {
  const { other, id } = await held(); const was = await listOf(id); const c1 = C.course; await topPick('u149'); await on('u149'); expect(C.course, 'the premise').toBeTruthy(); await adds('149'); await topPick('u142'); await on('u142'); if (C.curSylId() !== id) await go(id); expect(C.SYL).toEqual([]); expect(await addNth(0)).toContain(C.NOT_SAVED); expect(await listOf(id)).toEqual(was)
  const c2 = C.COURSES.map((e: any) => e.id).find((x: string) => x !== c1); if (c2) { await run(() => C.switchCourse(c2)); (globalThis as any).process.stderr.write(['K5 course 2', C.curSylName(), C.SYL.length].join(' ') + '\n') } await run(() => C.switchCourse(c1)); await go(other); await adds('the sound chart'); expect(loose).toEqual([])
}, 90_000)

it('K6 the other squadron\'s Tracker with no course at all: + Add course works from there, and + Add on it', async () => {
  await start(); await topPick('u149'); await on('u149'); for (let i = 0; i < 6 && C.COURSES.length > 1; i++) await run(() => C.delCourse()); expect(C.COURSES.length, 'the premise').toBeLessThan(2)
  await run(() => C.addCourse(), m => (/name/i.test(m) ? 'ZZ NEW' : true)); expect(C.course).toBeTruthy(); await adds('a new course'); await adds('again'); expect(loose).toEqual([])
}, 90_000)

it('K7 the whole app opened again and each chart looked at: no command, nothing stored', async () => {
  await start(); await chart('SECOND'); await addNth(0); await again(); const was = JSON.stringify(TRK_WB.snapshot()), n = commandStream().length; for (const y of C.orderedSylIds()) { await go(y); expect([C.canUndo(), C.sylDirty]).toEqual([false, false]) } expect(commandStream().length).toBe(n); expect(JSON.stringify(TRK_WB.snapshot())).toBe(was)
}, 90_000)
