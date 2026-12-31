// @vitest-environment jsdom
/* A CHART THAT COULD NOT BE READ, LEFT BY A PICK OR MENDED BY AN IMPORT, AND AN IMPORT REFUSED HALF-WAY ([TRK-NO-TYPED-STUDENT], his
   D4900, 31 Dec 26 — the design's part D and its condition 1: the report matches what was saved). On the whole app. */
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { app, bootTrkProbe, settle, goTracker, trkDo, C } from '../test-support/msq-guard-testkit'
import { again, keepClean, loose, spoiltFile } from '../test-support/trk-spoilt-kit'
import { addEvent, answered } from '../test-support/trk-put-events'
import { setTrkUnitProbe } from '../state/perms'
import * as F from './app/fileFormat.js'
withThird()
spoiltFile()
const real = globalThis.structuredClone
let bad = false
afterEach(() => { bad = false; vi.unstubAllGlobals(); bootTrkProbe() })
const soon = () => new Promise(r => setImmediate(r))
const cannot = () => { bad = true; vi.stubGlobal('structuredClone', (v: any, o: any) => { if (bad && Array.isArray(v) && v.some(e => e && e.id === 'ONLY-HERE')) throw new Error('a reason nobody thought of'); return real(v, o) }) }
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- a file is its JSON text
const copy = (v: any) => JSON.parse(JSON.stringify(v))
const layKey = (s: string) => 'v3:master:lay:' + s
const listOf = async (y: string) => JSON.parse((await C.storedRecordForTests(`v3:${C.course}:${y}:roster`)) || '[]')
const said: string[] = []
const run = async (go: () => any, ans: (m: string) => any = () => true) => { let over = false; const got: string[] = []; await act(async () => { const p = (async () => go())().catch((e: any) => { loose.push(String(e?.message || e)) }).then(() => { over = true }); for (let i = 0; i < 2500 && (!over || C.dlg); i++) { if (C.dlg) { const m = String(C.dlg.msg); got.push(m); C.dlgClose(ans(m)) } await soon() } await p; await C.whenLoaded(); for (let i = 0; i < 10; i++) await soon(); while (C.dlg) { got.push(String(C.dlg.msg)); C.dlgClose(true); await soon() } }); await settle(); said.push(...got); return got }
const addNth = (n: number) => run(() => C.addStudent(), m => { if (!/crew member/i.test(m)) return true; const on = new Set(C.roster.map((r: any) => C.pidOf(r.id))); const l = (C.dlg.listFn ? C.dlg.listFn() : C.dlg.list).filter((p: any) => !on.has(p.key)); return { pick: l[n].key } })
const chart = async (name: string) => { await act(async () => { await answered(C, () => C.dupSyl(), () => name) }); await settle(); expect(C.curSylName()).toBe(name); return C.curSylId() as string }
const bring = async (f: any, ans: (m: string) => any = () => true) => { (window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(f) }); try { return await run(() => C.importClick(), ans) } finally { delete (window as any).__pickOpenForTests } }
const go = async (y: string) => { const g = await run(() => C.switchSyllabus(y)); expect(C.curSylId()).toBe(y); return g }

/* OTHER: his chart with two students, one ball with no stored place. HELD: a chart that cannot be read, two students, one graded */
async function world(noPlace: boolean) {
  vi.spyOn(console, 'error').mockImplementation(() => {}); loose.length = 0; said.length = 0; await app('hunter'); await goTracker(); keepClean()
  const other = await chart('OTHER ONE'); await addNth(0); await addNth(0); const n = C.SYL.length
  const held = await chart('HELD'); await addNth(0); await addNth(0); expect(C.roster.length).toBe(2)
  const id = C.SYL[0].id, who = C.active; await act(async () => { C.openPop(id, { clientX: 1, clientY: 1 }); await C.popGrade('dco') }); await settle()
  const good = copy(F.buildFile({ savedAt: '2026-12-31T00:00:00Z', charts: await C.collectCharts([held]), students: await C.collectStudents() }))
  await trkDo(() => C.toggleArrange()); await act(async () => { await addEvent(C, 'ONLY-HERE') }); await act(async () => { await C.saveChangesClick() }); await settle(); if (C.arrangeMode) await trkDo(() => C.toggleArrange())
  if (noPlace) { const l = JSON.parse(await C.storedRecordForTests(layKey(other))), k = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[k]; await act(async () => { await C.storeRecordForTests(layKey(other), JSON.stringify(l)) }); await settle() }
  cannot(); await again(); if (C.curSylId() !== held) await go(held); expect(C.SYL, 'the premise: held').toEqual([]); expect(C.roster).toEqual([])
  return { other, held, good, n, who, id }
}
it.each([['every ball has its place', false], ['one ball has no stored place', true]])('N1 another chart picked from a held sheet, %s: that chart whole, its students on it, and one added there leaves the others on the stored list', async (_n, noPlace) => {
  const { other, n } = await world(noPlace), before = await listOf(other); expect(before.length).toBe(2)
  const g = await go(other); (globalThis as any).process.stderr.write(['N1 said', JSON.stringify(g), 'balls', C.SYL.length, 'of', n, 'on it', C.roster.length].join(' ') + '\n')
  await addNth(0); const now = await listOf(other); (globalThis as any).process.stderr.write(['N1 stored list', before.length, '->', now.length].join(' ') + '\n')
  expect(now.map((e: any) => e.id)).toEqual(expect.arrayContaining(before.map((e: any) => e.id))); expect(now.length).toBe(3); expect(C.SYL.length).toBe(n)
}, 60_000)
it('N2 Import on a held sheet, a ball of the file without its place: the chart mended, its students on it, and one added after leaves them on the stored list', async () => {
  const { held, good, n } = await world(false); delete good.students; good.contains.students = false; const l = good.charts.layouts[held], k = Object.keys(l).find(x => !x.startsWith('__'))!; delete l[k]; const before = await listOf(held)
  const g = await bring(good); (globalThis as any).process.stderr.write(['N2 said', JSON.stringify(g), 'balls', C.SYL.length, 'of', n, 'on it', C.roster.length].join(' ') + '\n'); await addNth(0); const now = await listOf(held); (globalThis as any).process.stderr.write(['N2 stored list', before.length, '->', now.length].join(' ') + '\n')
  expect(now.map((e: any) => e.id)).toEqual(expect.arrayContaining(before.map((e: any) => e.id))); expect(now.length).toBe(3); expect(C.SYL.length).toBe(n)
}, 60_000)
it('N3 Import on a held sheet, its chart and its students: both in, nothing said to be refused, his grade there', async () => {
  const { good, held, who, id } = await world(false); good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; const g = await bring(good); (globalThis as any).process.stderr.write(['N3 said', JSON.stringify(g)].join(' ') + '\n'); expect(g).not.toContain(C.NOT_SAVED); expect(g.at(-1)).toMatch(/students & marks restored/i); expect(JSON.parse(await C.storedRecordForTests(`v3:${C.course}:${held}:m:${who}`))[id]?.g).toBe('dpco'); expect(C.SYL.length).toBeGreaterThan(5)
}, 60_000)
it('N4 the sheet still held after it (its chart skipped), the students said yes to: brought in, and no box says a change could not be saved', async () => {
  const { good, held, who, id } = await world(false); good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; const g = await bring(good, m => !/already exists/.test(m)); (globalThis as any).process.stderr.write(['N4 said', JSON.stringify(g)].join(' ') + '\n'); expect(JSON.parse(await C.storedRecordForTests(`v3:${C.course}:${held}:m:${who}`))[id]?.g).toBe('dpco'); expect(g.at(-1)).toMatch(/students & marks restored/i); expect(g).not.toContain(C.NOT_SAVED)
}, 60_000)
it('N5 the chart is in and the student save is then refused: nothing of the students written, and what was and was not brought in is said', async () => {
  const { good, held, who, id } = await world(false), key = `v3:${C.course}:${held}:m:${who}`; good.students.byCourse[C.course].bySyllabus[held].marks[who][id].g = 'dpco'; let shut = false; const g = await bring(good, m => { if (/also contains students/.test(m)) { shut = true; setTrkUnitProbe(() => 'u149') } return true }); const kept = await C.storedRecordForTests(key); bootTrkProbe(); (globalThis as any).process.stderr.write(['N5 said', JSON.stringify(g), 'shut', shut, 'his marks', String(kept).slice(0, 60)].join(' ') + '\n'); expect(g, 'the premise: refused').toContain(C.NOT_SAVED); expect(JSON.parse(kept)[id].g).toBe('dco'); expect(g.at(-1)).not.toMatch(/students & marks restored/i); expect(g.some(m => /Brought in HELD/i.test(m)), 'that the chart is in, is said').toBe(true); expect((await listOf(held)).length).toBe(2)
}, 60_000)
